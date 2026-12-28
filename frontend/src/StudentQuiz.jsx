import React, { useEffect, useState } from "react";

const LABELS = ["a", "b", "c", "d"];

export default function StudentQuiz({ quizId }) {
  const [note, setNote] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [studentName, setStudentName] = useState("");
  const [registerNo, setRegisterNo] = useState("");
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [startTime] = useState(() => Date.now());

  useEffect(() => {
    async function loadQuiz() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/notes/${quizId}/questions`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.detail || "Quiz not found.");
          return;
        }
        setNote(data.note);
        setQuestions(data.questions || []);
      } catch {
        setError("Could not load quiz. Please check your connection.");
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, [quizId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!studentName.trim() || !registerNo.trim()) {
      setError("Please enter both your Student Name and Register No.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note_id: Number(quizId),
          student_name: studentName.trim(),
          student_roll: registerNo.trim(),
          time_taken_seconds: elapsedSec,
          answers: questions.map((q) => ({
            question_id: q.id,
            selected_index: answers[q.id]?.selected_index ?? -1,
            selected_text: answers[q.id]?.selected_text ?? "",
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Could not submit quiz.");
        return;
      }
      setResult(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Unable to submit your answers. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const resultMap = {};
  if (result && result.results) {
    result.results.forEach((r) => {
      resultMap[r.question_id] = r;
    });
  }

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#dcdcdc", display: "flex", alignItems: "center", justifyContent: "center", color: "#181818" }}>
        Loading quiz...
      </div>
    );
  }

  if (error && !note) {
    return (
      <div style={{ minHeight: "100vh", background: "#dcdcdc", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div style={{ background: "#ffffff", color: "#181818", padding: "28px", borderRadius: "14px", maxWidth: "480px", width: "100%", textAlign: "center" }}>
          <h2 style={{ margin: "0 0 8px" }}>Quiz Unavailable</h2>
          <p style={{ color: "#555555", margin: 0 }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#e9e9e9", padding: "20px 14px 48px", fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif", color: "#181818" }}>
      <form onSubmit={handleSubmit} style={{ maxWidth: "640px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "12px" }}>
        {/* Header Card */}
        <div style={{ background: "#ffffff", borderRadius: "12px", borderTop: "8px solid #1f1f1f", padding: "22px 24px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
          <h1 style={{ margin: "0 0 10px", fontSize: "1.55rem", fontWeight: 700, color: "#111111" }}>
            {note?.title || "Quiz"}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", fontSize: "0.9rem", color: "#444444" }}>
            <span>Total points</span>
            <span style={{ background: "#1f1f1f", color: "#ffffff", padding: "3px 10px", borderRadius: "6px", fontWeight: 700 }}>
              {result ? `${result.score}/${result.total}` : `${questions.length} pts`}
            </span>
            {result && (
              <span style={{ fontWeight: 600, color: "#111111" }}>
                ({result.percentage}%)
              </span>
            )}
          </div>
          {result && (
            <div style={{ marginTop: "10px", fontSize: "0.86rem", color: "#333333" }}>
              Your response has been recorded and sent to your staff.
            </div>
          )}
        </div>

        {error && (
          <div style={{ background: "#2b2b2b", color: "#ffffff", padding: "12px 16px", borderRadius: "10px", fontSize: "0.9rem" }}>
            {error}
          </div>
        )}

        {/* Student Name Card */}
        <div style={{ background: "#ffffff", borderRadius: "12px", padding: "18px 22px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
          <label style={{ display: "block", fontSize: "0.95rem", fontWeight: 600, marginBottom: "10px" }}>
            Student name <span style={{ color: "#111111" }}>*</span>
          </label>
          <input
            type="text"
            required
            disabled={Boolean(result)}
            placeholder="Enter your full name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            style={{
              width: "100%",
              border: 0,
              borderBottom: "1px solid #cfcfcf",
              padding: "8px 2px",
              fontSize: "0.95rem",
              background: "transparent",
              color: "#111111",
              outline: "none",
            }}
          />
        </div>

        {/* Register No Card */}
        <div style={{ background: "#ffffff", borderRadius: "12px", padding: "18px 22px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
          <label style={{ display: "block", fontSize: "0.95rem", fontWeight: 600, marginBottom: "10px" }}>
            Register No <span style={{ color: "#111111" }}>*</span>
          </label>
          <input
            type="text"
            required
            disabled={Boolean(result)}
            placeholder="Enter your register number"
            value={registerNo}
            onChange={(e) => setRegisterNo(e.target.value)}
            style={{
              width: "100%",
              border: 0,
              borderBottom: "1px solid #cfcfcf",
              padding: "8px 2px",
              fontSize: "0.95rem",
              background: "transparent",
              color: "#111111",
              outline: "none",
            }}
          />
        </div>

        {/* Question Cards */}
        {questions.map((q, idx) => {
          const r = resultMap[q.id];
          const isCorrect = r ? r.is_correct : null;
          return (
            <div
              key={q.id}
              style={{
                background: "#ffffff",
                borderRadius: "12px",
                padding: "18px 22px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                borderLeft: r ? `5px solid ${isCorrect ? "#1f5a46" : "#a8382b"}` : "5px solid transparent",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", marginBottom: "12px" }}>
                <div style={{ fontSize: "0.98rem", fontWeight: 600, lineHeight: 1.4, color: r ? (isCorrect ? "#1f5a46" : "#a8382b") : "#111111" }}>
                  {r && (isCorrect ? "✓ " : "✗ ")}
                  {idx + 1}. {q.question}
                </div>
                <span style={{ fontSize: "0.8rem", color: "#555555", whiteSpace: "nowrap" }}>
                  {r ? (isCorrect ? "1/1" : "0/1") : "*1 pt"}
                </span>
              </div>

              {q.options && q.options.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id]?.selected_index === optIdx;
                    const isRightOpt = r && optIdx === q.correct_index;
                    const isWrongSelected = r && selected && optIdx !== q.correct_index;
                    return (
                      <label
                        key={optIdx}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "10px 12px",
                          borderRadius: "8px",
                          cursor: result ? "default" : "pointer",
                          background: isRightOpt ? "#e6efe9" : isWrongSelected ? "#faeae8" : selected ? "#f2f2f2" : "transparent",
                          border: `1px solid ${isRightOpt ? "#1f5a46" : isWrongSelected ? "#a8382b" : selected ? "#1f1f1f" : "#e2e2e2"}`,
                          fontSize: "0.93rem",
                          color: "#181818",
                        }}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          disabled={Boolean(result)}
                          checked={selected}
                          onChange={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: { selected_index: optIdx, selected_text: opt },
                            }))
                          }
                        />
                        <span style={{ flex: 1 }}>
                          {LABELS[optIdx] || optIdx + 1}) {opt}
                        </span>
                        {isRightOpt && <span style={{ color: "#1f5a46", fontWeight: 700 }}>✓</span>}
                      </label>
                    );
                  })}
                </div>
              ) : (
                <input
                  type="text"
                  disabled={Boolean(result)}
                  placeholder="Your answer"
                  value={answers[q.id]?.selected_text || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [q.id]: { selected_index: -1, selected_text: e.target.value },
                    }))
                  }
                  style={{
                    width: "100%",
                    border: 0,
                    borderBottom: "1px solid #cfcfcf",
                    padding: "8px 2px",
                    fontSize: "0.95rem",
                    background: "transparent",
                    color: "#111111",
                    outline: "none",
                  }}
                />
              )}

              {r && !isCorrect && (q.answer_text || (q.options && q.options[q.correct_index])) && (
                <div style={{ marginTop: "10px", fontSize: "0.85rem", color: "#1f5a46", fontWeight: 600 }}>
                  Correct answer: {q.answer_text || q.options[q.correct_index]}
                </div>
              )}
            </div>
          );
        })}

        {!result && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "6px" }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                background: "#1f1f1f",
                color: "#ffffff",
                border: 0,
                borderRadius: "8px",
                padding: "12px 26px",
                fontSize: "0.95rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
            <button
              type="button"
              onClick={() => setAnswers({})}
              style={{
                background: "transparent",
                color: "#444444",
                border: 0,
                fontSize: "0.88rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Clear form
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
