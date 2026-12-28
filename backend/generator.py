"""Turn study notes text into validated multiple-choice quiz JSON.

Can be imported by the FastAPI backend or executed directly from the command line:
    python generator.py --input notes.txt --count 5
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from typing import Any

import urllib.request
import urllib.error

GENERATION_PROMPT = """Using only the notes below, write {count} multiple-choice questions.
Return JSON with: question, options (4), correct_index,
explanation, topic, source_line.
If the notes do not have enough content, write fewer questions.

Notes:
{notes}
"""

STOP_WORDS = {
    "the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
    "have", "has", "had", "not", "but", "can", "will", "into", "their", "they",
    "them", "then", "than", "when", "where", "which", "while", "what", "who",
    "how", "why", "about", "above", "after", "again", "also", "because", "been",
    "before", "being", "between", "both", "could", "does", "each", "even", "most",
    "more", "must", "only", "other", "over", "same", "should", "since", "some",
    "such", "there", "these", "those", "through", "under", "very", "would", "your",
    "used", "uses", "using", "called", "known", "makes", "make", "form", "forms",
    "type", "types", "part", "parts", "one", "two", "three", "four", "five",
}


def split_into_sections(text: str, max_chars: int = 1800) -> list[str]:
    """Split long notes into manageable sections on paragraph boundaries."""
    cleaned = re.sub(r"\r\n?", "\n", text).strip()
    if not cleaned:
        return []

    paragraphs = [p.strip() for p in re.split(r"\n\s*\n+", cleaned) if p.strip()]
    sections: list[str] = []
    current = ""

    for para in paragraphs:
        if len(current) + len(para) + 2 <= max_chars:
            current = f"{current}\n\n{para}".strip()
        else:
            if current:
                sections.append(current)
            if len(para) <= max_chars:
                current = para
            else:
                sentences = re.split(r"(?<=[.!?])\s+", para)
                chunk = ""
                for sent in sentences:
                    if len(chunk) + len(sent) + 1 <= max_chars:
                        chunk = f"{chunk} {sent}".strip()
                    else:
                        if chunk:
                            sections.append(chunk)
                        chunk = sent
                current = chunk

    if current:
        sections.append(current)

    return sections


def validate_question(item: Any) -> dict | None:
    """Ensure a question has 4 distinct options, a valid correct_index, and required text."""
    if not isinstance(item, dict):
        return None

    question = str(item.get("question", "")).strip()
    raw_options = item.get("options")
    correct_index = item.get("correct_index")
    explanation = str(item.get("explanation", "")).strip()
    topic = str(item.get("topic", "General")).strip() or "General"
    source_line = str(item.get("source_line", "")).strip()

    if not question or not isinstance(raw_options, list) or len(raw_options) != 4:
        return None

    options = [str(opt).strip() for opt in raw_options]
    if any(not opt for opt in options):
        return None

    normalized = [opt.lower() for opt in options]
    if len(set(normalized)) != 4:
        return None

    if not isinstance(correct_index, int) or not (0 <= correct_index <= 3):
        return None

    if not explanation:
        explanation = f"Based on the notes: {source_line}" if source_line else "Derived directly from the provided notes."

    return {
        "question": question,
        "options": options,
        "correct_index": correct_index,
        "explanation": explanation,
        "topic": topic,
        "source_line": source_line or question,
    }


def validate_questions(raw_list: list[Any]) -> list[dict]:
    """Filter out invalid items and duplicate question prompts."""
    seen: set[str] = set()
    valid: list[dict] = []

    for item in raw_list:
        checked = validate_question(item)
        if not checked:
            continue
        key = re.sub(r"\W+", " ", checked["question"].lower()).strip()
        if key in seen:
            continue
        seen.add(key)
        valid.append(checked)

    return valid


def _extract_lines_and_topics(text: str) -> list[tuple[str, str]]:
    """Return (topic, sentence) pairs from notes text."""
    current_topic = "General"
    items: list[tuple[str, str]] = []

    for raw_line in re.split(r"\n+", text):
        line = raw_line.strip()
        if not line:
            continue

        # Detect markdown or plain headings as topic labels
        heading_match = re.match(r"^(?:#{1,4}\s+)(.+)$", line)
        if heading_match:
            current_topic = heading_match.group(1).strip().rstrip(":")
            continue
        if len(line) <= 60 and line.endswith(":") and not line.startswith("-"):
            current_topic = line.rstrip(":").strip()
            continue

        line = re.sub(r"^[-*•]\s+", "", line)
        sentences = re.split(r"(?<=[.!?])\s+", line)
        for sent in sentences:
            sent = sent.strip()
            if len(sent) >= 24:
                items.append((current_topic, sent))

    return items


def _collect_terms(pairs: list[tuple[str, str]]) -> list[str]:
    """Collect candidate key terms from the notes for distractors."""
    terms: list[str] = []
    seen: set[str] = set()

    for _, sent in pairs:
        # Terms defined before ":" or "is/are"
        match = re.match(r"^([A-Za-z][A-Za-z0-9\s\-]{2,32}?)\s+(?:is|are|refers to|means|represents|describes)\b", sent)
        if match:
            candidate = match.group(1).strip()
            if candidate.lower() not in seen and candidate.lower() not in STOP_WORDS:
                seen.add(candidate.lower())
                terms.append(candidate)

        # Important words
        for word in re.findall(r"\b[A-Za-z][A-Za-z\-]{3,20}\b", sent):
            low = word.lower()
            if low not in STOP_WORDS and low not in seen:
                seen.add(low)
                terms.append(word)

    return terms


def _pick_distractors(correct: str, pool: list[str], needed: int = 3) -> list[str]:
    """Select distinct distractor terms from the notes pool."""
    correct_low = correct.lower()
    distractors: list[str] = []

    # Prefer terms with a similar length or word count
    target_words = len(correct.split())
    sorted_pool = sorted(
        pool,
        key=lambda t: (abs(len(t.split()) - target_words), abs(len(t) - len(correct))),
    )

    for candidate in sorted_pool:
        cand_low = candidate.lower()
        if cand_low == correct_low or cand_low in {d.lower() for d in distractors}:
            continue
        if cand_low in correct_low or correct_low in cand_low:
            continue
        distractors.append(candidate)
        if len(distractors) == needed:
            break

    fallbacks = [
        "None of the concepts in the notes",
        "Unrelated process",
        "Secondary output",
        "External factor",
        "Opposite state",
        "Initial assumption",
    ]
    for fb in fallbacks:
        if len(distractors) == needed:
            break
        if fb.lower() != correct_low and fb.lower() not in {d.lower() for d in distractors}:
            distractors.append(fb)

    return distractors


def _deterministic_generate(text: str, target_count: int = 5) -> list[dict]:
    """Build multiple-choice questions directly from sentences in the notes."""
    pairs = _extract_lines_and_topics(text)
    if not pairs:
        return []

    term_pool = _collect_terms(pairs)
    questions: list[dict] = []

    # Pass 1: definition sentences ("X is Y", "X refers to Y", "X: Y")
    def_pattern = re.compile(
        r"^([A-Za-z][A-Za-z0-9\s\-]{2,36}?)(?:\s+(?:is|are|refers to|means|represents|describes)\s+|:\s+)(.+)$"
    )
    used_indices: set[int] = set()

    for idx, (topic, sent) in enumerate(pairs):
        if len(questions) >= target_count:
            break
        match = def_pattern.match(sent)
        if not match:
            continue
        term = match.group(1).strip()
        definition = match.group(2).strip().rstrip(".")
        if len(term.split()) > 5 or len(definition) < 12 or term.lower() in STOP_WORDS:
            continue

        distractors = _pick_distractors(term, term_pool, 3)
        correct_index = len(questions) % 4
        options = distractors[:]
        options.insert(correct_index, term)

        prompt_def = definition[0].lower() + definition[1:] if len(definition) > 1 and definition[1].islower() else definition
        item = {
            "question": f"Which term matches: {prompt_def}?",
            "options": options,
            "correct_index": correct_index,
            "explanation": f"The notes state that {sent.rstrip('.')}.",
            "topic": topic if topic != "General" else term,
            "source_line": sent,
        }
        questions.append(item)
        used_indices.add(idx)

    # Pass 2: fill-in-the-blank style questions for remaining sentences
    for idx, (topic, sent) in enumerate(pairs):
        if len(questions) >= target_count:
            break
        if idx in used_indices:
            continue

        words = [w for w in re.findall(r"\b[A-Za-z][A-Za-z\-]{4,20}\b", sent) if w.lower() not in STOP_WORDS]
        if not words:
            continue

        # Pick the longest content word in the sentence
        answer = max(words, key=len)
        blanked = re.sub(rf"\b{re.escape(answer)}\b", "______", sent, count=1)
        if blanked == sent:
            continue

        distractors = _pick_distractors(answer, term_pool, 3)
        correct_index = len(questions) % 4
        options = distractors[:]
        options.insert(correct_index, answer)

        questions.append(
            {
                "question": f"{blanked}",
                "options": options,
                "correct_index": correct_index,
                "explanation": f"The original line in the notes reads: {sent.rstrip('.')}.",
                "topic": topic,
                "source_line": sent,
            }
        )

    return validate_questions(questions)


def _call_model_api(section: str, count: int) -> list[dict] | None:
    """Optionally call an external language model API using server env vars."""
    api_key = os.environ.get("MODEL_API_KEY", "").strip()
    api_url = os.environ.get("MODEL_API_URL", "").strip()
    model_name = os.environ.get("MODEL_NAME", "").strip()

    if not api_key or not api_url:
        return None

    payload = {
        "model": model_name or "default",
        "messages": [
            {
                "role": "user",
                "content": GENERATION_PROMPT.format(count=count, notes=section),
            }
        ],
        "temperature": 0.2,
    }
    req = urllib.request.Request(
        api_url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "Mozilla/5.0",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        content = body["choices"][0]["message"]["content"]
        # Extract JSON array from response
        match = re.search(r"\[.*\]", content, flags=re.DOTALL)
        if not match:
            return None
        parsed = json.loads(match.group(0))
        if isinstance(parsed, list):
            return validate_questions(parsed)
    except Exception as exc:
        print(f"[Grok AI Error] {exc}")
        return None

    return None


def analyze_notes(text: str) -> dict:
    """Extract topics, key concepts, short summary, and important keywords from notes."""
    pairs = _extract_lines_and_topics(text)
    topics: list[str] = []
    seen_topics: set[str] = set()
    concepts: list[str] = []

    for topic, sent in pairs:
        if topic and topic.lower() not in seen_topics:
            seen_topics.add(topic.lower())
            topics.append(topic)
        if any(marker in sent.lower() for marker in (" is ", " are ", " refers to ", " means ", ":")):
            if len(concepts) < 6:
                concepts.append(sent.rstrip(".") + ".")

    if not topics:
        topics = ["General"]

    # Frequency-based keywords
    counts: dict[str, int] = {}
    for word in re.findall(r"\b[A-Za-z][A-Za-z\-]{4,20}\b", text):
        low = word.lower()
        if low in STOP_WORDS:
            continue
        counts[low] = counts.get(low, 0) + 1
    keywords = [w.capitalize() for w, _ in sorted(counts.items(), key=lambda x: x[1], reverse=True)[:10]]

    summary_sentences = [sent.rstrip(".") + "." for _, sent in pairs[:3]]
    summary = " ".join(summary_sentences) if summary_sentences else text[:260].strip()

    return {
        "topics": topics[:12],
        "key_concepts": concepts[:6],
        "keywords": keywords,
        "summary": summary,
    }


def _call_grok_api(
    text: str,
    count: int,
    qtypes: list[str],
    difficulty: str,
    user_prompt: str = "",
) -> list[dict] | None:
    """Call xAI Grok (or any OpenAI-compatible) API when GROK_API_KEY is configured."""
    api_key = os.environ.get("GROK_API_KEY", "").strip()
    if not api_key:
        return None

    api_url = os.environ.get("GROK_API_URL", "https://api.x.ai/v1/chat/completions").strip()
    model = os.environ.get("GROK_MODEL", "grok-2-latest").strip() or "grok-2-latest"

    types_str = ", ".join(qtypes or ["mcq"])
    extra = f"\nStaff instructions: {user_prompt}\n" if user_prompt else ""
    diff_key = (difficulty or "Medium").strip().lower()
    difficulty_guide = {
        "easy": (
            "EASY level: Write foundational recall and core definition questions. "
            "Test basic terminology, primary purposes, and straightforward facts with clearly distinguishable options."
        ),
        "medium": (
            "MEDIUM level: Write conceptual understanding and comparison questions. "
            "Test how concepts relate, differences between models/methods, cause-and-effect, and practical use cases with plausible distractors."
        ),
        "hard": (
            "HARD level: Write deep analytical, scenario-based, and university-exam mastery questions. "
            "Test edge cases, architectural trade-offs, multi-step reasoning, subtle distinctions, and closely related tricky distractors."
        ),
    }.get(diff_key, "MEDIUM level: Write conceptual understanding and application questions.")

    prompt = (
        f"You are a senior university professor and exam question setter.\n"
        f"Deeply analyze the syllabus/notes below. Even if it is only a list of topic names or a short syllabus, "
        f"use your subject expertise to think deeply about each topic's core definition, purpose, architecture, comparisons, and real-world use cases.\n"
        f"Difficulty requirement — {difficulty_guide}\n"
        f"Then write {count} crisp, exam-quality {difficulty} questions.\n"
        f"Allowed question types: {types_str}.\n"
        f"{extra}"
        f"Quality bar (match this style):\n"
        f"- Good: 'What is the primary purpose of a DBMS?' with 4 plausible conceptual options.\n"
        f"- Good: 'Which data model organizes data in a tree-like structure?' with 4 distinct models.\n"
        f"- Bad: Do NOT copy-paste raw syllabus lines or blank random words.\n"
        f"- Bad: Do NOT add prefixes like 'Complete the statement:' or 'According to the notes:'.\n\n"
        f"Return ONLY a valid JSON array. Each object must have:\n"
        f"qtype (one of {types_str}), difficulty, question, "
        f"options (4 distinct strings for mcq/match, ['True','False'] for true_false, [] for fill_blank/short_answer), "
        f"correct_index (0-based int), answer_text (string), explanation (string), topic (string), source_line (string).\n\n"
        f"Syllabus / Notes:\n{text[:12000]}"
    )

    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": "You write clear, conceptual, university-level exam questions in strict JSON format only.",
            },
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.4,
    }
    req = urllib.request.Request(
        api_url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "Mozilla/5.0",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        content = body["choices"][0]["message"]["content"]
        match = re.search(r"\[.*\]", content, flags=re.DOTALL)
        raw_json = match.group(0) if match else content
        parsed = json.loads(raw_json)
        if isinstance(parsed, list) and parsed:
            return parsed
    except Exception as exc:
        print(f"[Grok AI Error] {exc}")
        return None
    return None


def _call_ollama_api(
    text: str,
    count: int,
    qtypes: list[str],
    difficulty: str,
    user_prompt: str = "",
) -> list[dict] | None:
    """Call local Ollama AI server (100% free & offline) if running."""
    base_url = os.environ.get("OLLAMA_URL", "http://localhost:11434").strip().rstrip("/")
    model = os.environ.get("OLLAMA_MODEL", "llama3.2:3b").strip() or "llama3.2:3b"
    url = f"{base_url}/api/generate"

    types_str = ", ".join(qtypes or ["mcq"])
    extra = f"\nStaff instructions: {user_prompt}\n" if user_prompt else ""
    prompt = (
        f"You are an expert exam question setter.\n"
        f"First analyze the notes/syllabus below, identify the key topics and answers, then write {count} {difficulty} questions.\n"
        f"Allowed question types: {types_str}.\n"
        f"{extra}"
        f"Rules:\n"
        f"- Return ONLY a valid JSON array.\n"
        f"- Each item must have: qtype (one of {types_str}), difficulty, question, options (array of 4 strings for mcq/match, ['True','False'] for true_false, [] for fill_blank/short_answer), correct_index (0-based int), answer_text (string), explanation (string), topic (string), source_line (string).\n"
        f"- Write clean questions only. Do NOT add prefixes like 'Complete the statement from the notes:' or 'According to the notes:'.\n\n"
        f"Notes / Syllabus:\n{text[:10000]}"
    )

    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False,
        "format": "json",
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        raw = body.get("response", "")
        parsed = json.loads(raw)
        if isinstance(parsed, dict):
            for val in parsed.values():
                if isinstance(val, list):
                    parsed = val
                    break
        if isinstance(parsed, list) and parsed:
            return parsed
    except Exception as exc:
        print(f"[Grok AI Error] {exc}")
        return None
    return None


def _call_gemini_api(
    text: str,
    count: int,
    qtypes: list[str],
    difficulty: str,
    user_prompt: str = "",
) -> list[dict] | None:
    """Call Google Gemini API directly when GEMINI_API_KEY is configured."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    model = os.environ.get("GEMINI_MODEL", "gemini-2.0-flash").strip() or "gemini-2.0-flash"
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"

    types_str = ", ".join(qtypes or ["mcq"])
    extra = f"\nStaff instructions: {user_prompt}\n" if user_prompt else ""
    prompt = (
        f"You are an expert exam question setter.\n"
        f"First analyze the notes/syllabus below, identify the key topics and answers, then write {count} {difficulty} questions.\n"
        f"Allowed question types: {types_str}.\n"
        f"{extra}"
        f"Rules:\n"
        f"- Return ONLY a valid JSON array.\n"
        f"- Each item must have: qtype (one of {types_str}), difficulty, question, options (array of 4 strings for mcq/match, ['True','False'] for true_false, [] for fill_blank/short_answer), correct_index (0-based int), answer_text (string), explanation (string), topic (string), source_line (string).\n"
        f"- Write clean questions only. Do NOT add prefixes like 'Complete the statement from the notes:' or 'According to the notes:'.\n\n"
        f"Notes / Syllabus:\n{text[:12000]}"
    )

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.3,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            body = json.loads(resp.read().decode("utf-8"))
        raw_text = body["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(raw_text)
        if isinstance(parsed, list) and parsed:
            return parsed
    except Exception as exc:
        print(f"[Grok AI Error] {exc}")
        return None
    return None


def generate_custom_questions(
    text: str,
    count: int = 5,
    qtypes: list[str] | None = None,
    difficulty: str = "Medium",
    selected_topics: list[str] | None = None,
    user_prompt: str = "",
) -> list[dict]:
    """Generate customized questions via Gemini API if configured, else deterministic engine."""
    allowed_types = qtypes or ["mcq"]
    grok_result = _call_grok_api(text, count, allowed_types, difficulty, user_prompt)
    if grok_result:
        return grok_result[:count]
    # Strictly AI-only: do not fall back to rule-based raw-line blanks
    return []
    if selected_topics:
        topic_set = {t.lower() for t in selected_topics}
        filtered = [p for p in pairs if p[0].lower() in topic_set]
        if filtered:
            pairs = filtered

    if not pairs:
        return []

    term_pool = _collect_terms(pairs)
    base_mcqs = _deterministic_generate(
        "\n".join(f"{t}:\n{s}" if t != "General" else s for t, s in pairs),
        max(count, 6),
    )

    results: list[dict] = []
    for i in range(count):
        qtype = allowed_types[i % len(allowed_types)]
        topic, sent = pairs[i % len(pairs)]
        source = sent.rstrip(".") + "."

        if qtype == "mcq" and base_mcqs:
            item = dict(base_mcqs[i % len(base_mcqs)])
            item["qtype"] = "mcq"
            item["difficulty"] = difficulty
            results.append(item)
        elif qtype == "true_false":
            words = [w for w in re.findall(r"\b[A-Za-z][A-Za-z\-]{4,18}\b", sent) if w.lower() not in STOP_WORDS]
            make_true = (i % 2 == 0)
            statement = source
            if not make_true and words:
                wrong = _pick_distractors(words[0], term_pool, 1)[0]
                statement = re.sub(rf"\b{re.escape(words[0])}\b", wrong, source, count=1)
            results.append(
                {
                    "qtype": "true_false",
                    "difficulty": difficulty,
                    "question": f"{statement}",
                    "options": ["True", "False"],
                    "correct_index": 0 if make_true else 1,
                    "answer_text": "True" if make_true else "False",
                    "explanation": f"According to the notes: {source}",
                    "topic": topic,
                    "source_line": source,
                }
            )
        elif qtype == "fill_blank":
            words = [w for w in re.findall(r"\b[A-Za-z][A-Za-z\-]{4,20}\b", sent) if w.lower() not in STOP_WORDS]
            answer = max(words, key=len) if words else "concept"
            blanked = re.sub(rf"\b{re.escape(answer)}\b", "______", source, count=1)
            results.append(
                {
                    "qtype": "fill_blank",
                    "difficulty": difficulty,
                    "question": f"{blanked}",
                    "options": [],
                    "correct_index": 0,
                    "answer_text": answer,
                    "explanation": f"Original note: {source}",
                    "topic": topic,
                    "source_line": source,
                }
            )
        elif qtype == "short_answer":
            results.append(
                {
                    "qtype": "short_answer",
                    "difficulty": difficulty,
                    "question": f"In one or two sentences, explain the following point about {topic}:",
                    "options": [],
                    "correct_index": 0,
                    "answer_text": source,
                    "explanation": f"Model answer from notes: {source}",
                    "topic": topic,
                    "source_line": source,
                }
            )
        elif qtype == "match":
            pair_terms = term_pool[:4] if len(term_pool) >= 2 else ["Concept A", "Concept B"]
            opts = [f"{term} -> key point from {topic}" for term in pair_terms]
            while len(opts) < 4:
                opts.append(f"Term {len(opts) + 1} -> related note detail")
            results.append(
                {
                    "qtype": "match",
                    "difficulty": difficulty,
                    "question": f"Match the following concept with the best description from {topic}: {pair_terms[0]}",
                    "options": opts[:4],
                    "correct_index": 0,
                    "answer_text": opts[0],
                    "explanation": f"Based on the notes: {source}",
                    "topic": topic,
                    "source_line": source,
                }
            )
        elif base_mcqs:
            item = dict(base_mcqs[i % len(base_mcqs)])
            item["qtype"] = "mcq"
            item["difficulty"] = difficulty
            results.append(item)

    return results[:count]


def generate_questions(text: str, count: int = 5) -> list[dict]:
    """Generate validated multiple-choice questions from study notes."""
    sections = split_into_sections(text)
    if not sections:
        return []

    collected: list[dict] = []
    per_section = max(2, min(count, (count + len(sections) - 1) // len(sections)))

    for section in sections:
        remote = _call_model_api(section, per_section)
        if remote:
            collected.extend(remote)
        else:
            collected.extend(_deterministic_generate(section, per_section))

    validated = validate_questions(collected)
    return validated[: max(1, count)]


def main() -> int:
    parser = argparse.ArgumentParser(description="Convert notes text into quiz JSON.")
    parser.add_argument("--input", "-i", help="Path to a text file containing notes. Reads stdin if omitted.")
    parser.add_argument("--count", "-c", type=int, default=5, help="Target number of questions (default: 5).")
    args = parser.parse_args()

    if args.input:
        with open(args.input, "r", encoding="utf-8") as handle:
            text = handle.read()
    else:
        text = sys.stdin.read()

    if not text.strip():
        print("Error: notes input is empty.", file=sys.stderr)
        return 1

    result = generate_questions(text, count=max(1, min(args.count, 20)))
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
