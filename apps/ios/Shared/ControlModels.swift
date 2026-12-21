import Foundation

enum ControlState: String, Codable, Sendable {
    case idle
    case starting
    case live
    case stopping
    case ended
}

struct ControlStatus: Codable, Sendable, Equatable {
    var ok: Bool
    var state: ControlState
    var scene: String
    var mode: String?
    var source: String?
    var location: String?
    var commandId: String?
    var action: String?
    var idempotent: Bool?
    var error: String?

    static let idle = ControlStatus(ok: true, state: .idle, scene: "")

    var isLiveLike: Bool {
        state == .live || state == .starting
    }

    var summary: String {
        if mode == "field" {
            if let location, !location.isEmpty {
                return "\(state.rawValue) · field · \(location)"
            }
            return "\(state.rawValue) · field"
        }
        if scene.isEmpty {
            return state.rawValue
        }
        return "\(state.rawValue) · \(scene)"
    }
}

enum EveqAPIError: LocalizedError {
    case notPaired
    case invalidURL
    case unauthorized
    case rateLimited
    case closed
    case http(Int, String)
    case decoding
    case transport(String)

    var errorDescription: String? {
        switch self {
        case .notPaired:
            return "Pair this device with an eveq server first."
        case .invalidURL:
            return "The eveq server URL is not valid."
        case .unauthorized:
            return "The control token was rejected."
        case .rateLimited:
            return "Too many control requests. Wait a moment and try again."
        case .closed:
            return "Control routes are closed on this host."
        case .http(_, let message):
            return message
        case .decoding:
            return "The server returned an unexpected response."
        case .transport(let message):
            return message
        }
    }
}

enum FieldCaptureMode: String, Codable, CaseIterable, Identifiable {
    case camera
    case screen

    var id: String { rawValue }

    var title: String {
        switch self {
        case .camera: return "Camera"
        case .screen: return "Screen"
        }
    }
}

enum StreamProtocolKind: String, Codable, CaseIterable, Identifiable {
    case rtmp
    case srt

    var id: String { rawValue }

    var title: String {
        rawValue.uppercased()
    }
}
