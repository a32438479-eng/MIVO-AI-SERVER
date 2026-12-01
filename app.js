import { initAuth } from "./auth.js";
import { db } from "./firebase.js";
import { applyLanguage, toggleLanguage } from "./translations.js";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ==============================
// العناصر العامة
// ==============================

const $ = id => document.getElementById(id);

let currentUser = null;
let calcExpression = "";

let currentPage = "home";
let pageHistory = [];

// ==============================
// التنبيهات
// ==============================

function toast(message) {
  const box = $("toast");

  if (!box) return;

  box.textContent = message;
  box.classList.add("show");

  setTimeout(() => {
    box.classList.remove("show");
  }, 3000);
}

// ==============================
// اللغة
// ==============================

applyLanguage();

$("languageToggle")?.addEventListener("click", toggleLanguage);
$("authLanguage")?.addEventListener("click", toggleLanguage);

// ==============================
// الوضع المظلم والفاتح
// ==============================

function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");

  localStorage.setItem("mivo-theme", theme);

  const icon = theme === "light" ? "🌙" : "☀️";

  if ($("themeToggle")) {
    $("themeToggle").textContent = icon;
  }

  if ($("authTheme")) {
    $("authTheme").textContent = icon;
  }
}

function toggleTheme() {
  const next = document.body.classList.contains("light")
    ? "dark"
    : "light";

  applyTheme(next);
}

applyTheme(localStorage.getItem("mivo-theme") || "dark");

$("themeToggle")?.addEventListener("click", toggleTheme);
$("authTheme")?.addEventListener("click", toggleTheme);

// ==============================
// التنقل بين الأقسام
// ==============================

function openPage(page, fromBack = false) {
  const target = $("page-" + page);

  if (!target) {
    console.warn("الصفحة غير موجودة:", page);
    return;
  }

  if (!fromBack && page !== currentPage) {
    pageHistory.push(currentPage);
  }

  currentPage = page;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  target.classList.add("active");

  $("sidebar")?.classList.remove("open");

  const backButton = $("backButton");

  if (backButton) {
    backButton.style.display =
      page === "home" ? "none" : "inline-flex";
  }
}

// الرجوع إلى القسم السابق

function goBack() {
  if (pageHistory.length > 0) {
    const previousPage = pageHistory.pop();

    openPage(previousPage, true);
  } else {
    pageHistory = [];
    openPage("home", true);
  }
}

// ربط أزرار التنقل

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    openPage(button.dataset.page);
  });
});

// زر الرجوع

$("backButton")?.addEventListener("click", goBack);

// القائمة الجانبية

$("menuToggle")?.addEventListener("click", () => {
  $("sidebar")?.classList.toggle("open");
});

// ==============================
// قاعدة بيانات المستخدم
// ==============================

function userCollection(name) {
  if (!currentUser) {
    throw new Error("يجب تسجيل الدخول أولاً");
  }

  return collection(db, "users", currentUser.uid, name);
}

function userDocument(name, id) {
  if (!currentUser) {
    throw new Error("يجب تسجيل الدخول أولاً");
  }

  return doc(db, "users", currentUser.uid, name, id);
}

// ==============================
// إنشاء عنصر في القائمة
// ==============================

function createItem(
  title,
  description,
  id,
  onDelete,
  completed = false
) {
  const box = document.createElement("div");
  box.className = "list-item";

  const content = document.createElement("div");

  const heading = document.createElement("strong");
  heading.textContent = title || "";

  const detail = document.createElement("p");
  detail.textContent = description || "";

  if (completed) {
    heading.style.textDecoration = "line-through";
    heading.style.opacity = ".55";
  }

  content.append(heading, detail);

  const actions = document.createElement("div");

  actions.style.display = "flex";
  actions.style.gap = "8px";
  actions.style.marginTop = "10px";

  const deleteButton = document.createElement("button");

  deleteButton.textContent = "حذف";
  deleteButton.className = "logout-btn";
  deleteButton.style.width = "auto";
  deleteButton.style.padding = "8px 14px";

  deleteButton.addEventListener("click", onDelete);

  actions.append(deleteButton);
  box.append(content, actions);

  return box;
}

// ==============================
// تحميل الملاحظات
// ==============================

async function loadNotes() {
  const list = $("notesList");

  if (!list || !currentUser) return;

  list.replaceChildren();

  try {
    const snapshot = await getDocs(userCollection("notes"));

    snapshot.forEach(item => {
      const data = item.data();

      list.appendChild(
        createItem(
          data.title,
          data.content,
          item.id,
          async () => {
            try {
              await deleteDoc(userDocument("notes", item.id));

              toast("تم حذف الملاحظة");
              loadNotes();
            } catch (error) {
              console.error(error);
              toast("تعذر حذف الملاحظة");
            }
          }
        )
      );
    });
  } catch (error) {
    console.error(error);
    toast("تعذر تحميل الملاحظات");
  }
}

// حفظ الملاحظات

$("saveNote")?.addEventListener("click", async () => {
  const title = $("noteTitle")?.value.trim();
  const content = $("noteContent")?.value.trim();

  if (!title || !content) {
    toast("اكتب عنوان الملاحظة ومحتواها");
    return;
  }

  try {
    await addDoc(userCollection("notes"), {
      title,
      content,
      createdAt: serverTimestamp()
    });

    $("noteTitle").value = "";
    $("noteContent").value = "";

    toast("تم حفظ الملاحظة بنجاح");

    await loadNotes();
  } catch (error) {
    console.error(error);
    toast("تعذر حفظ الملاحظة");
  }
});

// ==============================
// تحميل المهام
// ==============================

async function loadTasks() {
  const list = $("tasksList");

  if (!list || !currentUser) return;

  list.replaceChildren();

  try {
    const snapshot = await getDocs(userCollection("tasks"));

    snapshot.forEach(item => {
      const data = item.data();

      const detail = data.date
        ? new Date(data.date).toLocaleString()
        : "";

      const box = createItem(
        data.title,
        detail,
        item.id,
        async () => {
          try {
            await deleteDoc(userDocument("tasks", item.id));

            toast("تم حذف المهمة");
            loadTasks();
          } catch (error) {
            console.error(error);
            toast("تعذر حذف المهمة");
          }
        },
        data.completed
      );

      const action = document.createElement("button");

      action.textContent = data.completed
        ? "إلغاء الإنجاز"
        : "تم الإنجاز";

      action.className = "primary-btn";
      action.style.width = "auto";
      action.style.padding = "8px 14px";

      action.addEventListener("click", async () => {
        try {
          await updateDoc(userDocument("tasks", item.id), {
            completed: !data.completed
          });

          await loadTasks();
        } catch (error) {
          console.error(error);
          toast("تعذر تحديث المهمة");
        }
      });

      box.querySelector("div:last-child").append(action);

      list.appendChild(box);
    });
  } catch (error) {
    console.error(error);
    toast("تعذر تحميل المهام");
  }
}

// إضافة مهمة

$("addTask")?.addEventListener("click", async () => {
  const title = $("taskTitle")?.value.trim();
  const date = $("taskDate")?.value;

  if (!title) {
    toast("اكتب اسم المهمة");
    return;
  }

  try {
    await addDoc(userCollection("tasks"), {
      title,
      date,
      completed: false,
      createdAt: serverTimestamp()
    });

    $("taskTitle").value = "";
    $("taskDate").value = "";

    toast("تمت إضافة المهمة");

    await loadTasks();
  } catch (error) {
    console.error(error);
    toast("تعذر إضافة المهمة");
  }
});

// ==============================
// تحميل الأهداف
// ==============================

async function loadGoals() {
  const list = $("goalsList");

  if (!list || !currentUser) return;

  list.replaceChildren();

  try {
    const snapshot = await getDocs(userCollection("goals"));

    snapshot.forEach(item => {
      const data = item.data();

      const box = createItem(
        data.title,
        data.completed ? "تم تحقيق الهدف" : "قيد الإنجاز",
        item.id,
        async () => {
          try {
            await deleteDoc(userDocument("goals", item.id));

            toast("تم حذف الهدف");
            loadGoals();
          } catch (error) {
            console.error(error);
            toast("تعذر حذف الهدف");
          }
        },
        data.completed
      );

      const button = document.createElement("button");

      button.className = "primary-btn";
      button.style.width = "auto";
      button.style.padding = "8px 14px";

      button.textContent = data.completed
        ? "غير مكتمل"
        : "تحقق الهدف";

      button.addEventListener("click", async () => {
        try {
          await updateDoc(userDocument("goals", item.id), {
            completed: !data.completed
          });

          await loadGoals();
        } catch (error) {
          console.error(error);
          toast("تعذر تحديث الهدف");
        }
      });

      box.querySelector("div:last-child").append(button);

      list.appendChild(box);
    });
  } catch (error) {
    console.error(error);
    toast("تعذر تحميل الأهداف");
  }
}

// إضافة هدف

$("addGoal")?.addEventListener("click", async () => {
  const title = $("goalTitle")?.value.trim();

  if (!title) {
    toast("اكتب هدفك أولاً");
    return;
  }

  try {
    await addDoc(userCollection("goals"), {
      title,
      completed: false,
      createdAt: serverTimestamp()
    });

    $("goalTitle").value = "";

    toast("تمت إضافة الهدف");

    await loadGoals();
  } catch (error) {
    console.error(error);
    toast("تعذر إضافة الهدف");
  }
});

// ==============================
// الآلة الحاسبة
// ==============================

$("calcButtons")?.addEventListener("click", event => {
  const button = event.target.closest("button[data-calc]");

  if (!button) return;

  const value = button.dataset.calc;

  if (value === "clear") {
    calcExpression = "";
  } else if (value === "delete") {
    calcExpression = calcExpression.slice(0, -1);
  } else if (value === "=") {
    try {
      if (
        !calcExpression ||
        !/^[0-9+\-*/().% ]+$/.test(calcExpression)
      ) {
        throw new Error("Invalid expression");
      }

      const result = Function(
        '"use strict"; return (' + calcExpression + ')'
      )();

      if (!Number.isFinite(result)) {
        throw new Error("Invalid result");
      }

      calcExpression = String(
        Number(result.toFixed(10))
      );
    } catch {
      calcExpression = "";
      toast("عملية حسابية غير صحيحة");
    }
  } else {
    calcExpression += value;
  }

  if ($("calcDisplay")) {
    $("calcDisplay").value = calcExpression || "0";
  }
});

// ==============================
// وظائف الذكاء الاصطناعي - Gemini مباشرة
// ==============================

// ضع مفتاح Gemini API بين علامتي الاقتباس أدناه.
// لا ترسل المفتاح في المحادثة. تذكّر أنه سيكون مرئياً في الموقع المنشور.
const GEMINI_API_KEY = "AQ.Ab8RN6KItK7a6RgG91tf2zG3snhCH_Ajt0hJq_2282Ug6AM1sw";

// نموذج سريع مناسب للمساعد والترجمة والإعراب.
const GEMINI_MODEL = "gemini-3.8-flash";

function buildAIPrompt(payload) {
  if (payload.mode === "assistant") {
    if (!payload.prompt || typeof payload.prompt !== "string") {
      throw new Error("اكتب سؤالك أولاً");
    }

    return `أنت المساعد الذكي MIVO.
أجب عن أسئلة المستخدم بدقة ووضوح.
استخدم لغة المستخدم في الإجابة.
اشرح التمارين خطوة بخطوة عندما يُطلب منك ذلك.
كن طبيعياً ومفيداً.

سؤال المستخدم:
${payload.prompt}`;
  }

  if (payload.mode === "translate") {
    if (!payload.text || typeof payload.text !== "string") {
      throw new Error("اكتب النص المراد ترجمته");
    }

    const languages = {
      ar: "Arabic",
      en: "English",
      auto: "automatically detected source language"
    };

    return `Translate the following text accurately.

Source language: ${languages[payload.from] || "automatically detected source language"}
Target language: ${languages[payload.to] || "English"}

Preserve the original meaning, tone and formatting.
Return only the translated text.

Text:
${payload.text}`;
  }

  if (payload.mode === "grammar") {
    if (!payload.sentence || typeof payload.sentence !== "string" || !payload.schoolYear) {
      throw new Error("اختر السنة الدراسية واكتب الجملة");
    }

    return `أنت مساعد متخصص في اللغة العربية والإعراب.

أعرب الجملة التالية إعراباً صحيحاً ومناسباً لمستوى التلميذ.

السنة الدراسية: ${payload.schoolYear}

الجملة:
${payload.sentence}

المطلوب:
1. اكتب الجملة.
2. أعرب الكلمات بالترتيب.
3. اذكر العلامات الإعرابية.
4. اشرح بطريقة بسيطة تناسب السنة الدراسية.
5. لا تخترع قواعد غير صحيحة.

اكتب الإجابة باللغة العربية بشكل منظم.`;
  }

  throw new Error("نوع الطلب غير معروف");
}

async function requestGemini(prompt) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "PASTE_YOUR_GEMINI_API_KEY_HERE") {
    throw new Error("أضف مفتاح Gemini API في أعلى ملف app.js أولاً.");
  }

  const endpoint =
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": GEMINI_API_KEY
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4096
      }
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const apiMessage = data?.error?.message;
    if (response.status === 400 || response.status === 403) {
      throw new Error(apiMessage || "مفتاح API غير صالح أو لا يملك صلاحية استخدام Gemini.");
    }
    if (response.status === 429) {
      throw new Error("تم تجاوز حد الاستخدام. حاول لاحقاً أو راجع حصص API.");
    }
    throw new Error(apiMessage || `فشل الاتصال بـGemini (HTTP ${response.status}).`);
  }

  const reply = data?.candidates?.[0]?.content?.parts
    ?.filter(part => typeof part.text === "string")
    .map(part => part.text)
    .join("")
    .trim();

  if (!reply) {
    const reason = data?.candidates?.[0]?.finishReason;
    throw new Error(reason
      ? `لم يُرجع Gemini نصاً. سبب الإنهاء: ${reason}`
      : "لم يُرجع Gemini إجابة. حاول مرة أخرى.");
  }

  return reply;
}

async function runAIFeature(payload, buttonId, resultId) {
  const button = $(buttonId);
  const resultBox = $(resultId);
  if (!resultBox) return;

  const prevLabel = button ? button.textContent : "";

  if (button) {
    button.disabled = true;
    button.textContent = "جارٍ المعالجة...";
  }

  resultBox.textContent = "جارٍ تجهيز الرد...";

  try {
    const prompt = buildAIPrompt(payload);
    const reply = await requestGemini(prompt);
    resultBox.textContent = reply;
  } catch (error) {
    console.error("Gemini AI Error:", error);
    resultBox.textContent = error?.message || "تعذر الاتصال بخدمة الذكاء الاصطناعي.";
    toast("تعذر إتمام الطلب");
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = prevLabel;
    }
  }
}

// المساعد الذكي
$("aiSend")?.addEventListener("click", async () => {
  const prompt = $("aiInput")?.value.trim();

  if (!prompt) {
    toast("اكتب سؤالك أولاً");
    return;
  }

  await runAIFeature(
    { mode: "assistant", prompt },
    "aiSend",
    "aiResult"
  );
});

// الترجمة الذكية
$("translateBtn")?.addEventListener("click", async () => {
  const text = $("translateInput")?.value.trim();
  const from = $("translateFrom")?.value || "auto";
  const to = $("translateTo")?.value || "en";

  if (!text) {
    toast("اكتب النص أولاً");
    return;
  }

  await runAIFeature(
    { mode: "translate", from, to, text },
    "translateBtn",
    "translateResult"
  );
});

// الإعراب الذكي
$("grammarBtn")?.addEventListener("click", async () => {
  const schoolYear = $("schoolYear")?.value;
  const sentence = $("grammarInput")?.value.trim();

  if (!schoolYear || !sentence) {
    toast("اختر السنة واكتب الجملة");
    return;
  }

  await runAIFeature(
    { mode: "grammar", schoolYear, sentence },
    "grammarBtn",
    "grammarResult"
  );
});

// ==============================
// بعد تسجيل الدخول
// ==============================

initAuth(async user => {
  currentUser = user;

  if (user) {
    await Promise.all([
      loadNotes(),
      loadTasks(),
      loadGoals()
    ]);
  }
});
