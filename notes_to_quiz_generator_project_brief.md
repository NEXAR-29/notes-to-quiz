# Notes-to-Quiz Generator — Project Design Brief

## 1. Project Overview

**Project name:** Notes-to-Quiz Generator

**Tagline:** Study Smart. Quiz Better.

The application allows users to upload their study notes and turn them into interactive quizzes. It should also help users review their notes, practise questions, track quiz results, and monitor learning progress.

## 2. Technology Stack

The currently selected technology preferences are:

- **Frontend:** React.js
- **Backend:** Python FastAPI
- **AI service:** Gemini API
- **Database:** To be finalized (MySQL or Firebase are possible options)

## 3. Visual Design Direction

### Current colour decision

For now, use **only black, grey, and white** throughout the interface.

- **Backgrounds:** Black and very dark grey
- **Cards and panels:** Dark grey and medium grey
- **Borders and dividers:** Subtle grey
- **Primary text:** White
- **Secondary text:** Light grey
- **Muted text and disabled elements:** Medium grey

**Important:** Do not choose or introduce a permanent accent colour yet. The premium accent-colour palette is intentionally postponed until a later design discussion.

### Overall style

- Premium, modern, minimal, and professional
- Dark interface with clear contrast
- Rounded cards and panels
- Subtle borders and restrained shadows
- Consistent spacing and typography
- Simple, relevant icons
- Avoid visual clutter
- Do not use AI robot or brain illustrations as decorative references
- Use notes, documents, books, quiz sheets, charts, and learning-related visual elements instead

## 4. Main Dashboard — First Interface

The dashboard is the first main application interface after the user signs in. Use the supplied dashboard reference image as the layout inspiration, while adapting the content to this project.

### Dashboard layout

**A. Left sidebar**

Include:
- Project logo / Notes-to-Quiz Generator name
- Tagline: “Study Smart. Quiz Better.”
- Dashboard
- My Notes
- Generate Quiz
- Quiz History
- Analytics
- Settings
- User profile section at the bottom

**B. Top navigation bar**

Include:
- Search field
- Notifications icon
- User/profile icon

**C. Main welcome panel**

Include:
- A welcome message
- Short description: “Turn your notes into interactive quizzes and track your performance.”
- Main action button: **Generate New Quiz**
- Use a notes/document or quiz-related illustration if an illustration is needed. Do not use an AI robot or brain image.

**D. Recent Activity panel**

Show recent user actions, such as:
- Notes uploaded
- Quiz completed
- Quiz score
- Time or date of activity

**E. Summary cards**

Show key user statistics:
- Notes Uploaded
- Quizzes Generated
- Average Score

These values must eventually come from the application data, not fixed sample values.

**F. Quick Actions panel**

Include:
- Upload Notes
- Generate Quiz
- View Analytics
- Ask Assistant (only if this feature is implemented)

**G. Performance Overview**

Show quiz performance over time using a simple chart. Include a date-range filter such as “Last 7 Days”.

**H. Recent Quizzes panel**

Show:
- Quiz title
- Number of questions
- Score
- Date
- View action

## 5. Other Application Pages

The dashboard should be the first main interface. The remaining pages can use layouts suited to their individual functions, while maintaining the same black, grey, and white visual identity.

1. **Login / Register**
   - User sign-in and account creation
   - Basic form validation

2. **Dashboard**
   - Main overview described in Section 4

3. **My Notes**
   - Upload PDF, DOCX, and TXT files
   - Option to paste notes as text
   - List uploaded notes
   - Open, rename, or delete notes

4. **Notes Summary**
   - Display extracted note content
   - Show topics, key concepts, and generated summary
   - Let the user continue to quiz generation

5. **Generate Quiz**
   - Choose the source notes
   - Select question types
   - Select difficulty
   - Set the number of questions
   - Optionally choose topics
   - Generate the quiz

6. **Take Quiz**
   - Display questions and answer options
   - Allow users to move between questions
   - Show progress
   - Include a timer if enabled
   - Submit the quiz

7. **Results**
   - Show total score and percentage
   - Show correct and incorrect answers
   - Provide correct answers and explanations where available
   - Offer an option to retry

8. **Quiz History**
   - List previous quizzes
   - Show scores and dates
   - Allow users to review previous attempts

9. **Analytics**
   - Show performance trends
   - Show quiz activity
   - Identify topics that may need more practice

10. **Settings**
    - Profile details
    - Account preferences
    - Application settings

## 6. Quiz Question Types

The quiz generator may support:

- Multiple Choice Questions (MCQ)
- True / False
- Fill in the Blanks
- Short Answer
- Match the Following

The available question types can be introduced progressively.

## 7. Suggested User Workflow

1. User registers or logs in.
2. User reaches the main dashboard.
3. User uploads notes or pastes note content.
4. The application extracts and analyses the notes.
5. User selects quiz settings.
6. The application generates quiz questions.
7. User takes and submits the quiz.
8. The application displays the result.
9. The result is saved in Quiz History and reflected in Analytics.

## 8. Development Phases

### Phase 1 — Core Application
- Login and registration
- Dashboard
- Notes upload
- Text extraction
- Basic quiz generation
- Take quiz
- Results page

### Phase 2 — Extended Features
- More question types
- Difficulty selection
- Question count selection
- Answer explanations
- Quiz history
- Analytics
- Export or download options

### Phase 3 — Advanced Features
- Notes summarization
- Flashcards
- Topic-wise practice
- Weak-topic identification
- Study assistant
- Personalised practice suggestions

## 9. Important Design and Development Rules

- The dashboard is the first main interface to design.
- Use the supplied dashboard reference as layout inspiration, not as a design to copy exactly.
- Keep the current interface strictly black, grey, and white.
- Do not decide the accent colour until it is discussed and approved later.
- Maintain a consistent visual identity across all pages.
- Keep the dashboard clean and information-focused.
- Do not add AI robot or brain artwork.
- Use real application data for statistics, activity, quiz history, and charts once backend integration is complete.
- Make the interface responsive for desktop, tablet, and mobile screens.
- Build the remaining pages after the dashboard, using page layouts appropriate to each feature.

---

**Current design status:** Dashboard direction and page structure discussed. Current palette is black, grey, and white only. Accent colour selection is pending.
