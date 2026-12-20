import Foundation

enum Redactor {
    /// Strip secrets from strings before they reach logs or UI diagnostics.
    static func redact(_ value: String, secrets: [String]) -> String {
        var output = value
        for secret in secrets where secret.count >= 4 {
            output = output.replacingOccurrences(of: secret, with: "••••")
        }
        if let url = URL(string: value), let host = url.host {
            let scheme = url.scheme ?? "rtmp"
            output = "\(scheme)://\(host)\(url.port.map { ":\($0)" } ?? "")/…"
        }
        return output
    }

    static func publicIngestLabel(url: String) -> String {
        guard let parsed = URL(string: url), let host = parsed.host else {
            return url.isEmpty ? "Not set" : "Configured"
        }
        let scheme = parsed.scheme ?? "rtmp"
        let port = parsed.port.map { ":\($0)" } ?? ""
        return "\(scheme)://\(host)\(port)"
    }
}
