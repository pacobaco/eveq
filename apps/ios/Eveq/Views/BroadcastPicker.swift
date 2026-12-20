import ReplayKit
import SwiftUI
import UIKit

enum BroadcastExtension {
    static let bundleIdentifier = "com.eveq.Eveq.broadcast"
}

/// System broadcast picker. iOS still requires the user to confirm in the picker.
struct BroadcastPicker: UIViewRepresentable {
    var preferredExtension: String = BroadcastExtension.bundleIdentifier
    var showsMicrophoneButton: Bool = true
    var autoStart: Bool = false

    func makeUIView(context: Context) -> RPSystemBroadcastPickerView {
        let picker = RPSystemBroadcastPickerView(frame: CGRect(x: 0, y: 0, width: 64, height: 64))
        picker.preferredExtension = preferredExtension
        picker.showsMicrophoneButton = showsMicrophoneButton
        picker.backgroundColor = .clear
        if let button = picker.subviews.compactMap({ $0 as? UIButton }).first {
            button.imageView?.tintColor = .white
        }
        return picker
    }

    func updateUIView(_ uiView: RPSystemBroadcastPickerView, context: Context) {
        uiView.preferredExtension = preferredExtension
        uiView.showsMicrophoneButton = showsMicrophoneButton
        if autoStart, !context.coordinator.didAutoStart {
            context.coordinator.didAutoStart = true
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) {
                Self.press(uiView)
            }
        }
    }

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    final class Coordinator {
        var didAutoStart = false
    }

    static func press(_ picker: RPSystemBroadcastPickerView) {
        picker.subviews.compactMap { $0 as? UIButton }.first?.sendActions(for: .touchUpInside)
    }
}
