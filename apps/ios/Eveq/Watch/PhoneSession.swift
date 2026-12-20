import Foundation
import WatchConnectivity

@MainActor
final class PhoneSession: NSObject, ObservableObject, WCSessionDelegate {
    static let shared = PhoneSession()

    func activate() {
        guard WCSession.isSupported() else { return }
        let session = WCSession.default
        session.delegate = self
        session.activate()
    }

    func pushStatus(_ status: ControlStatus) {
        guard WCSession.isSupported() else { return }
        let session = WCSession.default
        let payload: [String: Any] = [
            "state": status.state.rawValue,
            "scene": status.scene,
            "mode": status.mode ?? "",
            "paired": AppGroupStore.paired,
        ]
        if session.activationState == .activated {
            try? session.updateApplicationContext(payload)
            if session.isReachable {
                session.sendMessage(payload, replyHandler: nil, errorHandler: nil)
            }
        }
        AppGroupStore.saveStatus(status)
    }

    nonisolated func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {}

    nonisolated func sessionDidBecomeInactive(_ session: WCSession) {}

    nonisolated func sessionDidDeactivate(_ session: WCSession) {
        session.activate()
    }

    nonisolated func session(_ session: WCSession, didReceiveMessage message: [String: Any], replyHandler: @escaping ([String: Any]) -> Void) {
        let action = message["action"] as? String ?? ""
        Task { @MainActor in
            let reply = await self.handle(action: action)
            replyHandler(reply)
        }
    }

    nonisolated func session(_ session: WCSession, didReceiveMessage message: [String: Any]) {
        let action = message["action"] as? String ?? ""
        Task { @MainActor in
            _ = await self.handle(action: action)
        }
    }

    private func handle(action: String) async -> [String: Any] {
        do {
            let client = try EveqAPIClient()
            let status: ControlStatus
            switch action {
            case "go-live":
                status = try await client.goLive()
            case "stop":
                status = try await client.stop()
            case "status":
                status = try await client.status()
            default:
                status = try await client.status()
            }
            pushStatus(status)
            return [
                "ok": true,
                "state": status.state.rawValue,
                "scene": status.scene,
                "mode": status.mode ?? "",
            ]
        } catch {
            return ["ok": false, "error": error.localizedDescription, "state": AppGroupStore.lastStatus.state.rawValue]
        }
    }
}
