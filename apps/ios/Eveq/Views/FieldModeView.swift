import SwiftUI

struct FieldModeView: View {
    @EnvironmentObject private var model: AppModel

    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Picker("Source", selection: $model.captureMode) {
                    ForEach(FieldCaptureMode.allCases) { mode in
                        Text(mode.title).tag(mode)
                    }
                }
                .pickerStyle(.segmented)
                .padding(.horizontal)

                if model.captureMode == .camera {
                    cameraPane
                } else {
                    screenPane
                }

                HStack(spacing: 12) {
                    Button(model.fieldActive ? "On Air" : "Go Live") {
                        model.goLiveField()
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(.red)
                    .disabled(model.isBusy || model.fieldActive)

                    Button("Stop") {
                        Task { await model.stopField() }
                    }
                    .buttonStyle(.bordered)
                    .disabled(model.isBusy)
                }
                .padding(.bottom)
            }
            .navigationTitle("Field")
            .task {
                if model.captureMode == .camera {
                    await model.camera.prepare()
                }
            }
            .onChange(of: model.captureMode) { mode in
                Task {
                    if mode == .camera {
                        await model.camera.prepare()
                    } else {
                        await model.camera.stopPublishing()
                        await model.camera.stopCapture()
                    }
                }
            }
        }
    }

    private var cameraPane: some View {
        ZStack(alignment: .bottomTrailing) {
            CameraPreview(streamer: model.camera)
                .background(Color.black)
                .clipShape(RoundedRectangle(cornerRadius: 16))
                .padding(.horizontal)
            Button {
                Task { await model.flipFieldCamera() }
            } label: {
                Image(systemName: "camera.rotate")
                    .padding(10)
                    .background(.ultraThinMaterial, in: Circle())
            }
            .padding(28)
        }
        .overlay(alignment: .topLeading) {
            Text("720p30 · adaptive bitrate")
                .font(.caption)
                .padding(8)
                .background(.ultraThinMaterial, in: Capsule())
                .padding(24)
        }
    }

    private var screenPane: some View {
        VStack(spacing: 16) {
            Text("Screen broadcast sends the full device screen plus microphone to the configured RTMP or SRT destination. The upload extension reads the stream key from Keychain.")
                .font(.footnote)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
            BroadcastPicker(
                autoStart: model.autoStartBroadcastPicker
            )
            .frame(width: 72, height: 72)
            Text(model.fieldActive ? "Broadcast requested or live" : "Tap the broadcast button, or use Control Center.")
                .font(.caption)
                .foregroundStyle(.secondary)
            Text("You can also start eveq Screen from Control Center → Screen Recording.")
                .font(.caption2)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .onAppear {
            model.showScreenPicker = true
        }
        .onDisappear {
            model.autoStartBroadcastPicker = false
        }
    }
}
