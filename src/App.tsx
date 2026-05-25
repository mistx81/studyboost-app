import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, Sparkles, Calendar, Clock, CheckCircle2, Plus, Trash2, 
  GraduationCap, TrendingUp, Edit3, Save, MessageSquare, Search, 
  Award, HelpCircle, Check, X, Bell, ChevronRight, RefreshCw, Star
} from "lucide-react";

import { Task, Note, ScheduleItem, StudySessionLog, QuizQuestion } from "./types";
import StudyTimer from "./components/StudyTimer";
import TaskManager from "./components/TaskManager";

export default function App() {
  // --- Persistent States ---
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("studyboost_tasks");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "task-1",
        title: "حل مسائل الفصل الثالث في الفيزياء الحديثة",
        subject: "الفيزياء",
        type: "homework",
        dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0], // Tomorrow
        priority: "high",
        isCompleted: false,
        notes: "التركيز على تأثير كومتون وميكانيكا الكم الفردية."
      },
      {
        id: "task-2",
        title: "التحضير للاختبار التجريبي في التكامل والاشتقاق",
        subject: "الرياضيات",
        type: "exam",
        dueDate: new Date(Date.now() + 172800000).toISOString().split("T")[0], // 2 days
        priority: "medium",
        isCompleted: false,
        notes: "مراجعة قوانين التكامل بالتعويض والاجزاء وقاعدة لوبيتال."
      },
      {
        id: "task-3",
        title: "برمجة نموذج الذكاء الاصطناعي لمشروع التخرج",
        subject: "البرمجة",
        type: "project",
        dueDate: new Date(Date.now() + 604800000).toISOString().split("T")[0], // Subdued
        priority: "high",
        isCompleted: true,
        notes: "تحسين دقة التصنيف ومزامنة الواجهة الأمامية بالكامل."
      }
    ];
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem("studyboost_notes");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "note-1",
        title: "محاضرة: قوانين نيوتن والجاذبية العامة",
        subject: "الفيزياء",
        content: "ينص قانون نيوتن الجذب العام على أن أي جسمين في الكون يجذبان بعضهما بقوة تتناسب طردياً مع حاصل ضرب كتلتيهما وعكسياً مع مربع المسافة بينهما. وتسمى ثابت الجذب العام G ومقداره 6.67 × 10^-11.",
        summary: `### 🪐 ملخص قوانين نيوتن والجاذبية الكونية

**1. المفهوم الأساسي للنظرية:**
كل كتلة في الفضاء تؤثر بقوة جذب على سائر الكتل الأخرى بصرف النظر عن حجمها.

**2. القانون التفصيلي الموحد:**
$$F = G \\frac{m_1 m_2}{r^2}$$
*حيث أن F هي قوة الجذب، G الثابت العام، و r المسافة الفاصلة.*

**💡 استخلاص ذكي:**
تزداد الجاذبية بزيادة الكتل، وتتلاشى بسرعة مذهلة بمجرد ابتعاد الأجسام عن بعضها البعض.`,
        quiz: [
          {
            question: "ما العلاقة بين قوة الجاذبية والمسافة الفاصلة بين كتلتين؟",
            options: ["طردية مع المسافة", "طردية مع مربع المسافة", "عكسية مع مربع المسافة", "لا تتأثر بالمسافة"],
            answerIndex: 2,
            explanation: "طبقاً للقانون العام، تتناسب القوة عكسياً مع مربع المسافة الفاصلة بين مركزي الكتلتين."
          }
        ],
        createdAt: new Date().toLocaleDateString("ar-EG")
      }
    ];
  });

  const [schedule, setSchedule] = useState<ScheduleItem[]>(() => {
    const saved = localStorage.getItem("studyboost_schedule");
    if (saved) return JSON.parse(saved);
    return [
      { id: "sch-1", dayOfWeek: 1, subject: "الرياضيات المتقدمة", startTime: "08:30", endTime: "10:00", topic: "قاعة 402 - د. حسن" },
      { id: "sch-2", dayOfWeek: 1, subject: "فيزياء الكم", startTime: "10:30", endTime: "12:00", topic: "المختبر الرئيسي" },
      { id: "sch-3", dayOfWeek: 1, subject: "البرمجة بلغة بايثون", startTime: "13:00", endTime: "14:30", topic: "مختبر البرمجيات 3" },
      { id: "sch-4", dayOfWeek: 2, subject: "الكيمياء العضوية", startTime: "09:00", endTime: "11:00", topic: "قاعة ح" }
    ];
  });

  const [studyLogs, setStudyLogs] = useState<StudySessionLog[]>(() => {
    const saved = localStorage.getItem("studyboost_logs");
    if (saved) return JSON.parse(saved);
    return [
      { id: "log-1", subject: "الفيزياء", durationMinutes: 25, date: "2026-05-23", focusRating: 5, notes: "إكمال فصل الكم بنجاح" },
      { id: "log-2", subject: "البرمجة", durationMinutes: 50, date: "2026-05-24", focusRating: 4, notes: "برمجة المسارات الخلفية للمخدم" },
      { id: "log-3", subject: "الرياضيات", durationMinutes: 25, date: "2026-05-25", focusRating: 3, notes: "حل مراجعات الاشتقاق" }
    ];
  });

  const [subjects] = useState<string[]>(["الرياضيات", "الفيزياء", "البرمجة", "الكيمياء", "عام"]);

  // --- UI Navigation / Mode States ---
  // Active primary view: "dashboard" (main Bento Grid), "timer", "tasks", "summarizer", "notes", "schedule"
  const [activeTab, setActiveTab] = useState<"dashboard" | "timer" | "tasks" | "summarizer" | "notes" | "schedule">("dashboard");

  // --- AI Summarizer Panel States ---
  const [summarizeText, setSummarizeText] = useState("");
  const [summaryLength, setSummaryLength] = useState<"short" | "medium" | "long">("medium");
  const [summaryFormat, setSummaryFormat] = useState<"bullet_points" | "paragraphs" | "mindmap" | "key_takeaways">("bullet_points");
  const [targetAudience, setTargetAudience] = useState<"school" | "university">("university");
  const [isSummarizing, setIsSummarizing] = useState(false);
  
  // Active temporary AI result state
  const [activeSummaryResult, setActiveSummaryResult] = useState<{
    summary: string;
    quiz: QuizQuestion[];
  } | null>(null);

  // --- AI Quiz Solver State ---
  const [solvingQuiz, setSolvingQuiz] = useState<QuizQuestion[] | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // --- AI Quick Chat tutor state ---
  const [chatQuestion, setChatQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: "student" | "tutor", text: string }>>([
    { role: "tutor", text: "أهلاً بك يا بطل! 👋 أنا مساعدك الدراسي الذكي المدعوم بالذكاء الاصطناعي. اسألني عن أي جزئية في درسك أو اطلب شرح فكرة وسأقوم بتسهيلها لك فوراً خطوة بخطوة." }
  ]);
  const [isAskingChat, setIsAskingChat] = useState(false);

  // --- Schedule Creator State ---
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newSchDay, setNewSchDay] = useState<number>(1);
  const [newSchSubject, setNewSchSubject] = useState("الرياضيات");
  const [newSchStart, setNewSchStart] = useState("08:30");
  const [newSchEnd, setNewSchEnd] = useState("10:00");
  const [newSchTopic, setNewSchTopic] = useState("");

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("studyboost_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("studyboost_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("studyboost_schedule", JSON.stringify(schedule));
  }, [schedule]);

  useEffect(() => {
    localStorage.setItem("studyboost_logs", JSON.stringify(studyLogs));
  }, [studyLogs]);


  // --- Event Handlers & API Calls ---

  // 1. Task Management triggers
  const handleAddTask = (newTask: Omit<Task, "id">) => {
    const created: Task = {
      ...newTask,
      id: "task-" + Date.now()
    };
    setTasks([created, ...tasks]);
  };

  const handleToggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // 2. Schedule additions
  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const created: ScheduleItem = {
      id: "sch-" + Date.now(),
      dayOfWeek: Number(newSchDay),
      subject: newSchSubject,
      startTime: newSchStart,
      endTime: newSchEnd,
      topic: newSchTopic.trim() || undefined
    };
    setSchedule([...schedule, created]);
    setShowScheduleModal(false);
    setNewSchTopic("");
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedule(schedule.filter(s => s.id !== id));
  };

  // 3. Pomodoro Log session trigger
  const handleLogStudySession = (newLog: Omit<StudySessionLog, "id" | "date">) => {
    const fullLog: StudySessionLog = {
      ...newLog,
      id: "log-" + Date.now(),
      date: new Date().toISOString().split("T")[0]
    };
    setStudyLogs([fullLog, ...studyLogs]);
  };

  // 4. API Request: AI Summarizer
  const runAISummarization = async () => {
    if (!summarizeText.trim()) return;
    setIsSummarizing(true);
    setActiveSummaryResult(null);
    setSolvingQuiz(null);
    setQuizAnswers({});
    setQuizSubmitted(false);

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: summarizeText,
          length: summaryLength,
          format: summaryFormat,
          audience: targetAudience
        })
      });

      if (!response.ok) {
        throw new Error("فشلت عملية التلخيص بالذكاء الاصطناعي");
      }

      const data = await response.json();
      setActiveSummaryResult(data);
    } catch (e: any) {
      alert("عذراً، حدث خطأ أثناء الاتصال بالذكاء الاصطناعي لتلخيص الدرس: " + e.message);
    } finally {
      setIsSummarizing(false);
    }
  };

  // Save the summarized AI result as a Note
  const handleSaveAISummaryAsNote = (titleInput: string) => {
    if (!activeSummaryResult) return;
    const cleanTitle = titleInput.trim() || `ملخص ذكي: ${summarizeText.slice(0, 20)}...`;
    
    const newNote: Note = {
      id: "note-" + Date.now(),
      title: cleanTitle,
      subject: "عام",
      content: summarizeText,
      summary: activeSummaryResult.summary,
      quiz: activeSummaryResult.quiz,
      createdAt: new Date().toLocaleDateString("ar-EG")
    };

    setNotes([newNote, ...notes]);
    alert("تم حفظ التلخيص والاختبار الذكي في مفكرة الملاحظات بنجاح! 💾");
    setActiveSummaryResult(null);
    setSummarizeText("");
  };

  // 5. API Request: Intelligent Chat tutor
  const askAITutor = async () => {
    if (!chatQuestion.trim()) return;
    const userMsg = chatQuestion.trim();
    setChatQuestion("");
    setChatHistory(prev => [...prev, { role: "student", text: userMsg }]);
    setIsAskingChat(true);

    try {
      // Create relative contextual message if there are active summarized lessons
      const currentSelectedText = summarizeText || (notes.length > 0 ? notes[0].content : "");
      
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: userMsg,
          context: currentSelectedText
        })
      });

      if (!response.ok) throw new Error("استجابة السيرفر غير مستقرة");
      const data = await response.json();
      setChatHistory(prev => [...prev, { role: "tutor", text: data.answer }]);
    } catch (e: any) {
      setChatHistory(prev => [...prev, { role: "tutor", text: "عذراً يا بطل! واجهت صعوبة مؤقتة في الاتصال بنظام التفكير للذكاء الاصطناعي. الرجاء التحقق من كود السيرفر أو المحاولة لاحقاً." }]);
    } finally {
      setIsAskingChat(false);
    }
  };


  // --- Calculate Analytics for Bento Widgets ---
  const totalStudyTime = studyLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  
  // Calculate average focus rating
  const avgFocusRating = studyLogs.length > 0
    ? (studyLogs.reduce((acc, curr) => acc + curr.focusRating, 0) / studyLogs.length).toFixed(1)
    : "5.0";

  // Calculate high-priority/urgent tasks
  const urgentTasksCount = tasks.filter(t => t.priority === "high" && !t.isCompleted).length;

  const currentDayOfWeek = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
  const todayClasses = schedule.filter(s => s.dayOfWeek === currentDayOfWeek);

  return (
    <div id="studyboost-root-layout" className="min-h-screen bg-[#fafbfc] text-slate-800 font-sans p-4 md:p-6" dir="rtl">
      
      {/* GLOBAL HEADER */}
      <header className="max-w-7xl mx-auto mb-6 bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-indigo-150 transform hover:rotate-6 transition-transform">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 leading-tight">StudyBoost</h1>
            <p className="text-secondary text-xs font-semibold text-slate-400">مساعد الطالب الذكي والمستشار التعليمي الموثق</p>
          </div>
        </div>

        {/* Global mini states / Time stats */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl">
            <Clock className="w-4 h-4 text-indigo-500" />
            <span className="text-xs text-slate-500 font-medium">وقت المذاكرة الكلي:</span>
            <span className="font-bold text-slate-800 font-mono">{totalStudyTime} دقيقة</span>
          </div>

          <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-100/40 px-3 py-1.5 rounded-xl">
            <Award className="w-4 h-4 text-emerald-600" />
            <span className="text-xs text-slate-500 font-medium font-sans">التركيز العام:</span>
            <span className="font-bold text-emerald-700 font-mono">{avgFocusRating} ★</span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl text-slate-600">
            <Calendar className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-bold leading-none">{new Date().toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })}</span>
          </div>
        </div>
      </header>

      {/* PRIMARY CONTAINER (Tab / Multi-view System supporting Bento layout as Home) */}
      <main className="max-w-7xl mx-auto pb-16">
        
        {/* Navigation Selector Row */}
        <div className="flex flex-wrap items-center justify-start gap-2 mb-6 bg-slate-100/80 border border-slate-200/40 p-1.5 rounded-2xl w-fit">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
              activeTab === "dashboard"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            🏠 لوحة المذاكرة الذكية (Bento)
          </button>
          
          <button
            onClick={() => setActiveTab("timer")}
            className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
              activeTab === "timer"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-indigo-600"
            }`}
          >
            🎯 مؤقت التركيز (Pomodoro)
          </button>

          <button
            onClick={() => setActiveTab("tasks")}
            className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
              activeTab === "tasks"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-indigo-600"
            }`}
          >
            🗒️ الواجبات والامتحانات
            {tasks.filter(t => !t.isCompleted).length > 0 && (
              <span className="mr-1.5 bg-rose-500 text-white text-[10px] w-4.5 h-4.5 rounded-full inline-flex items-center justify-center font-bold">
                {tasks.filter(t => !t.isCompleted).length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("summarizer")}
            className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
              activeTab === "summarizer"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-indigo-600"
            }`}
          >
            🧠 ذكاء التلخيص والتفاعل
          </button>

          <button
            onClick={() => setActiveTab("notes")}
            className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
              activeTab === "notes"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-indigo-600"
            }`}
          >
            📝 ملخصات الطالب ومفكرتي
          </button>

          <button
            onClick={() => setActiveTab("schedule")}
            className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
              activeTab === "schedule"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-500 hover:text-indigo-600"
            }`}
          >
            📅 الجدول والخط الدائري
          </button>
        </div>

        {/* --- VIEW 1: MAIN BENTO GRID DASHBOARD --- */}
        {activeTab === "dashboard" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* WIDGET 1: Pomodoro Active Timer State Hero */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all group">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-extrabold text-slate-400 tracking-wider">مؤقت المذاكرة اليومي</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div className="flex items-center gap-4 my-2">
                  <div className="p-3 bg-indigo-50 rounded-2xl">
                    <Clock className="w-8 h-8 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-400">جلسة حالية المقترحة</h4>
                    <p className="text-2xl font-bold font-mono text-slate-800">25:00 دقيقة</p>
                  </div>
                </div>
                <p className="text-slate-500 text-xs mt-3 leading-relaxed">
                  احجز فترات تركيز مدتها 25 دقيقة للتغلب على المماطلة وإنجاز المهام فوراً.
                </p>
              </div>
              <button
                onClick={() => setActiveTab("timer")}
                className="w-full mt-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-1.5"
              >
                <span>ابدأ جلسة تركيز طماطم</span>
                <ChevronRight className="w-4 h-4 text-white/80" />
              </button>
            </div>

            {/* WIDGET 2: Progress Metrics Slider / Goal Bento */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-extrabold text-slate-400 tracking-wider">إنجاز المواد الدراسي</span>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50/70 px-2 py-0.5 rounded-md">تتبع المهارات</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-700">🔍 الفيزياء (النووية والحديثة)</span>
                      <span className="text-indigo-600 font-mono">80%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: "80%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-700">📏 الرياضيات (حساب التفاضل)</span>
                      <span className="text-indigo-600 font-mono">60%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-400 rounded-full" style={{ width: "60%" }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-700">💻 البرمجة والذكاء الاصطناعي</span>
                      <span className="text-indigo-600 font-mono">95%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: "95%" }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 flex items-center gap-2 mt-4">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                <span className="text-[11px] text-slate-500 font-medium leading-tight">لقد أنجزت هذا الأسبوع 3 جلسات تركيز بنجاح وتفوق. استمر!</span>
              </div>
            </div>

            {/* WIDGET 3: Urgent Tasks / Countdown alerts */}
            <div className="bg-indigo-600 text-white rounded-3xl p-6 shadow-xl flex flex-col justify-between hover:bg-indigo-700 transition-all relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -z-1" />
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-indigo-200 uppercase tracking-widest">مخطط المهام العاجلة</span>
                  <span className="bg-rose-500 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full inline-block">عاجل جداً</span>
                </div>
                <h3 className="text-xl font-extrabold mb-3 text-white leading-tight">الامتحانات والواجبات المرتقبة</h3>
                
                <div className="space-y-3 mt-4">
                  {tasks.filter(t => !t.isCompleted).slice(0, 2).map((task) => (
                    <div key={task.id} className="bg-white/10 p-3 rounded-xl border border-white/10 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-white line-clamp-1">{task.title}</p>
                        <p className="text-[10px] text-indigo-100 opacity-80 mt-1">تجهيز لمادة {task.subject} • استحقاق: {task.dueDate}</p>
                      </div>
                    </div>
                  ))}

                  {tasks.filter(t => !t.isCompleted).length === 0 && (
                    <p className="text-xs text-indigo-100 opacity-80 py-4 text-center">🎉 مبروك! لا توجد مهام معلقة حالياً.</p>
                  )}
                </div>
              </div>

              <button
                onClick={() => setActiveTab("tasks")}
                className="w-full mt-6 py-2.5 bg-white text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-colors"
              >
                تحديث وجدول الواجبات ({tasks.filter(t => !t.isCompleted).length} متبقية)
              </button>
            </div>

            {/* WIDGET 4: Interactive Lesson Summarizer Block */}
            <div className="lg:col-span-2 bg-slate-900 text-white rounded-3xl p-6 shadow-lg flex flex-col justify-between hover:border-slate-800 border border-slate-900 transition-all">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center text-white">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-purple-100">ملخص ومساعد الدرس المعتمد للذكاء الاصطناعي</span>
                  </div>
                  <span className="text-xs text-slate-400 font-bold font-mono">برعاية Gemini 3.5</span>
                </div>

                <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                  ألصق نص الدرس أو فقرات المحاضرة هنا باللغة العربية، وسيقوم الذكاء الاصطناعي بتوليد تلخيص دقيق للغاية، وبناء بطاقات مراجعة تفاعلية واختبار علمي ذاتي لقياس فهمك فوراً.
                </p>

                <textarea
                  rows={4}
                  placeholder="ألصق هنا النص الدراسي، المحاضرة، أو أهداف الفصل والدرس المراد مراجعته وتلخيصه..."
                  value={summarizeText}
                  onChange={(e) => setSummarizeText(e.target.value)}
                  className="w-full p-4 bg-slate-800 text-white text-sm border border-slate-700 rounded-2xl focus:outline-none focus:border-purple-500 placeholder-slate-500 font-medium"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-4">
                <button
                  onClick={() => {
                    setActiveTab("summarizer");
                    runAISummarization();
                  }}
                  disabled={!summarizeText.trim() || isSummarizing}
                  className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-sm transition-all shadow-md shadow-purple-900 flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>معالجة وتلخيص بالذكاء الاصطناعي ✨</span>
                </button>
                
                <button
                  onClick={() => setActiveTab("summarizer")}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl font-bold text-xs transition-all"
                >
                  عرض لوحة التبيان
                </button>
              </div>
            </div>

            {/* WIDGET 5: Schedule Timeline Short Summary */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-extrabold text-slate-400 tracking-wider">جدول اليوم الدراسي</span>
                  <span className="px-2.5 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-extrabold rounded-full">محاضرات اليوم</span>
                </div>

                <div className="space-y-3.5">
                  {todayClasses.length === 0 ? (
                    <div className="text-center py-6 text-slate-400">
                      <p className="text-xs font-bold">لا يوجد محاضرات مجدولة لليوم!</p>
                      <button 
                        onClick={() => setActiveTab("schedule")}
                        className="text-[11px] text-indigo-600 underline mt-1 font-bold"
                      >
                        إدارة وتحديث الجدول الدراسي لمسارك الدراسي
                      </button>
                    </div>
                  ) : (
                    todayClasses.slice(0, 3).map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="w-1.5 h-10 bg-indigo-500 rounded-full" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{item.subject}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.startTime} - {item.endTime} • {item.topic || "لا تعليق"}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <button
                onClick={() => setActiveTab("schedule")}
                className="w-full mt-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
              >
                تعديل وتخطيط جدول الحصص الأسبوعي
              </button>
            </div>

            {/* WIDGET 6: Sticky Notes & Cheat Sheet bento block */}
            <div className="lg:col-span-3 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-base">مذكرات الطالب السريعة ومفكرة الواجب المكتوب</h4>
                  <p className="text-xs text-slate-400 font-medium">مساحة لحفظ أفكارك المدرسية وخطوط المراجعة</p>
                </div>
                
                <button
                  onClick={() => setActiveTab("notes")}
                  className="px-4 py-2 bg-indigo-50 hover:bg-slate-100 text-indigo-600 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>اكتب مذكرات مخصصة جديدة</span>
                </button>
              </div>

              {/* Display a list of notes horizontally or neat cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                {notes.slice(0, 3).map((note) => (
                  <div key={note.id} className="bg-amber-50/40 hover:bg-amber-50/60 border border-amber-200/45 rounded-2xl p-4.5 flex flex-col justify-between transition-all">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-extrabold">{note.subject}</span>
                        <span className="text-[10px] text-slate-400 font-mono font-medium">{note.createdAt}</span>
                      </div>
                      <h5 className="font-bold text-slate-800 text-sm mb-1.5 block truncate">{note.title}</h5>
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed font-medium">
                        {note.content}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => {
                        setActiveTab("notes");
                      }}
                      className="text-[11px] text-amber-800 hover:underline mt-4 text-right font-bold w-fit"
                    >
                      تصفح التفاصيل وحل الكويز المصاحب لها ←
                    </button>
                  </div>
                ))}

                {notes.length === 0 && (
                  <div className="col-span-3 py-10 rounded-2xl border border-dashed border-slate-200 text-center text-slate-400">
                    لا توجد أي مذكرات دراسية حالياً. أنشئ ملخصات أو اكتب مذكرات الآن للتفوق.
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* --- VIEW 2: STUDY POMODORO TIMER PANEL --- */}
        {activeTab === "timer" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <h2 className="text-xl font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                مؤقت الطماطم للمذاكرة (Pomodoro Technique)
              </h2>
              <p className="text-slate-500 text-xs leading-relaxed max-w-3xl mb-6 font-medium">
                تعد طريقة بومودورو إحدى الابتكارات الرائدة لتنظيم الوقت: ركز بنسبة 100٪ بدون ملهيات لمدة 25 دقيقة، ثم كافئ عقلك باستراحة لمدة 5 دقائق لإنعاش الانتباه ومنع الإجهاد الذهني المتراكم.
              </p>

              {/* StudyTimer custom widget */}
              <StudyTimer 
                subjects={subjects}
                onLogSession={handleLogStudySession}
              />
            </div>

            {/* Study log records list showing progress logs */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-emerald-500" />
                تاريخ سجلات التركيز وجلساتك اليومية ({studyLogs.length})
              </h3>

              <div className="divide-y divide-slate-100">
                {studyLogs.map((log) => (
                  <div key={log.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-bold text-xs">
                        {log.durationMinutes}د
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">مذاكرة مادة: {log.subject}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">{log.date} • {log.notes || "لم تسجل أي ملاحظات إضافية خلال الغرفة"}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1 space-x-reverse text-yellow-400 text-sm">
                      {Array.from({ length: log.focusRating }).map((_, idx) => (
                        <span key={idx}>⭐</span>
                      ))}
                    </div>
                  </div>
                ))}

                {studyLogs.length === 0 && (
                  <p className="text-xs text-slate-400 py-6 text-center">أكمل أول جولة كاملة على المؤقت للمذاكرة لتظهر السجلات الذهبية للتعلم هنا!</p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* --- VIEW 3: TASK PLANNER TIMER PANEL --- */}
        {activeTab === "tasks" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <h2 className="text-xl font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                جدول الواجبات والاختبارات الأكاديمية
              </h2>
              <p className="text-slate-500 text-xs leading-relaxed max-w-3xl mb-6 font-medium">
                تخطيط مسبق للمسار الدراسي: أضف المهام العاجلة، وقسمها حسب الأهمية وتواريخ التسليم، ورتب وقتك بامتياز لتفادي ضغط الأيام الأخيرة قبل الاختبارات.
              </p>

              {/* Task manager component inline usage */}
              <TaskManager
                tasks={tasks}
                subjects={subjects}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
              />
            </div>
          </motion.div>
        )}

        {/* --- VIEW 4: INTELLIGENT AI SUMMARIZER PANEL --- */}
        {activeTab === "summarizer" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Input Configurator columns */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  خيارات التلخيص الذكي
                </h3>

                <div className="space-y-4">
                  
                  {/* Length config */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">حجم التلخيص وفصاحته:</label>
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      {[
                        { id: "short", label: "موجز جداً" },
                        { id: "medium", label: "متوسط" },
                        { id: "long", label: "شامل وتفصيلي" }
                      ].map((len) => (
                        <button
                          key={len.id}
                          onClick={() => setSummaryLength(len.id as any)}
                          className={`py-2 px-1 rounded-xl text-center text-xs font-bold border transition-colors ${
                            summaryLength === len.id
                              ? "bg-purple-50 text-purple-700 border-purple-300"
                              : "bg-slate-50 text-slate-600 border-slate-100 hover:border-slate-200"
                          }`}
                        >
                          {len.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Format configuration options */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 font-sans">تنسيق المخرج المستهدف:</label>
                    <select
                      value={summaryFormat}
                      onChange={(e) => setSummaryFormat(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 font-bold"
                    >
                      <option value="bullet_points">📌 نقاط وعناوين رمزية</option>
                      <option value="paragraphs">📜 لغة سردية متكاملة</option>
                      <option value="mindmap">🌿 خريطة ذهنية هيكلية شجرية</option>
                      <option value="key_takeaways">💡 الوجيز والخلاصة الحاسمة</option>
                    </select>
                  </div>

                  {/* target audience setting */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 font-sans">المستوى الأكاديمي للجامعة والمدرسة:</label>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => setTargetAudience("school")}
                        className={`flex-1 py-2 px-1 rounded-xl text-center text-xs font-bold border transition-all ${
                          targetAudience === "school"
                            ? "bg-purple-50 text-purple-800 border-purple-300"
                            : "bg-slate-50 text-slate-400 border-slate-100"
                        }`}
                      >
                        🎒 طلاب المدارس (سهل)
                      </button>
                      <button
                        onClick={() => setTargetAudience("university")}
                        className={`flex-1 py-2 px-1 rounded-xl text-center text-xs font-bold border transition-all ${
                          targetAudience === "university"
                            ? "bg-purple-50 text-purple-800 border-purple-300"
                            : "bg-slate-50 text-slate-400 border-slate-100"
                        }`}
                      >
                        🎓 الجامعة والدراسات العليا
                      </button>
                    </div>
                  </div>

                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <h4 className="text-[11px] font-bold text-purple-800 flex items-center gap-1 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    كيف ترفع جودة التلخيص؟
                  </h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                    للذكاء الاصطناعي موهبة فائقة في الاختزال والترتيب. احرص على تزويده بنص وافر ومترابط، وتجنب الفقرات المقطوعة بشكل عشوائي.
                  </p>
                </div>
              </div>

              {/* Chat tab within tool widget */}
              <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
                <h3 className="font-bold text-xs text-slate-400 mb-3 flex items-center justify-between">
                  <span>💬 نقاش سريع مع المعلم الذكي</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </h3>

                {/* mini messages list scrollable container */}
                <div className="h-44 overflow-y-auto space-y-3 p-1 mb-3 border border-slate-100/50 rounded-xl bg-slate-50/50">
                  {chatHistory.map((chat, idx) => (
                    <div key={idx} className={`p-2.5 rounded-xl text-xs leading-relaxed font-semibold max-w-[90%] ${
                      chat.role === "student"
                        ? "bg-indigo-600 text-white mr-auto"
                        : "bg-slate-100 text-slate-800 ml-auto border border-slate-200/30"
                    }`}>
                      {chat.text}
                    </div>
                  ))}

                  {isAskingChat && (
                    <div className="bg-slate-100 p-2 text-slate-400 outline-none rounded-xl text-[10px] w-fit ml-auto animate-pulse">
                      المعلم الذكي يقرأ ويفكر في سؤالك...
                    </div>
                  )}
                </div>

                {/* Input block */}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="اسألني عن أي معضلة علمية للمساعدة..."
                    value={chatQuestion}
                    onChange={(e) => setChatQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") askAITutor();
                    }}
                    className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-semibold"
                  />
                  <button
                    onClick={askAITutor}
                    disabled={!chatQuestion.trim() || isAskingChat}
                    className="px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                  >
                    إرسال
                  </button>
                </div>
              </div>
            </div>

            {/* Left Result View column */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Actual Pasting Box */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
                <h3 className="font-extrabold text-slate-900 mb-3 flex items-center gap-1.5">
                  <Star className="w-4.5 h-4.5 text-indigo-500" />
                  أدخل الدرس المراد دراسته وتلخيصه بالكامل
                </h3>
                
                <textarea
                  rows={6}
                  placeholder="انسخ محتوى الدرس، أو فصول المحاضرة من كتابك الأكاديمي، أو لخص نقاطاً متناثرة هنا. احرص على أن تكون المادة باللغة العربية للحصول على جودة ممتازة..."
                  value={summarizeText}
                  onChange={(e) => setSummarizeText(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-500 focus:bg-white text-sm font-medium text-slate-800 leading-relaxed placeholder-slate-400"
                />

                <div className="flex justify-between items-center mt-4">
                  <span className="text-xs text-slate-400 font-mono font-bold">عدد الأحرف: {summarizeText.length} حرفاً</span>
                  
                  <button
                    onClick={runAISummarization}
                    disabled={!summarizeText.trim() || isSummarizing}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-indigo-150 disabled:opacity-50 inline-flex items-center gap-2"
                  >
                    {isSummarizing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>جاري التحليل وبناء التلخيص والكويز...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>تلخيص بالذكاء الاصطناعي ✨</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Outputs section: Summarized view & interactive MCQ quiz */}
              <AnimatePresence>
                {activeSummaryResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="space-y-6"
                  >
                    {/* Markdown Output card view */}
                    <div className="bg-white rounded-3xl p-6 border border-indigo-150 shadow-md">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 border-b border-indigo-50 pb-3">
                        <div>
                          <span className="text-xs text-indigo-600 font-extrabold flex items-center gap-1">
                            <Sparkles className="w-4.5 h-4.5" />
                            جاهز بالكامل! التلخيص الذكي للدرس
                          </span>
                          <h4 className="text-lg font-extrabold text-slate-900 mt-1">الخلاصة المستخرجة من المحاضرة</h4>
                        </div>

                        {/* Save to Note with customize title */}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="اسم مخصص للمذكرة..."
                            id="ai-summary-save-title-input"
                            defaultValue="ملخص ذكي: قوانين وفهم الدرس"
                            className="px-3 py-1.5 focus:outline-none border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 bg-slate-50/50"
                          />
                          <button
                            onClick={() => {
                              const inputEl = document.getElementById("ai-summary-save-title-input") as HTMLInputElement;
                              handleSaveAISummaryAsNote(inputEl ? inputEl.value : "");
                            }}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all shadow-sm"
                          >
                            حفظ كملاحظة
                          </button>
                        </div>
                      </div>

                      {/* Content block parsed as markdown */}
                      <div className="text-sm font-medium text-slate-700 leading-relaxed whitespace-pre-line space-y-4">
                        {activeSummaryResult.summary}
                      </div>
                    </div>

                    {/* Quiz Block - Test Yourself */}
                    {activeSummaryResult.quiz && activeSummaryResult.quiz.length > 0 && (
                      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                              🏆
                            </div>
                            <h4 className="text-base font-bold">اختبار ذاتي فوري مع التقييم الذكي</h4>
                          </div>
                          
                          <span className="text-[10px] bg-white/15 px-2.5 py-1 rounded-full font-bold">
                            تحدي قياس فهم الدرس
                          </span>
                        </div>

                        {/* Interactive solve blocks */}
                        <div className="space-y-6">
                          {activeSummaryResult.quiz.map((q, qidx) => (
                            <div key={qidx} className="space-y-2">
                              <p className="text-sm font-bold text-indigo-50">السؤال {qidx + 1}: {q.question}</p>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                                {q.options.map((opt, oidx) => {
                                  let btnClass = "bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 text-right";
                                  
                                  if (quizSubmitted) {
                                    if (oidx === q.answerIndex) {
                                      btnClass = "bg-emerald-600 border border-emerald-500 text-white text-right";
                                    } else if (quizAnswers[qidx] === oidx) {
                                      btnClass = "bg-rose-600 border border-rose-500 text-slate-100 text-right";
                                    } else {
                                      btnClass = "opacity-40 bg-white/5 text-slate-400 text-right";
                                    }
                                  } else if (quizAnswers[qidx] === oidx) {
                                    btnClass = "bg-indigo-600 border border-indigo-400 text-white text-right";
                                  }

                                  return (
                                    <button
                                      key={oidx}
                                      onClick={() => {
                                        if (quizSubmitted) return;
                                        setQuizAnswers({ ...quizAnswers, [qidx]: oidx });
                                      }}
                                      className={`w-full p-3 text-xs font-bold rounded-xl transition-all ${btnClass}`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>

                              {quizSubmitted && q.explanation && (
                                <p className="text-xs text-indigo-200 bg-white/5 p-3 rounded-lg border border-white/5 font-semibold leading-relaxed mt-2">
                                  💡 التفسير الأكاديمي: {q.explanation}
                                </p>
                              )}
                            </div>
                          ))}

                          {/* Controls */}
                          {!quizSubmitted ? (
                            <button
                              onClick={() => {
                                if (Object.keys(quizAnswers).length < activeSummaryResult.quiz.length) {
                                  alert("الرجاء تحديد إجابة لكل الأسئلة المطروحة أولاً!");
                                  return;
                                }
                                setQuizSubmitted(true);
                              }}
                              className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all"
                            >
                              تصحيح وإرسال إجاباتي لمعلم الذكاء الاصطناعي
                            </button>
                          ) : (
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setQuizAnswers({});
                                  setQuizSubmitted(false);
                                }}
                                className="flex-1 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-bold transition-all text-center"
                              >
                                إعادة المحاولة
                              </button>
                            </div>
                          )}
                        </div>

                      </div>
                    )}

                  </motion.div>
                )}
              </AnimatePresence>

            </div>

          </motion.div>
        )}

        {/* --- VIEW 5: STICKY STUDY NOTES PANEL --- */}
        {activeTab === "notes" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 mb-1 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-600" />
                    مفكرة ملخصات وملاحظات الطالب الذكي
                  </h2>
                  <p className="text-slate-500 text-xs font-medium">خطوط المراجعة المنقحة والمولدة من قلب الدرس</p>
                </div>
              </div>

              {/* Notes List and viewer */}
              {notes.length === 0 ? (
                <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 rounded-3xl">
                  <Star className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="font-extrabold text-slate-700">مفكرتك فارغة تماماً للأسف!</p>
                  <p className="text-xs text-slate-400 mt-1">ابدأ بكتابة ملخصات أو تلخيص درسك بالذكاء الاصطناعي من الأعلى لحفظه هنا.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Notes indexes */}
                  <div className="lg:col-span-1 space-y-3">
                    <p className="text-xs font-extrabold text-slate-400 px-1">سجل مذكراتك ومستودع فهمك:</p>
                    
                    {notes.map((note) => (
                      <div
                        key={note.id}
                        className="bg-slate-50/75 hover:bg-slate-100 border border-slate-200/40 hover:border-slate-300 p-4 rounded-2xl cursor-pointer transition-all flex justify-between items-start gap-3 group"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <span className="text-[9px] bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded">
                              {note.subject}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">{note.createdAt}</span>
                          </div>
                          <h4 className="text-sm font-extrabold text-slate-800 truncate">{note.title}</h4>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1 font-medium">{note.content}</p>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm("هل تريد بالتأكيد حذف هذه المذكرة الدراسية؟")) {
                              setNotes(notes.filter(n => n.id !== note.id));
                            }
                          }}
                          className="p-1.5 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Right focused content card */}
                  <div className="lg:col-span-2 space-y-6">
                    <p className="text-xs font-extrabold text-indigo-600 px-1">تصفح تفصيلي للملخصات الحالية والمذكرات:</p>
                    
                    {notes.map((note) => (
                      <div key={note.id} className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                          <h3 className="font-extrabold text-base text-slate-900">✏️ {note.title}</h3>
                          <span className="text-xs text-slate-400 font-mono font-medium">{note.createdAt}</span>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-slate-400 mb-1">📝 النص الأصلي المدخل:</p>
                          <p className="text-xs bg-slate-50 p-4 rounded-xl text-slate-600 border border-slate-100 font-semibold leading-relaxed max-h-32 overflow-y-auto">
                            {note.content}
                          </p>
                        </div>

                        {note.summary && (
                          <div className="pt-3 border-t border-slate-100">
                            <p className="text-xs font-black text-indigo-600 mb-2">⭐ التلخيص الذكي للدرس (AI Structured Summary):</p>
                            <div className="text-sm bg-indigo-50/20 text-slate-700 p-5 rounded-xl border border-indigo-100/50 leading-relaxed font-black whitespace-pre-line space-y-3">
                              {note.summary}
                            </div>
                          </div>
                        )}

                        {note.quiz && note.quiz.length > 0 && (
                          <div className="pt-3 border-t border-slate-100">
                            <p className="text-xs font-black text-indigo-600 mb-2">📋 كويز تفاعلي مولد مسبقاً للدرس:</p>
                            <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-4">
                              {note.quiz.map((q, qidx) => (
                                <div key={qidx} className="space-y-1.5">
                                  <p className="text-xs font-bold text-slate-200">{qidx + 1}. {q.question}</p>
                                  <ul className="text-xs font-medium pl-4 pr-1 text-indigo-200 space-y-1 list-disc list-inside">
                                    {q.options.map((o, oidx) => (
                                      <li key={oidx} className={oidx === q.answerIndex ? "text-emerald-400 font-bold" : ""}>
                                        {o} {oidx === q.answerIndex ? "(الإجابة الصحيحة)" : ""}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* --- VIEW 6: WEEKLY TIMELINE SCHEDULE WEEK --- */}
        {activeTab === "schedule" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 mb-1 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-indigo-600" />
                    جدول الحصص والمحاضرات لأولياء العلم والطلاب
                  </h2>
                  <p className="text-slate-500 text-xs font-semibold">توزيع محاضراتك الدراسي والامتحانات وفق المخطط الزمني</p>
                </div>

                <button
                  onClick={() => setShowScheduleModal(true)}
                  className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-100 inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة مادة جديدة للجدول الدراسي</span>
                </button>
              </div>

              {/* Day grids representing Sunday to Thursday */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[
                  { id: 1, name: "الاثنين" },
                  { id: 2, name: "الثلاثاء" },
                  { id: 3, name: "الأربعاء" },
                  { id: 4, name: "الخميس" },
                  { id: 0, name: "الأحد" }
                ].map((day) => {
                  const dayItems = schedule.filter(s => s.dayOfWeek === day.id);
                  return (
                    <div key={day.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-200/60 flex flex-col justify-between">
                      <div>
                        <h4 className="font-extrabold text-slate-950 border-b border-slate-200 pb-2 mb-3 text-sm text-center bg-indigo-50/50 py-1 rounded">
                          {day.name}
                        </h4>

                        <div className="space-y-3">
                          {dayItems.map((item) => (
                            <div key={item.id} className="bg-white p-3 rounded-xl border border-slate-100 shadow-xs group relative">
                              <h5 className="font-black text-slate-800 text-xs block">{item.subject}</h5>
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.startTime} - {item.endTime}</p>
                              {item.topic && <p className="text-[10px] text-indigo-600 mt-1">{item.topic}</p>}

                              {/* quick remove */}
                              <button
                                onClick={() => handleDeleteSchedule(item.id)}
                                className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 rounded transition-all"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}

                          {dayItems.length === 0 && (
                            <p className="text-[10px] text-slate-450 italic text-center text-slate-400 py-6 font-semibold">شاغر لا يوجد حصص</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal for adding item */}
            <AnimatePresence>
              {showScheduleModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-155"
                  >
                    <div className="bg-indigo-600 p-5 text-white flex justify-between items-center">
                      <h4 className="font-bold text-sm">إضافة محاضرة جديدة للجدول الأسبوعي</h4>
                      <button onClick={() => setShowScheduleModal(false)}>
                        <X className="w-5 h-5 text-white" />
                      </button>
                    </div>

                    <form onSubmit={handleAddSchedule} className="p-6 space-y-4">
                      
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500">اسم المادة:</label>
                        <select
                          required
                          value={newSchSubject}
                          onChange={(e) => setNewSchSubject(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-semibold text-slate-800"
                        >
                          {subjects.map((sub, idx) => (
                            <option key={idx} value={sub}>{sub}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-500">اليوم المختار:</label>
                          <select
                            required
                            value={newSchDay}
                            onChange={(e) => setNewSchDay(Number(e.target.value))}
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-semibold"
                          >
                            <option value={1}>الاثنين</option>
                            <option value={2}>الثلاثاء</option>
                            <option value={3}>الأربعاء</option>
                            <option value={4}>الخميس</option>
                            <option value={0}>الأحد</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-500">اسم القاعة أو المدرس:</label>
                          <input
                            type="text"
                            placeholder="مثال: قاعة 402 - د. حسن"
                            value={newSchTopic}
                            onChange={(e) => setNewSchTopic(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-semibold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-500">وقت البدء:</label>
                          <input
                            type="time"
                            required
                            value={newSchStart}
                            onChange={(e) => setNewSchStart(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-500">وقت الانتهاء:</label>
                          <input
                            type="time"
                            required
                            value={newSchEnd}
                            onChange={(e) => setNewSchEnd(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-indigo-150"
                      >
                        إضافة للجدول الأسبوعي
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

      </main>

      {/* FOOTER COOLDOWN */}
      <footer className="border-t border-slate-200 pt-8 pb-12 text-center text-xs text-slate-400 mt-16 max-w-7xl mx-auto">
        <p className="font-bold">StudyBoost – مساعد الطالب الذكي الأكثر تميزاً لتسهيل الدراسة وتحليلات بومودورو.</p>
        <p className="mt-1 font-medium text-[11px]">تم إنشاؤه وتصميمه بحب وفصاحة لتوفير كافة متطلبات التحصيل والتفوق الدراسي.</p>
      </footer>

    </div>
  );
}
