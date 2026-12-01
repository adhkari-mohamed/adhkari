# Adhkari | أذكاري

A free, offline-first app for the morning and evening adhkar, a daily wird, and a salawat counter. Arabic, right-to-left, no ads, no accounts, no tracking. Built as sadaqa jariya.

**أذكاري**: تطبيق مجاني يعمل بدون إنترنت لأذكار الصباح والمساء، وورد يومي، وعدّاد للصلاة على النبي ﷺ. بدون إعلانات وبدون حسابات وبدون تتبع. صدقة جارية.

- Live web app: https://adhkari-mohamed.github.io/
- Android APK: [latest release](https://github.com/adhkari-mohamed/adhkari/releases/latest) (debug-signed, see Known limits)

<p align="center">
  <img src="https://github.com/adhkari-mohamed/adhkari/releases/download/v1.0.0/screenshot-adhkar.png" width="260" alt="Morning adhkar with tap counter">
  <img src="https://github.com/adhkari-mohamed/adhkari/releases/download/v1.0.0/screenshot-wird.png" width="260" alt="Daily wird">
  <img src="https://github.com/adhkari-mohamed/adhkari/releases/download/v1.0.0/screenshot-salawat.png" width="260" alt="Salawat tab">
</p>

## Features

- **الأذكار**: morning and evening adhkar with a tap counter per dhikr, auto-reset every day.
- **وردي**: a daily wird with your own custom adhkar and counts.
- **الصلاة على النبي**: a salawat counter.
- **تذكير الأذكار**: daily morning and evening reminders (Android app only, see limits below).
- Works offline. All progress is stored on the device (`localStorage`). Nothing is sent anywhere.

## About the texts

Texts reviewed by the author against established sources; corrections welcome via Issues. This is the author's own review, not a scholarly review or endorsement. Each dhikr carries a source note (Quran, Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami' at-Tirmidhi, as compiled in Hisn al-Muslim). If you find a mistake in a text, diacritic, count or source, please open an issue with the correction template and include a reference. Corrections are welcome and will be checked against the cited source.

## Known limits

- Reminders use native Android notifications. iOS Safari does not allow scheduled notifications for a plain web app, so on iPhone the reminder tab only shows a note.
- The APK in Releases is **debug-signed**, not signed for the Play Store. Android will ask to allow installs from unknown sources and Play Protect may warn about an unscanned app.
- Not published on Google Play.
- Reminder times and counters are basic. See [open issues](https://github.com/adhkari-mohamed/adhkari/issues) for what is missing.

## Project layout

```
www/                    the app (plain HTML, CSS, JavaScript, no build step)
  index.html            page and styles
  app.js                views, counters, reminders logic
  data.js               adhkar texts and sources
  manifest.webmanifest  PWA manifest
  sw.js                 service worker for offline use
capacitor.config.json   Capacitor config for the Android wrapper
package.json            Capacitor dependencies
```

## Run it

The web app needs no build. Serve the `www` folder with any static server:

```sh
cd www
python3 -m http.server 8080
# open http://localhost:8080
```

## Build the Android app

Requires Node.js, JDK 17 and the Android SDK.

```sh
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

The `android/` folder is generated and ignored by git. Reminders use `@capacitor/local-notifications`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Text corrections with a source are the most useful contribution.

## License

[MIT](LICENSE). Free to use, copy and modify.
