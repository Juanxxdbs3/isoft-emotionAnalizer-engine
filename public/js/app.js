const textarea = document.getElementById("textInput");
const charCount = document.getElementById("charCount");
const analyzeBtn = document.getElementById("analyzeBtn");
const requestTime = document.getElementById("requestTime");
const themeToggle = document.getElementById("themeToggle");

// ── Theme toggle ──
themeToggle.addEventListener("click", () => {
  const current = document.body.getAttribute("data-theme");
  document.body.setAttribute(
    "data-theme",
    current === "dark" ? "light" : "dark",
  );
});

// Output states
const outputIdle = document.getElementById("outputIdle");
const outputLoading = document.getElementById("outputLoading");
const outputResult = document.getElementById("outputResult");
const outputError = document.getElementById("outputError");

// Result elements
const resultLabel = document.getElementById("resultLabel");
const resultBadge = document.getElementById("resultBadge");
const scoreBarFill = document.getElementById("scoreBarFill");
const scoreValue = document.getElementById("scoreValue");
const resultText = document.getElementById("resultText");
const errorMessage = document.getElementById("errorMessage");

// ── Char counter ──
textarea.addEventListener("input", () => {
  charCount.textContent = `${textarea.value.length} / 512`;
});

// ── State machine ──
function showState(state) {
  [outputIdle, outputLoading, outputResult, outputError].forEach((el) => {
    el.classList.add("hidden");
    el.style.display = "";
  });

  const target = {
    idle: outputIdle,
    loading: outputLoading,
    result: outputResult,
    error: outputError,
  }[state];

  target.classList.remove("hidden");

  // flex states need display:flex
  if (["loading", "result", "error"].includes(state)) {
    target.style.display = "flex";
  }
}

// ── Render result ──
function renderResult(data) {
  const label = data.label.toUpperCase();
  const score = data.score;
  const pct = (score * 100).toFixed(1);

  // Label map
  const labelMap = {
    POSITIVE: { text: "POSITIVE", cls: "positive" },
    NEGATIVE: { text: "NEGATIVE", cls: "negative" },
    NEUTRAL: { text: "NEUTRAL", cls: "neutral" },
  };

  const info = labelMap[label] || { text: label, cls: "neutral" };

  resultLabel.textContent = info.text;

  resultBadge.textContent = `${pct}% confidence`;
  resultBadge.className = `result-badge badge-${info.cls}`;

  // Score bar (animate after paint)
  scoreBarFill.className = `score-bar-fill fill-${info.cls}`;
  scoreBarFill.style.width = "0%";
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      scoreBarFill.style.width = `${pct}%`;
    });
  });

  scoreValue.textContent = `${pct}%`;

  // Quoted input
  const preview =
    data.text.length > 80 ? data.text.slice(0, 80) + "…" : data.text;
  resultText.textContent = `"${preview}"`;

  showState("result");
}

// ── Main analyze ──
analyzeBtn.addEventListener("click", async () => {
  const text = textarea.value.trim();

  if (!text) {
    textarea.focus();
    return;
  }

  analyzeBtn.disabled = true;
  showState("loading");
  const t0 = performance.now();

  try {
    const response = await fetch("/api/sentiment/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
    requestTime.textContent = `last request: ${elapsed}s`;

    renderResult(data);
  } catch (err) {
    errorMessage.textContent = err.message || "Connection error.";
    showState("error");
  } finally {
    analyzeBtn.disabled = false;
  }
});

// ── Enter to submit (Ctrl+Enter) ──
textarea.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.ctrlKey) {
    analyzeBtn.click();
  }
});
