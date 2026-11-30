import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.use(
  "/api/",
  rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: "تم تجاوز الحد المسموح من الطلبات، حاول بعد دقيقة."
    }
  })
);

if (!API_KEY) {
  console.error("GEMINI_API_KEY is missing in environment variables!");
}

const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

function buildRequestConfig(body = {}) {
  const mode = body.mode || "assistant";

  if (mode === "translate") {
    const text = String(body.text || "").trim();
    const from = String(body.from || "auto").trim();
    const to = String(body.to || "en").trim();

    if (!text) return null;

    const targetLanguage =
      to === "ar" ? "العربية" : to === "en" ? "الإنجليزية" : to;
    const sourceLanguage =
      from === "auto"
        ? "اكتشف لغة النص تلقائياً"
        : from === "ar"
        ? "العربية"
        : from === "en"
        ? "الإنجليزية"
        : from;

    return {
      systemInstruction:
        "أنت مترجم دقيق وموثوق. قدم الترجمة المباشرة والواضحة للنص المطلوب باللغة الهدف فقط دون حشو أو مقدمات طويلة.",
      contents: `اللغة المصدر: ${sourceLanguage}\nاللغة الهدف: ${targetLanguage}\nالنص:\n${text}`
    };
  }

  if (mode === "grammar") {
    const schoolYear = String(body.schoolYear || "").trim();
    const sentence = String(body.sentence || "").trim();

    if (!schoolYear || !sentence) return null;

    return {
      systemInstruction: `أنت أستاذ لغة عربية متخصص في الإعراب وفق المناهج الدراسية. اضبط مستوى المصطلحات النحوية وطريقة الشرح لتناسب بدقة السنة الدراسية "${schoolYear}"، مع ترتيب واضح ومباشر للكلمات والوظائف النحوية دون تعقيد يتجاوز مقررات هذا المستوى.`,
      contents: `السنة الدراسية: ${schoolYear}\nالجملة:\n${sentence}\n\nأعرب الجملة بوضوح وترتيب مناسب لهذه السنة الدراسية.`
    };
  }

  const prompt = String(body.prompt || "").trim();
  if (!prompt) return null;

  return {
    systemInstruction:
      "أنت مساعد ذكي مفيد ومنظم داخل موقع MIVO. أجب بدقة وبوضوح وبنفس لغة سؤال المستخدم.",
    contents: prompt
  };
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MIVO AI Server is running"
  });
});

app.post("/api/ai", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        success: false,
        error: "مفتاح الذكاء الاصطناعي غير مضبوط على الخادم."
      });
    }

    const config = buildRequestConfig(req.body);
    if (!config) {
      return res.status(400).json({
        success: false,
        error: "البيانات المرسلة غير مكتملة أو غير صالحة."
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: config.contents,
      config: {
        systemInstruction: config.systemInstruction
      }
    });

    const output = (response?.text || "").trim();
    if (!output) {
      return res.status(502).json({
        success: false,
        error: "لم يتم استلام رد من النموذج."
      });
    }

    return res.json({
      success: true,
      reply: output,
      text: output
    });
  } catch (error) {
    console.error("AI endpoint error:", error);
    return res.status(500).json({
      success: false,
      error: "حدث خطأ أثناء الاتصال بخدمة الذكاء الاصطناعي."
    });
  }
});

app.listen(PORT, () => {
  console.log(`MIVO AI Server running on port ${PORT}`);
});
