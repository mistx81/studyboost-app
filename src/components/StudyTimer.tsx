import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, RotateCcw, Award, ChevronLeft, ChevronRight, Volume2, VolumeX, Sparkles, Clock, Calendar, CheckCircle } from "lucide-react";
import { StudySessionLog } from "../types";

interface StudyTimerProps {
  onLogSession: (log: Omit<StudySessionLog, "id" | "date">) => void;
  subjects: string[];
}

export default function StudyTimer({ onLogSession, subjects }: StudyTimerProps) {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<"focus" | "shortBreak" | "longBreak">("focus");
  const [selectedSubject, setSelectedSubject] = useState(subjects[0] || "عام");
  const [customSubject, setCustomSubject] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);

  // For Logging Modal at the end of session
  const [showLogModal, setShowLogModal] = useState(false);
  const [focusRating, setFocusRating] = useState(4);
  const [sessionNotes, setSessionNotes] = useState("");
  const [completedMinutes, setCompletedMinutes] = useState(25);

  const totalSeconds = useRef(25 * 60);
  const currentSecondsLeft = minutes * 60 + seconds;
  const progressPercent = ((totalSeconds.current - currentSecondsLeft) / totalSeconds.current) * 100;

  useEffect(() => {
    // If subjects change, update selected subject
    if (subjects.length > 0 && !subjects.includes(selectedSubject)) {
      setSelectedSubject(subjects[0]);
    }
  }, [subjects]);

  // Handle timer countdown
  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds((s) => s - 1);
        } else if (seconds === 0) {
          if (minutes === 0) {
            handleTimerComplete();
            clearInterval(interval);
          } else {
            setMinutes((m) => m - 1);
            setSeconds(59);
          }
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, minutes, seconds]);

  const handleTimerComplete = () => {
    setIsActive(false);
    playAlarmSound();

    if (mode === "focus") {
      const actualLoggedTime = Math.round(totalSeconds.current / 60);
      setCompletedMinutes(actualLoggedTime);
      setShowLogModal(true);
    } else {
      // For breaks, simple reset
      resetTimer(mode === "shortBreak" ? "shortBreak" : "longBreak");
    }
  };

  const playAlarmSound = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Beautiful crisp educational chime: sequence of three notes
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + idx * 0.15);
        
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + idx * 0.15 + 0.4);
        
        osc.start(audioCtx.currentTime + idx * 0.15);
        osc.stop(audioCtx.currentTime + idx * 0.15 + 0.4);
      });
    } catch (e) {
      console.error("Web Audio chime failed:", e);
    }
  };

  const startTimer = () => {
    setIsActive(true);
  };

  const pauseTimer = () => {
    setIsActive(false);
  };

  const resetTimer = (newMode = mode) => {
    setIsActive(false);
    setMode(newMode);
    let targetMin = 25;
    if (newMode === "shortBreak") targetMin = 5;
    else if (newMode === "longBreak") targetMin = 15;
    else targetMin = 25;

    setMinutes(targetMin);
    setSeconds(0);
    totalSeconds.current = targetMin * 60;
  };

  const setManualMinutes = (mins: number) => {
    setIsActive(false);
    const validMins = Math.max(1, Math.min(180, mins));
    setMinutes(validMins);
    setSeconds(0);
    totalSeconds.current = validMins * 60;
  };

  const saveLoggedSession = () => {
    const finalSubject = selectedSubject === "أخرى" ? (customSubject.trim() || "منوع") : selectedSubject;
    onLogSession({
      subject: finalSubject,
      durationMinutes: completedMinutes,
      focusRating,
      notes: sessionNotes.trim() || undefined
    });
    setShowLogModal(false);
    setSessionNotes("");
    resetTimer("focus");
  };

  const formatTime = (m: number, s: number) => {
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const subjectOptions = [...subjects.filter(s => s !== "عام"), "عام", "أخرى"];

  return (
    <div id="study-boost-timer-container" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Prime Control Card */}
      <div id="timer-box-card" className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex flex-col items-center justify-center relative overflow-hidden">
        
        {/* Subtle background circles */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -z-10 opacity-60" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -z-10 opacity-60" />

        {/* Header Options */}
        <div id="timer-mode-selectors" className="flex items-center space-x-2 space-x-reverse bg-slate-100 p-1 rounded-xl mb-8 w-fit">
          <button
            id="mode-btn-focus"
            onClick={() => resetTimer("focus")}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              mode === "focus"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            🎯 تركيز (25 د)
          </button>
          <button
            id="mode-btn-short"
            onClick={() => resetTimer("shortBreak")}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              mode === "shortBreak"
                ? "bg-white text-emerald-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            ☕ راحة قصيرة (5 د)
          </button>
          <button
            id="mode-btn-long"
            onClick={() => resetTimer("longBreak")}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              mode === "longBreak"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            🎒 راحة طويلة (15 د)
          </button>
        </div>

        {/* Circle Countdown */}
        <div className="relative w-64 h-64 flex items-center justify-center mb-8">
          {/* SVG ring background */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="112"
              className="stroke-slate-100"
              strokeWidth="8"
              fill="transparent"
            />
            <motion.circle
              cx="128"
              cy="128"
              r="112"
              className={`transition-all duration-300 ${
                mode === "focus" ? "stroke-indigo-600" : mode === "shortBreak" ? "stroke-emerald-500" : "stroke-blue-500"
              }`}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 112}
              animate={{
                strokeDashoffset: (2 * Math.PI * 112) * (1 - progressPercent / 100)
              }}
              strokeLinecap="round"
            />
          </svg>

          {/* Time text */}
          <div className="text-center">
            <motion.h1 
              id="timer-clock-text"
              key={minutes + ":" + seconds}
              initial={{ scale: 0.9, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-5xl font-mono font-bold text-slate-800 tracking-tight"
            >
              {formatTime(minutes, seconds)}
            </motion.h1>
            <p className="text-sm text-slate-400 mt-1 font-medium">
              {mode === "focus" ? "حالة التركيز والإنتاجية" : "استراحة مستحقة الخاطر"}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-4 space-x-reverse mb-6">
          <button
            id="timer-sound-toggle-btn"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-3 rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            title={soundEnabled ? "كتم الصوت" : "تفعيل الصوت"}
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>

          {isActive ? (
            <button
              id="timer-toggle-pause-btn"
              onClick={pauseTimer}
              className="w-16 h-16 rounded-full bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 transition-colors shadow-lg shadow-slate-200"
            >
              <Pause className="h-6 w-6 fill-current" />
            </button>
          ) : (
            <button
              id="timer-toggle-play-btn"
              onClick={startTimer}
              className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-all transform hover:scale-105 shadow-md ${
                mode === "focus" ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-150" : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-150"
              }`}
            >
              <Play className="h-6 w-6 fill-current ml-1" />
            </button>
          )}

          <button
            id="timer-reset-btn"
            onClick={() => resetTimer()}
            className="p-3 rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            title="إعادة ضبط"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </div>

        {/* Manual adjustment sliders / buttons */}
        <div id="timer-presets-row" className="flex flex-wrap gap-2 justify-center mt-2 border-t border-slate-50 pt-4 w-full">
          <button onClick={() => setManualMinutes(10)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 font-medium transition-colors">
            ⏱️ 10 دقائق
          </button>
          <button onClick={() => setManualMinutes(25)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 font-medium transition-colors">
            ⏱️ 25 دقيقة
          </button>
          <button onClick={() => setManualMinutes(45)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 font-medium transition-colors">
            ⏱️ 45 دقيقة
          </button>
          <button onClick={() => setManualMinutes(60)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 font-medium transition-colors">
            ⏱️ 60 دقيقة
          </button>
        </div>
      </div>

      {/* Settings / Active Details Card */}
      <div id="timer-settings-card" className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            إعدادات جلسة المذاكرة
          </h3>

          {/* Subject selector */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-600">المادة الدراسية المستهدفة:</label>
            <div className="grid grid-cols-2 gap-2">
              {subjectOptions.slice(0, 6).map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={`px-3 py-2.5 rounded-xl border text-sm font-medium transition-all text-center ${
                    selectedSubject === sub
                      ? "border-indigo-600 bg-indigo-50/50 text-indigo-700"
                      : "border-slate-100 hover:border-slate-200 text-slate-600"
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>

            {selectedSubject === "أخرى" && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-2"
              >
                <input
                  type="text"
                  placeholder="اكتب اسم المادة..."
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                />
              </motion.div>
            )}
          </div>

          <div className="mt-6 p-4 rounded-xl bg-indigo-50/40 border border-indigo-100/30">
            <h4 className="text-xs font-bold text-indigo-800 flex items-center gap-1.5 mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              نصائح التركيز والتفوق:
            </h4>
            <ul className="text-xs text-indigo-950/80 space-y-1.5 leading-relaxed list-disc list-inside">
              <li>أبعد هاتفك الذكي تماماً عن مكتبك الدراسي.</li>
              <li>جهز كوب الماء الخاص بك وبطاقات المراجعة قبل البدء.</li>
              <li>في فترة الاستراحة الدائرية، قم بالحركة واستنشق نفساً عميقاً.</li>
              <li>الالتزام الصارم بوقت المذاكرة يضاعف قدرتك على الاستيعاب.</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-150 pt-5 mt-6 text-center text-xs text-slate-400">
          تطبيق تقنية بومودورو يعيد تعزيز مرونتك الذهنية وتركيزك المطلق.
        </div>
      </div>

      {/* Log Session Modal (Save Data) */}
      <AnimatePresence>
        {showLogModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-50"
            >
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-6 text-white text-center">
                <div className="mx-auto w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-3">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-bold">رائع! جلستك قد انتهت</h3>
                <p className="text-sm text-indigo-100/90 mt-1">لقد أنجزت {completedMinutes} دقيقة من التركيز الفذ</p>
              </div>

              <div className="p-6 space-y-5">
                {/* Focus score representation */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700 text-center">ما هو مستواك في التركيز خلال هذه الجلسة؟</label>
                  <div className="flex justify-center space-x-2 space-x-reverse pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setFocusRating(star)}
                        className="text-2xl transition-transform hover:scale-125 focus:outline-none"
                      >
                        ⭐
                        <span className={`inline-block absolute right-0 bottom-0 ${star <= focusRating ? "opacity-100" : "opacity-30 filter grayscale"}`} />
                      </button>
                    ))}
                  </div>
                  <div className="text-center text-xs text-slate-400 font-medium">
                    {focusRating === 5 ? "تركيز أسطوري ومثالي!" : focusRating === 4 ? "جيد جداً تركيز رائع" : focusRating === 3 ? "لا بأس به تشتت طفيف" : focusRating === 2 ? "تشتت متكرر يحتاج تحسين" : "تشتت مفرط"}
                  </div>
                </div>

                {/* Session study notes */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-slate-700">ملاحظات سريعة حول ما أنجزته (اختياري):</label>
                  <textarea
                    rows={2}
                    placeholder="مثال: لخصت أول صفحتين من درس التاريخ وحفظت 10 مصطلحات..."
                    value={sessionNotes}
                    onChange={(e) => setSessionNotes(e.target.value)}
                    className="w-full px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-medium text-slate-800"
                  />
                </div>

                {/* Save button */}
                <div className="flex space-x-3 space-x-reverse pt-2">
                  <button
                    onClick={saveLoggedSession}
                    className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors shadow-lg shadow-indigo-100"
                  >
                    حفظ الجلسة في التقدم الدراسي
                  </button>
                  <button
                    onClick={() => {
                      setShowLogModal(false);
                      resetTimer("focus");
                    }}
                    className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
