# DeenODunya — Future Native iPhone App & Widgets Roadmap

When we convert **DeenODunya** from a Cloudflare Pages web app into a native SwiftUI iPhone app (`deenodunya-ios`), include these **Lock Screen & Home Screen Widgets** (via `WidgetKit` + `ActivityKit`):

## 1. Lock Screen Widgets (AccessoryCircular / AccessoryRectangular)
- **Next Prayer Countdown (Rectangular):** Displays next prayer name (e.g. `Maghrib`), exact time (`5:30 PM`), and live countdown (`in 42m`) right under the Lock Screen clock.
- **Ramadan Suhoor / Iftar Ring (Circular):** Shows fasting progress ring from Fajr to Maghrib during Ramadan, or days remaining to Ramadan outside Ramadan.
- **Qiblah Bearing Quick Shortcut (Circular):** 1-tap launch straight into the live Qiblah compass.

## 2. Home Screen Widgets (Small / Medium / Large)
- **Small Widget — Next Prayer & Hijri Date:** Bold emerald-and-gold card with Hijri date, next prayer time, and countdown.
- **Medium Widget — Today's 5 Daily Prayers:** Clean horizontal strip of Fajr, Dhuhr, Asr, Maghrib, and Isha with the upcoming prayer highlighted in vivid emerald, plus today's Suhoor & Iftar row during Ramadan.
- **Medium / Large Widget — Daily Ayah or Authentic Hadith:** Rotating daily verse (Uthmani Arabic + M.A.S. Abdel Haleem / Dr. Mustafa Khattab translation) or Hadith of the Day from 40 Nawawi / Sahih al-Bukhari.
- **Interactive Dhikr Widget (iOS 17+ `AppIntent`):** Tap directly on the Home Screen to count Morning/Evening Adhkar (`Subḥānallāh 33/33`) without opening the app.

## 3. Dynamic Island & Lock Screen Live Activities
- **Ramadan Iftar / Suhoor Live Activity:** Pin a live fasting countdown to the Dynamic Island showing time remaining until Maghrib (Iftar) or Fajr (Suhoor cutoff).
- **Local Azan Prayer Notifications:** Scheduled on-device `UNUserNotificationCenter` reminders for each daily prayer (works 100% offline with zero push server needed!).
