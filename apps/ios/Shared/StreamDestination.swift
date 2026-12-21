import Foundation

enum StreamDestination {
    /// Build the publish URL in memory. Callers must not log the result.
    static func publishURL() throws -> URL {
        let ingest = AppGroupStore.ingestURL.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !ingest.isEmpty, let base = URL(string: ingest), base.scheme != nil else {
            throw StreamDestinationError.missingIngest
        }
        let key = KeychainStore.get(.streamKey)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        switch AppGroupStore.streamProtocol {
        case .rtmp:
            return try rtmpURL(base: ingest, key: key)
        case .srt:
            return try srtURL(base: ingest, key: key)
        }
    }

    static func redactedPublishLabel() -> String {
        Redactor.publicIngestLabel(url: AppGroupStore.ingestURL)
    }

    private static func rtmpURL(base: String, key: String) throws -> URL {
        var trimmed = base
        while trimmed.hasSuffix("/") {
            trimmed.removeLast()
        }
        if key.isEmpty {
            guard let url = URL(string: trimmed) else { throw StreamDestinationError.invalidURL }
            return url
        }
        if trimmed.hasSuffix("/" + key) || trimmed.contains(key) && trimmed.contains("?") {
            guard let url = URL(string: trimmed) else { throw StreamDestinationError.invalidURL }
            return url
        }
        guard let url = URL(string: trimmed + "/" + key) else { throw StreamDestinationError.invalidURL }
        return url
    }

    private static func srtURL(base: String, key: String) throws -> URL {
        guard var components = URLComponents(string: base) else { throw StreamDestinationError.invalidURL }
        if !key.isEmpty {
            var items = components.queryItems ?? []
            let hasStreamID = items.contains { $0.name.lowercased() == "streamid" || $0.name.lowercased() == "stream" }
            if !hasStreamID {
                items.append(URLQueryItem(name: "streamid", value: key))
                components.queryItems = items
            }
        }
        guard let url = components.url else { throw StreamDestinationError.invalidURL }
        return url
    }
}

enum StreamDestinationError: LocalizedError {
    case missingIngest
    case invalidURL
    case missingKey

    var errorDescription: String? {
        switch self {
        case .missingIngest:
            return "Set the platform ingest URL before going live."
        case .invalidURL:
            return "The ingest URL is not valid."
        case .missingKey:
            return "Save the stream key in Keychain before going live."
        }
    }
}
