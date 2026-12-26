# Chroma Pocket iOS v0.2.0: Zero-Fee Distribution Guide

Distribute Chroma Pocket to friends on iPhone & iPad **without paying the annual Apple Developer Program fee**:

## Option A: Instant Zero-Fee iPhone Home-Screen App (PWA)
1. Open `https://haidood.github.io/chroma-release/pocket/` in **Safari** on any iPhone/iPad.
2. Tap **Share** -> **Add to Home Screen**.
3. Launches fullscreen with matte-obsidian crystalline icon and offline Service Worker caching.

## Option B: Native `.ipa` Sideload (AltStore / SideStore / Sideloadly, Free Apple ID)
1. GitHub Actions workflow `.github/workflows/build_ios_pocket.yml` compiles `ChromaPocket_v0.2.0_iOS_unsigned.ipa` automatically on `macos-latest`.
2. Download the artifact `.ipa` from GitHub Actions and install via **AltStore**, **SideStore**, or **Sideloadly** with any standard free Apple ID (good for up to 3 devices per free account).

## Option C: Direct USB Install from Xcode (Free Personal Team)
1. On a Mac with Xcode 15+: `brew install xcodegen && xcodegen generate`.
2. Open `ChromaPocket.xcodeproj`, select your free Personal Team under **Signing & Capabilities**, connect iPhone via USB, and hit **Run**.
