import React, { useEffect, useRef, useState } from "react";
import StudentQuiz from "./StudentQuiz.jsx";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BarChartIcon,
  BellIcon,
  CheckIcon,
  ClockIcon,
  FileTextIcon,
  GridIcon,
  SearchIcon,
  SettingsIcon,
  SparkIcon,
  TrashIcon,
  UploadIcon,
  UserIcon,
} from "./components/Icons.jsx";

const LETTERS = ["A", "B", "C", "D"];

const QTYPE_OPTIONS = [
  { id: "mcq", label: "Multiple Choice (MCQ)" },
  { id: "true_false", label: "True / False" },
  { id: "fill_blank", label: "Fill in the Blanks" },
  { id: "short_answer", label: "Short Answer" },
  { id: "match", label: "Match the Following" },
];

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: GridIcon },
  { id: "classes", label: "Classes", icon: GridIcon },
  { id: "notes", label: "My Notes", icon: FileTextIcon },
  { id: "generate", label: "Generate Quiz", icon: SparkIcon },
  { id: "student_results", label: "Student Results", icon: UserIcon },
  { id: "history", label: "Quiz History", icon: ClockIcon },
  { id: "analytics", label: "Analytics", icon: BarChartIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function PerformanceAreaChart({ data }) {
  const points =
    data && data.length >= 2
      ? data.map((d, i) => ({
          label: d.label,
          value: d.percentage,
          x: (i / (data.length - 1)) * 460 + 40,
          y: 140 - (d.percentage / 100) * 115,
        }))
      : [
          { label: "Mon", value: 60, x: 40, y: 71 },
          { label: "Tue", value: 72, x: 116, y: 57 },
          { label: "Wed", value: 88, x: 193, y: 39 },
          { label: "Thu", value: 68, x: 270, y: 62 },
          { label: "Fri", value: 65, x: 346, y: 65 },
          { label: "Sat", value: 78, x: 423, y: 50 },
          { label: "Sun", value: 94, x: 500, y: 32 },
        ];

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} 145 L ${points[0].x} 145 Z`;

  return (
    <svg viewBox="0 0 530 175" className="area-chart-wrap" role="img" aria-label="Performance overview chart">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dcdcdc" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#dcdcdc" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {[0, 25, 50, 75, 100].map((tick) => {
        const y = 140 - (tick / 100) * 115;
        return (
          <g key={tick}>
            <line x1="36" y1={y} x2="510" y2={y} stroke="#323232" strokeWidth="1" />
            <text x="30" y={y + 4} textAnchor="end" fill="#8f8f8f" fontSize="10">
              {tick}%
            </text>
          </g>
        );
      })}
      <path d={areaPath} fill="url(#areaGrad)" />
      <path d={linePath} fill="none" stroke="#f0f0f0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, idx) => (
        <g key={idx}>
          <circle cx={p.x} cy={p.y} r="4.5" fill="#ffffff" stroke="#1f1f1f" strokeWidth="1.5" />
          <text x={p.x} y="164" textAnchor="middle" fill="#cfcfcf" fontSize="10">
            {p.label.slice(0, 6)}
          </text>
        </g>
      ))}
    </svg>
  );
}

function NotesGraphic() {
  return (
    <svg viewBox="0 0 210 140" className="welcome-art" fill="none" aria-hidden="true">
      <ellipse cx="105" cy="74" rx="82" ry="42" stroke="#5a5a5a" strokeWidth="1.5" strokeDasharray="4 4" transform="rotate(-12 105 74)" />
      <rect x="42" y="18" width="66" height="84" rx="10" fill="#cfcfcf" transform="rotate(-8 42 18)" />
      <line x1="56" y1="36" x2="88" y2="32" stroke="#666666" strokeWidth="4" strokeLinecap="round" />
      <line x1="58" y1="49" x2="94" y2="44" stroke="#7d7d7d" strokeWidth="4" strokeLinecap="round" />
      <line x1="60" y1="62" x2="86" y2="58" stroke="#7d7d7d" strokeWidth="4" strokeLinecap="round" />
      <rect x="116" y="48" width="68" height="72" rx="10" fill="#e5e5e5" />
      <rect x="128" y="61" width="12" height="12" rx="3" fill="#2a2a2a" />
      <path d="M130.5 67L133 69.5L137.5 64.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="147" y1="67" x2="173" y2="67" stroke="#6b6b6b" strokeWidth="4" strokeLinecap="round" />
      <rect x="128" y="80" width="12" height="12" rx="3" fill="#2a2a2a" />
      <path d="M130.5 86L133 88.5L137.5 83.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="147" y1="86" x2="170" y2="86" stroke="#6b6b6b" strokeWidth="4" strokeLinecap="round" />
      <rect x="128" y="99" width="12" height="12" rx="3" fill="#2a2a2a" />
      <line x1="147" y1="105" x2="164" y2="105" stroke="#6b6b6b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [daysFilter, setDaysFilter] = useState(7);

  // Module 1: Auth & User Profile
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem("n2q_token"))
  );
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("n2q_user");
      return saved ? JSON.parse(saved) : { id: null, name: "Student", email: "" };
    } catch {
      return { id: null, name: "Student", email: "" };
    }
  });
  const [authMode, setAuthMode] = useState("login"); // login | register | forgot
  const [authName, setAuthName] = useState("");
  const [authUniversity, setAuthUniversity] = useState("");
  const [authCollege, setAuthCollege] = useState("");
  const [authBranch, setAuthBranch] = useState("");
  const [authSemester, setAuthSemester] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authMsg, setAuthMsg] = useState("");
  // Profile & Complete Settings State
  const [settingsTab, setSettingsTab] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [appPrefs, setAppPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem("n2q_prefs");
      return saved
        ? JSON.parse(saved)
        : {
            staffId: "STF-001",
            phone: "",
            department: "",
            designation: "Assistant Professor",
            defaultDuration: 10,
            defaultQuestions: 5,
            defaultDifficulty: "Medium",
            enableTimer: true,
            allowRetake: true,
            shuffleQuestions: false,
            shuffleOptions: false,
            showAnswersAfter: true,
            passPercentage: 50,
            allowMultipleAttempts: true,
            resultsVisibility: "Immediate",
            exportFormat: "PDF",
            retentionPeriod: "1 Year",
            notifySubmission: true,
            notifyCompletion: true,
            notifyNewAttempt: true,
            notifyWeeklySummary: false,
            notifyEmail: true,
            notifyInApp: true,
            themeMode: "Dark",
            fontSize: "Medium",
            language: "English",
            sidebarStyle: "Expanded",
          };
    } catch {
      return {};
    }
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState("");

  // Dashboard & Notes Data
  const [dashboard, setDashboard] = useState({
    summary: { notes_uploaded: 0, quizzes_generated: 0, average_score: 0 },
    recent_activity: [],
    recent_quizzes: [],
    performance_chart: [],
    topics: [],
  });
  const [notes, setNotes] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);

  // Module 2: Upload State
  const [uploadMode, setUploadMode] = useState("text"); // text | files
  const [noteTitle, setNoteTitle] = useState("");
  const [noteText, setNoteText] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // Module 4 & 5: Quiz Customization State
  const [genMode, setGenMode] = useState(""); // "" | quiz | feedback
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [feedbackTopic, setFeedbackTopic] = useState("");
  const [feedbackCount, setFeedbackCount] = useState(5);
  const [customNoteId, setCustomNoteId] = useState("");
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [directFiles, setDirectFiles] = useState([]);
  const [directSyllabusText, setDirectSyllabusText] = useState("");
  const [quizInputMode, setQuizInputMode] = useState("file"); // file | text
  const [quizPrompt, setQuizPrompt] = useState("");
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState("Medium");
  const [selectedQtypes, setSelectedQtypes] = useState(["mcq", "true_false", "fill_blank"]);
  const [timeLimitMin, setTimeLimitMin] = useState(5);
  const [editorSavedMsg, setEditorSavedMsg] = useState("");
  const [syllabusAnalysis, setSyllabusAnalysis] = useState(null);

  // Module 6: Take Quiz (with Timer & Auto-Save)
  const [activeNote, setActiveNote] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [qId]: { selected_index, selected_text } }
  const [timeLeftSec, setTimeLeftSec] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const timerRef = useRef(null);

  // Module 7: Result
  const [result, setResult] = useState(null);
  const [studentResults, setStudentResults] = useState([]);
  const [quizHistory, setQuizHistory] = useState([]);
  const [respondentName, setRespondentName] = useState("");
  const [respondentRoll, setRespondentRoll] = useState("");
  const [resultFilterNoteId, setResultFilterNoteId] = useState(null);
  const [analyticsClassId, setAnalyticsClassId] = useState("all");
  const [resultFilterTitle, setResultFilterTitle] = useState("");

  // Classes Management State
  const [classesList, setClassesList] = useState(() => {
    try {
      const saved = localStorage.getItem("n2q_classes");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [newClassName, setNewClassName] = useState("");
  const [newClassDept, setNewClassDept] = useState("AI&DS");
  const [newClassCustomDept, setNewClassCustomDept] = useState("");
  const [newClassStrength, setNewClassStrength] = useState("");
  const [assignQuizId, setAssignQuizId] = useState({});

  function saveClasses(next) {
    setClassesList(next);
    localStorage.setItem("n2q_classes", JSON.stringify(next));
  }

  async function refreshStaffResults() {
    try {
      const [res1, res2] = await Promise.all([
        fetch("/api/staff/results"),
        fetch("/api/quizzes/history"),
      ]);
      if (res1.ok) setStudentResults(await res1.json());
      if (res2.ok) setQuizHistory(await res2.json());
    } catch {
      // ignore
    }
  }

  async function refreshDashboard(days = daysFilter) {
    try {
      const res = await fetch(`/api/dashboard?days=${days}`);
      if (res.ok) setDashboard(await res.json());
    } catch {
      // ignore
    }
  }

  async function refreshNotes() {
    try {
      const res = await fetch("/api/notes");
      if (res.ok) {
        const list = await res.json();
        setNotes(list);
        if (list.length > 0 && !customNoteId) setCustomNoteId(String(list[0].id));
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    refreshDashboard(daysFilter);
    refreshNotes();
    refreshStaffResults();
  }, [daysFilter]);

  // Apply live Font Size preference across the entire app
  useEffect(() => {
    const sizeMap = { Small: "14px", Medium: "16px", Large: "18px" };
    document.documentElement.style.fontSize = sizeMap[appPrefs.fontSize] || "16px";
  }, [appPrefs.fontSize]);

  // Countdown timer during active quiz
  useEffect(() => {
    if (page !== "quiz") {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setElapsedSec((e) => e + 1);
      setTimeLeftSec((t) => {
        if (timeLimitMin === 0) return 0;
        if (t <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [page, timeLimitMin]);

  // Auto-save answers in localStorage
  useEffect(() => {
    if (page === "quiz" && activeNote?.id) {
      localStorage.setItem(`n2q_autosave_${activeNote.id}`, JSON.stringify(answers));
    }
  }, [answers, page, activeNote]);

  // Auth handlers
  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthMsg("");
    try {
      if (authMode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: authName,
            university: authUniversity,
            college: authCollege,
            branch: authBranch,
            semester: authSemester,
            email: authEmail,
            password: authPassword,
          }),
        });
        const data = await res.json();
        if (!res.ok) return setAuthMsg(data.detail || "Registration failed.");
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem("n2q_user", JSON.stringify(data.user));
        localStorage.setItem("n2q_token", data.token);
        setAuthMsg("Account created and signed in.");
        setPage("dashboard");
      } else if (authMode === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail, password: authPassword }),
        });
        const data = await res.json();
        if (!res.ok) return setAuthMsg(data.detail || "Invalid credentials.");
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem("n2q_user", JSON.stringify(data.user));
        localStorage.setItem("n2q_token", data.token);
        setPage("dashboard");
      } else {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authEmail, new_password: authPassword }),
        });
        const data = await res.json();
        if (!res.ok) return setAuthMsg(data.detail || "Could not reset password.");
        setAuthMsg(data.message);
        setAuthMode("login");
      }
    } catch {
      setAuthMsg("Could not reach server.");
    }
  }

  // Notes upload handler (PDF, DOCX, TXT, Multi-file, or Paste text)
  async function handleUploadNotes(e) {
    e.preventDefault();
    setStatusMsg("");
    setLoading(true);
    try {
      let res;
      if (uploadMode === "text") {
        if (noteText.trim().length < 40) {
          setStatusMsg("Please enter at least 40 characters of notes.");
          setLoading(false);
          return;
        }
        res = await fetch("/api/notes/text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: noteTitle.trim() || "Untitled notes",
            content: noteText.trim(),
            count: Number(questionCount),
            difficulty,
            qtypes: selectedQtypes,
          }),
        });
      } else {
        if (!selectedFiles.length) {
          setStatusMsg("Select one or more PDF, DOCX, or TXT files.");
          setLoading(false);
          return;
        }
        const fd = new FormData();
        selectedFiles.forEach((f) => fd.append("files", f));
        fd.append("title", noteTitle.trim());
        res = await fetch("/api/notes/upload", { method: "POST", body: fd });
      }
      const data = await res.json();
      if (!res.ok) return setStatusMsg(data.detail || "Upload failed.");
      setNoteTitle("");
      setNoteText("");
      setSelectedFiles([]);
      setCustomNoteId(String(data.note.id));
      await refreshNotes();
      await refreshDashboard();
      setStatusMsg("Notes saved successfully.");
      setPage("notes");
    } catch {
      setStatusMsg("Unable to reach backend server.");
    } finally {
      setLoading(false);
    }
  }

  async function openAnalysis(noteId) {
    const res = await fetch(`/api/notes/${noteId}`);
    if (res.ok) {
      setSelectedAnalysis(await res.json());
      setPage("analysis");
    }
  }

  async function handleCustomGenerate(e) {
    e.preventDefault();
    setStatusMsg("");
    setEditorSavedMsg("");
    if (!selectedQtypes.length) return setStatusMsg("Select at least one question type.");
    if (!directFiles.length && !directSyllabusText.trim() && !customNoteId) {
      return setStatusMsg("Upload a PDF/DOCX/TXT file, paste syllabus text, or select existing notes.");
    }
    setLoading(true);
    try {
      let targetNoteId = customNoteId;
      if (directFiles.length > 0) {
        const fd = new FormData();
        directFiles.forEach((f) => fd.append("files", f));
        fd.append("title", newQuizTitle.trim());
        const upRes = await fetch("/api/notes/upload", { method: "POST", body: fd });
        const upData = await upRes.json();
        if (!upRes.ok) {
          setStatusMsg(upData.detail || "Could not read uploaded file.");
          return;
        }
        targetNoteId = String(upData.note.id);
        setCustomNoteId(targetNoteId);
        setDirectFiles([]);
        setNewQuizTitle("");
        await refreshNotes();
      } else if (directSyllabusText.trim().length >= 40) {
        const txtRes = await fetch("/api/notes/text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: newQuizTitle.trim() || directSyllabusText.trim().slice(0, 40) + (directSyllabusText.trim().length > 40 ? "..." : ""),
            content: directSyllabusText.trim(),
            count: Number(questionCount),
            difficulty,
            qtypes: selectedQtypes,
          }),
        });
        const txtData = await txtRes.json();
        if (!txtRes.ok) {
          setStatusMsg(txtData.detail || "Could not save syllabus text.");
          return;
        }
        targetNoteId = String(txtData.note.id);
        setCustomNoteId(targetNoteId);
        setDirectSyllabusText("");
        setNewQuizTitle("");
        await refreshNotes();
      }

      const res = await fetch(`/api/notes/${targetNoteId}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          count: Number(questionCount),
          difficulty,
          qtypes: selectedQtypes,
          prompt: quizPrompt.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) return setStatusMsg(data.detail || "Could not generate quiz.");
      setActiveNote(data.note);
      setQuestions(data.questions || []);
      setSyllabusAnalysis(data.analysis || null);
      setAnswers({});
      setCurrentIdx(0);
      setElapsedSec(0);
      setTimeLeftSec(timeLimitMin * 60);
      setResult(null);
      refreshDashboard();
      setPage("editor");
    } finally {
      setLoading(false);
    }
  }

  async function saveQuestionEdit(q) {
    setEditorSavedMsg("");
    const res = await fetch(`/api/questions/${q.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(q),
    });
    if (res.ok) setEditorSavedMsg("Changes saved.");
  }

  async function deleteEditorQuestion(qId) {
    const res = await fetch(`/api/questions/${qId}`, { method: "DELETE" });
    if (res.ok) setQuestions((prev) => prev.filter((item) => item.id !== qId));
  }

  async function addEditorQuestion() {
    if (!activeNote?.id) return;
    const blank = {
      qtype: "mcq",
      difficulty,
      question: "New question",
      options: ["Option A", "Option B", "Option C", "Option D"],
      correct_index: 0,
      answer_text: "",
      explanation: "",
      topic: "General",
      source_line: "",
    };
    const res = await fetch(`/api/notes/${activeNote.id}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(blank),
    });
    if (res.ok) {
      const created = await res.json();
      setQuestions((prev) => [...prev, created]);
      setEditorSavedMsg("Added new question.");
    }
  }

  async function startQuizForNote(noteId) {
    const res = await fetch(`/api/notes/${noteId}/questions`);
    if (!res.ok) return;
    const data = await res.json();
    setActiveNote(data.note);
    setQuestions(data.questions || []);
    setCurrentIdx(0);
    setElapsedSec(0);
    setTimeLeftSec(timeLimitMin * 60);
    try {
      const saved = localStorage.getItem(`n2q_autosave_${noteId}`);
      setAnswers(saved ? JSON.parse(saved) : {});
    } catch {
      setAnswers({});
    }
    setResult(null);
    setPage("quiz");
  }

  async function deleteNoteById(noteId) {
    await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
    refreshNotes();
    refreshDashboard();
  }

  async function submitQuiz() {
    setLoading(true);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note_id: activeNote.id,
          student_name: respondentName.trim() || user.name || "Student",
          student_roll: respondentRoll.trim() || user.email || "",
          time_taken_seconds: elapsedSec,
          answers: questions.map((q) => ({
            question_id: q.id,
            selected_index: answers[q.id]?.selected_index ?? -1,
            selected_text: answers[q.id]?.selected_text ?? "",
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.removeItem(`n2q_autosave_${activeNote.id}`);
        setResult(data);
        refreshDashboard();
        refreshStaffResults();
        setPage("results");
      }
    } finally {
      setLoading(false);
    }
  }

  function toggleQtype(id) {
    setSelectedQtypes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleLogout() {
    localStorage.removeItem("n2q_token");
    localStorage.removeItem("n2q_user");
    setIsAuthenticated(false);
    setAuthMode("login");
    setAuthPassword("");
    setAuthMsg("");
  }

  const currentQuestion = questions[currentIdx];
  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const [isMobileScreen, setIsMobileScreen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    function handleResize() {
      setIsMobileScreen(window.innerWidth < 768);
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const quizParam = new URLSearchParams(window.location.search).get("quiz");
  if (quizParam) {
    return <StudentQuiz quizId={quizParam} />;
  }

  if (isMobileScreen) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0f0f0f",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
        }}
      >
        <div
          style={{
            background: "#1c1c1c",
            border: "1px solid #333333",
            borderRadius: "18px",
            padding: "32px 24px",
            maxWidth: "380px",
            width: "100%",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div className="sidebar-logo-mark">
            <FileTextIcon width={24} height={24} />
          </div>
          <h1 style={{ margin: 0, fontSize: "1.35rem" }}>Desktop Only</h1>
          <p style={{ margin: 0, color: "#cfcfcf", fontSize: "0.94rem", lineHeight: 1.55 }}>
            This application is designed exclusively for desktop and laptop screens.
            Please open this link on a desktop computer or laptop to continue.
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#dcdcdc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
      >
        <section
          className="panel"
          style={{
            width: "100%",
            maxWidth: "460px",
            padding: "32px",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "8px" }}>
            <div className="sidebar-logo-mark">
              <FileTextIcon width={24} height={24} />
            </div>
            <h1 style={{ margin: 0, fontSize: "1.45rem" }}>Notes-to-Quiz Generator</h1>
            <div className="muted">Study Smart. Quiz Better.</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            <button
              type="button"
              className={authMode === "login" ? "pill-cta" : "view-pill"}
              style={{ justifyContent: "center", minHeight: "42px" }}
              onClick={() => { setAuthMode("login"); setAuthMsg(""); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={authMode === "register" ? "pill-cta" : "view-pill"}
              style={{ justifyContent: "center", minHeight: "42px" }}
              onClick={() => { setAuthMode("register"); setAuthMsg(""); }}
            >
              Sign Up
            </button>
          </div>

          {authMsg && <div className="alert">{authMsg}</div>}

          <form onSubmit={handleAuthSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {authMode === "register" && (
              <>
                <div className="field">
                  <label>Full Name</label>
                  <input className="input" required placeholder="Enter full name" value={authName} onChange={(e) => setAuthName(e.target.value)} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div className="field">
                    <label>University</label>
                    <input className="input" placeholder="Enter university" value={authUniversity} onChange={(e) => setAuthUniversity(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>College</label>
                    <input className="input" placeholder="Enter college" value={authCollege} onChange={(e) => setAuthCollege(e.target.value)} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div className="field">
                    <label>Branch</label>
                    <input className="input" placeholder="Enter branch" value={authBranch} onChange={(e) => setAuthBranch(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Semester</label>
                    <input className="input" placeholder="Enter semester" value={authSemester} onChange={(e) => setAuthSemester(e.target.value)} />
                  </div>
                </div>
              </>
            )}
            <div className="field">
              <label>Email Address</label>
              <input
                className="input"
                type="email"
                required
                placeholder="Enter email address"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label>{authMode === "forgot" ? "New Password" : "Password"}</label>
              <div style={{ position: "relative" }}>
                <input
                  className="input"
                  style={{ paddingRight: "68px" }}
                  type={showPassword ? "text" : "password"}
                  minLength={6}
                  required
                  placeholder="Enter your password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "#383838",
                    color: "#ffffff",
                    border: 0,
                    borderRadius: "8px",
                    padding: "5px 10px",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <button type="submit" className="pill-cta" style={{ justifyContent: "center", marginTop: "4px" }}>
              {authMode === "login"
                ? "Login to Continue"
                : authMode === "register"
                ? "Create Account"
                : "Reset Password"}
              <ArrowRightIcon />
            </button>
            {authMode === "login" && (
              <button
                type="button"
                className="view-all-btn"
                style={{ alignSelf: "center", marginTop: "4px" }}
                onClick={() => { setAuthMode("forgot"); setAuthMsg(""); }}
              >
                Forgot password?
              </button>
            )}
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="app-frame">
      {/* Left Sidebar */}
      <aside className="sidebar" aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="sidebar-logo-mark">
            <FileTextIcon width={24} height={24} />
          </div>
          <div className="sidebar-brand-title">
            Notes-to-Quiz
            <br />
            Generator
          </div>
          <div className="sidebar-brand-tag">Study Smart. Quiz Better.</div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`sidebar-link ${page === id ? "active" : ""}`}
              onClick={() => {
                setPage(id);
                setStatusMsg("");
                setProfileMenuOpen(false);
                setNotifMenuOpen(false);
                setPreviewTemplate(null);
                if (id === "generate") {
                  setGenMode("");
                } else if (id === "settings") {
                  setSettingsTab("");
                  setIsEditingProfile(false);
                  setProfileSavedMsg("");
                } else if (id === "student_results") {
                  setResultFilterNoteId(null);
                  setResultFilterTitle("");
                }
              }}
            >
              <span className="sidebar-link-icon">
                <Icon width={16} height={16} />
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={() => { setSettingsTab("profile"); setIsEditingProfile(false); setPage("settings"); }} style={{ cursor: "pointer" }}>
            <span className="avatar-circle" style={{ overflow: "hidden" }}>
              {user.avatar ? (
                <img src={user.avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="user-name">{user.name}</div>
              <div className="user-email">{user.email}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="workspace">
        <header className="topbar">
          <div className="search-wrap">
            <SearchIcon width={16} height={16} />
            <input
              type="search"
              className="search-input"
              placeholder="Search anything..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="topbar-icons">
            <div style={{ position: "relative" }}>
              {(() => {
                const completedAlerts = [];
                classesList.forEach((cls) => {
                  const strength = Number(cls.studentCount) || 0;
                  if (strength <= 0) return;
                  cls.quizzes.forEach((qz) => {
                    const hist = quizHistory.find((h) => String(h.note_id) === String(qz.note_id));
                    const attended = hist ? Number(hist.attendee_count) || 0 : 0;
                    if (attended >= strength) {
                      completedAlerts.push({
                        key: `${cls.id}-${qz.note_id}`,
                        title: `All students attended: ${qz.title}`,
                        meta: `${cls.name} (${attended}/${strength} completed)`,
                      });
                    }
                  });
                });
                return (
                  <>
                    <button
                      type="button"
                      className="top-icon-btn"
                      aria-label="Notifications"
                      style={{ position: "relative" }}
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setPreviewTemplate(null);
                        setNotifMenuOpen((o) => !o);
                      }}
                    >
                      <BellIcon />
                      {completedAlerts.length > 0 && (
                        <span
                          style={{
                            position: "absolute",
                            top: "6px",
                            right: "6px",
                            width: "9px",
                            height: "9px",
                            borderRadius: "50%",
                            background: "#ffffff",
                            border: "1px solid #1f1f1f",
                          }}
                        />
                      )}
                    </button>
                    {notifMenuOpen && (
                      <div
                        style={{
                          position: "fixed",
                          right: "24px",
                          top: "72px",
                          width: "310px",
                          background: "#1f1f1f",
                          border: "1px solid #444444",
                          borderRadius: "14px",
                          padding: "12px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "10px",
                          zIndex: 80,
                          boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
                        }}
                      >
                        <strong style={{ fontSize: "0.9rem" }}>Notifications</strong>

                        {completedAlerts.length > 0 && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            {completedAlerts.map((alert) => (
                              <div
                                key={alert.key}
                                style={{
                                  background: "#efefef",
                                  color: "#161616",
                                  padding: "9px 11px",
                                  borderRadius: "10px",
                                  fontSize: "0.82rem",
                                }}
                              >
                                <div style={{ fontWeight: 700 }}>{alert.title}</div>
                                <div style={{ fontSize: "0.73rem", opacity: 0.8 }}>{alert.meta}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {dashboard.recent_activity.length === 0 && completedAlerts.length === 0 ? (
                          <div className="muted" style={{ fontSize: "0.82rem", padding: "6px 0" }}>
                            No new notifications yet.
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "220px", overflowY: "auto" }}>
                            {dashboard.recent_activity.slice(0, 5).map((item, idx) => (
                              <div
                                key={idx}
                                style={{
                                  background: "#2a2a2a",
                                  padding: "8px 10px",
                                  borderRadius: "10px",
                                  fontSize: "0.82rem",
                                }}
                              >
                                <div style={{ fontWeight: 600 }}>{item.title}</div>
                                <div className="muted" style={{ fontSize: "0.73rem" }}>
                                  {item.meta} • {(item.date || "").slice(5, 10)}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="top-icon-btn profile-dot"
                aria-label="Account"
                style={{ overflow: "hidden", padding: 0 }}
                onClick={() => {
                  setNotifMenuOpen(false);
                  setPreviewTemplate(null);
                  setProfileMenuOpen((o) => !o);
                }}
              >
                {user.avatar ? (
                  <img src={user.avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <UserIcon />
                )}
              </button>
              {profileMenuOpen && (
                <div
                  style={{
                    position: "fixed",
                    right: "24px",
                    top: "72px",
                    minWidth: "170px",
                    background: "#1f1f1f",
                    border: "1px solid #444444",
                    borderRadius: "12px",
                    padding: "6px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                    zIndex: 80,
                    boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
                  }}
                >
                  <button
                    type="button"
                    className="view-pill"
                    style={{ width: "100%", justifyContent: "flex-start", textAlign: "left", border: 0, background: "transparent", padding: "8px 12px" }}
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setIsEditingProfile(false);
                      setSettingsTab("profile");
                      setPage("settings");
                    }}
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    className="view-pill"
                    style={{ width: "100%", justifyContent: "flex-start", textAlign: "left", border: 0, background: "#2e2e2e", padding: "8px 12px" }}
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <>
            <div className="mid-grid">
              <div className="left-stack">
                <section className="panel welcome-card">
                  <div className="welcome-copy">
                    <h1>
                      Welcome Back,
                      <br />
                      {user.name}!
                    </h1>
                    <p>
                      Turn your notes into interactive quizzes and track your performance.
                    </p>
                    <button
                      type="button"
                      className="pill-cta"
                      onClick={() => setPage("generate")}
                    >
                      Generate New Quiz
                      <ArrowRightIcon />
                    </button>
                  </div>
                  <NotesGraphic />
                </section>

                <div className="stats-row">
                  <div className="stat-card">
                    <div className="stat-left">
                      <div className="stat-icon-box">
                        <FileTextIcon width={20} height={20} />
                      </div>
                      <div>
                        <div className="stat-num">{dashboard.summary.notes_uploaded}</div>
                        <div className="stat-label">Notes Uploaded</div>
                      </div>
                    </div>
                    <button type="button" className="stat-arrow-btn" onClick={() => setPage("notes")}>
                      <ArrowRightIcon width={14} height={14} />
                    </button>
                  </div>

                  <div className="stat-card">
                    <div className="stat-left">
                      <div className="stat-icon-box">
                        <SparkIcon width={20} height={20} />
                      </div>
                      <div>
                        <div className="stat-num">{dashboard.summary.quizzes_generated}</div>
                        <div className="stat-label">Quizzes Generated</div>
                      </div>
                    </div>
                    <button type="button" className="stat-arrow-btn" onClick={() => setPage("history")}>
                      <ArrowRightIcon width={14} height={14} />
                    </button>
                  </div>

                  <div className="stat-card">
                    <div className="stat-left">
                      <div className="stat-icon-box">
                        <BarChartIcon width={20} height={20} />
                      </div>
                      <div>
                        <div className="stat-num">{dashboard.summary.average_score}%</div>
                        <div className="stat-label">Average Score</div>
                      </div>
                    </div>
                    <button type="button" className="stat-arrow-btn" onClick={() => setPage("analytics")}>
                      <ArrowRightIcon width={14} height={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="right-stack">
                <section className="panel" style={{ flex: 1 }}>
                  <div className="panel-head">
                    <h2 className="panel-title">
                      <ClockIcon width={16} height={16} /> Recent Activity
                    </h2>
                    <button type="button" className="view-all-btn" onClick={() => setPage("history")}>
                      View All <ArrowRightIcon width={13} height={13} />
                    </button>
                  </div>
                  {dashboard.recent_activity.length === 0 ? (
                    <p className="muted">No activity yet. Upload notes to start.</p>
                  ) : (
                    <div className="activity-list">
                      {dashboard.recent_activity.slice(0, 3).map((item, idx) => (
                        <div className="activity-row" key={idx}>
                          <span className="activity-badge">
                            {item.type === "note_uploaded" ? (
                              <FileTextIcon width={14} height={14} />
                            ) : (
                              <CheckIcon width={14} height={14} />
                            )}
                          </span>
                          <div className="activity-info">
                            <div className="activity-name">{item.title}</div>
                            <div className="activity-sub">{item.meta}</div>
                          </div>
                          <span className="activity-time">{(item.date || "").slice(5, 10)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="panel">
                  <div className="panel-head">
                    <h2 className="panel-title">Quick Actions</h2>
                  </div>
                  <div className="quick-grid">
                    <button type="button" className="quick-tile" onClick={() => { setUploadMode("files"); setPage("notes"); }}>
                      <UploadIcon width={16} height={16} /> Upload Notes
                    </button>
                    <button type="button" className="quick-tile" onClick={() => setPage("generate")}>
                      <SparkIcon width={16} height={16} /> Generate Quiz
                    </button>
                    <button type="button" className="quick-tile" onClick={() => setPage("analytics")}>
                      <BarChartIcon width={16} height={16} /> View Analytics
                    </button>
                    <button type="button" className="quick-tile" onClick={() => { setSettingsTab("profile"); setPage("settings"); }}>
                      <UserIcon width={16} height={16} /> Profile
                    </button>
                  </div>
                </section>
              </div>
            </div>

            <div className="bottom-grid">
              <section className="panel">
                <div className="panel-head">
                  <h2 className="panel-title">
                    <BarChartIcon width={16} height={16} /> Performance Overview
                  </h2>
                  <select className="filter-select" value={daysFilter} onChange={(e) => setDaysFilter(Number(e.target.value))}>
                    <option value={7}>Last 7 Days</option>
                    <option value={30}>Last 30 Days</option>
                  </select>
                </div>
                <PerformanceAreaChart data={dashboard.performance_chart} />
              </section>

              <section className="panel">
                <div className="panel-head">
                  <h2 className="panel-title">
                    <FileTextIcon width={16} height={16} /> Recent Quizzes
                  </h2>
                  <button type="button" className="view-all-btn" onClick={() => setPage("history")}>
                    View All <ArrowRightIcon width={13} height={13} />
                  </button>
                </div>
                {dashboard.recent_quizzes.length === 0 ? (
                  <p className="muted">No quizzes completed yet.</p>
                ) : (
                  <div className="quiz-list">
                    {dashboard.recent_quizzes.slice(0, 3).map((q) => (
                      <div className="quiz-row" key={q.attempt_id}>
                        <div className="quiz-row-left">
                          <span className="activity-badge">
                            <FileTextIcon width={14} height={14} />
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div className="activity-name">{q.title}</div>
                            <div className="activity-sub">
                              {q.question_count} Questions • {q.percentage}%
                            </div>
                          </div>
                        </div>
                        <span className="quiz-row-date">{(q.date || "").slice(0, 10)}</span>
                        <button type="button" className="view-pill" onClick={() => startQuizForNote(q.note_id)}>
                          View
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}

        {/* MODULE 1: LOGIN / REGISTER / FORGOT PASSWORD */}
        {page === "auth" && (
          <section className="panel" style={{ maxWidth: "480px", margin: "20px auto", width: "100%" }}>
            <div className="panel-head">
              <h1 style={{ margin: 0, fontSize: "1.35rem" }}>
                {authMode === "login" ? "Sign In" : authMode === "register" ? "Create Account" : "Reset Password"}
              </h1>
              <div style={{ display: "flex", gap: "6px" }}>
                <button type="button" className={authMode === "login" ? "pill-cta" : "view-pill"} onClick={() => { setAuthMode("login"); setAuthMsg(""); }}>Login</button>
                <button type="button" className={authMode === "register" ? "pill-cta" : "view-pill"} onClick={() => { setAuthMode("register"); setAuthMsg(""); }}>Sign Up</button>
              </div>
            </div>

            {authMsg && <div className="alert" style={{ marginBottom: "12px" }}>{authMsg}</div>}

            <form onSubmit={handleAuthSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {authMode === "register" && (
                <div className="field">
                  <label>Full Name</label>
                  <input className="input" required value={authName} onChange={(e) => setAuthName(e.target.value)} />
                </div>
              )}
              <div className="field">
                <label>Email</label>
                <input className="input" type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} />
              </div>
              <div className="field">
                <label>{authMode === "forgot" ? "New Password" : "Password"}</label>
                <input className="input" type="password" minLength={6} required value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} />
              </div>
              <button type="submit" className="pill-cta" style={{ justifyContent: "center" }}>
                {authMode === "login" ? "Sign In" : authMode === "register" ? "Create Account" : "Update Password"}
              </button>
              {authMode === "login" && (
                <button type="button" className="view-all-btn" style={{ alignSelf: "center" }} onClick={() => setAuthMode("forgot")}>
                  Forgot password?
                </button>
              )}
            </form>
            {previewTemplate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  zIndex: 60,
                }}
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  className="panel"
                  style={{ width: "100%", maxWidth: "560px", maxHeight: "85vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{previewTemplate.title}</h2>
                      <div className="muted">{previewTemplate.desc}</div>
                    </div>
                    <button type="button" className="view-pill" onClick={() => setPreviewTemplate(null)}>
                      Close
                    </button>
                  </div>
                  {previewTemplate.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                      <strong>{idx + 1}. {q.question}</strong>
                      <ul style={{ margin: "8px 0 0", paddingLeft: "18px", color: "#cfcfcf", fontSize: "0.88rem" }}>
                        {q.options.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="pill-cta"
                    style={{ justifyContent: "center" }}
                    onClick={() => {
                      const tpl = previewTemplate;
                      setPreviewTemplate(null);
                      setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                      setQuestions(
                        tpl.questions.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                      setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                      setPage("editor");
                    }}
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* MODULE 2: MY NOTES & MULTI-FILE UPLOAD */}
        {page === "notes" && (
          <section className="panel" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "18px" }}>
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <h1 style={{ margin: 0, fontSize: "1.4rem" }}>My Notes</h1>
              <div style={{ display: "flex", gap: "8px" }}>
                <button type="button" className={uploadMode === "text" ? "pill-cta" : "view-pill"} onClick={() => setUploadMode("text")}>Paste Notes</button>
                <button type="button" className={uploadMode === "files" ? "pill-cta" : "view-pill"} onClick={() => setUploadMode("files")}>Upload PDF / DOCX / TXT</button>
              </div>
            </div>

            {statusMsg && <div className="alert">{statusMsg}</div>}

            <form onSubmit={handleUploadNotes} style={{ display: "flex", flexDirection: "column", gap: "12px", background: "#262626", padding: "16px", borderRadius: "14px" }}>
              <div className="field">
                <label>Title</label>
                <input className="input" placeholder="e.g. Operating Systems Unit 1" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} />
              </div>
              {uploadMode === "text" ? (
                <div className="field">
                  <label>Paste Notes</label>
                  <textarea className="textarea" placeholder="Paste your notes here..." value={noteText} onChange={(e) => setNoteText(e.target.value)} />
                </div>
              ) : (
                <div className="field">
                  <label>Select Multiple Files (PDF, DOCX, TXT)</label>
                  <input
                    className="input"
                    type="file"
                    multiple
                    accept=".pdf,.docx,.txt,.md"
                    onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                  />
                  {selectedFiles.length > 0 && (
                    <span className="muted">{selectedFiles.length} file(s) selected: {selectedFiles.map((f) => f.name).join(", ")}</span>
                  )}
                </div>
              )}
              <div>
                <button type="submit" className="pill-cta" disabled={loading}>
                  {loading ? "Saving..." : "Save Notes"} <ArrowRightIcon />
                </button>
              </div>
            </form>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Topics</th>
                    <th>Questions</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNotes.map((n) => (
                    <tr key={n.id}>
                      <td>{n.title}</td>
                      <td className="muted">{(n.topics || []).slice(0, 2).join(", ") || "General"}</td>
                      <td>{n.question_count}</td>
                      <td style={{ display: "flex", gap: "8px" }}>
                        <button type="button" className="view-pill" onClick={() => { setCustomNoteId(String(n.id)); setPage("generate"); }}>Generate Quiz</button>
                        <button type="button" className="view-pill" onClick={() => deleteNoteById(n.id)}><TrashIcon width={14} height={14} /></button>
                      </td>
                    </tr>
                  ))}
                  {filteredNotes.length === 0 && (
                    <tr><td colSpan={4} className="muted">No notes uploaded yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            {previewTemplate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  zIndex: 60,
                }}
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  className="panel"
                  style={{ width: "100%", maxWidth: "560px", maxHeight: "85vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{previewTemplate.title}</h2>
                      <div className="muted">{previewTemplate.desc}</div>
                    </div>
                    <button type="button" className="view-pill" onClick={() => setPreviewTemplate(null)}>
                      Close
                    </button>
                  </div>
                  {previewTemplate.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                      <strong>{idx + 1}. {q.question}</strong>
                      <ul style={{ margin: "8px 0 0", paddingLeft: "18px", color: "#cfcfcf", fontSize: "0.88rem" }}>
                        {q.options.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="pill-cta"
                    style={{ justifyContent: "center" }}
                    onClick={() => {
                      const tpl = previewTemplate;
                      setPreviewTemplate(null);
                      setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                      setQuestions(
                        tpl.questions.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                      setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                      setPage("editor");
                    }}
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Notes Analysis screen removed per user request */}

        {/* MODULE 4 & 5: QUIZ CUSTOMIZATION & FEEDBACK TEMPLATES */}
        {page === "generate" && (
          <section className="panel" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "18px" }}>
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <h1 style={{ margin: 0, fontSize: "1.4rem" }}>
                {genMode === ""
                  ? "What would you like to create?"
                  : genMode === "quiz"
                  ? "Generate Educational Quiz"
                  : "Create Feedback Form"}
              </h1>
              {genMode !== "" && (
                <button
                  type="button"
                  className="view-pill"
                  onClick={() => setGenMode("")}
                >
                  ← Back
                </button>
              )}
            </div>

            {genMode === "" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={() => setGenMode("quiz")}
                  style={{
                    background: "#262626",
                    border: "1px solid #444444",
                    borderRadius: "18px",
                    padding: "36px 24px",
                    color: "#ffffff",
                    fontFamily: "inherit",
                    textAlign: "left",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <div className="stat-icon-box"><SparkIcon width={22} height={22} /></div>
                  <strong style={{ fontSize: "1.25rem" }}>Educational Quiz</strong>
                  <span className="muted">Upload PDF, DOCX, TXT or choose saved notes to create an editable quiz.</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGenMode("feedback")}
                  style={{
                    background: "#262626",
                    border: "1px solid #444444",
                    borderRadius: "18px",
                    padding: "36px 24px",
                    color: "#ffffff",
                    fontFamily: "inherit",
                    textAlign: "left",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <div className="stat-icon-box"><FileTextIcon width={22} height={22} /></div>
                  <strong style={{ fontSize: "1.25rem" }}>Feedback Form</strong>
                  <span className="muted">Pick a ready-made feedback template and customize it for your class or event.</span>
                </button>
              </div>
            )}

            {genMode === "feedback" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const topic = feedbackTopic.trim();
                    if (!topic) return;
                    const pool = [
                      { question: `How would you rate your overall experience with ${topic}?`, options: ["Excellent", "Good", "Average", "Needs Improvement"] },
                      { question: `How clear and well-organized was ${topic}?`, options: ["Very Clear", "Clear", "Somewhat Clear", "Unclear"] },
                      { question: `How useful was ${topic} for your learning or goals?`, options: ["Very Useful", "Useful", "Slightly Useful", "Not Useful"] },
                      { question: `Were the time and pace for ${topic} appropriate?`, options: ["Perfect", "Slightly Fast", "Slightly Slow", "Too Short / Long"] },
                      { question: `How satisfied are you with the support/guidance during ${topic}?`, options: ["Very Satisfied", "Satisfied", "Neutral", "Dissatisfied"] },
                      { question: `Would you recommend ${topic} to others?`, options: ["Definitely", "Probably", "Maybe", "No"] },
                      { question: `What improvements would you suggest for ${topic}?`, options: ["More practical examples", "Better pacing", "More Q&A time", "Everything was great"] },
                    ];
                    const chosen = pool.slice(0, Number(feedbackCount) || 5);
                    const fbTitle = `${topic} — Feedback`;
                    // Save feedback form to backend so it shows up in Quiz History
                    try {
                      const res = await fetch("/api/notes/text", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          title: fbTitle,
                          content: `Feedback form created for ${topic}. ` + chosen.map((c) => c.question).join(" "),
                          count: chosen.length,
                          difficulty: "Easy",
                          qtypes: ["mcq"],
                        }),
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setActiveNote({ id: data.note.id, title: fbTitle });
                        const savedQs = [];
                        for (const q of chosen) {
                          const qRes = await fetch(`/api/notes/${data.note.id}/questions`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              qtype: "mcq",
                              difficulty: "Easy",
                              question: q.question,
                              options: q.options,
                              correct_index: 0,
                              explanation: "",
                              topic: "Feedback",
                              source_line: "",
                            }),
                          });
                          if (qRes.ok) savedQs.push(await qRes.json());
                        }
                        // remove auto-placeholder questions created by /api/notes/text
                        for (const oldQ of data.questions || []) {
                          await fetch(`/api/questions/${oldQ.id}`, { method: "DELETE" });
                        }
                        setQuestions(savedQs);
                        await refreshNotes();
                        await refreshStaffResults();
                        await refreshDashboard();
                      }
                    } catch {
                      setActiveNote({ id: `fb-${Date.now()}`, title: fbTitle });
                      setQuestions(
                        chosen.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                    }
                    setFeedbackTopic("");
                    setEditorSavedMsg(`Saved "${fbTitle}" to Quiz History. Edit any question as needed.`);
                    setPage("editor");
                  }}
                  style={{
                    background: "#262626",
                    border: "1px solid #444444",
                    borderRadius: "14px",
                    padding: "16px",
                    display: "grid",
                    gridTemplateColumns: "1fr 140px auto",
                    gap: "12px",
                    alignItems: "end",
                  }}
                >
                  <div className="field">
                    <label>Auto-Generate Feedback Form from Topic</label>
                    <input
                      className="input"
                      required
                      placeholder="e.g. Python Workshop, Semester 4 Feedback, Lab Session"
                      value={feedbackTopic}
                      onChange={(e) => setFeedbackTopic(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Questions</label>
                    <select
                      className="select"
                      value={feedbackCount}
                      onChange={(e) => setFeedbackCount(Number(e.target.value))}
                    >
                      <option value={3}>3 Questions</option>
                      <option value={5}>5 Questions</option>
                      <option value={7}>7 Questions</option>
                    </select>
                  </div>
                  <button type="submit" className="pill-cta" style={{ minHeight: "44px", whiteSpace: "nowrap" }}>
                    Generate Form <ArrowRightIcon />
                  </button>
                </form>

                <div className="muted" style={{ fontSize: "0.85rem" }}>Or choose a ready-made template:</div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                {[
                  {
                    title: "Course / Subject Feedback",
                    desc: "Collect feedback on syllabus coverage, teaching clarity, and pace.",
                    questions: [
                      { question: "How clearly were the concepts explained?", options: ["Excellent", "Good", "Average", "Needs Improvement"] },
                      { question: "Was the pace of the course comfortable?", options: ["Perfect", "Slightly Fast", "Slightly Slow", "Too Fast"] },
                      { question: "Overall satisfaction with the subject?", options: ["Very Satisfied", "Satisfied", "Neutral", "Dissatisfied"] },
                    ],
                  },
                  {
                    title: "Event / Workshop Feedback",
                    desc: "Gather ratings on organization, speaker quality, and usefulness.",
                    questions: [
                      { question: "How would you rate the overall event?", options: ["5 - Excellent", "4 - Good", "3 - Average", "2 - Poor"] },
                      { question: "How useful was the session content?", options: ["Very Useful", "Useful", "Somewhat Useful", "Not Useful"] },
                      { question: "Would you recommend future workshops?", options: ["Definitely", "Probably", "Maybe", "No"] },
                    ],
                  },
                  {
                    title: "Faculty / Staff Feedback",
                    desc: "Evaluate communication, doubt clearing, and student engagement.",
                    questions: [
                      { question: "How well does the faculty clear student doubts?", options: ["Always", "Most of the time", "Sometimes", "Rarely"] },
                      { question: "Rate the faculty's subject knowledge:", options: ["Excellent", "Good", "Average", "Fair"] },
                      { question: "How engaging are the classroom sessions?", options: ["Very Engaging", "Engaging", "Neutral", "Needs Improvement"] },
                    ],
                  },
                  {
                    title: "Lab / Practical Feedback",
                    desc: "Check lab equipment, guidance quality, and time adequacy.",
                    questions: [
                      { question: "Were lab systems and tools working properly?", options: ["Yes, All", "Most of them", "Some issues", "Many issues"] },
                      { question: "Was enough guidance given during practicals?", options: ["Yes, Completely", "Mostly", "Somewhat", "No"] },
                      { question: "Was the lab duration sufficient to finish tasks?", options: ["Yes", "Almost", "Needed more time", "No"] },
                    ],
                  },
                ].map((tpl) => (
                  <div
                    key={tpl.title}
                    style={{
                      background: "#262626",
                      border: "1px solid #3f3f3f",
                      borderRadius: "14px",
                      padding: "16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: "1rem" }}>{tpl.title}</strong>
                      <p className="muted" style={{ margin: "6px 0 0" }}>{tpl.desc}</p>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="view-pill"
                        style={{ minHeight: "38px", flex: 1 }}
                        onClick={() => setPreviewTemplate(tpl)}
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        className="pill-cta"
                        style={{ minHeight: "38px", flex: 1, justifyContent: "center" }}
                        onClick={() => {
                          setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                          setQuestions(
                            tpl.questions.map((q, idx) => ({
                              id: Date.now() + idx,
                              qtype: "mcq",
                              difficulty: "Easy",
                              question: q.question,
                              options: q.options,
                              correct_index: 0,
                              explanation: "",
                              topic: "Feedback",
                              source_line: "",
                            }))
                          );
                          setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                          setPage("editor");
                        }}
                      >
                        Use Template
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              </div>
            )}
            {genMode === "quiz" && (
            <>
            {statusMsg && <div className="alert" style={{ marginBottom: "12px" }}>{statusMsg}</div>}
            <form onSubmit={handleCustomGenerate} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className={quizInputMode === "file" ? "pill-cta" : "view-pill"}
                  style={{ minHeight: "38px" }}
                  onClick={() => {
                    setQuizInputMode("file");
                    setDirectSyllabusText("");
                  }}
                >
                  Upload File (PDF / DOCX / TXT)
                </button>
                <button
                  type="button"
                  className={quizInputMode === "text" ? "pill-cta" : "view-pill"}
                  style={{ minHeight: "38px" }}
                  onClick={() => {
                    setQuizInputMode("text");
                    setDirectFiles([]);
                  }}
                >
                  Paste Syllabus / Notes Text
                </button>
              </div>

              {quizInputMode === "file" ? (
                <div className="field" style={{ background: "#262626", padding: "14px", borderRadius: "12px", border: "1px dashed #555555" }}>
                  <label>Upload PDF / DOCX / TXT directly (auto-analyzed)</label>
                  <input
                    className="input"
                    type="file"
                    multiple
                    accept=".pdf,.docx,.txt,.md"
                    onChange={(e) => setDirectFiles(Array.from(e.target.files || []))}
                  />
                  {directFiles.length > 0 && (
                    <span className="muted">
                      Ready to analyze: {directFiles.map((f) => f.name).join(", ")}
                    </span>
                  )}
                </div>
              ) : (
                <div className="field" style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                  <label>Paste Syllabus / Notes Text</label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: "120px" }}
                    placeholder="Paste your syllabus, unit topics, or lecture notes here..."
                    value={directSyllabusText}
                    onChange={(e) => setDirectSyllabusText(e.target.value)}
                  />
                </div>
              )}

              <div className="field" style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                <label>Prompt / Instructions (Optional)</label>
                <textarea
                  className="textarea"
                  style={{ minHeight: "90px" }}
                  placeholder="e.g. Focus on definitions and important concepts from Unit 2, create tricky conceptual questions..."
                  value={quizPrompt}
                  onChange={(e) => setQuizPrompt(e.target.value)}
                />
                <span className="muted" style={{ fontSize: "0.78rem" }}>
                  Write specific instructions or topics to prioritize while deeply analyzing your uploaded files.
                </span>
              </div>

              <div className="field">
                <label>Quiz Name</label>
                <input
                  className="input"
                  type="text"
                  placeholder="e.g. DBMS Unit 1 Quiz"
                  value={newQuizTitle}
                  onChange={(e) => setNewQuizTitle(e.target.value)}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
                <div className="field">
                  <label>Difficulty</label>
                  <select className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </div>
                <div className="field">
                  <label>Questions</label>
                  <select className="select" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}>
                    <option value={5}>5</option>
                    <option value={8}>8</option>
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                  </select>
                </div>
                <div className="field">
                  <label>Time Limit</label>
                  <select className="select" value={timeLimitMin} onChange={(e) => setTimeLimitMin(Number(e.target.value))}>
                    <option value={0}>No Limit</option>
                    <option value={5}>5 Minutes</option>
                    <option value={10}>10 Minutes</option>
                    <option value={15}>15 Minutes</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Question Types</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {QTYPE_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={selectedQtypes.includes(t.id) ? "pill-cta" : "view-pill"}
                      style={{ minHeight: "38px" }}
                      onClick={() => toggleQtype(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ background: "#262626", padding: "16px", borderRadius: "12px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <strong>Quiz Settings</strong>
                <div className="field" style={{ maxWidth: "220px" }}>
                  <label>Pass Percentage (%)</label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    max={100}
                    value={appPrefs.passPercentage ?? 50}
                    onChange={(e) => setAppPrefs({ ...appPrefs, passPercentage: Number(e.target.value) })}
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {[
                    ["enableTimer", "Enable Timer"],
                    ["allowRetake", "Allow Quiz Retake"],
                    ["shuffleQuestions", "Shuffle Questions"],
                    ["shuffleOptions", "Shuffle Answer Options"],
                    ["showAnswersAfter", "Show Correct Answers After Submission"],
                  ].map(([key, label]) => (
                    <label key={key} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.88rem", color: "#d4d4d4" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(appPrefs[key])}
                        onChange={(e) => {
                          const next = { ...appPrefs, [key]: e.target.checked };
                          setAppPrefs(next);
                          localStorage.setItem("n2q_prefs", JSON.stringify(next));
                        }}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <button type="submit" className="pill-cta" disabled={loading || (!directFiles.length && !directSyllabusText.trim() && !customNoteId)}>
                  {loading ? "Analyzing & Creating Quiz..." : "Analyze & Create Editable Quiz"} <ArrowRightIcon />
                </button>
              </div>
            </form>
            </>
            )}
            {previewTemplate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  zIndex: 60,
                }}
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  className="panel"
                  style={{ width: "100%", maxWidth: "560px", maxHeight: "85vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{previewTemplate.title}</h2>
                      <div className="muted">{previewTemplate.desc}</div>
                    </div>
                    <button type="button" className="view-pill" onClick={() => setPreviewTemplate(null)}>
                      Close
                    </button>
                  </div>
                  {previewTemplate.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                      <strong>{idx + 1}. {q.question}</strong>
                      <ul style={{ margin: "8px 0 0", paddingLeft: "18px", color: "#cfcfcf", fontSize: "0.88rem" }}>
                        {q.options.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="pill-cta"
                    style={{ justifyContent: "center" }}
                    onClick={() => {
                      const tpl = previewTemplate;
                      setPreviewTemplate(null);
                      setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                      setQuestions(
                        tpl.questions.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                      setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                      setPage("editor");
                    }}
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* GOOGLE FORMS-STYLE QUIZ EDITOR */}
        {page === "editor" && (
          <section className="panel" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.4rem" }}>{activeNote?.title || "Edit Quiz"}</h1>
                <div className="muted">Review, edit, add, or remove questions before starting the quiz.</div>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="view-pill"
                  style={{ minHeight: "40px" }}
                  onClick={() => setPage("history")}
                >
                  ← Back
                </button>
                <button type="button" className="view-pill" style={{ minHeight: "40px" }} onClick={addEditorQuestion}>
                  + Add Question
                </button>
                <button
                  type="button"
                  className="view-pill"
                  style={{ minHeight: "40px" }}
                  onClick={() => {
                    const url = `${window.location.origin}/?quiz=${activeNote?.id || ""}`;
                    if (navigator.clipboard) navigator.clipboard.writeText(url);
                    setEditorSavedMsg(`Student share link copied: ${url}`);
                  }}
                >
                  Copy Student Link
                </button>
                <button
                  type="button"
                  className="pill-cta"
                  onClick={() => {
                    refreshStaffResults();
                    setPage("history");
                  }}
                >
                  Save & Finish
                </button>
              </div>
            </div>

            {editorSavedMsg && <div className="alert">{editorSavedMsg}</div>}

            {syllabusAnalysis && (
              <div style={{ background: "#242424", border: "1px solid #3f3f3f", borderRadius: "14px", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <strong style={{ fontSize: "0.9rem" }}>Analyzed Syllabus Topics & Key Concepts</strong>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {(syllabusAnalysis.topics || []).map((t) => (
                    <span key={t} className="view-pill">{t}</span>
                  ))}
                </div>
                {(syllabusAnalysis.keywords || []).length > 0 && (
                  <div className="muted" style={{ fontSize: "0.8rem" }}>
                    Key answers / terms checked: {syllabusAnalysis.keywords.join(", ")}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {questions.map((q, qIdx) => (
                <div key={q.id} style={{ background: "#292929", border: "1px solid #3f3f3f", borderRadius: "14px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                    <span className="view-pill">Q{qIdx + 1} • {q.qtype.toUpperCase()}</span>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button type="button" className="view-pill" onClick={() => saveQuestionEdit(q)}>Save</button>
                      <button type="button" className="view-pill" onClick={() => deleteEditorQuestion(q.id)} aria-label="Delete question">
                        <TrashIcon width={14} height={14} />
                      </button>
                    </div>
                  </div>

                  <input
                    className="input"
                    value={q.question}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuestions((prev) => prev.map((item) => (item.id === q.id ? { ...item, question: val } : item)));
                    }}
                  />

                  {q.options && q.options.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correct_index === optIdx}
                            onChange={() =>
                              setQuestions((prev) => prev.map((item) => (item.id === q.id ? { ...item, correct_index: optIdx } : item)))
                            }
                            aria-label={`Mark option ${LETTERS[optIdx]} as correct`}
                          />
                          <input
                            className="input"
                            style={{ minHeight: "38px" }}
                            value={opt}
                            onChange={(e) => {
                              const val = e.target.value;
                              setQuestions((prev) =>
                                prev.map((item) =>
                                  item.id === q.id
                                    ? { ...item, options: item.options.map((o, idx) => (idx === optIdx ? val : o)) }
                                    : item
                                )
                              );
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <input
                      className="input"
                      placeholder="Expected answer"
                      value={q.answer_text || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuestions((prev) => prev.map((item) => (item.id === q.id ? { ...item, answer_text: val } : item)));
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
            {previewTemplate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  zIndex: 60,
                }}
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  className="panel"
                  style={{ width: "100%", maxWidth: "560px", maxHeight: "85vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{previewTemplate.title}</h2>
                      <div className="muted">{previewTemplate.desc}</div>
                    </div>
                    <button type="button" className="view-pill" onClick={() => setPreviewTemplate(null)}>
                      Close
                    </button>
                  </div>
                  {previewTemplate.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                      <strong>{idx + 1}. {q.question}</strong>
                      <ul style={{ margin: "8px 0 0", paddingLeft: "18px", color: "#cfcfcf", fontSize: "0.88rem" }}>
                        {q.options.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="pill-cta"
                    style={{ justifyContent: "center" }}
                    onClick={() => {
                      const tpl = previewTemplate;
                      setPreviewTemplate(null);
                      setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                      setQuestions(
                        tpl.questions.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                      setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                      setPage("editor");
                    }}
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Staff-only portal: quiz-taking screen removed */}

        {/* MODULE 7: RESULTS & PERFORMANCE ANALYSIS */}
        {page === "results" && result && (
          <section className="panel" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.45rem" }}>
                  Score: {result.score}/{result.total} ({result.percentage}%)
                </h1>
                <div className="muted">Time taken: {formatSeconds(result.time_taken_seconds || 0)}</div>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <a
                  className="view-pill"
                  style={{ display: "inline-flex", alignItems: "center", textDecoration: "none", minHeight: "40px" }}
                  href={`/api/attempts/${result.attempt_id}/download`}
                  download
                >
                  Download Report
                </a>
                <button type="button" className="view-pill" style={{ minHeight: "40px" }} onClick={() => startQuizForNote(activeNote.id)}>Retry</button>
                <button type="button" className="pill-cta" onClick={() => setPage("dashboard")}>Dashboard</button>
              </div>
            </div>
            {result.results.map((item, idx) => (
              <div key={item.question_id} style={{ background: "#2a2a2a", padding: "14px", borderRadius: "12px" }}>
                <strong>{idx + 1}. {item.question}</strong>
                <div className="muted" style={{ marginTop: "4px" }}>
                  Status: {item.is_correct ? "Correct" : "Wrong"} • Correct answer:{" "}
                  {item.answer_text || (item.options[item.correct_index] ?? "")}
                </div>
                <p style={{ margin: "6px 0 0", fontSize: "0.88rem", color: "#d4d4d4" }}>{item.explanation}</p>
              </div>
            ))}
            {previewTemplate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  zIndex: 60,
                }}
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  className="panel"
                  style={{ width: "100%", maxWidth: "560px", maxHeight: "85vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{previewTemplate.title}</h2>
                      <div className="muted">{previewTemplate.desc}</div>
                    </div>
                    <button type="button" className="view-pill" onClick={() => setPreviewTemplate(null)}>
                      Close
                    </button>
                  </div>
                  {previewTemplate.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                      <strong>{idx + 1}. {q.question}</strong>
                      <ul style={{ margin: "8px 0 0", paddingLeft: "18px", color: "#cfcfcf", fontSize: "0.88rem" }}>
                        {q.options.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="pill-cta"
                    style={{ justifyContent: "center" }}
                    onClick={() => {
                      const tpl = previewTemplate;
                      setPreviewTemplate(null);
                      setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                      setQuestions(
                        tpl.questions.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                      setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                      setPage("editor");
                    }}
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* CLASSES SESSION */}
        {page === "classes" && (
          <section className="panel" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "18px" }}>
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.4rem" }}>Classes</h1>
                <div className="muted">Create classes and organize which quizzes are assigned to each class.</div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newClassName.trim()) return;
                const finalDept =
                  newClassDept === "Custom" ? newClassCustomDept.trim() : newClassDept;
                const item = {
                  id: String(Date.now()),
                  name: newClassName.trim(),
                  dept: finalDept,
                  studentCount: Number(newClassStrength) || 0,
                  quizzes: [],
                };
                saveClasses([item, ...classesList]);
                setNewClassName("");
                setNewClassCustomDept("");
                setNewClassStrength("");
              }}
              style={{
                background: "#262626",
                padding: "16px",
                borderRadius: "14px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div className="field">
                  <label>Class Name *</label>
                  <input
                    className="input"
                    required
                    placeholder="e.g. II AD A"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Department *</label>
                  <select
                    className="select"
                    value={newClassDept}
                    onChange={(e) => setNewClassDept(e.target.value)}
                  >
                    <option value="AI&DS">AI&DS</option>
                    <option value="AIML">AIML</option>
                    <option value="CSBS">CSBS</option>
                    <option value="ECE">ECE</option>
                    <option value="CSE">CSE</option>
                    <option value="MECH">MECH</option>
                    <option value="CIVIL">CIVIL</option>
                    <option value="Custom">Custom (Type manually)</option>
                  </select>
                </div>
                <div className="field">
                  <label>Number of Students *</label>
                  <input
                    className="input"
                    type="number"
                    min={1}
                    required
                    placeholder="e.g. 60"
                    value={newClassStrength}
                    onChange={(e) => setNewClassStrength(e.target.value)}
                  />
                </div>
              </div>
              {newClassDept === "Custom" && (
                <div className="field">
                  <label>Custom Department Name *</label>
                  <input
                    className="input"
                    required
                    placeholder="Enter custom department name"
                    value={newClassCustomDept}
                    onChange={(e) => setNewClassCustomDept(e.target.value)}
                  />
                </div>
              )}
              <div>
                <button type="submit" className="pill-cta" style={{ minHeight: "44px" }}>
                  + Add Class
                </button>
              </div>
            </form>

            {classesList.length === 0 ? (
              <p className="muted">No classes created yet. Add your first class above.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "14px" }}>
                {classesList.map((cls) => (
                  <div
                    key={cls.id}
                    style={{
                      background: "#262626",
                      border: "1px solid #3f3f3f",
                      borderRadius: "14px",
                      padding: "16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <strong style={{ fontSize: "1.05rem" }}>{cls.name}</strong>
                        <div className="muted">
                          {cls.dept || "General"}{cls.studentCount ? ` • ${cls.studentCount} students` : ""}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="view-pill"
                        aria-label="Delete class"
                        onClick={() => saveClasses(classesList.filter((c) => c.id !== cls.id))}
                      >
                        <TrashIcon width={14} height={14} />
                      </button>
                    </div>

                    <div style={{ display: "flex", gap: "8px" }}>
                      <select
                        className="select"
                        style={{ minHeight: "38px" }}
                        value={assignQuizId[cls.id] || ""}
                        onChange={(e) => setAssignQuizId({ ...assignQuizId, [cls.id]: e.target.value })}
                      >
                        <option value="" disabled hidden>-- Assign Quiz --</option>
                        {quizHistory.map((q) => (
                          <option key={q.note_id} value={q.note_id}>{q.title}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="view-pill"
                        style={{ minHeight: "38px", whiteSpace: "nowrap" }}
                        onClick={() => {
                          const qId = assignQuizId[cls.id];
                          if (!qId) return;
                          const qObj = quizHistory.find((q) => String(q.note_id) === String(qId));
                          if (!qObj) return;
                          if (cls.quizzes.some((x) => String(x.note_id) === String(qObj.note_id))) return;
                          const updated = classesList.map((c) =>
                            c.id === cls.id
                              ? { ...c, quizzes: [...c.quizzes, { note_id: qObj.note_id, title: qObj.title }] }
                              : c
                          );
                          saveClasses(updated);
                          setAssignQuizId({ ...assignQuizId, [cls.id]: "" });
                        }}
                      >
                        Add
                      </button>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <span className="muted" style={{ fontSize: "0.78rem" }}>
                        Assigned Quizzes ({cls.quizzes.length})
                      </span>
                      {cls.quizzes.length === 0 ? (
                        <div className="muted" style={{ fontSize: "0.82rem" }}>No quizzes assigned yet.</div>
                      ) : (
                        cls.quizzes.map((qz) => (
                          <div
                            key={qz.note_id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              background: "#1c1c1c",
                              padding: "8px 10px",
                              borderRadius: "8px",
                              fontSize: "0.85rem",
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setResultFilterNoteId(qz.note_id);
                                setResultFilterTitle(qz.title);
                                refreshStaffResults();
                                setPage("student_results");
                              }}
                              style={{
                                background: "transparent",
                                border: 0,
                                color: "#ffffff",
                                fontFamily: "inherit",
                                fontSize: "0.85rem",
                                textAlign: "left",
                                cursor: "pointer",
                                padding: 0,
                              }}
                            >
                              {qz.title}
                            </button>
                            <button
                              type="button"
                              className="view-pill"
                              style={{ minHeight: "26px", padding: "0 8px", fontSize: "0.72rem" }}
                              onClick={() => {
                                const updated = classesList.map((c) =>
                                  c.id === cls.id
                                    ? { ...c, quizzes: c.quizzes.filter((x) => x.note_id !== qz.note_id) }
                                    : c
                                );
                                saveClasses(updated);
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {previewTemplate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  zIndex: 60,
                }}
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  className="panel"
                  style={{ width: "100%", maxWidth: "560px", maxHeight: "85vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{previewTemplate.title}</h2>
                      <div className="muted">{previewTemplate.desc}</div>
                    </div>
                    <button type="button" className="view-pill" onClick={() => setPreviewTemplate(null)}>
                      Close
                    </button>
                  </div>
                  {previewTemplate.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                      <strong>{idx + 1}. {q.question}</strong>
                      <ul style={{ margin: "8px 0 0", paddingLeft: "18px", color: "#cfcfcf", fontSize: "0.88rem" }}>
                        {q.options.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="pill-cta"
                    style={{ justifyContent: "center" }}
                    onClick={() => {
                      const tpl = previewTemplate;
                      setPreviewTemplate(null);
                      setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                      setQuestions(
                        tpl.questions.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                      setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                      setPage("editor");
                    }}
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* STAFF: STUDENT RESULTS TAB */}
        {page === "student_results" && (() => {
          const displayedResults = resultFilterNoteId
            ? studentResults.filter((r) => String(r.note_id) === String(resultFilterNoteId))
            : studentResults;
          return (
          <section className="panel" style={{ flex: 1 }}>
            <div className="panel-head">
              <div>
                <h1 style={{ margin: 0, fontSize: "1.4rem" }}>
                  {resultFilterTitle ? `Results: ${resultFilterTitle}` : "Student Results"}
                </h1>
                <div className="muted">All submissions from students who filled out your quizzes.</div>
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                <select
                  className="filter-select"
                  value={resultFilterNoteId ? String(resultFilterNoteId) : "all"}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "all") {
                      setResultFilterNoteId(null);
                      setResultFilterTitle("");
                    } else {
                      const q = quizHistory.find((h) => String(h.note_id) === val);
                      setResultFilterNoteId(val);
                      setResultFilterTitle(q ? q.title : "");
                    }
                  }}
                >
                  <option value="all">All Quizzes</option>
                  {quizHistory.map((q) => (
                    <option key={q.note_id} value={String(q.note_id)}>
                      {q.title} ({q.attendee_count} submitted)
                    </option>
                  ))}
                </select>
                {resultFilterNoteId && (
                  <button
                    type="button"
                    className="view-pill"
                    onClick={() => {
                      setResultFilterNoteId(null);
                      setResultFilterTitle("");
                    }}
                  >
                    Show All Results
                  </button>
                )}
                <button
                  type="button"
                  className="pill-cta"
                  onClick={() => refreshStaffResults()}
                >
                  Refresh Results
                </button>
              </div>
            </div>
            {displayedResults.length === 0 ? (
              <p className="muted">No student submissions yet for this quiz.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Roll No / Email</th>
                      <th>Quiz Title</th>
                      <th>Score</th>
                      <th>Time</th>
                      <th>Date</th>
                      <th>Report</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedResults.map((r) => (
                      <tr key={r.attempt_id}>
                        <td><strong>{r.student_name}</strong></td>
                        <td className="muted">{r.student_roll || "-"}</td>
                        <td>{r.quiz_title}</td>
                        <td>{r.score}/{r.total} ({r.percentage}%)</td>
                        <td className="muted">{formatSeconds(r.time_taken_seconds || 0)}</td>
                        <td className="muted">{(r.date || "").slice(0, 10)}</td>
                        <td>
                          <a
                            className="view-pill"
                            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}
                            href={`/api/attempts/${r.attempt_id}/download`}
                            download
                          >
                            Download
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          );
        })()}

        {/* QUIZ HISTORY */}
        {page === "history" && (
          <section className="panel" style={{ flex: 1 }}>
            <div className="panel-head">
              <div>
                <h1 style={{ margin: 0, fontSize: "1.4rem" }}>Quiz History</h1>
                <div className="muted">Full quiz details including total students who attended each quiz.</div>
              </div>
              <button type="button" className="pill-cta" onClick={() => refreshStaffResults()}>
                Refresh
              </button>
            </div>
            {quizHistory.length === 0 ? (
              <p className="muted">No quizzes created yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Quiz Title</th>
                      <th>Questions</th>
                      <th>Attended</th>
                      <th>Avg Score</th>
                      <th>Highest</th>
                      <th>Last Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizHistory.map((q) => (
                      <tr key={q.note_id}>
                        <td><strong>{q.title}</strong></td>
                        <td>{q.question_count}</td>
                        <td><span className="view-pill">{q.attendee_count} student{q.attendee_count === 1 ? "" : "s"}</span></td>
                        <td>{q.avg_percentage}%</td>
                        <td>{q.high_percentage}%</td>
                        <td className="muted">{(q.last_attempt_date || "").slice(0, 10)}</td>
                        <td style={{ display: "flex", gap: "6px" }}>
                          <button type="button" className="view-pill" onClick={() => setPage("student_results")}>Results</button>
                          <button
                            type="button"
                            className="view-pill"
                            onClick={async () => {
                              const res = await fetch(`/api/notes/${q.note_id}/questions`);
                              if (res.ok) {
                                const data = await res.json();
                                setActiveNote(data.note);
                                setQuestions(data.questions || []);
                                setEditorSavedMsg("");
                                setPage("editor");
                              }
                            }}
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            className="view-pill"
                            title="Copy student quiz link"
                            aria-label="Copy student quiz link"
                            style={{ padding: "0 10px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                            onClick={() => {
                              const url = `${window.location.origin}/?quiz=${q.note_id}`;
                              if (navigator.clipboard) navigator.clipboard.writeText(url);
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {previewTemplate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  zIndex: 60,
                }}
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  className="panel"
                  style={{ width: "100%", maxWidth: "560px", maxHeight: "85vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{previewTemplate.title}</h2>
                      <div className="muted">{previewTemplate.desc}</div>
                    </div>
                    <button type="button" className="view-pill" onClick={() => setPreviewTemplate(null)}>
                      Close
                    </button>
                  </div>
                  {previewTemplate.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                      <strong>{idx + 1}. {q.question}</strong>
                      <ul style={{ margin: "8px 0 0", paddingLeft: "18px", color: "#cfcfcf", fontSize: "0.88rem" }}>
                        {q.options.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="pill-cta"
                    style={{ justifyContent: "center" }}
                    onClick={() => {
                      const tpl = previewTemplate;
                      setPreviewTemplate(null);
                      setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                      setQuestions(
                        tpl.questions.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                      setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                      setPage("editor");
                    }}
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ANALYTICS */}
        {page === "analytics" && (() => {
          const selectedClass = classesList.find((c) => c.id === analyticsClassId);
          const classNoteIds = selectedClass
            ? new Set(selectedClass.quizzes.map((q) => String(q.note_id)))
            : null;
          const filteredMarks = classNoteIds
            ? studentResults.filter((r) => classNoteIds.has(String(r.note_id)))
            : studentResults;
          return (
          <section className="panel" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.4rem" }}>
                  Analytics {selectedClass ? `— ${selectedClass.name}` : ""}
                </h1>
                <div className="muted">Overall student marks bar chart filtered by class.</div>
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <select
                  className="filter-select"
                  value={analyticsClassId}
                  onChange={(e) => setAnalyticsClassId(e.target.value)}
                >
                  <option value="all">All Classes</option>
                  {classesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.dept ? `(${c.dept})` : ""}
                    </option>
                  ))}
                </select>
                <button type="button" className="view-pill" onClick={() => refreshStaffResults()}>
                  Refresh
                </button>
              </div>
            </div>

            <div style={{ background: "#262626", padding: "18px", borderRadius: "14px" }}>
              <strong style={{ display: "block", marginBottom: "14px" }}>
                Overall Student Marks (%) {selectedClass ? `— ${selectedClass.name}` : ""}
              </strong>
              {filteredMarks.length === 0 ? (
                <p className="muted">
                  {selectedClass
                    ? `No student submissions yet for quizzes assigned to ${selectedClass.name}.`
                    : "No student submissions yet. Once students submit quizzes, their marks bar chart will appear here."}
                </p>
              ) : (
                <div style={{ display: "flex", alignItems: "flex-end", gap: "14px", height: "220px", padding: "16px 8px 8px", borderBottom: "1px solid #444444", overflowX: "auto" }}>
                  {filteredMarks.map((r) => (
                    <div
                      key={r.attempt_id}
                      style={{
                        minWidth: "64px",
                        flex: 1,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span style={{ fontSize: "0.78rem", color: "#efefef", fontWeight: 700 }}>
                        {r.percentage}%
                      </span>
                      <div
                        title={`${r.student_name} - ${r.quiz_title}: ${r.score}/${r.total} (${r.percentage}%)`}
                        style={{
                          width: "100%",
                          maxWidth: "46px",
                          height: `${Math.max(6, r.percentage)}%`,
                          background: "#e5e5e5",
                          borderRadius: "8px 8px 0 0",
                          transition: "height 0.2s ease",
                        }}
                      />
                      <span
                        style={{
                          fontSize: "0.72rem",
                          color: "#b0b0b0",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          maxWidth: "70px",
                        }}
                      >
                        {r.student_name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ background: "#262626", padding: "18px", borderRadius: "14px" }}>
              <strong style={{ display: "block", marginBottom: "12px" }}>Topic Performance</strong>
              {dashboard.topics.length === 0 ? (
                <p className="muted">No topic accuracy data yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {dashboard.topics.map((t) => (
                    <div key={t.topic}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: "6px" }}>
                        <span>{t.topic}</span>
                        <span className="muted">{t.correct}/{t.total} ({t.accuracy}%)</span>
                      </div>
                      <div style={{ height: "8px", borderRadius: "999px", background: "#333333", overflow: "hidden" }}>
                        <div style={{ width: `${t.accuracy}%`, height: "100%", background: "#efefef" }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
          );
        })()}

        {/* COMPLETE SETTINGS */}
        {page === "settings" && (
          <section className="panel" style={{ flex: 1, display: "flex", flexDirection: "column", gap: "18px" }}>
            <div className="panel-head" style={{ marginBottom: 0 }}>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.45rem" }}>Settings</h1>
                <div className="muted">Manage staff profile, security, quiz preferences, notifications, appearance, and data.</div>
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {settingsTab !== "" && (
                  <button
                    type="button"
                    className="view-pill"
                    style={{ minHeight: "38px", padding: "0 16px" }}
                    onClick={() => {
                      setSettingsTab("");
                      setProfileSavedMsg("");
                    }}
                  >
                    ← Back
                  </button>
                )}
                <button
                  type="button"
                  className="view-pill"
                  style={{ minHeight: "38px", padding: "0 16px" }}
                  onClick={handleLogout}
                >
                  Sign Out
                </button>
              </div>
            </div>

            {settingsTab === "" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px" }}>
                {[
                  { id: "profile", label: "Profile", desc: "Profile picture, full name, user ID, email, phone, department, course, bio." },
                  { id: "security", label: "Account & Security", desc: "Change password, confirm password, sign out all devices, delete account." },
                  { id: "students", label: "Student & Results", desc: "Total quizzes, average & highest score, accuracy, CSV export." },
                  { id: "appearance", label: "Appearance", desc: "Theme mode, accent color, font size, font style, density, radius." },
                  { id: "data", label: "Data & Privacy", desc: "Manage uploaded notes, export account data, clear history, privacy." },
                  { id: "help", label: "Help & About", desc: "How to use, FAQs, support, terms, privacy policy, version." },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSettingsTab(t.id);
                      setProfileSavedMsg("");
                    }}
                    style={{
                      background: "#262626",
                      border: "1px solid #3f3f3f",
                      borderRadius: "16px",
                      padding: "22px 18px",
                      color: "#ffffff",
                      fontFamily: "inherit",
                      textAlign: "left",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <strong style={{ fontSize: "1.05rem" }}>{t.label}</strong>
                    <span className="muted">{t.desc}</span>
                  </button>
                ))}
              </div>
            )}

            {profileSavedMsg && <div className="alert">{profileSavedMsg}</div>}

            {settingsTab === "profile" && (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{isEditingProfile ? "Edit Staff Profile" : "Staff Profile"}</strong>
                  {!isEditingProfile && (
                    <button
                      type="button"
                      className="pill-cta"
                      style={{ minHeight: "36px", padding: "0 16px", fontSize: "0.84rem" }}
                      onClick={() => {
                        setProfileSavedMsg("");
                        setProfileDraft({
                          name: user.name || "",
                          email: user.email || "",
                          avatar: user.avatar || "",
                          staffId: appPrefs.staffId || "",
                          phone: appPrefs.phone || "",
                          department: appPrefs.department || user.branch || "",
                          designation: appPrefs.designation || "",
                        });
                        setIsEditingProfile(true);
                      }}
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                {!isEditingProfile ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      <div
                        style={{
                          width: "68px",
                          height: "68px",
                          borderRadius: "50%",
                          background: "#3a3a3a",
                          overflow: "hidden",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.4rem",
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {user.avatar ? (
                          <img src={user.avatar} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          (user.name || "S").charAt(0).toUpperCase()
                        )}
                      </div>
                      <div>
                        <strong style={{ fontSize: "1.05rem" }}>{user.name || "-"}</strong>
                        <div className="muted">{appPrefs.designation || "Staff"}</div>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                      {[
                        ["Staff Name", user.name || "-"],
                        ["Staff ID (Unique ID)", appPrefs.staffId || "-"],
                        ["Email Address", user.email || "-"],
                        ["Phone Number", appPrefs.phone || "-"],
                        ["Department", appPrefs.department || user.branch || "-"],
                        ["Designation", appPrefs.designation || "-"],
                      ].map(([label, val]) => (
                        <div key={label} style={{ background: "#1e1e1e", padding: "12px 14px", borderRadius: "10px" }}>
                          <div className="muted" style={{ fontSize: "0.75rem" }}>{label}</div>
                          <div style={{ fontWeight: 600, marginTop: "2px" }}>{val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : profileDraft ? (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      <div
                        style={{
                          width: "68px",
                          height: "68px",
                          borderRadius: "50%",
                          background: "#3a3a3a",
                          overflow: "hidden",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1.4rem",
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {profileDraft.avatar ? (
                          <img src={profileDraft.avatar} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          (profileDraft.name || "S").charAt(0).toUpperCase()
                        )}
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <label className="view-pill" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", minHeight: "36px" }}>
                          Upload Photo
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                setProfileDraft((prev) => ({ ...prev, avatar: String(reader.result || "") }));
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                        {profileDraft.avatar && (
                          <button
                            type="button"
                            className="view-pill"
                            style={{ minHeight: "36px" }}
                            onClick={() => setProfileDraft((prev) => ({ ...prev, avatar: "" }))}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div className="field">
                        <label>Staff Name</label>
                        <input className="input" value={profileDraft.name} onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Staff ID (Unique ID)</label>
                        <input className="input" value={profileDraft.staffId} onChange={(e) => setProfileDraft({ ...profileDraft, staffId: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Email Address</label>
                        <input className="input" type="email" value={profileDraft.email} onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Phone Number</label>
                        <input className="input" placeholder="e.g. +91 9876543210" value={profileDraft.phone} onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Department</label>
                        <input className="input" placeholder="e.g. Computer Science" value={profileDraft.department} onChange={(e) => setProfileDraft({ ...profileDraft, department: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Designation</label>
                        <input className="input" placeholder="e.g. Assistant Professor" value={profileDraft.designation} onChange={(e) => setProfileDraft({ ...profileDraft, designation: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="pill-cta"
                        onClick={() => {
                          const nextUser = {
                            ...user,
                            name: profileDraft.name,
                            email: profileDraft.email,
                            avatar: profileDraft.avatar,
                          };
                          const nextPrefs = {
                            ...appPrefs,
                            staffId: profileDraft.staffId,
                            phone: profileDraft.phone,
                            department: profileDraft.department,
                            designation: profileDraft.designation,
                          };
                          setUser(nextUser);
                          setAppPrefs(nextPrefs);
                          localStorage.setItem("n2q_user", JSON.stringify(nextUser));
                          localStorage.setItem("n2q_prefs", JSON.stringify(nextPrefs));
                          setProfileSavedMsg("Staff profile saved.");
                          setProfileDraft(null);
                          setIsEditingProfile(false);
                        }}
                      >
                        Save Profile
                      </button>
                      <button
                        type="button"
                        className="view-pill"
                        style={{ minHeight: "44px", padding: "0 18px" }}
                        onClick={() => {
                          setProfileDraft(null);
                          setIsEditingProfile(false);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            )}

            {settingsTab === "security" && (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "12px", maxWidth: "480px" }}>
                <strong>Account & Security</strong>
                <div className="field">
                  <label>Current Password</label>
                  <div style={{ position: "relative" }}>
                    <input
                      className="input"
                      style={{ paddingRight: "68px" }}
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "#383838",
                        color: "#ffffff",
                        border: 0,
                        borderRadius: "8px",
                        padding: "5px 10px",
                        fontSize: "0.75rem",
                        cursor: "pointer",
                      }}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <div className="field">
                  <label>New Password</label>
                  <div style={{ position: "relative" }}>
                    <input
                      className="input"
                      style={{ paddingRight: "68px" }}
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "#383838",
                        color: "#ffffff",
                        border: 0,
                        borderRadius: "8px",
                        padding: "5px 10px",
                        fontSize: "0.75rem",
                        cursor: "pointer",
                      }}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    className="pill-cta"
                    onClick={async () => {
                      if (!currentPassword) {
                        setProfileSavedMsg("Please enter your current password.");
                        return;
                      }
                      if (!authPassword || authPassword.length < 6) {
                        setProfileSavedMsg("New password must be at least 6 characters.");
                        return;
                      }
                      const res = await fetch("/api/auth/change-password", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          email: user.email,
                          current_password: currentPassword,
                          new_password: authPassword,
                        }),
                      });
                      const data = await res.json();
                      setProfileSavedMsg(res.ok ? "Password updated successfully." : data.detail || "Could not update password.");
                      if (res.ok) {
                        setCurrentPassword("");
                        setAuthPassword("");
                      }
                    }}
                  >
                    Change Password
                  </button>
                  <button type="button" className="view-pill" style={{ minHeight: "44px" }} onClick={() => { setAuthMode("forgot"); setIsAuthenticated(false); }}>
                    Forgot Password
                  </button>
                </div>
                <div style={{ borderTop: "1px solid #3f3f3f", paddingTop: "12px", marginTop: "4px" }}>
                  <button
                    type="button"
                    className="view-pill"
                    style={{
                      minHeight: "40px",
                      padding: "0 18px",
                      background: "#382222",
                      borderColor: "#6e3b3b",
                      color: "#ffb4b4",
                    }}
                    onClick={async () => {
                      const ok = window.confirm(
                        "Are you sure you want to permanently delete your account? This cannot be undone."
                      );
                      if (!ok) return;
                      try {
                        await fetch("/api/auth/account", {
                          method: "DELETE",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ email: user.email }),
                        });
                      } catch {
                        // proceed with local sign out even if account only existed locally
                      }
                      localStorage.removeItem("n2q_token");
                      localStorage.removeItem("n2q_user");
                      localStorage.removeItem("n2q_prefs");
                      localStorage.removeItem("n2q_classes");
                      setCurrentPassword("");
                      setAuthPassword("");
                      setAuthMode("register");
                      setIsAuthenticated(false);
                    }}
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            )}

            {settingsTab === "quiz" && (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <strong>Quiz Preferences</strong>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
                  <div className="field">
                    <label>Default Duration (min)</label>
                    <input className="input" type="number" value={appPrefs.defaultDuration} onChange={(e) => setAppPrefs({ ...appPrefs, defaultDuration: Number(e.target.value) })} />
                  </div>
                  <div className="field">
                    <label>Default Questions</label>
                    <input className="input" type="number" value={appPrefs.defaultQuestions} onChange={(e) => setAppPrefs({ ...appPrefs, defaultQuestions: Number(e.target.value) })} />
                  </div>
                  <div className="field">
                    <label>Default Difficulty</label>
                    <select className="select" value={appPrefs.defaultDifficulty} onChange={(e) => setAppPrefs({ ...appPrefs, defaultDifficulty: e.target.value })}>
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </div>
                </div>
                <div className="field" style={{ maxWidth: "220px" }}>
                  <label>Pass Percentage (%)</label>
                  <input className="input" type="number" min={1} max={100} value={appPrefs.passPercentage} onChange={(e) => setAppPrefs({ ...appPrefs, passPercentage: Number(e.target.value) })} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {[
                    ["enableTimer", "Enable Timer"],
                    ["allowRetake", "Allow Quiz Retake"],
                    ["shuffleQuestions", "Shuffle Questions"],
                    ["shuffleOptions", "Shuffle Answer Options"],
                    ["showAnswersAfter", "Show Correct Answers After Submission"],
                  ].map(([key, label]) => (
                    <label key={key} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.88rem", color: "#d4d4d4" }}>
                      <input type="checkbox" checked={Boolean(appPrefs[key])} onChange={(e) => setAppPrefs({ ...appPrefs, [key]: e.target.checked })} />
                      {label}
                    </label>
                  ))}
                </div>
                <div>
                  <button type="button" className="pill-cta" onClick={() => { localStorage.setItem("n2q_prefs", JSON.stringify(appPrefs)); setProfileSavedMsg("Quiz preferences saved."); }}>
                    Save Preferences
                  </button>
                </div>
              </div>
            )}

            {settingsTab === "ai_quiz" && (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "14px" }}>
                <strong>AI & Quiz Preferences</strong>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                  <div className="field">
                    <label>AI Difficulty Level</label>
                    <select className="select" value={appPrefs.defaultDifficulty || "Medium"} onChange={(e) => { const n = { ...appPrefs, defaultDifficulty: e.target.value }; setAppPrefs(n); setDifficulty(e.target.value); localStorage.setItem("n2q_prefs", JSON.stringify(n)); }}>
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Number of Questions</label>
                    <select className="select" value={appPrefs.defaultQuestions || 5} onChange={(e) => { const n = { ...appPrefs, defaultQuestions: Number(e.target.value) }; setAppPrefs(n); setQuestionCount(Number(e.target.value)); localStorage.setItem("n2q_prefs", JSON.stringify(n)); }}>
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={15}>15</option>
                      <option value={20}>20</option>
                      <option value={30}>30</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>AI Language</label>
                    <select className="select" value={appPrefs.language || "English"} onChange={(e) => { const n = { ...appPrefs, language: e.target.value }; setAppPrefs(n); localStorage.setItem("n2q_prefs", JSON.stringify(n)); }}>
                      <option>English</option>
                      <option>Tamil</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Question Style</label>
                    <select className="select" value={appPrefs.questionStyle || "Standard"} onChange={(e) => { const n = { ...appPrefs, questionStyle: e.target.value }; setAppPrefs(n); localStorage.setItem("n2q_prefs", JSON.stringify(n)); }}>
                      <option>Basic</option>
                      <option>Standard</option>
                      <option>Advanced</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Default Quiz Duration (min)</label>
                    <select
                      className="select"
                      value={appPrefs.defaultDuration ?? 10}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const n = { ...appPrefs, defaultDuration: val, enableTimer: val !== 0 };
                        setAppPrefs(n);
                        setTimeLimitMin(val);
                        localStorage.setItem("n2q_prefs", JSON.stringify(n));
                      }}
                    >
                      <option value={0}>Never (No Time Limit)</option>
                      <option value={10}>10 minutes</option>
                      <option value={20}>20 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={60}>60 minutes</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Show Correct Answers</label>
                    <select
                      className="select"
                      value={appPrefs.showAnswersMode || "After submission"}
                      onChange={(e) => {
                        const val = e.target.value;
                        const n = { ...appPrefs, showAnswersMode: val, showAnswersAfter: val !== "Never" };
                        setAppPrefs(n);
                        localStorage.setItem("n2q_prefs", JSON.stringify(n));
                      }}
                    >
                      <option value="After submission">After submission</option>
                      <option value="Immediately">Immediately</option>
                      <option value="Never">Never</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {[
                    ["answerExplanation", "Answer Explanation"],
                    ["autoGenerateAnswers", "Auto Generate Answers"],
                    ["shuffleQuestions", "Question Randomization"],
                    ["shuffleOptions", "Answer Randomization"],
                    ["enableTimer", "Quiz Timer"],
                    ["aiSummary", "AI Summary"],
                  ].map(([key, label]) => (
                    <label key={key} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.88rem", color: "#d4d4d4" }}>
                      <input type="checkbox" checked={appPrefs[key] !== false} onChange={(e) => { const n = { ...appPrefs, [key]: e.target.checked }; setAppPrefs(n); localStorage.setItem("n2q_prefs", JSON.stringify(n)); }} />
                      {label}
                    </label>
                  ))}
                </div>
                <div>
                  <button type="button" className="pill-cta" onClick={() => setProfileSavedMsg("AI & Quiz Preferences saved.")}>
                    Save Preferences
                  </button>
                </div>
              </div>
            )}

            {settingsTab === "help" && (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <strong>Help & About — NOTES TO QUIZ</strong>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "0.88rem" }}>
                  <div style={{ background: "#1e1e1e", padding: "12px", borderRadius: "10px" }}>
                    <strong>How to Use</strong>
                    <div className="muted" style={{ marginTop: "4px" }}>Upload a PDF/DOCX/TXT or paste your syllabus in Generate Quiz, add an optional prompt, edit questions, and share the student link from Quiz History.</div>
                  </div>
                  <div style={{ background: "#1e1e1e", padding: "12px", borderRadius: "10px" }}>
                    <strong>FAQs</strong>
                    <div className="muted" style={{ marginTop: "4px" }}>Questions are generated via your configured Groq AI key in backend/.env. Students can attend quizzes using the copied link without logging in.</div>
                  </div>
                  <div style={{ background: "#1e1e1e", padding: "12px", borderRadius: "10px" }}>
                    <strong>App Version</strong>
                    <div className="muted" style={{ marginTop: "4px" }}>v2.0.0 — Staff Edition</div>
                  </div>
                  <div style={{ background: "#1e1e1e", padding: "12px", borderRadius: "10px" }}>
                    <strong>Privacy & Terms</strong>
                    <div className="muted" style={{ marginTop: "4px" }}>Uploaded notes and student results are stored locally in your SQLite database for academic use only.</div>
                  </div>
                </div>
              </div>
            )}

            {settingsTab === "students" && (() => {
              const totalAttempts = studentResults.length;
              const avgScore = totalAttempts ? Math.round(studentResults.reduce((s, r) => s + r.percentage, 0) / totalAttempts) : 0;
              const highScore = totalAttempts ? Math.max(...studentResults.map((r) => r.percentage)) : 0;
              const totalQs = studentResults.reduce((s, r) => s + (r.total || 0), 0);
              const totalCorrect = studentResults.reduce((s, r) => s + (r.score || 0), 0);
              const accuracy = totalQs ? Math.round((totalCorrect / totalQs) * 100) : 0;
              return (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "14px" }}>
                <strong>Student & Results</strong>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "10px" }}>
                  {[
                    ["Total Quizzes", quizHistory.length],
                    ["Average Score", `${avgScore}%`],
                    ["Highest Score", `${highScore}%`],
                    ["Total Questions", totalQs],
                    ["Accuracy Rate", `${accuracy}%`],
                  ].map(([lbl, val]) => (
                    <div key={lbl} style={{ background: "#1e1e1e", padding: "12px", borderRadius: "10px" }}>
                      <div className="muted" style={{ fontSize: "0.74rem" }}>{lbl}</div>
                      <div style={{ fontSize: "1.35rem", fontWeight: 700, marginTop: "2px" }}>{val}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="pill-cta"
                    onClick={() => {
                      const csv = [
                        "Student Name,Roll No,Quiz Title,Score,Total,Percentage,Date",
                        ...studentResults.map((r) =>
                          `"${r.student_name}","${r.student_roll}","${r.quiz_title}",${r.score},${r.total},${r.percentage}%,"${r.date}"`
                        ),
                      ].join("\n");
                      const blob = new Blob([csv], { type: "text/csv" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "student-results.csv";
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    Export Results (CSV)
                  </button>
                  <button type="button" className="view-pill" style={{ minHeight: "44px" }} onClick={() => setPage("student_results")}>
                    View Quiz History & Results
                  </button>
                </div>
              </div>
              );
            })()}

            {settingsTab === "notifications" && (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <strong>Notification Settings</strong>
                {[
                  ["notifySubmission", "New Quiz Submission Notification"],
                  ["notifyCompletion", "Quiz Completion Notification"],
                  ["notifyNewAttempt", "New Student Attempt Notification"],
                  ["notifyWeeklySummary", "Weekly Performance Summary"],
                  ["notifyEmail", "Email Notifications"],
                  ["notifyInApp", "In-App Notifications"],
                ].map(([key, label]) => (
                  <label key={key} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.9rem", color: "#d4d4d4" }}>
                    <input type="checkbox" checked={Boolean(appPrefs[key])} onChange={(e) => setAppPrefs({ ...appPrefs, [key]: e.target.checked })} />
                    {label}
                  </label>
                ))}
                <div style={{ marginTop: "6px" }}>
                  <button type="button" className="pill-cta" onClick={() => { localStorage.setItem("n2q_prefs", JSON.stringify(appPrefs)); setProfileSavedMsg("Notification preferences saved."); }}>
                    Save Notifications
                  </button>
                </div>
              </div>
            )}

            {settingsTab === "appearance" && (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <strong>Appearance Settings</strong>
                <div className="muted">Current theme uses black, grey, and white only (accent colour pending final selection).</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" }}>
                  <div className="field">
                    <label>Theme Mode</label>
                    <select className="select" value={appPrefs.themeMode} onChange={(e) => setAppPrefs({ ...appPrefs, themeMode: e.target.value })}>
                      <option>Dark</option>
                      <option>Light</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Font Size</label>
                    <select
                      className="select"
                      value={appPrefs.fontSize}
                      onChange={(e) => {
                        const next = { ...appPrefs, fontSize: e.target.value };
                        setAppPrefs(next);
                        localStorage.setItem("n2q_prefs", JSON.stringify(next));
                      }}
                    >
                      <option>Small</option>
                      <option>Medium</option>
                      <option>Large</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Language</label>
                    <select className="select" value={appPrefs.language} onChange={(e) => setAppPrefs({ ...appPrefs, language: e.target.value })}>
                      <option>English</option>
                      <option>Tamil</option>
                    </select>
                  </div>
                </div>
                <div>
                  <button type="button" className="pill-cta" onClick={() => { localStorage.setItem("n2q_prefs", JSON.stringify(appPrefs)); setProfileSavedMsg("Appearance preferences saved."); }}>
                    Save Appearance
                  </button>
                </div>
              </div>
            )}

            {settingsTab === "data" && (
              <div style={{ background: "#262626", padding: "18px", borderRadius: "14px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <strong>Data & Privacy</strong>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  <button
                    type="button"
                    className="pill-cta"
                    onClick={() => {
                      const blob = new Blob([JSON.stringify({ user, prefs: appPrefs, notes }, null, 2)], { type: "application/json" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "notes-to-quiz-data.json";
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    Export My Data
                  </button>
                  <button type="button" className="view-pill" style={{ minHeight: "44px", padding: "0 16px" }} onClick={() => setPage("student_results")}>
                    Download Quiz Reports
                  </button>
                  <button type="button" className="view-pill" style={{ minHeight: "44px", padding: "0 16px" }} onClick={() => setPage("notes")}>
                    Manage / Delete Notes
                  </button>
                  <button type="button" className="view-pill" style={{ minHeight: "44px", padding: "0 16px" }} onClick={handleLogout}>
                    Deactivate / Sign Out
                  </button>
                </div>
                <div className="muted" style={{ fontSize: "0.82rem" }}>
                  Privacy Policy & Terms: Uploaded notes and quiz results are stored locally in the application database for academic use only.
                </div>
              </div>
            )}
            {previewTemplate && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "rgba(0,0,0,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  zIndex: 60,
                }}
                onClick={() => setPreviewTemplate(null)}
              >
                <div
                  className="panel"
                  style={{ width: "100%", maxWidth: "560px", maxHeight: "85vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: "14px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{previewTemplate.title}</h2>
                      <div className="muted">{previewTemplate.desc}</div>
                    </div>
                    <button type="button" className="view-pill" onClick={() => setPreviewTemplate(null)}>
                      Close
                    </button>
                  </div>
                  {previewTemplate.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#262626", padding: "14px", borderRadius: "12px" }}>
                      <strong>{idx + 1}. {q.question}</strong>
                      <ul style={{ margin: "8px 0 0", paddingLeft: "18px", color: "#cfcfcf", fontSize: "0.88rem" }}>
                        {q.options.map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="pill-cta"
                    style={{ justifyContent: "center" }}
                    onClick={() => {
                      const tpl = previewTemplate;
                      setPreviewTemplate(null);
                      setActiveNote({ id: `tpl-${Date.now()}`, title: tpl.title });
                      setQuestions(
                        tpl.questions.map((q, idx) => ({
                          id: Date.now() + idx,
                          qtype: "mcq",
                          difficulty: "Easy",
                          question: q.question,
                          options: q.options,
                          correct_index: 0,
                          explanation: "",
                          topic: "Feedback",
                          source_line: "",
                        }))
                      );
                      setEditorSavedMsg(`Loaded "${tpl.title}" template. Edit any question as needed.`);
                      setPage("editor");
                    }}
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
