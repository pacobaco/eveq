import SwiftUI

struct PairingView: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        NavigationStack {
            Form {
                Section("eveq server") {
                    TextField("https://live.example.com", text: $model.serverURL)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.URL)
                        .autocorrectionDisabled()
                    SecureField("Control token", text: $model.tokenInput)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                }
                Section {
                    Button("Pair") {
                        Task { await model.pair() }
                    }
                    .disabled(model.isBusy)
                } footer: {
                    Text("The control token is stored in Keychain. It is never written to logs or UserDefaults.")
                }
            }
            .navigationTitle("Pair eveq")
        }
    }
}

struct SettingsView: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        NavigationStack {
            Form {
                Section("Server") {
                    LabeledContent("URL", value: AppGroupStore.serverURL)
                    Button("Unpair", role: .destructive) {
                        model.unpair()
                    }
                }
                Section("Go Live") {
                    Stepper("Countdown: \(model.countdownSeconds)s", value: $model.countdownSeconds, in: 0...30)
                }
                Section("Field ingest") {
                    Picker("Protocol", selection: $model.streamProtocol) {
                        ForEach(StreamProtocolKind.allCases) { kind in
                            Text(kind.title).tag(kind)
                        }
                    }
                    TextField("rtmp://ingest.example.com/live", text: $model.ingestURL)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.URL)
                        .autocorrectionDisabled()
                    SecureField(KeychainStore.hasValue(.streamKey) ? "Stream key saved" : "Stream key", text: $model.streamKeyInput)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    Text("Ingest host: \(Redactor.publicIngestLabel(url: model.ingestURL))")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                    Button("Save stream settings") {
                        model.saveStreamSettings()
                    }
                    Button("Remove stream key", role: .destructive) {
                        model.clearStreamKey()
                    }
                }
                Section("Field") {
                    TextField("Optional location", text: $model.fieldLocation)
                }
            }
            .navigationTitle("Settings")
            .onDisappear {
                AppGroupStore.countdownSeconds = model.countdownSeconds
                AppGroupStore.fieldLocation = model.fieldLocation
            }
        }
    }
}
