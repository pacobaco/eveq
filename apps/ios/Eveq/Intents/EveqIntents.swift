import AppIntents
import Foundation

struct GoLiveIntent: AppIntent {
    static var title: LocalizedStringResource = "Go Live"
    static var description = IntentDescription("Start an eveq session. Studio mode queues OBS; field mode is started from the app.")
    static var openAppWhenRun = false

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let client = try EveqAPIClient()
        let status = try await client.goLive()
        PhoneSession.shared.pushStatus(status)
        return .result(dialog: "Go Live: \(status.summary)")
    }
}

struct StopLiveIntent: AppIntent {
    static var title: LocalizedStringResource = "Stop"
    static var description = IntentDescription("Stop the current eveq session.")
    static var openAppWhenRun = false

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let client = try EveqAPIClient()
        let current = try? await client.status()
        let status: ControlStatus
        if current?.mode == "field" {
            status = try await client.stopField()
        } else {
            status = try await client.stop()
        }
        PhoneSession.shared.pushStatus(status)
        return .result(dialog: "Stop: \(status.summary)")
    }
}

struct SwitchCameraIntent: AppIntent {
    static var title: LocalizedStringResource = "Switch Camera"
    static var description = IntentDescription("Switch the OBS camera scene, or flip the field camera when the app is open.")
    static var openAppWhenRun = false

    @Parameter(title: "Scene")
    var scene: String?

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let client = try EveqAPIClient()
        let status = try await client.switchCamera(scene: scene)
        PhoneSession.shared.pushStatus(status)
        return .result(dialog: "Switch Camera: \(status.summary)")
    }
}

struct StartScreenBroadcastIntent: AppIntent {
    static var title: LocalizedStringResource = "Start Screen Broadcast"
    static var description = IntentDescription("Open eveq and present the system broadcast picker. iOS requires you to confirm before the screen and mic go live.")
    static var openAppWhenRun = true

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        AppGroupStore.fieldCaptureMode = .screen
        AppGroupStore.pendingScreenBroadcast = true
        return .result(dialog: "Confirm the screen broadcast in eveq. iOS does not allow a silent start.")
    }
}

struct EveqShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: GoLiveIntent(),
            phrases: [
                "Go Live with \(.applicationName)",
                "Start \(.applicationName)",
            ],
            shortTitle: "Go Live",
            systemImageName: "dot.radiowaves.left.and.right"
        )
        AppShortcut(
            intent: StopLiveIntent(),
            phrases: [
                "Stop \(.applicationName)",
                "End live with \(.applicationName)",
            ],
            shortTitle: "Stop",
            systemImageName: "stop.circle"
        )
        AppShortcut(
            intent: SwitchCameraIntent(),
            phrases: [
                "Switch camera with \(.applicationName)",
            ],
            shortTitle: "Switch Camera",
            systemImageName: "camera.rotate"
        )
        AppShortcut(
            intent: StartScreenBroadcastIntent(),
            phrases: [
                "Start screen broadcast with \(.applicationName)",
            ],
            shortTitle: "Screen Broadcast",
            systemImageName: "rectangle.inset.filled.and.person.filled"
        )
    }
}
