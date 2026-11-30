
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const PORT = process.env.PORT || 3000;

if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is missing!");
}

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY || ""
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "MIVO AI Server is running 🚀"
  });
});

app.post("/api/ai", async (req, res) => {
  try {
    const { prompt, history = [] } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        success: false,
        error: "Please enter a message."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: "AI API key is not configured."
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const chat = model.startChat({
      history: Array.isArray(history) ? history : []
    });

    const result = await chat.sendMessage(prompt);
    const response = await result.response;

    res.json({
      success: true,
      reply: response.text()
    });

  } catch (error) {
    console.error("AI Error:", error);

    res.status(500).json({
      success: false,
      error: "An error occurred while processing your request."
    });
  }
});

app.listen(PORT, () => {
  console.log(`MIVO Server running on port ${PORT}`);
});
