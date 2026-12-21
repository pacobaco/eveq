import Combine
import Foundation
import ReplayKit
import SwiftUI
import UIKit

@MainActor
final class AppModel: ObservableObject {
    @Published var isPaired = AppGroupStore.paired && KeychainStore.hasValue(.controlToken)
    @Published var serverURL = AppGroupStore.serverURL
    @Published var tokenInput = ""
    @Published var ingestURL = AppGroupStore.ingestURL
    @Published var streamKeyInput = ""
    @Published var streamProtocol = AppGroupStore.streamProtocol
    @Published var countdownSeconds = AppGroupStore.countdownSeconds
    @Published var fieldLocation = AppGroupStore.fieldLocation
    @Published var captureMode = AppGroupStore.fieldCaptureMode
    @Published var status = AppGroupStore.lastStatus
    @Published var banner: String?
    @Published var isBusy = false
    @Published var countdownRemaining: Int?
    @Published var fieldActive = false
    @Published var showScreenPicker = false
    @Published var autoStartBroadcastPicker = false
    @Published var selectedTab: RootTab = .control

    let camera = CameraStreamer()
    private var pollTask: Task<Void, Never>?
    private var countdownTask: Task<Void, Never>?

    enum RootTab: Hashable {
        case control
        case field
        case settings
    }

    func bootstrap() {
        isPaired = AppGroupStore.paired && KeychainStore.hasValue(.controlToken)
        if AppGroupStore.pendingScreenBroadcast {
            selectedTab = .field
            captureMode = .screen
            showScreenPicker = true
            autoStartBroadcastPicker = true
            AppGroupStore.pendingScreenBroadcast = false
        }
        startPolling()
        NotificationCenter.default.addObserver(
            forName: UIScreen.capturedDidChangeNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            Task { @MainActor in
                self?.refreshBroadcastFlag()
            }
        }
        refreshBroadcastFlag()
    }

    func pair() async {
        isBusy = true
        defer { isBusy = false }
        do {
            let trimmedURL = serverURL.trimmingCharacters(in: .whitespacesAndNewlines)
            let token = tokenInput.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !trimmedURL.isEmpty, !token.isEmpty else {
                banner = "Enter the eveq server URL and control token."
                return
            }
            try KeychainStore.set(token, account: .controlToken)
            AppGroupStore.serverURL = trimmedURL
            let client = try EveqAPIClient(serverURL: trimmedURL, token: token)
            status = try await client.status()
            AppGroupStore.paired = true
            isPaired = true
            tokenInput = ""
            banner = "Paired with \(trimmedURL)."
            PhoneSession.shared.pushStatus(status)
        } catch {
            banner = error.localizedDescription
        }
    }

    func unpair() {
        try? KeychainStore.delete(.controlToken)
        AppGroupStore.paired = false
        isPaired = false
        status = .idle
        banner = "Unpaired. The control token was removed from Keychain."
    }

    func saveStreamSettings() {
        AppGroupStore.ingestURL = ingestURL
        AppGroupStore.streamProtocol = streamProtocol
        AppGroupStore.countdownSeconds = countdownSeconds
        AppGroupStore.fieldLocation = fieldLocation
        AppGroupStore.fieldCaptureMode = captureMode
        let key = streamKeyInput.trimmingCharacters(in: .whitespacesAndNewlines)
        if !key.isEmpty {
            do {
                try KeychainStore.set(key, account: .streamKey)
                streamKeyInput = ""
                banner = "Stream settings saved. The stream key is in Keychain only."
            } catch {
                banner = error.localizedDescription
            }
        } else {
            banner = "Stream settings saved."
        }
    }

    func clearStreamKey() {
        try? KeychainStore.delete(.streamKey)
        streamKeyInput = ""
        banner = "Stream key removed from Keychain."
    }

    func goLiveStudio() {
        runCountdown { [weak self] in
            await self?.performStudioGoLive()
        }
    }

    func stopStudio() async {
        await run {
            let client = try EveqAPIClient()
            self.status = try await client.stop()
        }
    }

    func switchCameraStudio() async {
        await run {
            let client = try EveqAPIClient()
            self.status = try await client.switchCamera()
        }
    }

    func saveReplay() async {
        await run {
            let client = try EveqAPIClient()
            self.status = try await client.saveReplay()
        }
    }

    func refreshStatus() async {
        guard isPaired else { return }
        do {
            let client = try EveqAPIClient()
            status = try await client.status()
            fieldActive = status.mode == "field" && status.state == .live
            PhoneSession.shared.pushStatus(status)
        } catch {
            // Keep the last known status; pairing errors surface on the next action.
        }
    }

    func goLiveField() {
        saveStreamSettings()
        if captureMode == .screen {
            showScreenPicker = true
            autoStartBroadcastPicker = true
            banner = "Confirm the screen broadcast. iOS requires the system picker."
            return
        }
        runCountdown { [weak self] in
            await self?.startCameraField()
        }
    }

    func stopField() async {
        await camera.stopPublishing()
        await camera.stopCapture()
        await run {
            let client = try EveqAPIClient()
            self.status = try await client.stopField()
            self.fieldActive = false
        }
    }

    func flipFieldCamera() async {
        await camera.flipCamera()
    }

    func markScreenBroadcastStarted() async {
        await run {
            let client = try EveqAPIClient()
            self.status = try await client.startField(location: self.fieldLocation)
            self.fieldActive = true
        }
    }

    private func performStudioGoLive() async {
        await run {
            let client = try EveqAPIClient()
            self.status = try await client.goLive()
        }
    }

    private func startCameraField() async {
        await run {
            try await self.camera.startPublishing()
            let client = try EveqAPIClient()
            self.status = try await client.startField(location: self.fieldLocation)
            self.fieldActive = true
        }
    }

    private func runCountdown(_ work: @escaping () async -> Void) {
        countdownTask?.cancel()
        let seconds = countdownSeconds
        countdownTask = Task { [weak self] in
            guard let self else { return }
            if seconds > 0 {
                for remaining in stride(from: seconds, through: 1, by: -1) {
                    if Task.isCancelled { return }
                    self.countdownRemaining = remaining
                    try? await Task.sleep(nanoseconds: 1_000_000_000)
                }
            }
            self.countdownRemaining = nil
            await work()
        }
    }

    private func run(_ work: @escaping () async throws -> Void) async {
        isBusy = true
        defer { isBusy = false }
        do {
            try await work()
            banner = status.summary
            PhoneSession.shared.pushStatus(status)
        } catch {
            banner = error.localizedDescription
        }
    }

    private func startPolling() {
        pollTask?.cancel()
        pollTask = Task { [weak self] in
            while !Task.isCancelled {
                await self?.refreshStatus()
                self?.refreshBroadcastFlag()
                try? await Task.sleep(nanoseconds: 4_000_000_000)
            }
        }
    }

    private func refreshBroadcastFlag() {
        let captured = UIScreen.main.isCaptured
        let wasActive = AppGroupStore.broadcastActive
        AppGroupStore.broadcastActive = captured && captureMode == .screen
        if captured && captureMode == .screen && !fieldActive {
            Task { await markScreenBroadcastStarted() }
        }
        if wasActive && !captured && fieldActive && captureMode == .screen {
            Task { await stopField() }
        }
    }
}
