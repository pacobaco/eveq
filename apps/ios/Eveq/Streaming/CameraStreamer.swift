import AVFoundation
import Combine
import Foundation
import HaishinKit
import RTMPHaishinKit
import SRTHaishinKit
import SwiftUI
import UIKit
import VideoToolbox

@MainActor
final class CameraStreamer: ObservableObject {
    @Published private(set) var isRunning = false
    @Published private(set) var isPublishing = false
    @Published private(set) var cameraPosition: AVCaptureDevice.Position = .back
    @Published private(set) var currentBitRate: Int = CameraStreamer.defaultBitRate
    @Published var errorMessage: String?

    static let defaultBitRate = 2_500_000
    static let minBitRate = 800_000

    let mixer = MediaMixer()
    private var session: (any StreamSession)?
    private var preview: MTHKView?
    private var registeredFactories = false

    func attachPreview(_ view: MTHKView) {
        preview = view
        Task {
            await mixer.addOutput(view)
        }
    }

    func prepare() async {
        await registerFactories()
        do {
            let audio = AVAudioSession.sharedInstance()
            try audio.setCategory(.playAndRecord, mode: .videoChat, options: [.defaultToSpeaker, .allowBluetoothHFP])
            try audio.setActive(true)
        } catch {
            errorMessage = "Could not start the audio session."
        }

        try? await mixer.attachAudio(AVCaptureDevice.default(for: .audio))
        let position = cameraPosition
        let mirrored = position == .front
        try? await mixer.attachVideo(camera(for: position)) { unit in
            unit.isVideoMirrored = mirrored
        }
        try? await mixer.setFrameRate(30)
        await mixer.startRunning()
        if let preview {
            await mixer.addOutput(preview)
        }
        isRunning = true
    }

    func stopCapture() async {
        await mixer.stopRunning()
        try? await mixer.attachAudio(nil)
        try? await mixer.attachVideo(nil)
        isRunning = false
    }

    func flipCamera() async {
        cameraPosition = cameraPosition == .back ? .front : .back
        let position = cameraPosition
        let mirrored = position == .front
        try? await mixer.attachVideo(camera(for: position)) { unit in
            unit.isVideoMirrored = mirrored
        }
    }

    func startPublishing() async throws {
        await registerFactories()
        if !isRunning {
            await prepare()
        }
        let url = try StreamDestination.publishURL()
        guard let built = try await StreamSessionBuilderFactory.shared
            .make(url)
            .setMode(.publish)
            .build() else {
            throw StreamDestinationError.invalidURL
        }
        session = built

        var videoSettings = await built.stream.videoSettings
        videoSettings.videoSize = CGSize(width: 1280, height: 720)
        videoSettings.bitRate = Self.defaultBitRate
        videoSettings.expectedFrameRate = 30
        videoSettings.frameInterval = VideoCodecSettings.frameInterval30
        videoSettings.profileLevel = kVTProfileLevel_H264_Main_AutoLevel as String
        videoSettings.maxKeyFrameIntervalDuration = 2
        try await built.stream.setVideoSettings(videoSettings)
        await built.stream.setBitRateStrategy(
            StreamVideoAdaptiveBitRateStrategy(mamimumVideoBitrate: Self.defaultBitRate)
        )
        currentBitRate = Self.defaultBitRate

        await mixer.addOutput(built.stream)
        try await built.connect { [weak self] in
            Task { @MainActor in
                self?.isPublishing = false
            }
        }
        isPublishing = true
        errorMessage = nil
    }

    func stopPublishing() async {
        if let session {
            await mixer.removeOutput(session.stream)
            try? await session.close()
        }
        session = nil
        isPublishing = false
    }

    private func registerFactories() async {
        guard !registeredFactories else { return }
        await StreamSessionBuilderFactory.shared.register(RTMPSessionFactory())
        await StreamSessionBuilderFactory.shared.register(SRTSessionFactory())
        registeredFactories = true
    }

    private func camera(for position: AVCaptureDevice.Position) -> AVCaptureDevice? {
        AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: position)
    }
}

struct CameraPreview: UIViewRepresentable {
    @ObservedObject var streamer: CameraStreamer

    func makeUIView(context: Context) -> MTHKView {
        let view = MTHKView(frame: .zero)
        view.videoGravity = .resizeAspectFill
        streamer.attachPreview(view)
        return view
    }

    func updateUIView(_ uiView: MTHKView, context: Context) {}
}
