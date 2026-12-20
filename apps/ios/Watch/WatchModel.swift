import Foundation
import WatchConnectivity
import WidgetKit

@MainActor
final class WatchModel: NSObject, ObservableObject, WCSessionDelegate {
    @Published var state: String = UserDefaults.standard.string(forKey: "watch.state") ?? "idle"
    @Published var scene: String = UserDefaults.standard.string(forKey: "watch.scene") ?? ""
    @Published var message: String = ""
    @Published var isBusy = false
    @Published var serverURL = UserDefaults.standard.string(forKey: "watch.serverURL") ?? AppGroupStore.serverURL
    @Published var tokenInput = ""
    @Published var isPaired = KeychainStore.hasValue(.controlToken)

    func activate() {
        guard WCSession.isSupported() else { return }
        let session = WCSession.default
        session.delegate = self
        session.activate()
        refresh()
    }

    func pair() {
        let token = tokenInput.trimmingCharacters(in: .whitespacesAndNewlines)
        let url = serverURL.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !token.isEmpty, !url.isEmpty else {
            message = "Enter the server URL and control token."
            return
        }
        do {
            try KeychainStore.set(token, account: .controlToken)
            UserDefaults.standard.set(url, forKey: "watch.serverURL")
            AppGroupStore.serverURL = url
            tokenInput = ""
            isPaired = true
            message = "Paired."
            refresh()
        } catch {
            message = error.localizedDescription
        }
    }

    func goLive() {
        send(action: "go-live")
    }

    func stop() {
        send(action: "stop")
    }

    func refresh() {
        send(action: "status")
    }

    private func send(action: String) {
        isBusy = true
        if WCSession.isSupported(), WCSession.default.isReachable {
            WCSession.default.sendMessage(["action": action], replyHandler: { [weak self] reply in
                Task { @MainActor in
                    self?.apply(reply)
                }
            }, errorHandler: { [weak self] _ in
                Task { @MainActor in
                    await self?.callServer(action: action)
                }
            })
            return
        }
        Task { await callServer(action: action) }
    }

    private func callServer(action: String) async {
        defer { isBusy = false }
        do {
            let url = UserDefaults.standard.string(forKey: "watch.serverURL") ?? AppGroupStore.serverURL
            let client = try EveqAPIClient(serverURL: url, token: KeychainStore.get(.controlToken))
            let status: ControlStatus
            switch action {
            case "go-live":
                status = try await client.goLive()
            case "stop":
                status = try await client.stop()
            default:
                status = try await client.status()
            }
            apply([
                "ok": true,
                "state": status.state.rawValue,
                "scene": status.scene,
            ])
        } catch {
            isBusy = false
            message = error.localizedDescription
        }
    }

    private func apply(_ reply: [String: Any]) {
        isBusy = false
        if let ok = reply["ok"] as? Bool, ok == false {
            message = (reply["error"] as? String) ?? "Request failed."
        }
        if let next = reply["state"] as? String {
            state = next
            UserDefaults.standard.set(next, forKey: "watch.state")
            AppGroupStore.defaults.set(next, forKey: "watch.state")
        }
        if let next = reply["scene"] as? String {
            scene = next
            UserDefaults.standard.set(next, forKey: "watch.scene")
            AppGroupStore.defaults.set(next, forKey: "watch.scene")
        }
        WidgetCenter.shared.reloadAllTimelines()
    }

    nonisolated func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) {}

    nonisolated func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
        Task { @MainActor in
            self.apply(applicationContext.merging(["ok": true]) { current, _ in current })
        }
    }

    nonisolated func session(_ session: WCSession, didReceiveMessage message: [String: Any]) {
        Task { @MainActor in
            self.apply(message.merging(["ok": true]) { current, _ in current })
        }
    }
}
