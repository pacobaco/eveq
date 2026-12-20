import SwiftUI

struct ControlPanelView: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    statusCard
                    VStack(spacing: 12) {
                        Button {
                            model.goLiveStudio()
                        } label: {
                            Label("Go Live", systemImage: "record.circle")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(.red)
                        .disabled(model.isBusy)

                        Button {
                            Task { await model.stopStudio() }
                        } label: {
                            Label("Stop", systemImage: "stop.fill")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                        .disabled(model.isBusy)

                        Button {
                            Task { await model.switchCameraStudio() }
                        } label: {
                            Label("Switch Camera", systemImage: "camera.rotate")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                        .disabled(model.isBusy)

                        Button {
                            Task { await model.saveReplay() }
                        } label: {
                            Label("Save Replay", systemImage: "film")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                        .disabled(model.isBusy)
                    }
                    Text("Studio controls talk to /api/control on the paired eveq host. The stream PC still runs eveq-bridge and OBS.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
                .padding()
            }
            .navigationTitle("eveq")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button {
                        Task { await model.refreshStatus() }
                    } label: {
                        Image(systemName: "arrow.clockwise")
                    }
                }
            }
        }
    }

    private var statusCard: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Status")
                .font(.caption)
                .foregroundStyle(.secondary)
            Text(model.status.state.rawValue.uppercased())
                .font(.largeTitle.weight(.semibold))
            if !model.status.scene.isEmpty {
                Text(model.status.scene)
                    .foregroundStyle(.secondary)
            }
            if model.status.mode == "field" {
                Text("Field session")
                    .font(.footnote)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 16))
    }
}
