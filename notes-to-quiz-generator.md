# Notes-to-Quiz Generator

## 1. Goal

A web app where students upload their notes, get a quiz, answer it and see which topics they are weak in.

## 2. Project Rules

These rules apply to every screen and every commit.

### Content and design
- No emoji clutter in the interface, code comments or documentation.
- No mention of AI in the interface, page titles, footer, metadata or README.
- No ready-made or generic template look. Design the layout, colours and typography for this product.
- Create an original logo and one consistent icon set as SVG files (same stroke width, size grid and corner style).
- Create a favicon from the logo.

### Responsive layout
- Must work on phones, tablets and desktops.
- Test at widths of 360, 768, 1024 and 1440 px.
- No horizontal scrolling. Touch targets at least 44 x 44 px.

### Quality
- No broken links.
- No console errors or warnings.
- No layout shift: reserve space for images, loaders and results.
- No dead buttons. Every button does something, or is removed.

## 3. Features

### Version 1 (build first)
- Paste text or upload a PDF
- Generate multiple-choice questions with 4 options
- Take the quiz and see the score with explanations
- Edit or delete questions before starting

### Version 2
- Login and quiz history
- Difficulty levels, true/false, fill in the blanks, match the following
- 2-mark and 5-mark questions with model answers
- Weak-topic report and retry wrong questions
- Tamil and English support
- Summary, key points and flashcards

### Later
- Word, PowerPoint, photo (OCR) and YouTube transcript input
- Timed exam mode and hints
- PDF download of question paper and answer key
- Share by link, leaderboard, live group quiz, streaks
- Teacher mode
- Ask doubts about your notes

## 4. Tech Stack (suggested)

| Part | Choice |
|---|---|
| Frontend | React |
| Backend | Python, FastAPI |
| Database | SQLite first, PostgreSQL later |
| PDF reading | PyMuPDF |
| Question generation | A language model API, called only from the backend |

## 5. How It Works

1. Extract text from the notes.
2. Split long notes into sections.
3. Request questions for each section in JSON.
4. Validate: four different options, one correct answer, no duplicates.
5. Save the questions and show the quiz.

### Generation instruction

```
Using only the notes below, write 5 multiple-choice questions.
Return JSON with: question, options (4), correct_index,
explanation, topic, source_line.
If the notes do not have enough content, write fewer questions.
```

## 6. Database

| Table | Fields |
|---|---|
| users | id, name, email, password_hash |
| notes | id, user_id, title, content |
| questions | id, note_id, question, options, correct_index, explanation, topic, source_line |
| attempts | id, user_id, note_id, score, date |
| answers | id, attempt_id, question_id, selected_index |

## 7. Screens

- Home: what the app does and one clear start button
- Upload: paste or PDF, with file type and size checks
- Review: edit questions before starting
- Quiz: one question at a time with progress
- Result: score, explanations, source lines, retry
- History and report (Version 2)

Every screen needs loading, empty and error states.

## 8. Security

- Keep API keys in environment variables on the server.
- Never commit `.env` to Git.
- Hash passwords and limit upload size and request rate.

## 9. Build Order

1. Script that turns pasted text into quiz JSON
2. Backend API
3. Logo, icons and base layout
4. Quiz and result screens
5. PDF upload
6. Login, history and weak-topic report
7. Test against the checklist, then deploy

## 10. Release Checklist

- [ ] Checked at 360, 768, 1024 and 1440 px
- [ ] Every link and button tested
- [ ] Browser console is clean
- [ ] Lighthouse layout shift score (CLS) is near 0
- [ ] Wrong file, empty notes and failed request show clear messages
- [ ] No AI wording or emoji clutter in the interface
- [ ] README explains setup and usage
