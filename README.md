# MIVO

نسخة ثابتة من MIVO جاهزة للنشر على GitHub Pages. لا تحتاج إلى Render أو Node.js أو Express.

## الملفات
- `index.html`: واجهة الموقع
- `style.css`: التصميم الأصلي
- `app.js`: وظائف الموقع والاتصال المباشر بـ Gemini
- `auth.js` و`firebase.js`: تسجيل الدخول وFirestore
- `translations.js`: العربية والإنجليزية

## إضافة مفتاح Gemini
1. افتح `app.js`.
2. في أعلى قسم إعدادات Gemini ابحث عن:
   `const GEMINI_API_KEY = "PASTE_YOUR_GEMINI_API_KEY_HERE";`
3. استبدل النص داخل علامتي الاقتباس بمفتاحك من Google AI Studio:
   https://aistudio.google.com/app/apikey
4. احفظ الملف قبل رفعه إلى GitHub.

**تحذير أمني:** المفتاح المضمّن في JavaScript المنشور سيكون مرئياً لكل زائر. لا تستخدم هذا الأسلوب لمفتاح حساس أو تطبيق عام. الأفضل في الإنتاج استخدام خادم وسيط يحفظ المفتاح في متغيرات بيئة، مع تحديد الحصص وقيود المفتاح.

## نشر GitHub Pages
1. أنشئ مستودعاً على GitHub.
2. ارفع الملفات الستة: `index.html`, `style.css`, `app.js`, `auth.js`, `firebase.js`, `translations.js`.
3. افتح Settings ثم Pages.
4. في Build and deployment اختر Deploy from a branch.
5. اختر `main` والمجلد `/ (root)` ثم Save.
6. انتظر رابط الموقع الذي يظهر في صفحة Pages.

## إعداد Firebase
في Firebase Console:
- فعّل Email/Password ضمن Authentication > Sign-in method.
- أضف نطاق GitHub Pages إلى Authentication > Settings > Authorized domains.
- اضبط Firestore Security Rules بحيث لا يستطيع المستخدم قراءة أو تعديل إلا مستنداته ضمن `users/{uid}`.

## ملاحظات
- لا ترفع `server.js` أو `package.json` الخاص بخادم Render؛ GitHub Pages لا يشغّل خوادم Node.
- إذا كان المفتاح قد نُشر سابقاً بشكل علني، أنشئ مفتاحاً جديداً وألغِ القديم.
