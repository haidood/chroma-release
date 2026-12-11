import SwiftUI

enum ChromaThemeIOS {
    static let bgObsidian  = Color(red: 4/255, green: 5/255, blue: 7/255)
    static let bgChassis   = Color(red: 11/255, green: 13/255, blue: 18/255)
    static let bgPanel     = Color(red: 17/255, green: 20/255, blue: 27/255)
    static let bgWell      = Color(red: 6/255, green: 8/255, blue: 12/255)
    static let borderSteel = Color(red: 40/255, green: 46/255, blue: 58/255)
    static let borderLight = Color(red: 86/255, green: 96/255, blue: 115/255)
    static let platinum    = Color(red: 237/255, green: 242/255, blue: 248/255)
    static let titanium    = Color(red: 137/255, green: 147/255, blue: 164/255)
    static let muted       = Color(red: 76/255, green: 84/255, blue: 99/255)
    static let iceCyan     = Color(red: 214/255, green: 232/255, blue: 255/255)
}

@main
struct ChromaPocketApp: App {
    @StateObject private var engine = ChromaAudioEngine()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(engine)
                .preferredColorScheme(.dark)
        }
    }
}
