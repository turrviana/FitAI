lucide.createIcons();

// ===== LANDING PAGE =====
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
mobileMenuBtn.addEventListener("click", () =>
  mobileMenu.classList.toggle("hidden"),
);
mobileMenu
  .querySelectorAll("a")
  .forEach((l) =>
    l.addEventListener("click", () => mobileMenu.classList.add("hidden")),
  );

const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        fadeObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
);
document.querySelectorAll(".fade-up").forEach((el) => fadeObserver.observe(el));

const beliefObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const siblings =
          e.target.parentElement.querySelectorAll(".belief-line");
        const idx = Array.from(siblings).indexOf(e.target);
        setTimeout(() => e.target.classList.add("visible"), idx * 200);
        beliefObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.3 },
);
document
  .querySelectorAll(".belief-line")
  .forEach((el) => beliefObserver.observe(el));

const statObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const el = e.target,
          target = parseInt(el.dataset.target),
          suffix = el.dataset.suffix || "";
        const start = performance.now();
        (function anim(now) {
          const p = Math.min((now - start) / 1500, 1),
            eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target) + suffix;
          if (p < 1) requestAnimationFrame(anim);
        })(start);
        statObserver.unobserve(el);
      }
    });
  },
  { threshold: 0.5 },
);
document
  .querySelectorAll(".stat-number")
  .forEach((el) => statObserver.observe(el));

const nav = document.querySelector("nav");
window.addEventListener(
  "scroll",
  () => {
    nav.classList.toggle("shadow-sm", window.pageYOffset > 20);
  },
  { passive: true },
);

// ===== QUIZ STATE =====
const TOTAL_STEPS = 5;
let currentStep = 0;
let answers = {
  height: 170,
  weight: 70,
  bodyType: null,
  fitPref: null,
  clothesFit: null,
};
let lastResult = null;

const SIZE_LABELS = ["PP", "P", "M", "G", "GG", "XG"];
const FIT_LABELS = { justo: "Ajustado", normal: "Regular", largo: "Largo" };
const BRANDS = [
  { name: "Nike", adj: 0, icon: "🏃" },
  { name: "Zara", adj: 1, icon: "👗" },
  { name: "Adidas", adj: 0, icon: "👟" },
  { name: "Renner", adj: -1, icon: "👔" },
  { name: "H&M", adj: 0, icon: "🛍️" },
];

// ===== QUIZ NAVIGATION =====
function openQuiz() {
  const overlay = document.getElementById("quiz-overlay");
  overlay.classList.remove("hidden-quiz");
  overlay.classList.add("visible-quiz");
  document.body.style.overflow = "hidden";
  lucide.createIcons();
}

function closeQuiz() {
  const overlay = document.getElementById("quiz-overlay");
  overlay.classList.remove("visible-quiz");
  overlay.classList.add("hidden-quiz");
  document.body.style.overflow = "";
}

function resetQuiz() {
  closeQuiz();
  setTimeout(() => {
    currentStep = 0;
    answers = {
      height: 170,
      weight: 70,
      bodyType: null,
      fitPref: null,
      clothesFit: null,
    };
    lastResult = null;
    document.getElementById("input-height").value = 170;
    document.getElementById("input-weight").value = 70;
    document
      .querySelectorAll(".option-card.selected")
      .forEach((c) => c.classList.remove("selected"));
    document.getElementById("btn-step-2").disabled = true;
    document.getElementById("btn-step-3").disabled = true;
    document.getElementById("btn-step-4").disabled = true;
    document.getElementById("quiz-header").classList.remove("hidden");
    document.getElementById("quiz-steps-container").classList.remove("hidden");
    document.getElementById("processing-screen").classList.add("hidden");
    document.getElementById("results-screen").classList.add("hidden");
    document.getElementById("email-form").classList.remove("hidden");
    document.getElementById("email-success").classList.add("hidden");
    document.getElementById("email-input").value = "";
    document.getElementById("email-input").classList.remove("error");
    document.getElementById("email-error").classList.add("hidden");
    document.getElementById("save-email-btn").disabled = false;
    document.getElementById("save-email-btn").textContent = "Salvar meu perfil";
    document.querySelectorAll(".quiz-step").forEach((s, i) => {
      s.classList.remove("active", "exit-left");
      if (i === 0) s.classList.add("active");
    });
    updateProgress();
  }, 400);
}

function nextStep() {
  if (currentStep >= TOTAL_STEPS - 1) return;
  const current = document.querySelector(
    `.quiz-step[data-step="${currentStep}"]`,
  );
  const next = document.querySelector(
    `.quiz-step[data-step="${currentStep + 1}"]`,
  );
  current.classList.remove("active");
  current.classList.add("exit-left");
  setTimeout(() => {
    current.classList.remove("exit-left");
    next.classList.add("active");
  }, 50);
  currentStep++;
  updateProgress();
}

function prevStep() {
  if (currentStep <= 0) {
    closeQuiz();
    return;
  }
  const current = document.querySelector(
    `.quiz-step[data-step="${currentStep}"]`,
  );
  const prev = document.querySelector(
    `.quiz-step[data-step="${currentStep - 1}"]`,
  );
  current.style.transform = "translateX(50px)";
  current.style.opacity = "0";
  setTimeout(() => {
    current.classList.remove("active");
    current.style.transform = "";
    current.style.opacity = "";
    prev.classList.add("active");
  }, 300);
  currentStep--;
  updateProgress();
}

function updateProgress() {
  const pct = ((currentStep + 1) / TOTAL_STEPS) * 100;
  document.getElementById("quiz-progress-fill").style.width = pct + "%";
  document.getElementById("quiz-step-label").textContent =
    `${currentStep + 1} de ${TOTAL_STEPS}`;
}

// ===== INPUT HANDLERS =====
function adjustValue(field, delta) {
  const input = document.getElementById(
    field === "height" ? "input-height" : "input-weight",
  );
  const min = parseInt(input.min),
    max = parseInt(input.max);
  let val = parseInt(input.value) + delta;
  if (isNaN(val)) val = field === "height" ? 170 : 70;
  val = Math.max(min, Math.min(max, val));
  input.value = val;
  answers[field] = val;
}

document.getElementById("input-height").addEventListener("input", function () {
  let v = parseInt(this.value);
  if (!isNaN(v)) answers.height = Math.max(140, Math.min(210, v));
});
document.getElementById("input-weight").addEventListener("input", function () {
  let v = parseInt(this.value);
  if (!isNaN(v)) answers.weight = Math.max(35, Math.min(160, v));
});

function selectOption(el) {
  const group = el.dataset.group,
    value = el.dataset.value;
  document
    .querySelectorAll(`.option-card[data-group="${group}"]`)
    .forEach((c) => c.classList.remove("selected"));
  el.classList.add("selected");
  answers[group] = value;
  const stepBtns = {
    bodyType: "btn-step-2",
    fitPref: "btn-step-3",
    clothesFit: "btn-step-4",
  };
  if (stepBtns[group])
    document.getElementById(stepBtns[group]).disabled = false;
}

// ===== SIZE CALCULATION =====
function calculateSize() {
  const h = answers.height || 170,
    w = answers.weight || 70;
  const bmi = w / ((h / 100) * (h / 100));
  let base;
  if (bmi < 18.5) base = 0;
  else if (bmi < 21) base = 1;
  else if (bmi < 24) base = 2;
  else if (bmi < 27.5) base = 3;
  else if (bmi < 31) base = 4;
  else base = 5;

  let totalAdj = 0;
  if (answers.bodyType === "magro") {
    base -= 1;
    totalAdj -= 1;
  } else if (answers.bodyType === "acima") {
    base += 1;
    totalAdj += 1;
  }
  if (answers.fitPref === "justo") {
    base -= 1;
    totalAdj -= 1;
  } else if (answers.fitPref === "largo") {
    base += 1;
    totalAdj += 1;
  }
  if (answers.clothesFit === "apertado") {
    base += 1;
    totalAdj += 1;
  } else if (answers.clothesFit === "largo") {
    base -= 1;
    totalAdj -= 1;
  }

  base = Math.max(0, Math.min(5, base));
  const confidence = Math.min(
    94,
    Math.max(74, 91 - Math.abs(totalAdj) * 4 - Math.random() * 3),
  );
  return { base, confidence: Math.round(confidence) };
}

function getBrandSize(baseSize) {
  return BRANDS.map((b) => {
    let s = Math.max(0, Math.min(5, baseSize + b.adj));
    return { ...b, size: SIZE_LABELS[s] };
  });
}

// ===== FINISH QUIZ =====
function finishQuiz() {
  answers.height =
    parseInt(document.getElementById("input-height").value) || 170;
  answers.weight =
    parseInt(document.getElementById("input-weight").value) || 70;

  document.getElementById("quiz-header").classList.add("hidden");
  document.getElementById("quiz-steps-container").classList.add("hidden");
  const proc = document.getElementById("processing-screen");
  proc.classList.remove("hidden");

  const texts = [
    {
      main: "Analisando seu perfil...",
      sub: "Estamos cruzando seus dados com padrões de medidas",
    },
    {
      main: "Cruzando dados com padrões de medidas...",
      sub: "Comparando com milhares de perfis similares",
    },
    { main: "Gerando recomendações...", sub: "Quase pronto!" },
  ];
  let ti = 0;
  const mainEl = document.getElementById("processing-text");
  const subEl = document.getElementById("processing-subtext");
  const textInterval = setInterval(() => {
    ti++;
    if (ti < texts.length) {
      mainEl.style.opacity = "0";
      subEl.style.opacity = "0";
      setTimeout(() => {
        mainEl.textContent = texts[ti].main;
        subEl.textContent = texts[ti].sub;
        mainEl.style.opacity = "1";
        subEl.style.opacity = "1";
      }, 200);
    }
  }, 600);

  setTimeout(() => {
    clearInterval(textInterval);
    proc.classList.add("hidden");
    showResults();
  }, 1800);
}

// ===== SHOW RESULTS =====
function showResults() {
  const { base, confidence } = calculateSize();
  const sizeLabel = SIZE_LABELS[base];
  const fitLabel = FIT_LABELS[answers.fitPref] || "Regular";
  const brands = getBrandSize(base);

  // Store for Formspree
  lastResult = { sizeLabel, fitLabel, confidence, brands };

  document.getElementById("result-size").textContent = sizeLabel;
  document.getElementById("result-fit").textContent = fitLabel;
  document.getElementById("result-confidence").textContent = confidence + "%";
  setTimeout(() => {
    document
      .getElementById("confidence-ring")
      .setAttribute("stroke-dasharray", `${confidence}, 100`);
  }, 100);

  // Brand chips
  const brandContainer = document.getElementById("brand-results");
  brandContainer.innerHTML = "";
  brands.forEach((b, i) => {
    const chip = document.createElement("div");
    chip.className = "brand-chip result-stagger";
    chip.style.animationDelay = `${0.6 + i * 0.1}s`;
    chip.innerHTML = `<div class="flex items-center gap-3"><span class="text-lg">${b.icon}</span><span class="text-sm font-semibold text-gray-800">${b.name}</span></div><span class="text-sm font-extrabold text-brand-600 bg-brand-50 px-3 py-1 rounded-lg">${b.size}</span>`;
    brandContainer.appendChild(chip);
  });

  // Fill Formspree hidden fields
  document.getElementById("fs-altura").value = answers.height + " cm";
  document.getElementById("fs-peso").value = answers.weight + " kg";
  document.getElementById("fs-tipo-corpo").value = answers.bodyType || "—";
  document.getElementById("fs-caimento").value = answers.fitPref || "—";
  document.getElementById("fs-roupas").value = answers.clothesFit || "—";
  document.getElementById("fs-tamanho").value = sizeLabel;
  document.getElementById("fs-ajuste").value = fitLabel;
  document.getElementById("fs-confianca").value = confidence + "%";
  document.getElementById("fs-marcas").value = brands
    .map((b) => b.name + ": " + b.size)
    .join(", ");

  document.getElementById("results-screen").classList.remove("hidden");
  lucide.createIcons();
}

// ===== FORMSPREE SUBMISSION (AJAX) =====
const formspreeForm = document.getElementById("formspree-form");
const emailInput = document.getElementById("email-input");
const emailError = document.getElementById("email-error");

formspreeForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const val = emailInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!val || !emailRegex.test(val)) {
    emailInput.classList.add("error");
    emailError.classList.remove("hidden");
    return;
  }

  emailInput.classList.remove("error");
  emailError.classList.add("hidden");

  const btn = document.getElementById("save-email-btn");
  btn.disabled = true;
  btn.textContent = "Salvando...";

  try {
    const response = await fetch(formspreeForm.action, {
      method: "POST",
      body: new FormData(formspreeForm),
      headers: { Accept: "application/json" },
    });

    if (response.ok) {
      // Sucesso — mostrar tela de confirmação
      document.getElementById("email-form").classList.add("hidden");
      document.getElementById("email-success").classList.remove("hidden");
      lucide.createIcons();
      showToast("Perfil salvo com sucesso!");
    } else {
      // Erro do Formspree
      btn.disabled = false;
      btn.textContent = "Salvar meu perfil";
      emailInput.classList.add("error");
      emailError.textContent = "Ocorreu um erro. Tente novamente.";
      emailError.classList.remove("hidden");
    }
  } catch (err) {
    // Erro de rede
    btn.disabled = false;
    btn.textContent = "Salvar meu perfil";
    emailInput.classList.add("error");
    emailError.textContent = "Sem conexão. Verifique sua internet.";
    emailError.classList.remove("hidden");
  }
});

// Enter no email
emailInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") formspreeForm.dispatchEvent(new Event("submit"));
});
// Limpar erro ao digitar
emailInput.addEventListener("input", function () {
  this.classList.remove("error");
  emailError.classList.add("hidden");
  emailError.textContent = "Por favor, insira um e-mail válido.";
});

// ===== TOAST =====
function showToast(msg) {
  const toast = document.getElementById("toast");
  document.getElementById("toast-text").textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

// ===== EVENT LISTENERS =====
document.querySelectorAll("[data-open-quiz]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    openQuiz();
  });
});
document.getElementById("quiz-back-btn").addEventListener("click", prevStep);
document.getElementById("input-height").addEventListener("keydown", (e) => {
  if (e.key === "Enter") nextStep();
});
document.getElementById("input-weight").addEventListener("keydown", (e) => {
  if (e.key === "Enter") nextStep();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const results = document.getElementById("results-screen");
    if (!results.classList.contains("hidden")) resetQuiz();
    else if (
      document.getElementById("quiz-overlay").classList.contains("visible-quiz")
    )
      closeQuiz();
  }
});
