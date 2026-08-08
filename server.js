import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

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


    const userMessage = message.toLowerCase();


    let reply = "";


    if (userMessage.includes("hello") || userMessage.includes("hi")) {

      reply = "👋 Hello! I'm Nyvora AI. How can I help you today?";

    } 
    
    else if (userMessage.includes("math")) {

      reply = "📚 I can help you with maths concepts, formulas and practice questions!";

    }

    else if (userMessage.includes("science")) {

      reply = "🔬 I can explain science topics and help you prepare for exams!";

    }

    else if (userMessage.includes("study")) {

      reply = "📖 Let's make a study plan and achieve your goals! 💪";

    }

    else {

      reply =
        "🤖 I'm Nyvora AI (Demo Mode). I received your message: " +
        message +
        "\n\nI will help you learn and solve problems!";

    }


    res.json({
      reply: reply,
    });


  } catch (error) {

    console.error("SERVER ERROR:", error);

    res.status(500).json({
      error: error.message,
    });

  }

});


const PORT = 5000;


app.listen(PORT, () => {

  console.log(
    `Nyvora AI server running on http://localhost:${PORT}`
  );

});