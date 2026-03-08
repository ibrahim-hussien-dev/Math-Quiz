interface Question {
  question: string;
  answer: number;
}

export {};

class QuizApp {
  private loginAttempts: number = 0;
  private score: number = 0;
  private currentQuestion: number = 0;
  private questions: Question[] = [];
  private totalQuestions: number = 0;
  private readonly maxLoginAttempts: number = 3;

  private readonly usernameRegex: RegExp = /^[A-Za-z0-9_]{3,20}$/;
  private readonly passwordRegex: RegExp = /^\S{6,20}$/;
  private readonly questionCountRegex: RegExp = /^(?:[1-9]|1\d|20)$/;
  private readonly integerRegex: RegExp = /^-?\d+$/;

  constructor() {
    this.injectStyles();
    this.showLoginScreen();
  }

  private injectStyles(): void {
    if (document.getElementById("quiz-custom-styles")) {
      return;
    }

    const style = document.createElement("style");
    style.id = "quiz-custom-styles";
    style.textContent = `
            body {
                min-height: 100vh;
                background: linear-gradient(140deg, #f4f7fb 0%, #e8f0ff 55%, #f8f9fb 100%);
            }

            .paper-stage {
                perspective: 1200px;
            }

            .paper-card {
                border: 0;
                border-radius: 0.9rem;
                box-shadow: 0 18px 40px rgba(20, 40, 70, 0.16);
                background: #fffef9;
                transform-style: preserve-3d;
                animation: paperFlip 520ms ease;
            }

            .invalid-hover:hover {
                border-color: #dc3545;
                box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.18);
            }

            .attempts-badge {
                letter-spacing: 0.02em;
            }

            @keyframes paperFlip {
                0% {
                    transform: rotateY(165deg) translateX(18px);
                    opacity: 0;
                }
                60% {
                    transform: rotateY(-12deg);
                    opacity: 1;
                }
                100% {
                    transform: rotateY(0deg) translateX(0px);
                    opacity: 1;
                }
            }
        `;

    document.head.appendChild(style);
  }

  private showInvalidAttemptModal(
    message: string,
    lockout: boolean = false,
  ): void {
    const modalId = "invalid-attempt-modal";
    let modal = document.getElementById(modalId);

    if (modal) {
      modal.remove();
    }

    modal = document.createElement("div");
    modal.id = modalId;
    modal.className = "modal fade show";
    modal.style.display = "block";
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("role", "dialog");

    modal.innerHTML = `
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content border-0 shadow">
                    <div class="modal-header">
                        <h5 class="modal-title text-danger">Invalid Attempt</h5>
                        <button type="button" class="btn-close" id="closeAttemptModal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <p class="mb-0">${message}</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-outline-secondary" id="dismissAttemptModal" ${lockout ? "disabled" : ""}>Close</button>
                    </div>
                </div>
            </div>
        `;

    const backdrop = document.createElement("div");
    backdrop.id = "invalid-attempt-backdrop";
    backdrop.className = "modal-backdrop fade show";

    document.body.appendChild(backdrop);
    document.body.appendChild(modal);

    const closeModal = (): void => {
      modal?.remove();
      backdrop.remove();
    };

    if (!lockout) {
      document
        .getElementById("closeAttemptModal")
        ?.addEventListener("click", closeModal);
      document
        .getElementById("dismissAttemptModal")
        ?.addEventListener("click", closeModal);
      backdrop.addEventListener("click", closeModal);
    }
  }

  private markInvalid(input: HTMLInputElement, message: string): void {
    input.classList.add("is-invalid", "invalid-hover");
    input.setAttribute("title", message);
  }

  private clearInvalid(input: HTMLInputElement): void {
    input.classList.remove("is-invalid", "invalid-hover");
    input.removeAttribute("title");
  }

  private showLoginScreen(): void {
    const container = document.getElementById("app") || document.body;
    container.innerHTML = `
            <div class="container py-5">
                <div class="row justify-content-center">
                    <div class="col-12 col-sm-9 col-md-6 col-lg-4">
                        <div class="card border-0 shadow-sm">
                            <div class="card-body p-4">
                                <h2 class="h4 mb-3 text-center">Quiz Login</h2>
                                <div class="mb-3">
                                    <label for="username" class="form-label">Username</label>
                                    <input type="text" id="username" class="form-control" placeholder="admin">
                                    <div class="invalid-feedback">Use 3-20 letters, numbers, or underscore.</div>
                                </div>
                                <div class="mb-3">
                                    <label for="password" class="form-label">Password</label>
                                    <input type="password" id="password" class="form-control" placeholder="password">
                                    <div class="invalid-feedback">Use 6-20 characters with no spaces.</div>
                                </div>
                                <button id="loginBtn" class="btn btn-primary w-100">Login</button>
                                <div class="mt-3 text-center">
                                    <span class="badge text-bg-light border attempts-badge">Attempts: ${this.loginAttempts}/${this.maxLoginAttempts}</span>
                                </div>
                                <p id="error" class="text-danger small mt-3 mb-0"></p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

    const usernameInput = document.getElementById(
      "username",
    ) as HTMLInputElement;
    const passwordInput = document.getElementById(
      "password",
    ) as HTMLInputElement;

    usernameInput.addEventListener("input", () =>
      this.clearInvalid(usernameInput),
    );
    passwordInput.addEventListener("input", () =>
      this.clearInvalid(passwordInput),
    );
    document
      .getElementById("loginBtn")
      ?.addEventListener("click", () => this.handleLogin());
  }

  private handleLogin(): void {
    const usernameInput = document.getElementById(
      "username",
    ) as HTMLInputElement;
    const passwordInput = document.getElementById(
      "password",
    ) as HTMLInputElement;
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    const errorElement = document.getElementById("error");

    let hasValidationError = false;

    if (!this.usernameRegex.test(username)) {
      this.markInvalid(
        usernameInput,
        "Use 3-20 letters, numbers, or underscore.",
      );
      hasValidationError = true;
    } else {
      this.clearInvalid(usernameInput);
    }

    if (!this.passwordRegex.test(password)) {
      this.markInvalid(passwordInput, "Use 6-20 characters with no spaces.");
      hasValidationError = true;
    } else {
      this.clearInvalid(passwordInput);
    }

    if (hasValidationError) {
      if (errorElement) {
        errorElement.textContent =
          "Fix highlighted fields. Hover invalid fields for quick hint.";
      }
      return;
    }

    if (username === "admin" && password === "password") {
      this.loginAttempts = 0;
      this.showQuestionCountScreen();
    } else {
      this.loginAttempts++;
      if (errorElement) {
        errorElement.textContent = `Invalid credentials. Attempts: ${this.loginAttempts}/${this.maxLoginAttempts}`;
      }
      this.showInvalidAttemptModal(
        `Wrong username or password. Attempt ${this.loginAttempts} of ${this.maxLoginAttempts}.`,
        this.loginAttempts >= this.maxLoginAttempts,
      );

      if (this.loginAttempts >= this.maxLoginAttempts) {
        this.showInvalidAttemptModal(
          "Maximum invalid attempts reached. Reloading in 5 seconds...",
          true,
        );
        setTimeout(() => location.reload(), 5000);
      }
    }
  }

  private showQuestionCountScreen(): void {
    const container = document.getElementById("app") || document.body;
    container.innerHTML = `
            <div class="container py-5">
                <div class="row justify-content-center">
                    <div class="col-12 col-sm-9 col-md-6 col-lg-4">
                        <div class="card border-0 shadow-sm">
                            <div class="card-body p-4">
                                <h2 class="h4 mb-3">Quiz Setup</h2>
                                <div class="mb-3">
                                    <label for="questionCount" class="form-label">How many questions? (1-20)</label>
                                    <input type="number" id="questionCount" min="1" max="20" value="5" class="form-control">
                                    <div class="invalid-feedback">Enter a whole number between 1 and 20.</div>
                                </div>
                                <button id="startBtn" class="btn btn-success w-100">Start Quiz</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

    const questionCountInput = document.getElementById(
      "questionCount",
    ) as HTMLInputElement;
    questionCountInput.addEventListener("input", () =>
      this.clearInvalid(questionCountInput),
    );

    document.getElementById("startBtn")?.addEventListener("click", () => {
      const countValue = questionCountInput.value.trim();
      if (!this.questionCountRegex.test(countValue)) {
        this.markInvalid(
          questionCountInput,
          "Enter a whole number between 1 and 20.",
        );
        return;
      }

      const count = parseInt(countValue, 10);
      this.generateQuestions(count);
      this.showQuestion();
    });
  }

  private generateQuestions(count: number): void {
    this.totalQuestions = count;
    this.questions = [];
    const operations = ["+", "-", "*", "/"];

    for (let i = 0; i < count; i++) {
      let num1 = Math.floor(Math.random() * 10) + 1;
      let num2 = Math.floor(Math.random() * 10) + 1;
      const operation =
        operations[Math.floor(Math.random() * operations.length)];

      if (operation === "/") {
        num2 = Math.floor(Math.random() * 10) + 1;
        num1 = num2 * (Math.floor(Math.random() * 10) + 1);
      }

      let answer: number = 0;
      switch (operation) {
        case "+":
          answer = num1 + num2;
          break;
        case "-":
          answer = num1 - num2;
          break;
        case "*":
          answer = num1 * num2;
          break;
        case "/":
          answer = num1 / num2;
          break;
      }

      this.questions.push({
        question: `${num1} ${operation} ${num2}`,
        answer,
      });
    }
  }

  private showQuestion(): void {
    if (this.currentQuestion >= this.totalQuestions) {
      this.showFinalScore();
      return;
    }

    const q = this.questions[this.currentQuestion];
    const container = document.getElementById("app") || document.body;
    container.innerHTML = `
            <div class="container py-5">
                <div class="row justify-content-center mb-3">
                    <div class="col-12 col-md-8 col-lg-6 d-flex justify-content-between align-items-center">
                        <h2 class="h5 mb-0">Question ${this.currentQuestion + 1}/${this.totalQuestions}</h2>
                        <span id="score-display" class="badge text-bg-primary">Score: ${this.score}/${this.totalQuestions}</span>
                    </div>
                </div>
                <div class="row justify-content-center paper-stage">
                    <div class="col-12 col-md-8 col-lg-6">
                        <div class="card paper-card">
                            <div class="card-body p-4">
                                <p class="text-uppercase text-secondary small mb-2">Math Prompt</p>
                                <p class="display-6 fw-semibold mb-4">${q.question} = ?</p>
                                <div class="mb-3">
                                    <input type="text" id="answer" class="form-control form-control-lg" placeholder="Your answer">
                                    <div class="invalid-feedback">Only whole numbers are allowed.</div>
                                </div>
                                <button id="submitBtn" class="btn btn-primary w-100">Submit Answer</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

    const answerInput = document.getElementById("answer") as HTMLInputElement;
    answerInput.addEventListener("input", () => this.clearInvalid(answerInput));
    answerInput.addEventListener("keydown", (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        this.checkAnswer();
      }
    });

    document
      .getElementById("submitBtn")
      ?.addEventListener("click", () => this.checkAnswer());
  }

  private checkAnswer(): void {
    const answerInput = document.getElementById("answer") as HTMLInputElement;
    const answerValue = answerInput.value.trim();

    if (!this.integerRegex.test(answerValue)) {
      this.markInvalid(answerInput, "Only whole numbers are allowed.");
      return;
    }

    this.clearInvalid(answerInput);
    const userAnswer = parseInt(answerValue, 10);
    if (userAnswer === this.questions[this.currentQuestion].answer) {
      this.score++;
    }
    this.currentQuestion++;
    this.showQuestion();
  }

  private showFinalScore(): void {
    const container = document.getElementById("app") || document.body;
    container.innerHTML = `
            <div class="container py-5">
                <div class="row justify-content-center">
                    <div class="col-12 col-md-8 col-lg-6 paper-stage">
                        <div class="card paper-card text-center">
                            <div class="card-body p-5">
                                <h2 class="mb-3">Quiz Complete</h2>
                                <p class="display-5 fw-bold mb-4">${this.score}/${this.totalQuestions}</p>
                                <p class="text-secondary mb-4">Final Score</p>
                                <button id="restartBtn" class="btn btn-success px-4">Restart</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

    document.getElementById("restartBtn")?.addEventListener("click", () => {
      this.loginAttempts = 0;
      this.score = 0;
      this.currentQuestion = 0;
      this.questions = [];
      this.showLoginScreen();
    });
  }
}

new QuizApp();

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const activeElement = document.activeElement as HTMLElement;
    if (activeElement.tagName === "INPUT") {
      activeElement.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
});
