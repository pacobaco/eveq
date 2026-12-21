import CoreGraphics
import CoreMedia
import Foundation
import HaishinKit
import ReplayKit
import RTMPHaishinKit
import SRTHaishinKit
import VideoToolbox

/// ReplayKit upload extension. Memory budget is about 50 MB, so this path uses a
/// passthrough mixer, a five-buffer queue, hardware H.264, and 720p30.
final class SampleHandler: RPBroadcastSampleHandler, @unchecked Sendable {
    private var session: (any StreamSession)?
    private let mixer = MediaMixer(captureSessionMode: .manual, multiTrackAudioMixingEnabled: true)
    private var registered = false
    private let targetBitRate = 2_500_000

    override func broadcastStarted(withSetupInfo setupInfo: [String: NSObject]?) {
        AppGroupStore.broadcastActive = true
        Task {
            await self.startPublishing()
        }
    }

    override func broadcastPaused() {}

    override func broadcastResumed() {}

    override func broadcastFinished() {
        AppGroupStore.broadcastActive = false
        Task {
            await self.stopPublishing()
        }
    }

    override func processSampleBuffer(_ sampleBuffer: CMSampleBuffer, with sampleBufferType: RPSampleBufferType) {
        switch sampleBufferType {
        case .video:
            Task { await self.mixer.append(sampleBuffer, track: 0) }
        case .audioMic:
            if sampleBuffer.dataReadiness == .ready {
                Task { await self.mixer.append(sampleBuffer, track: 0) }
            }
        case .audioApp:
            if sampleBuffer.dataReadiness == .ready {
                Task { await self.mixer.append(sampleBuffer, track: 1) }
            }
        @unknown default:
            break
        }
    }

    private func startPublishing() async {
        do {
            try await registerFactories()
            let url = try StreamDestination.publishURL()
            guard let built = try await StreamSessionBuilderFactory.shared
                .make(url)
                .setMode(.publish)
                .build() else {
                throw StreamDestinationError.invalidURL
            }
            session = built

            var mixerSettings = await mixer.videoMixerSettings
            mixerSettings.mode = .passthrough
            await mixer.setVideoMixerSettings(mixerSettings)
            await built.stream.setVideoInputBufferCounts(5)

            var videoSettings = await built.stream.videoSettings
            videoSettings.videoSize = CGSize(width: 1280, height: 720)
            videoSettings.bitRate = targetBitRate
            videoSettings.expectedFrameRate = 30
            videoSettings.frameInterval = VideoCodecSettings.frameInterval30
            videoSettings.profileLevel = kVTProfileLevel_H264_Baseline_AutoLevel as String
            videoSettings.maxKeyFrameIntervalDuration = 2
            try await built.stream.setVideoSettings(videoSettings)
            await built.stream.setBitRateStrategy(
                StreamVideoAdaptiveBitRateStrategy(mamimumVideoBitrate: targetBitRate)
            )

            await mixer.startRunning()
            await mixer.addOutput(built.stream)
            try await built.connect { [weak self] in
                self?.finishBroadcastWithError(BroadcastError.disconnected)
            }
        } catch {
            AppGroupStore.broadcastActive = false
            finishBroadcastWithError(error)
        }
    }

    private func stopPublishing() async {
        if let session {
            await mixer.removeOutput(session.stream)
            try? await session.close()
        }
        session = nil
        await mixer.stopRunning()
    }

    private func registerFactories() async throws {
        guard !registered else { return }
        await StreamSessionBuilderFactory.shared.register(RTMPSessionFactory())
        await StreamSessionBuilderFactory.shared.register(SRTSessionFactory())
        registered = true
    }
}

private enum BroadcastError: LocalizedError {
    case disconnected

    var errorDescription: String? {
        "The screen broadcast disconnected."
    }
}
