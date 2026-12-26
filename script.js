const mfgInput = document.getElementById("mfgDate");
const expiryInput = document.getElementById("expiryDate");

const todayDate = document.getElementById("todayDate");
const result = document.getElementById("result");
const errorMessage = document.getElementById("errorMessage");

const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");

const DAY = 24 * 60 * 60 * 1000;

// Local calendar date
function getToday() {
  const now = new Date();

  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
}

function dateToInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Avoid UTC timezone date shifting
function parseDate(value) {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function daysBetween(start, end) {
  return Math.round((end - start) / DAY);
}

function formatToday() {
  const today = getToday();

  todayDate.textContent = today.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  mfgInput.max = dateToInput(today);
}

function showError(message) {
  errorMessage.textContent = message;
  result.classList.add("hidden");
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

// Automatic date display
formatToday();

// Update minimum expiry date
mfgInput.addEventListener("change", () => {
  expiryInput.min = mfgInput.value || "";
});

// Calculate
calculateBtn.addEventListener("click", () => {
  errorMessage.textContent = "";

  const mfg = parseDate(mfgInput.value);
  const expiry = parseDate(expiryInput.value);
  const today = getToday();

  if (!mfgInput.value || !expiryInput.value) {
    showError("Please enter both MFG and Expiry dates.");
    return;
  }

  if (!mfg || !expiry) {
    showError("Please enter valid dates.");
    return;
  }

  if (mfg > today) {
    showError("Manufacturing date cannot be in the future.");
    return;
  }

  if (expiry < mfg) {
    showError("Expiry date cannot be before manufacturing date.");
    return;
  }

  // Date calculations
  const totalDays = daysBetween(mfg, expiry);
  const elapsedDays = Math.max(0, daysBetween(mfg, today));
  const remainingDays = Math.max(0, daysBetween(today, expiry));

  const expired = today > expiry;
  const expiresToday = today.getTime() === expiry.getTime();

  // Percentage calculations
  const usedPercent = totalDays === 0
    ? 100
    : Math.min(100, (elapsedDays / totalDays) * 100);

  const remainingPercent = expired
    ? 0
    : Math.max(0, 100 - usedPercent);

  // Show a real percentage range; never display a fake or forced 100%
  const usedRounded = Math.min(99, Math.max(0, Math.round(usedPercent)));
  const remainingRounded = expiresToday
    ? 0
    : Math.min(99, Math.max(0, Math.round(remainingPercent)));

  // Select status and color
  let color;
  let status;
  let message;

  if (expired || expiresToday || remainingRounded < 40) {
    color = "red";
    status = expired ? "EXPIRED" : expiresToday ? "EXPIRES TODAY" : "LOW SHELF LIFE";
    message = expired
      ? "Product has passed its expiry date."
      : expiresToday
        ? "Product expires today."
        : "Less than 40% shelf life is remaining.";

  } else if (remainingRounded >= 40 && remainingRounded < 60) {
    color = "yellow";
    status = "NEAR EXPIRY";
    message = "Between 40% and 59% shelf life is remaining.";

  } else {
    color = "green";
    status = "GOOD SHELF LIFE";
    message = "60% or more shelf life is remaining.";
  }
  // Update statistics
  setText("totalDays", totalDays);
  setText("usedDays", Math.min(elapsedDays, totalDays));
  setText("remainingDays", remainingDays);
  setText("usedPercent", usedRounded + "%");
  setText("remainingPercent", remainingRounded + "%");

  setText("statusText", status);
  setText("statusMessage", message);

  // Apply colors
  const percentage = document.getElementById("remainingPercent");
  const progressBar = document.getElementById("progressBar");
  const statusDot = document.getElementById("statusDot");

  percentage.className = "percentage " + color;
  progressBar.className = "progress-bar " + color;
  statusDot.className = "status-dot " + color;

  // Animate progress bar
  progressBar.style.width = "0%";

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      progressBar.style.width = remainingRounded + "%";
    });
  });

  // Expiry countdown
  const expiryPanel = document.getElementById("expiryPanel");

  if (expired) {
    expiryPanel.style.display = "none";
  } else {
    expiryPanel.style.display = "block";

    setText(
      "countdown",
      expiresToday
        ? "0 Days"
        : remainingDays + (remainingDays === 1 ? " Day" : " Days")
    );
  }

  // Show result
  result.classList.remove("hidden");

  result.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

// Reset calculator
resetBtn.addEventListener("click", () => {
  mfgInput.value = "";
  expiryInput.value = "";
  expiryInput.min = "";

  errorMessage.textContent = "";
  result.classList.add("hidden");

  formatToday();
});
