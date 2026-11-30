
import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// عناصر الحساب
const authScreen = document.getElementById("authScreen");
const appScreen = document.getElementById("appScreen");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const logoutBtn = document.getElementById("logoutBtn");
const forgotPassword = document.getElementById("forgotPassword");

// رسالة التنبيه
function showAuthMessage(message) {
  const toast = document.getElementById("toast");

  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// تبديل واجهة الدخول والتسجيل
function showLogin() {
  loginForm.hidden = false;
  registerForm.hidden = true;

  loginTab.classList.add("active");
  registerTab.classList.remove("active");
}

function showRegister() {
  loginForm.hidden = true;
  registerForm.hidden = false;

  loginTab.classList.remove("active");
  registerTab.classList.add("active");
}

loginTab.addEventListener("click", showLogin);
registerTab.addEventListener("click", showRegister);

// إنشاء حساب جديد
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;

  if (!name || !email || !password) {
    showAuthMessage("يرجى ملء جميع الحقول.");
    return;
  }

  if (password.length < 6) {
    showAuthMessage("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
    return;
  }

  const submitBtn = registerForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = "جارٍ إنشاء الحساب...";

  try {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name
    });

    await setDoc(doc(db, "users", result.user.uid), {
      uid: result.user.uid,
      name: name,
      email: email,
      language: "ar",
      theme: "dark",
      createdAt: serverTimestamp()
    });

    registerForm.reset();
    showAuthMessage("تم إنشاء حسابك بنجاح ❤️");

  } catch (error) {
    console.error("Registration error:", error);
    showAuthMessage(getErrorMessage(error.code));

  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "إنشاء حساب";
  }
});

// تسجيل الدخول
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    showAuthMessage("أدخل البريد الإلكتروني وكلمة المرور.");
    return;
  }

  const submitBtn = loginForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = "جارٍ تسجيل الدخول...";

  try {
    await signInWithEmailAndPassword(auth, email, password);

    loginForm.reset();
    showAuthMessage("تم تسجيل الدخول بنجاح.");

  } catch (error) {
    console.error("Login error:", error);
    showAuthMessage(getErrorMessage(error.code));

  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "تسجيل الدخول";
  }
});

// استعادة كلمة المرور
forgotPassword.addEventListener("click", async () => {
  const email = document.getElementById("loginEmail").value.trim();

  if (!email) {
    showAuthMessage("أدخل بريدك الإلكتروني أولاً.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    showAuthMessage("تم إرسال رابط استعادة كلمة المرور إلى بريدك.");

  } catch (error) {
    console.error("Password reset error:", error);
    showAuthMessage(getErrorMessage(error.code));
  }
});

// تسجيل الخروج
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
    showAuthMessage("تم تسجيل الخروج.");

  } catch (error) {
    console.error(error);
    showAuthMessage("تعذر تسجيل الخروج.");
  }
});

// مراقبة حالة الحساب
export function initAuth(onUserChanged) {
  return onAuthStateChanged(auth, async (user) => {

    if (user) {
      authScreen.hidden = true;
      appScreen.hidden = false;

      const userName = user.displayName || "MIVO User";

      document.getElementById("userName").textContent = userName;
      document.getElementById("userEmail").textContent = user.email || "";
      document.getElementById("userAvatar").textContent =
        userName.charAt(0).toUpperCase();

      document.getElementById("welcomeName").textContent = userName;

      try {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          name: userName,
          email: user.email,
          lastLogin: serverTimestamp()
        }, { merge: true });

      } catch (error) {
        console.error("Profile save error:", error);
      }

    } else {
      authScreen.hidden = false;
      appScreen.hidden = true;
    }

    if (typeof onUserChanged === "function") {
      onUserChanged(user);
    }
  });
}

// رسائل أخطاء Firebase
function getErrorMessage(code) {
  const messages = {
    "auth/email-already-in-use": "هذا البريد مسجل بالفعل.",
    "auth/invalid-email": "البريد الإلكتروني غير صحيح.",
    "auth/weak-password": "كلمة المرور ضعيفة.",
    "auth/user-not-found": "الحساب غير موجود.",
    "auth/wrong-password": "كلمة المرور غير صحيحة.",
    "auth/invalid-credential": "البريد أو كلمة المرور غير صحيحة.",
    "auth/too-many-requests": "محاولات كثيرة، حاول لاحقاً.",
    "auth/network-request-failed": "تحقق من اتصال الإنترنت.",
    "auth/operation-not-allowed": "تسجيل البريد غير مفعل في Firebase."
  };

  return messages[code] || "حدث خطأ، حاول مرة أخرى.";
}
