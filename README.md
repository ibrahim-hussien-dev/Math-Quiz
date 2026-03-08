# Math Quiz

A responsive browser-based math quiz built with TypeScript and Bootstrap.

## Features

- Login screen with credential checks
- Regex validation for:
  - Username
  - Password
  - Question count
  - Numeric answers
- Invalid input highlighting with hover feedback
- Invalid-attempt modal and login lockout after 3 failed attempts
- Animated paper-card flip transition for each question
- Live score updates and final result screen

## Tech Stack

- TypeScript
- JavaScript (compiled output)
- Bootstrap 5
- HTML5

## Project Structure

```text
Math-Quiz/
  index.html
  main.ts
  main.js
  package.json
  README.md
```

## Getting Started

1. Open a terminal in the project folder:
   - `...\Math-Quiz`
2. Install dependencies:
   - `npm install`
3. Compile TypeScript:
   - `npx tsc main.ts --target es2017 --module es2020`
4. Open `index.html` in your browser.

## Default Login

- Username: `admin`
- Password: `password`

## How to Use

1. Log in with valid credentials.
2. Choose number of questions (1-20).
3. Answer each math question.
4. View your final score at the end.
5. Press Restart to play again.

## Notes

- If changes do not appear, hard refresh the browser (`Ctrl+F5`).
- Recompile `main.ts` after editing TypeScript so `main.js` stays updated.

## License

This project is open for learning and personal use.
