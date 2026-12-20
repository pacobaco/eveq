import Foundation

struct EveqAPIClient: Sendable {
    var serverURL: String
    var token: String

    init(serverURL: String = AppGroupStore.serverURL, token: String? = KeychainStore.get(.controlToken)) throws {
        let trimmed = serverURL.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { throw EveqAPIError.notPaired }
        guard let token, !token.isEmpty else { throw EveqAPIError.notPaired }
        self.serverURL = trimmed.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        self.token = token
    }

    func status() async throws -> ControlStatus {
        try await send(path: "/api/control/status", method: "GET", body: nil)
    }

    func goLive() async throws -> ControlStatus {
        try await send(path: "/api/control/go-live", method: "POST", body: [:])
    }

    func stop() async throws -> ControlStatus {
        try await send(path: "/api/control/stop", method: "POST", body: [:])
    }

    func saveReplay() async throws -> ControlStatus {
        try await send(path: "/api/control/save-replay", method: "POST", body: [:])
    }

    func switchCamera(scene: String? = nil) async throws -> ControlStatus {
        var body: [String: String] = [:]
        if let scene, !scene.isEmpty {
            body["scene"] = scene
        }
        return try await send(path: "/api/control/switch-camera", method: "POST", body: body)
    }

    func startField(location: String) async throws -> ControlStatus {
        try await send(
            path: "/api/control/field-live/start",
            method: "POST",
            body: ["location": location]
        )
    }

    func stopField() async throws -> ControlStatus {
        try await send(path: "/api/control/field-live/stop", method: "POST", body: [:])
    }

    private func send(path: String, method: String, body: [String: String]?) async throws -> ControlStatus {
        guard let url = URL(string: serverURL + path) else { throw EveqAPIError.invalidURL }
        var request = URLRequest(url: url)
        request.httpMethod = method
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.timeoutInterval = 20
        if method == "POST" {
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            let payload = body ?? [:]
            request.httpBody = try JSONSerialization.data(withJSONObject: payload, options: [])
        }

        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await URLSession.shared.data(for: request)
        } catch {
            throw EveqAPIError.transport(error.localizedDescription)
        }
        guard let http = response as? HTTPURLResponse else { throw EveqAPIError.decoding }
        if http.statusCode == 401 { throw EveqAPIError.unauthorized }
        if http.statusCode == 429 { throw EveqAPIError.rateLimited }

        let decoded = (try? JSONDecoder().decode(ControlStatus.self, from: data))
        if http.statusCode == 404 {
            if let decoded, let error = decoded.error, !error.isEmpty {
                throw EveqAPIError.http(404, error)
            }
            throw EveqAPIError.closed
        }
        if (200..<300).contains(http.statusCode) {
            guard let decoded else { throw EveqAPIError.decoding }
            AppGroupStore.saveStatus(decoded)
            return decoded
        }
        let message = decoded?.error ?? "Request failed (\(http.statusCode))."
        throw EveqAPIError.http(http.statusCode, message)
    }
}
