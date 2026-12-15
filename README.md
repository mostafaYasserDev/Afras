# لوحة تحكم أفراس الإدارية (Firebase + Cloudflare Pages)

لوحة تحكم تعليمية مبنية بـ **Next.js (Static Export)** ومربوطة بـ **Firebase (خطة Spark المجانية 100%)** ومهيأة للنشر على **Cloudflare Pages (مجاني 100%)**.

## 1. إعداد Firebase (خطة Spark المجانية بدون بطاقة ائتمان)
1. أنشئ مشروعاً جديداً في [Firebase Console](https://console.firebase.google.com/).
2. من **Authentication -> Sign-in method** فعّل **Email/Password**.
3. من **Firestore Database** أنشئ قاعدة البيانات (Production mode).
4. انسخ محتوى ملف [`firestore.rules`](./firestore.rules) إلى تبويب **Rules** في Firestore واضغط **Publish**.
5. من **Project Settings -> Your apps** أضف تطبيق Web وانسخ القيم إلى `.env.local` (بناءً على [`.env.local.example`](./.env.local.example)).
6. **إنشاء أول مشرف مفعّل**:
   - أنشئ حساباً من صفحة `/auth/sign-up` (أو من Firebase Authentication).
   - من **Firestore Database** افتح مجموعة `admin_users`، ابحث عن الوثيقة الخاصة بـ `uid` المستخدم وعدّل:
     - `is_active`: `true`
     - `role`: `"admin"`
   - بعد ذلك يمكنك تفعيل أي مشرفين جدد مباشرة من صفحة **إدارة المشرفين** داخل لوحة التحكم (`/dashboard/admins`).

## 2. التشغيل المحلي
```bash
npm install
npm run dev
```

## 3. النشر على Cloudflare Pages (مجاني 100%)
1. اربط مستودع Git بـ **Cloudflare Pages**.
2. إعدادات البناء:
   - **Framework preset**: `Next.js (Static HTML Export)`
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
3. أضف متغيرات البيئة `NEXT_PUBLIC_FIREBASE_*` في **Settings -> Environment variables**.
