
export const translations = {
  ar: {
    welcome: "عالمك الرقمي في مكان واحد",
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    name: "الاسم",
    forgot: "نسيت كلمة المرور؟",

    menu: "القائمة الرئيسية",
    home: "الرئيسية",
    ai: "المساعد الذكي",
    notes: "الملاحظات",
    tasks: "المهام والمواعيد",
    translate: "الترجمة الذكية",
    calculator: "الآلة الحاسبة",
    goals: "الأهداف والإنجازات",
    grammar: "الإعراب الذكي",

    dashboard: "مساحة عملك",
    hello: "مرحباً بك",
    homeDesc: "كل أدواتك في مكان واحد.",
    services: "خدمات MIVO",

    aiDesc: "اسأل وحلل واكتب",
    notesDesc: "احفظ أفكارك",
    tasksDesc: "نظم وقتك",
    translateDesc: "ترجم النصوص",
    calculatorDesc: "احسب بسهولة",
    goalsDesc: "تابع أهدافك",
    grammarDesc: "أعرب الجمل العربية",

    send: "إرسال",
    save: "حفظ",
    add: "إضافة",
    logout: "تسجيل الخروج",

    schoolYear: "السنة الدراسية",
    parse: "إعراب الجملة",
    translateBtn: "ترجمة"
  },

  en: {
    welcome: "Your digital world in one place",
    login: "Log In",
    register: "Create Account",
    email: "Email Address",
    password: "Password",
    name: "Name",
    forgot: "Forgot password?",

    menu: "MAIN MENU",
    home: "Home",
    ai: "AI Assistant",
    notes: "Notes",
    tasks: "Tasks & Schedule",
    translate: "AI Translation",
    calculator: "Calculator",
    goals: "Goals & Achievements",
    grammar: "Arabic Grammar",

    dashboard: "Your Workspace",
    hello: "Welcome",
    homeDesc: "All your tools in one place.",
    services: "MIVO Services",

    aiDesc: "Ask, analyze and write",
    notesDesc: "Save your ideas",
    tasksDesc: "Organize your time",
    translateDesc: "Translate texts",
    calculatorDesc: "Calculate easily",
    goalsDesc: "Track your goals",
    grammarDesc: "Analyze Arabic sentences",

    send: "Send",
    save: "Save",
    add: "Add",
    logout: "Log Out",

    schoolYear: "School Year",
    parse: "Analyze Sentence",
    translateBtn: "Translate"
  }
};

let currentLanguage = localStorage.getItem("mivo-language") || "ar";

export function getCurrentLanguage() {
  return currentLanguage;
}

export function applyLanguage(language = currentLanguage) {
  currentLanguage = language === "en" ? "en" : "ar";

  localStorage.setItem("mivo-language", currentLanguage);

  document.documentElement.lang = currentLanguage;
  document.documentElement.dir =
    currentLanguage === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    const value = translations[currentLanguage][key];

    if (value) {
      element.textContent = value;
    }
  });

  const languageButton = document.getElementById("languageToggle");
  const authLanguageButton = document.getElementById("authLanguage");

  if (languageButton) {
    languageButton.textContent =
      currentLanguage === "ar" ? "EN" : "ع";
  }

  if (authLanguageButton) {
    authLanguageButton.textContent =
      currentLanguage === "ar" ? "English" : "العربية";
  }

  return currentLanguage;
}

export function toggleLanguage() {
  const nextLanguage = currentLanguage === "ar" ? "en" : "ar";
  applyLanguage(nextLanguage);
  return nextLanguage;
}
