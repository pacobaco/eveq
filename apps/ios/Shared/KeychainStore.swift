import Foundation
import Security

enum KeychainAccount: String {
    case controlToken = "eveq.control.token"
    case streamKey = "eveq.stream.key"
}

enum KeychainStore {
    static let service = "com.eveq.ios"
    static let accessGroupSuffix = "com.eveq.ios.shared"

    static func set(_ value: String, account: KeychainAccount) throws {
        let data = Data(value.utf8)
        try delete(account)
        var query = baseQuery(account)
        query[kSecValueData as String] = data
        query[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        let status = SecItemAdd(query as CFDictionary, nil)
        guard status == errSecSuccess else {
            throw KeychainError.unhandled(status)
        }
    }

    static func get(_ account: KeychainAccount) -> String? {
        var query = baseQuery(account)
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne
        var item: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &item)
        if status == errSecSuccess, let data = item as? Data {
            return String(data: data, encoding: .utf8)
        }
        // Unsigned simulator builds may not honor the access group. Retry without it.
        var fallback = baseQuery(account, includeAccessGroup: false)
        fallback[kSecReturnData as String] = true
        fallback[kSecMatchLimit as String] = kSecMatchLimitOne
        var fallbackItem: CFTypeRef?
        let fallbackStatus = SecItemCopyMatching(fallback as CFDictionary, &fallbackItem)
        guard fallbackStatus == errSecSuccess, let data = fallbackItem as? Data else {
            return nil
        }
        return String(data: data, encoding: .utf8)
    }

    static func delete(_ account: KeychainAccount) throws {
        let status = SecItemDelete(baseQuery(account) as CFDictionary)
        if status != errSecSuccess && status != errSecItemNotFound {
            let fallback = SecItemDelete(baseQuery(account, includeAccessGroup: false) as CFDictionary)
            if fallback != errSecSuccess && fallback != errSecItemNotFound {
                throw KeychainError.unhandled(status)
            }
        }
        _ = SecItemDelete(baseQuery(account, includeAccessGroup: false) as CFDictionary)
    }

    static func hasValue(_ account: KeychainAccount) -> Bool {
        guard let value = get(account) else { return false }
        return !value.isEmpty
    }

    private static func baseQuery(_ account: KeychainAccount, includeAccessGroup: Bool = true) -> [String: Any] {
        var query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account.rawValue,
        ]
        if includeAccessGroup, let group = resolvedAccessGroup() {
            query[kSecAttrAccessGroup as String] = group
        }
        return query
    }

    /// Team-prefixed access group so the app and broadcast extension share Keychain items.
    /// SecTask APIs are macOS-only, so the prefix comes from Info.plist.
    static func resolvedAccessGroup() -> String? {
        guard let raw = Bundle.main.object(forInfoDictionaryKey: "AppIdentifierPrefix") as? String else {
            return nil
        }
        let prefix = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !prefix.isEmpty, !prefix.contains("$") else {
            return nil
        }
        if prefix.hasSuffix(".") {
            return prefix + accessGroupSuffix
        }
        return prefix + "." + accessGroupSuffix
    }
}

enum KeychainError: LocalizedError {
    case unhandled(OSStatus)

    var errorDescription: String? {
        switch self {
        case .unhandled:
            return "Could not update the Keychain."
        }
    }
}
