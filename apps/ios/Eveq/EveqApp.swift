import SwiftUI

@main
struct EveqApp: App {
    @StateObject private var model = AppModel()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(model)
                .preferredColorScheme(.dark)
                .onAppear {
                    PhoneSession.shared.activate()
                    model.bootstrap()
                }
        }
    }
}
