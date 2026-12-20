import SwiftUI

struct WatchRootView: View {
    @EnvironmentObject private var model: WatchModel

    var body: some View {
        if model.isPaired {
            VStack(spacing: 10) {
                Text(model.state.uppercased())
                    .font(.headline)
                if !model.scene.isEmpty {
                    Text(model.scene)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }
                Button("Go Live") { model.goLive() }
                    .tint(.red)
                    .disabled(model.isBusy)
                Button("Stop") { model.stop() }
                    .disabled(model.isBusy)
                if !model.message.isEmpty {
                    Text(model.message)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }
            }
        } else {
            ScrollView {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Pair eveq")
                        .font(.headline)
                    TextField("https://live.example.com", text: $model.serverURL)
                    SecureField("Control token", text: $model.tokenInput)
                    Button("Pair") { model.pair() }
                    if !model.message.isEmpty {
                        Text(model.message)
                            .font(.caption2)
                    }
                }
            }
        }
    }
}
