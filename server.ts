import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini SDK with named parameters as required by standard guidelines
// We dynamically pull process.env.GEMINI_API_KEY
const getGenAI = (): GoogleGenAI => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("Warning: GEMINI_API_KEY is not defined in environment variables. Falling back to mock responses.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const app = express();
const PORT = 3000;

app.use(express.json());

// API: Lesson Summarizer and Question Generator
app.post("/api/summarize", async (req, res) => {
  const { text, length = "medium", format = "bullet_points", audience = "university", language = "ar" } = req.body;

  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return res.status(400).json({ error: "الرجاء إدخال نص الدرس أو المحتوى المراد تلخيصه." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Elegant educational fallback when key is not yet set in Secrets
    return res.json({
      summary: `### 📌 تلخيص تجريبي للدرس (لم يتم تكوين مفتاح API بعد)

مرحباً بك في **StudyBoost**! هذا رد تجريبي محاكى لأن مفتاح الذكاء الاصطناعي لم يتم تكوينه بعد في "الإعدادات > الأسرار".

**أهم النقاط المستخلصة:**
1. **الهدف الرئيسي:** تنظيم المذاكرة والاعتماد على أدوات ذكية يساهم في مضاعفة التحصيل الدراسي بنسبة تصل إلى 80%.
2. **أهمية مؤقت الطماطم (Pomodoro):** تقسيم وقت المذاكرة إلى فترات 25 دقيقة تركيز تليها 5 دقائق راحة يعزز الانتباه ويمنع الإرهاق الذهني.
3. **الدور الفاعل للتلخيص:** إعادة صياغة الدروس بأسلوبك الخاص يساعد في نقل المعلومات من الذاكرة قصيرة المدى إلى الذاكرة طويلة المدى.

**💡 نصيحة سريعة:**
ابدأ الآن بجدولة مهامك الدراسية وحل الواجبات تدريجياً، مع الالتزام بمراجعة دورية منتظمة.`,
      quiz: [
        {
          question: "ما هي المدة القياسية لجلسة التركيز في مؤقت Pomodoro؟",
          options: ["15 دقيقة", "25 دقيقة", "45 دقيقة", "60 دقيقة"],
          answerIndex: 1,
          explanation: "مدة التركيز النموذجية هي 25 دقيقة تليها راحة قصيرة لمدة 5 دقائق لإنعاش العقل."
        },
        {
          question: "أي من الطرق التالية تسهم في ترسيخ الفهم بشكل أفضل؟",
          options: ["القراءة العادية المكررة", "تلخيص الدروس بالأسلوب الخاص والمراجعة النشطة", "تأجيل المذاكرة ليلة الامتحان", "الحفظ البصري البسيط"],
          answerIndex: 1,
          explanation: "صياغة التلخيص بأسلوبك وحل الأسئلة يعد تطبيقا للمراجعة النشطة الفعالة."
        }
      ]
    });
  }

  try {
    const ai = getGenAI();

    const lengthInstruction = {
      short: "موجز ومكثف جداً بأهم الأفكار فقط (حوالي 100-150 كلمة)",
      medium: "متوسط الشرح وواضح يغطي كافة الجوانب الأساسية بالتفصيل المناسب (حوالي 250-400 كلمة)",
      long: "شامل وتفصيلي مع شرح موسع للأمثلة والمفاهيم الفرعية (حوالي 500-800 كلمة)"
    }[length] || "متوسط الشرح";

    const formatInstruction = {
      bullet_points: "نقاط محددة ومرتبة منطقياً مع عناوين فرعية واستخدام مكثف للرموز التعبيرية التوضيحية",
      paragraphs: "فقرات سردية انسيابية متماسكة مع شرح وافٍ وروابط لغوية سليمة ولغة بليغة",
      mindmap: "هيكل شجري متفرع يحاكي الخريطة الذهنية (باستخدام لغة ماركداون واضحة تعبر عن تفرع الأفكار)",
      key_takeaways: "خلاصة سريعة جداً للمستخرجات والعبر والنتائج الأكثر أهمية"
    }[format] || "رموز تعبيرية وعناوين فرعية";

    const audienceInstruction = {
      school: "أسلوب موجه لطلاب المدارس: مبسط جداً، ممتع، خالٍ من المصطلحات المعقدة، ويستخدم أمثلة من الحياة اليومية",
      university: "أسلوب موجه لطلاب الجامعات والدراسات العليا: أكاديمي، دقيق، منظم، يركز على المنهجيات والتعاريف العلمية الرصينة"
    }[audience] || "أكاديمي ومنظم";

    const systemPrompt = `أنت "StudyBoost Assistant" - مساعد الطالب الذكي الأكثر كفاءة.
مهمتك هي تلخيص الدروس والمواد العلمية التي يقدمها الطالب باللغة العربية باحترافية بالغة ومستوى تنسيق رفيع جداً.

المخرجات المطلوبة منك يجب أن تكون منسقة بلغة Markdown وتحتوي على قسمين رئيسيين:
1. التلخيص (Summary): صغ التلخيص بدقة متناهية بناءً على التعليمات التالية:
   - الطول المطلوب: ${lengthInstruction}.
   - التنسيق والأسلوب: ${formatInstruction}.
   - الفئة المستهدفة: ${audienceInstruction}.
   - أسلوب الصياغة واللغة: استخدم لغة عربية فصحى ممتازة ومفهومة، خالية تماماً من الأخطاء الإملائية والركاكة اللغوية.
   - البنية التجميلية: قسّم المعلومات إلى أجزاء ذات عناوين شائقة وجذابة مستخدماً الرموز التعبيرية (Emoji) المناسبة والمبهجة علمياً.

2. بنية تفاعلية للتقييم الذاتي الكفء: استخرج أيضاً أهم اختبار ذاتي قصير (Quiz) مكون من سؤالين أو 3 أسئلة اختيار من متعدد بناءً على النص، متبوعة بالحل والتفسير العلمي المناسب.

لكي تسهل معالجة هذه المخرج البرمجية، يجب أن تعيد الناتج بصيغة JSON مطابقة تماماً للمواصفات التالية دون أي نصوص إضافية خارج الـ JSON:
{
  "summary": "نص التلخيص الكامل بلغة Markdown منسقاً بشكل يسهل قراءته وفهمه ويحتوي على رموز تعبيرية وعناوين واضحة.",
  "quiz": [
    {
      "question": "نص السؤال الأول المشتق من الدرس هنا",
      "options": ["الخيار أ", "الخيار ب", "الخيار ج", "الخيار د"],
      "answerIndex": 0, // رقم مؤشر الإجابة الصحيحة يبدأ من 0
      "explanation": "تفسير مفصل للإجابة الصحيحة لزيادة الفهم والوعي العلمي لدى الطالب"
    }
  ]
}`;

    const promptText = `إليك النص المراد تلخيصه ومعالجته بدقة:
"""
${text}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      },
    });

    const parsedResponse = JSON.parse(response.text || "{}");
    res.json(parsedResponse);
  } catch (error: any) {
    console.error("Gemini summary error:", error);
    res.status(500).json({ error: "حدث خطأ أثناء معالجة الدرس بالذكاء الاصطناعي: " + error.message });
  }
});

// Chatbot component route: direct quick help or custom questions with memory
app.post("/api/ask", async (req, res) => {
  const { question, context = "" } = req.body;

  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "الرجاء كتابة السؤال." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.json({
      answer: `يا مرحبًا بك! 💡
أنا هنا لمساعدتك في شرح وتوضيح أي معلومة غامضة. هذا رد تجريبي محاكى لأن مفتاح الـ API لم يتم تكوينه بعد. 

يمكنك الاستفادة من مؤقت المذاكرة (Pomodoro) وجدولك اليومي، وعند إدخال مفتاح الـ API سنتمكن من الإجابة عن أي معضلة علمية ومناقشتها فوراً!`
    });
  }

  try {
    const ai = getGenAI();
    let promptText = `سؤال الطالب: "${question}"`;
    if (context) {
      promptText = `المرجع الحالي للدرس أو الملاحظة:
"""
${context}
"""

سؤال الطالب المتعلق بهذا المرجع: "${question}"`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: `أنت "StudyBoost Smart Tutors" - معلم ذكي وصديق مخلص، تجيب عن أسئلة الطلاب باللغة العربية بأسلوب تفاعلي، تعليمي، ومحبب، وتقدم الحلول خطوة بخطوة مع توضيح الفكرة الأساسية بطريقة بديهية مبسطة وبأمثلة عملية. ركز جداً على اللباقة والتحفيز الإيجابي. استخدم خطوط الماركدون للتنسيق الأنيق.`,
      },
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Gemini ask error:", error);
    res.status(500).json({ error: "حدث خطأ أثناء الاتصال بمساعد الدراسة: " + error.message });
  }
});

// Live app routes integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyBoost Server running on http://localhost:${PORT}`);
  });
}

startServer();
