
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const PORT = process.env.PORT || 3000;

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

// التحقق من تشغيل الخادم
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MIVO AI Server is running"
  });
});

// إعداد طلبات الذكاء الاصطناعي
app.post("/api/ai", async (req, res) => {
  try {
    if (!genAI) {
      return res.status(500).json({
        success: false,
        error: "GEMINI_API_KEY is missing"
      });
    }

    const { mode, prompt, text, from, to, sentence, schoolYear } =
      req.body || {};

    let instruction = "";

    // المساعد الذكي
    if (mode === "assistant") {
      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({
          success: false,
          error: "Please enter your question"
        });
      }

      instruction = `
أنت المساعد الذكي MIVO.
أجب عن أسئلة المستخدم بدقة ووضوح.
استخدم لغة المستخدم في الإجابة.
اشرح التمارين خطوة بخطوة عندما يُطلب منك ذلك.
كن طبيعياً ومفيداً.

سؤال المستخدم:
${prompt}
`;
    }

    // الترجمة الذكية
    else if (mode === "translate") {
      if (!text || typeof text !== "string") {
        return res.status(400).json({
          success: false,
          error: "Please enter text to translate"
        });
      }

      const languages = {
        ar: "Arabic",
        en: "English",
        auto: "automatically detected source language"
      };

      instruction = `
Translate the following text accurately.

Source language: ${languages[from] || "auto"}
Target language: ${languages[to] || "English"}

Preserve the original meaning, tone and formatting.
Return only the translated text.

Text:
${text}
`;
    }

    // الإعراب الذكي
    else if (mode === "grammar") {
      if (
        !sentence ||
        typeof sentence !== "string" ||
        !schoolYear
      ) {
        return res.status(400).json({
          success: false,
          error: "School year and sentence are required"
        });
      }

      instruction = `
أنت مساعد متخصص في اللغة العربية والإعراب.

أعرب الجملة التالية إعراباً صحيحاً ومناسباً لمستوى التلميذ.

السنة الدراسية: ${schoolYear}

الجملة:
${sentence}

المطلوب:
1. اكتب الجملة.
2. أعرب الكلمات بالترتيب.
3. اذكر العلامات الإعرابية.
4. اشرح بطريقة بسيطة تناسب السنة الدراسية.
5. لا تخترع قواعد غير صحيحة.

اكتب الإجابة باللغة العربية بشكل منظم.
`;
    }

    else {
      return res.status(400).json({
        success: false,
        error: "Unknown AI mode"
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const result = await model.generateContent(instruction);
    const reply = result.response.text();

    return res.json({
      success: true,
      reply
    });

  } catch (error) {
    console.error("MIVO AI Error:", error);

    return res.status(500).json({
      success: false,
      error: "AI processing failed. Please try again later."
    });
  }
});

app.listen(PORT, () => {
  console.log(`MIVO AI Server running on port ${PORT}`);
});
