import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, CheckCircle2, Circle, AlertCircle, Calendar, BookOpen, Clock, Tag } from "lucide-react";
import { Task, TaskType, PriorityType } from "../types";

interface TaskManagerProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, "id">) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  subjects: string[];
}

export default function TaskManager({ tasks, onAddTask, onToggleTask, onDeleteTask, subjects }: TaskManagerProps) {
  const [title, setTitle] = useState("");
  const [selectedSubject, setSelectedSubject] = useState(subjects[0] || "عام");
  const [customSubject, setCustomSubject] = useState("");
  const [type, setType] = useState<TaskType>("homework");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<PriorityType>("medium");
  const [notes, setNotes] = useState("");

  const [filterType, setFilterType] = useState<"all" | TaskType>("all");
  const [sortBy, setSortBy] = useState<"date" | "priority" | "status">("date");

  const [showAddForm, setShowAddForm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalSubject = selectedSubject === "أخرى" ? (customSubject.trim() || "عام") : selectedSubject;
    const fallbackDate = dueDate || new Date(Date.now() + 86400000).toISOString().split("T")[0]; // tomorrow fallback

    onAddTask({
      title: title.trim(),
      subject: finalSubject,
      type,
      dueDate: fallbackDate,
      priority,
      isCompleted: false,
      notes: notes.trim() || undefined
    });

    // Reset fields
    setTitle("");
    setCustomSubject("");
    setNotes("");
    setDueDate("");
    setShowAddForm(false);
  };

  // Helper arrays
  const subjectOptions = [...subjects.filter(s => s !== "عام"), "عام", "أخرى"];

  // Sorting logic
  const priorityWeight = { high: 3, medium: 2, low: 1 };
  const sortedTasks = [...tasks]
    .filter((t) => filterType === "all" || t.type === filterType)
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (sortBy === "priority") {
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      if (sortBy === "status") {
        return (a.isCompleted ? 1 : 0) - (b.isCompleted ? 1 : 0);
      }
      return 0;
    });

  const getPriorityBadge = (p: PriorityType) => {
    switch (p) {
      case "high":
        return <span className="bg-rose-50 text-rose-700 border border-rose-200/40 text-xs px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">🚨 عالية</span>;
      case "medium":
        return <span className="bg-amber-50 text-amber-700 border border-amber-200/40 text-xs px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">⚡ متوسطة</span>;
      case "low":
        return <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/40 text-xs px-2.5 py-1 rounded-lg font-bold flex items-center gap-1">🍀 منخفضة</span>;
    }
  };

  const getTaskTypeBadge = (t: TaskType) => {
    switch (t) {
      case "homework":
        return <span className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-lg font-medium">✏️ واجب منزلي</span>;
      case "exam":
        return <span className="bg-rose-50 text-rose-700 text-xs px-2.5 py-1 rounded-lg font-medium">📝 اختبار</span>;
      case "project":
        return <span className="bg-teal-50 text-teal-700 text-xs px-2.5 py-1 rounded-lg font-medium">📂 مشروع دراسي</span>;
    }
  };

  return (
    <div id="task-manager-view-container" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Right Column: Active Task Stats & Add Form */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Rapid summary card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-2xl -z-10" />
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-indigo-600" />
            ملخص المهام الحالية
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl text-center">
              <span className="block text-2xl font-bold font-mono text-indigo-600">
                {tasks.filter(t => !t.isCompleted).length}
              </span>
              <span className="text-xs text-slate-500 font-medium">غير مكتملة</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl text-center">
              <span className="block text-2xl font-bold font-mono text-emerald-600">
                {tasks.filter(t => t.isCompleted).length}
              </span>
              <span className="text-xs text-slate-500 font-medium">مهام أنجزتها 🎉</span>
            </div>
          </div>

          <button
            id="open-add-task-form-btn"
            onClick={() => setShowAddForm(!showAddForm)}
            className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            {showAddForm ? "إغلاق نافذة الإضافة" : "إضافة واجب أو اختبار جديد"}
          </button>
        </div>

        {/* Dynamic task form container */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 overflow-hidden"
            >
              <form onSubmit={handleSubmit} className="space-y-4">
                <h4 className="font-bold text-slate-800 border-b border-slate-50 pb-2 flex items-center gap-2">
                  <BookOpen className="h-4.5 w-4.5 text-indigo-500" />
                  مهمة جديدة
                </h4>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">عنوان المهام أو الاختبار:</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: حل مسائل التفاضل صـ 45"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-semibold text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">النوع:</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as TaskType)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                    >
                      <option value="homework">✏️ واجب</option>
                      <option value="exam">📝 اختبار</option>
                      <option value="project">📂 مشروع</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">الأهمية:</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as PriorityType)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                    >
                      <option value="high">🚨 عالية</option>
                      <option value="medium">⚡ متوسطة</option>
                      <option value="low">🍀 منخفضة</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">المادة الدراسية:</label>
                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                    >
                      {subjectOptions.map((sub) => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">تاريخ التسليم / الامتحان:</label>
                    <input
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                    />
                  </div>
                </div>

                {selectedSubject === "أخرى" && (
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">اسم المادة المخصصة:</label>
                    <input
                      type="text"
                      placeholder="اكتب اسم المادة..."
                      value={customSubject}
                      onChange={(e) => setCustomSubject(e.target.value)}
                      className="w-full px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-semibold text-slate-800"
                    />
                  </motion.div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">ملاحظات توضيحية:</label>
                  <textarea
                    rows={2}
                    placeholder="مثال: تسليم المجلد مع الملف البحثي..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-colors"
                >
                  إضافة المهمة الآن
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Left Column: Tasks Agenda List */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Filters and Sorting Controls */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Tab switches */}
          <div className="flex items-center space-x-1 space-x-reverse bg-slate-100 p-1 rounded-xl w-fit">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterType === "all" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600"
              }`}
            >
              🎯 الكل ({tasks.length})
            </button>
            <button
              onClick={() => setFilterType("homework")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterType === "homework" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600"
              }`}
            >
              ✏️ الواجبات ({tasks.filter(t => t.type === "homework").length})
            </button>
            <button
              onClick={() => setFilterType("exam")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterType === "exam" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-600"
              }`}
            >
              📝 الاختبارات ({tasks.filter(t => t.type === "exam").length})
            </button>
          </div>

          {/* Sort switches */}
          <div className="flex items-center space-x-2 space-x-reverse">
            <label className="text-xs font-bold text-slate-400">ترتيب مخصص حسب:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-xs text-slate-600 outline-none focus:border-indigo-500 font-bold"
            >
              <option value="date">📅 التاريخ المستهدف</option>
              <option value="priority">🔥 ميز الأهمية</option>
              <option value="status">✔️ حالة الإنجاز</option>
            </select>
          </div>
        </div>

        {/* Tasks list container */}
        <div className="space-y-3">
          {sortedTasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center text-slate-400">
              <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="font-bold">لا يوجد مهام مطابقة لتصنيفك الحالي!</p>
              <p className="text-xs text-slate-400 mt-1">ابدأ بجدولة واجب أو موعد اختبار جديد بالعمود الأيمن.</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {sortedTasks.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, scale: 0.98, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  className={`bg-white rounded-2xl p-5 border shadow-xs transition-all flex items-start justify-between gap-4 ${
                    task.isCompleted
                      ? "border-slate-100 bg-slate-50/50 opacity-75"
                      : task.priority === "high"
                      ? "border-r-4 border-r-rose-500 border-slate-100 hover:border-r-rose-600 hover:border-slate-200"
                      : "border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <div className="flex gap-3">
                    {/* Completion marker */}
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className="mt-1 text-slate-400 hover:text-indigo-600 transition-colors focus:outline-none shrink-0"
                    >
                      {task.isCompleted ? (
                        <CheckCircle2 className="h-6 w-6 text-emerald-500 stroke-[2.5px]" />
                      ) : (
                        <Circle className="h-6 w-6 text-slate-300 stroke-[2px]" />
                      )}
                    </button>

                    <div className="space-y-1">
                      {/* Name of task */}
                      <h4 className={`font-bold text-slate-800 text-base leading-tight ${task.isCompleted ? "line-through text-slate-400 font-medium" : ""}`}>
                        {task.title}
                      </h4>

                      {/* Labels row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg">
                          📚 {task.subject}
                        </span>
                        {getTaskTypeBadge(task.type)}
                        {getPriorityBadge(task.priority)}
                      </div>

                      {/* Due date representation */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium pt-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-300" />
                        <span>مستحق في:</span>
                        <span className="font-bold font-mono text-slate-600">{task.dueDate}</span>
                      </div>

                      {/* Display optional notes */}
                      {task.notes && (
                        <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 border-dashed/40 mt-2 font-medium">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Remove trigger btn */}
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors self-start"
                    title="حذف المهمة"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

    </div>
  );
}
