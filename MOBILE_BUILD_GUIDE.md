# دليل استخراج التطبيق بصيغة APK (Android Studio) و iOS (Xcode)

تم تجهيز المشروع باستخدام **Capacitor** مع مجلدَي `android/` و `ios/` جاهزين للبناء مباشرة.

## 1. تجهيز نسخة الويب ومزامنة الملفات (اختياري بعد أي تعديل)
بعد تحميل مجلد المشروع وفك الضغط، نفّذ الأوامر التالية في مجلد المشروع:

```bash
npm install
npm run cap:sync
```

## 2. استخراج ملف APK من Android Studio
1. افتح برنامج **Android Studio**.
2. اختر **Open** ثم حدد مجلد **`android`** الموجود داخل المشروع.
3. انتظر حتى ينتهي **Gradle Sync** من تحميل الاعتماديات.
4. من القائمة العلوية اختر:
   - **Build ← Build App Bundle(s) / APK(s) ← Build APK(s)**
5. بعد انتهاء البناء اضغط **locate** للحصول على ملف `app-debug.apk` الجاهز للتثبيت على الهواتف، أو استخدم **Build ← Generate Signed App Bundle / APK** لنسخة الإصدار النهائي (`release`).

## 3. استخراج نسخة iOS من Xcode (على نظام macOS)
1. تأكد من تثبيت **Xcode** و **CocoaPods**.
2. نفّذ داخل مجلد المشروع:
   ```bash
   cd ios/App && pod install
   ```
3. افتح ملف `ios/App/App.xcworkspace` في **Xcode**.
4. اختر حساب المطور (Signing & Capabilities) ثم **Product ← Archive** لتصدير ملف `.ipa` أو رفعه إلى App Store Connect / TestFlight.

## ملاحظة بخصوص تسجيل الدخول بجوجل (Firebase Auth)
أضف `localhost` (وهو مضاف افتراضيًا في Firebase Authentication) وتأكد من إضافة SHA-1 الخاص بمفتاح التوقيع في إعدادات مشروع Firebase إذا أردت ربط خدمات Google Play مستقبلاً.
