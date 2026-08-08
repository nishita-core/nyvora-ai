import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Nyvora AI Backend is Working 🚀");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const text = message.toLowerCase().trim();

    let reply;

    if (
      text.includes("hello") ||
      text.includes("hi") ||
      text.includes("helo") ||
      text.includes("hey")
    ) {
      reply =
        "👋 Hello! I'm Nyvora AI. I'm ready to help you learn and solve problems!";
    } else if (
      text.includes("math") ||
      text.includes("formula") ||
      text.includes("equation")
    ) {
      reply =
        "📚 I can help you with maths concepts, formulas and practice questions!";
    } else if (
      text.includes("science") ||
      text.includes("physics") ||
      text.includes("chemistry")
    ) {
      reply =
        "🔬 Let's learn science! Tell me the chapter or concept you want to study.";
    } else if (
      text.includes("study") ||
      text.includes("exam") ||
      text.includes("homework")
    ) {
      reply =
        "📖 I'm here to help with your studies! Tell me your subject, chapter or question.";
    } else {
      reply =
        "🤖 I'm Nyvora AI (Demo Mode). I received your message: " +
        message +
        "\n\nI will help you learn and solve problems!";
    }

    res.json({
      reply,
    });
  } catch (error) {
    console.error("Backend Error:", error);

    res.status(500).json({
      error: "Nyvora AI could not respond.",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Nyvora AI server running on port ${PORT}`);
});