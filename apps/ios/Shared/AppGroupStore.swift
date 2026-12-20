import Foundation

enum AppGroupStore {
    static let suiteName = "group.com.eveq.ios"

    private enum Key {
        static let serverURL = "serverURL"
        static let ingestURL = "ingestURL"
        static let streamProtocol = "streamProtocol"
        static let countdownSeconds = "countdownSeconds"
        static let fieldLocation = "fieldLocation"
        static let fieldCaptureMode = "fieldCaptureMode"
        static let lastState = "lastState"
        static let lastScene = "lastScene"
        static let lastMode = "lastMode"
        static let pendingScreenBroadcast = "pendingScreenBroadcast"
        static let broadcastActive = "broadcastActive"
        static let paired = "paired"
    }

    static var defaults: UserDefaults {
        UserDefaults(suiteName: suiteName) ?? .standard
    }

    static var serverURL: String {
        get { defaults.string(forKey: Key.serverURL) ?? "" }
        set { defaults.set(newValue, forKey: Key.serverURL) }
    }

    /// Ingest URL without the stream key. The key lives only in Keychain.
    static var ingestURL: String {
        get { defaults.string(forKey: Key.ingestURL) ?? "" }
        set { defaults.set(stripEmbeddedKey(newValue), forKey: Key.ingestURL) }
    }

    static var streamProtocol: StreamProtocolKind {
        get { StreamProtocolKind(rawValue: defaults.string(forKey: Key.streamProtocol) ?? "") ?? .rtmp }
        set { defaults.set(newValue.rawValue, forKey: Key.streamProtocol) }
    }

    static var countdownSeconds: Int {
        get {
            let value = defaults.object(forKey: Key.countdownSeconds) as? Int ?? 3
            return min(max(value, 0), 30)
        }
        set { defaults.set(min(max(newValue, 0), 30), forKey: Key.countdownSeconds) }
    }

    static var fieldLocation: String {
        get { defaults.string(forKey: Key.fieldLocation) ?? "" }
        set { defaults.set(String(newValue.prefix(120)), forKey: Key.fieldLocation) }
    }

    static var fieldCaptureMode: FieldCaptureMode {
        get { FieldCaptureMode(rawValue: defaults.string(forKey: Key.fieldCaptureMode) ?? "") ?? .camera }
        set { defaults.set(newValue.rawValue, forKey: Key.fieldCaptureMode) }
    }

    static var pendingScreenBroadcast: Bool {
        get { defaults.bool(forKey: Key.pendingScreenBroadcast) }
        set { defaults.set(newValue, forKey: Key.pendingScreenBroadcast) }
    }

    static var broadcastActive: Bool {
        get { defaults.bool(forKey: Key.broadcastActive) }
        set { defaults.set(newValue, forKey: Key.broadcastActive) }
    }

    static var paired: Bool {
        get { defaults.bool(forKey: Key.paired) }
        set { defaults.set(newValue, forKey: Key.paired) }
    }

    static func saveStatus(_ status: ControlStatus) {
        defaults.set(status.state.rawValue, forKey: Key.lastState)
        defaults.set(status.scene, forKey: Key.lastScene)
        defaults.set(status.mode ?? "", forKey: Key.lastMode)
    }

    static var lastStatus: ControlStatus {
        let state = ControlState(rawValue: defaults.string(forKey: Key.lastState) ?? "") ?? .idle
        let scene = defaults.string(forKey: Key.lastScene) ?? ""
        let mode = defaults.string(forKey: Key.lastMode)
        return ControlStatus(ok: true, state: state, scene: scene, mode: (mode?.isEmpty == false) ? mode : nil)
    }

    /// Drop a trailing path segment that looks like a stream key if someone pasted a combined URL.
    static func stripEmbeddedKey(_ raw: String) -> String {
        raw.trimmingCharacters(in: .whitespacesAndNewlines)
    }
}
