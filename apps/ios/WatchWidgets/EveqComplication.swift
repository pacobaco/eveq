import SwiftUI
import WidgetKit

struct EveqStatusEntry: TimelineEntry {
    let date: Date
    let state: String
    let scene: String
}

struct EveqStatusProvider: TimelineProvider {
    func placeholder(in context: Context) -> EveqStatusEntry {
        EveqStatusEntry(date: Date(), state: "idle", scene: "")
    }

    func getSnapshot(in context: Context, completion: @escaping (EveqStatusEntry) -> Void) {
        completion(currentEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<EveqStatusEntry>) -> Void) {
        let entry = currentEntry()
        completion(Timeline(entries: [entry], policy: .after(Date().addingTimeInterval(60))))
    }

    private func currentEntry() -> EveqStatusEntry {
        let defaults = UserDefaults(suiteName: "group.com.eveq.ios") ?? .standard
        return EveqStatusEntry(
            date: Date(),
            state: defaults.string(forKey: "watch.state") ?? "idle",
            scene: defaults.string(forKey: "watch.scene") ?? ""
        )
    }
}

struct EveqStatusWidgetView: View {
    var entry: EveqStatusEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        switch family {
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                VStack(spacing: 1) {
                    Image(systemName: entry.state == "live" ? "dot.radiowaves.left.and.right" : "pause.circle")
                    Text(entry.state == "live" ? "LIVE" : "IDLE")
                        .font(.caption2)
                }
            }
        case .accessoryRectangular:
            VStack(alignment: .leading) {
                Text("eveq")
                    .font(.headline)
                Text(entry.state.uppercased())
                if !entry.scene.isEmpty {
                    Text(entry.scene)
                        .font(.caption2)
                }
            }
        case .accessoryInline:
            Text("eveq \(entry.state)")
        default:
            Text(entry.state.uppercased())
        }
    }
}

struct EveqStatusWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "EveqStatusWidget", provider: EveqStatusProvider()) { entry in
            EveqStatusWidgetView(entry: entry)
        }
        .configurationDisplayName("eveq Status")
        .description("Shows whether the paired eveq session is live.")
        .supportedFamilies([.accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

@main
struct EveqWatchWidgets: WidgetBundle {
    var body: some Widget {
        EveqStatusWidget()
    }
}
