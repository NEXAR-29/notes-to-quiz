# NOTES TO QUIZ -- Settings Page Specification

## Project Overview

**Project name:** NOTES TO QUIZ\
**Purpose:** An AI-powered application that converts uploaded study
notes into quizzes.

This document describes the recommended Settings page structure, the
options available in each tab, and implementation priorities.

## Final Settings Tabs

The Settings dashboard contains these seven tabs:

1.  Profile
2.  Account & Security
3.  AI & Quiz Preferences
4.  Student & Results
5.  Appearance
6.  Data & Privacy
7.  Help & About

> The Notifications tab has been removed.

------------------------------------------------------------------------

## 1. Profile

Manage personal account information.

  Setting           Function
  ----------------- ----------------------------------
  Profile Picture   Upload or change profile photo
  Full Name         Update the user's name
  User ID           Display the unique user ID
  Email Address     View or update email address
  Phone Number      Update mobile number
  Department        Update department
  Course / Degree   Update course details
  Bio               Add a short personal description
  Save Changes      Save profile information

## 2. Account & Security

Manage login credentials and account protection.

  Setting                     Function
  --------------------------- --------------------------------------
  Current Password            Enter the existing password
  New Password                Create a new password
  Confirm Password            Confirm the new password
  Change Password             Update login password
  Two-Factor Authentication   Add an extra layer of login security
  Active Sessions             View devices currently logged in
  Login History               View recent login activity
  Sign Out All Devices        Log out from all devices
  Delete Account              Permanently delete the account

## 3. AI & Quiz Preferences

This is a core section because AI-powered quiz generation is the main
feature of NOTES TO QUIZ.

  Setting                  Available Options / Function
  ------------------------ ------------------------------------------------
  AI Difficulty Level      Easy / Medium / Hard
  Number of Questions      5 / 10 / 15 / 20 / 30
  Question Types           Multiple Choice / True or False / Short Answer
  AI Language              English / Tamil / Other supported languages
  Answer Explanation       Enable / Disable
  Auto Generate Answers    Enable / Disable
  Question Randomization   Enable / Disable
  Answer Randomization     Enable / Disable
  Question Style           Basic / Standard / Advanced
  Quiz Timer               Enable / Disable
  Default Quiz Duration    10 / 20 / 30 / 60 minutes
  Show Correct Answers     Immediately / After submission
  AI Summary               Enable / Disable

### Additional AI Features

-   Generate questions from selected pages, where supported.
-   Avoid duplicate questions.
-   Prioritize important topics.
-   Identify key concepts from uploaded notes.
-   Allow users to choose the question types generated.

## 4. Student & Results

Track quiz activity and learning performance.

  -----------------------------------------------------------------------
  Setting                             Function
  ----------------------------------- -----------------------------------
  Total Quizzes                       Display number of completed quizzes

  Average Score                       Display average score percentage

  Highest Score                       Display best quiz score

  Total Questions                     Display number of questions
                                      attempted

  Accuracy Rate                       Display correct-answer percentage

  Quiz History                        View previous quiz attempts

  Performance Chart                   Visualize learning progress

  Result Visibility                   Manage who can view results, if
                                      sharing is supported

  Export Results                      Download results as PDF or CSV

  Clear Quiz History                  Delete previous quiz attempts
  -----------------------------------------------------------------------

## 5. Appearance

Customize the application's interface.

  Setting          Available Options / Function
  ---------------- ------------------------------------------------
  Theme Mode       Dark / Light / System
  Accent Color     Blue / Purple / Green / Orange
  Font Size        Small / Medium / Large
  Font Style       Choose from supported fonts
  Language         English / Tamil, if translations are available
  Sidebar Style    Expanded / Collapsed
  Animations       Enable / Disable
  Layout Density   Compact / Comfortable
  Border Radius    Small / Medium / Large

## 6. Data & Privacy

Manage uploaded notes, generated quizzes, and personal data.

  -----------------------------------------------------------------------
  Setting                             Function
  ----------------------------------- -----------------------------------
  Uploaded Notes                      View uploaded documents

  Generated Quizzes                   Manage saved generated quizzes

  Download Notes                      Download uploaded files

  Export Account Data                 Download available personal account
                                      data

  Delete Uploaded Notes               Remove uploaded documents

  Delete Generated Quizzes            Remove saved quizzes

  Clear Quiz History                  Remove quiz attempt records

  Data Retention                      Configure how long documents are
                                      stored

  Privacy Policy                      View the privacy policy

  Delete Account Data                 Permanently erase account data,
                                      subject to confirmation
  -----------------------------------------------------------------------

## 7. Help & About

Provide guidance and application information.

  Setting               Function
  --------------------- ---------------------------------------
  How to Use            Application usage guide
  Getting Started       Beginner tutorial
  FAQs                  Frequently asked questions
  Contact Support       Contact the support team or developer
  Report a Problem      Submit a bug report
  Feedback              Share suggestions
  Terms & Conditions    View application terms
  Privacy Policy        View privacy information
  App Version           Display current application version
  About NOTES TO QUIZ   Display application information

------------------------------------------------------------------------

## Implementation Priorities

Build and test these three sections first:

1.  **AI & Quiz Preferences** -- This controls the application's main AI
    quiz-generation experience.
2.  **Student & Results** -- This helps students review scores and track
    performance.
3.  **Data & Privacy** -- This lets users manage uploaded notes,
    generated quizzes, and their data.

After these, implement Profile, Account & Security, Appearance, and Help
& About.

## Functional Requirements

Every setting should work as a real feature, not just appear as a visual
control.

-   **Persistence:** Save user preferences to the database or an
    appropriate persistent store so they remain after logout and login.
-   **Apply preferences:** Changes to AI difficulty, question count,
    question type, language, and explanations must affect future quiz
    generation.
-   **Theme:** Changing Dark / Light mode should update the entire
    application interface.
-   **Validation:** Validate profile fields and password changes before
    saving.
-   **Security:** Require confirmation for destructive actions such as
    deleting notes, quiz history, or an account.
-   **Data handling:** Only show export, download, and retention
    controls that the application actually supports.
-   **Clear feedback:** Show success or error feedback after saving or
    performing an action.
-   **Defaults:** Provide sensible default values and a way to reset
    preferences.

## Suggested Development Order

1.  Create the seven-tab Settings dashboard.
2.  Implement AI & Quiz Preferences and connect them to quiz generation.
3.  Implement Student & Results using actual quiz attempt data.
4.  Implement Data & Privacy with safe confirmation flows.
5.  Implement Profile and Account & Security.
6.  Implement Appearance and apply preferences throughout the
    application.
7.  Add Help & About content.

------------------------------------------------------------------------

**Important:** Some options depend on the features and infrastructure
available in the application. For example, two-factor authentication,
login history, email updates, PDF exports, and data-retention controls
should only be displayed once they are properly implemented.
