import SwiftUI

@main
struct EveqWatchApp: App {
    @StateObject private var model = WatchModel()

    var body: some Scene {
        WindowGroup {
            WatchRootView()
                .environmentObject(model)
                .onAppear { model.activate() }
        }
    }
}
