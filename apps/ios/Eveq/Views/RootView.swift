import SwiftUI

struct RootView: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        Group {
            if model.isPaired {
                TabView(selection: $model.selectedTab) {
                    ControlPanelView()
                        .tabItem { Label("Control", systemImage: "dot.radiowaves.left.and.right") }
                        .tag(AppModel.RootTab.control)
                    FieldModeView()
                        .tabItem { Label("Field", systemImage: "video") }
                        .tag(AppModel.RootTab.field)
                    SettingsView()
                        .tabItem { Label("Settings", systemImage: "gearshape") }
                        .tag(AppModel.RootTab.settings)
                }
            } else {
                PairingView()
            }
        }
        .overlay {
            if let remaining = model.countdownRemaining {
                CountdownOverlay(remaining: remaining)
            }
        }
        .overlay(alignment: .top) {
            if let banner = model.banner {
                Text(banner)
                    .font(.footnote)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(.ultraThinMaterial, in: Capsule())
                    .padding(.top, 8)
                    .onTapGesture { model.banner = nil }
            }
        }
        .onChange(of: model.captureMode) { mode in
            AppGroupStore.fieldCaptureMode = mode
        }
    }
}

struct CountdownOverlay: View {
    let remaining: Int

    var body: some View {
        ZStack {
            Color.black.opacity(0.72).ignoresSafeArea()
            VStack(spacing: 12) {
                Text("Going live")
                    .font(.headline)
                    .foregroundStyle(.secondary)
                Text("\(remaining)")
                    .font(.system(size: 88, weight: .bold, design: .rounded))
            }
        }
        .accessibilityLabel("Going live in \(remaining)")
    }
}
