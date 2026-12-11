import SwiftUI

struct RotaryKnobView: View {
    let label: String
    @Binding var value: Float
    var defaultVal: Float = 0.5
    var accent: Color = ChromaThemeIOS.platinum
    var formatter: (Float) -> String = { "\(Int($0 * 100))%" }

    @State private var dragStartVal: Float = 0
    @State private var isDragging = false

    var body: some View {
        VStack(spacing: 2) {
            ZStack {
                Circle()
                    .trim(from: 0.125, to: 0.875)
                    .stroke(Color(red: 31/255, green: 36/255, blue: 46/255), style: StrokeStyle(lineWidth: 2.3, lineCap: .round))
                    .rotationEffect(.degrees(90))
                    .frame(width: 38, height: 38)

                Circle()
                    .trim(from: 0.125, to: 0.125 + CGFloat(value) * 0.75)
                    .stroke(accent, style: StrokeStyle(lineWidth: 2.3, lineCap: .round))
                    .rotationEffect(.degrees(90))
                    .frame(width: 38, height: 38)

                Circle()
                    .fill(RadialGradient(colors: [Color(red: 35/255, green: 40/255, blue: 51/255), ChromaThemeIOS.bgObsidian],
                                         center: .topLeading, startRadius: 2, endRadius: 20))
                    .frame(width: 29, height: 29)
                    .overlay(Circle().stroke(isDragging ? Color.white : ChromaThemeIOS.borderLight, lineWidth: 1))

                Rectangle()
                    .fill(ChromaThemeIOS.platinum)
                    .frame(width: 2, height: 10)
                    .offset(y: -7)
                    .rotationEffect(.degrees(-135 + Double(value) * 270))
            }
            .frame(height: 41)
            .contentShape(Rectangle())
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { g in
                        if !isDragging {
                            isDragging = true
                            dragStartVal = value
                        }
                        let delta = Float(-g.translation.height / 100.0)
                        value = min(1.0, max(0.0, dragStartVal + delta))
                    }
                    .onEnded { _ in isDragging = false }
            )
            .onTapGesture(count: 2) {
                value = defaultVal
            }

            Text(label)
                .font(.system(size: 8.0, weight: .bold, design: .monospaced))
                .foregroundColor(ChromaThemeIOS.titanium)
                .lineLimit(1)
            Text(formatter(value))
                .font(.system(size: 8.0, weight: .bold, design: .monospaced))
                .foregroundColor(ChromaThemeIOS.platinum)
                .lineLimit(1)
        }
        .frame(maxWidth: .infinity)
    }
}
