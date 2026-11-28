let appState = null;
let analyticsData = null;
let demoMode = false;
let currentPartId = null;
let currentSectionId = null;
let currentSlides = [];
let slideIdx = 0;

let pendingExamType = null;
let activeQuiz = null;
let lockoutInterval = null;

const TOKEN_KEY = "pyai_academy_token";
const THEME_KEY = "pyai_academy_theme";

const LANG_KEY = "pyai_academy_lang";
let currentLang = localStorage.getItem(LANG_KEY) || "ar";

const I18N = {
  ar: {
    brand_title: "أكاديمية بايثون والذكاء الاصطناعي",
    brand_sub: "16 جزءًا × 8 أقسام • من الصفر حتى احتراف AI",
    auth_title: "أهلًا بك في أكاديمية بايثون و AI",
    auth_sub: "سجّل دخولك أو أنشئ حسابًا جديدًا لحفظ تقدمك وملفك الشخصي على جهازك",
    tab_login: "تسجيل الدخول",
    tab_register: "إنشاء حساب جديد",
    lbl_user: "اسم المستخدم",
    lbl_pass: "كلمة المرور",
    btn_login: "دخول إلى الأكاديمية ←",
    forgot_link: "نسيت كلمة المرور؟",
    lbl_fullname: "اسمك (الذي سيظهر في ملفك الشخصي ورسائل التحفيز)",
    lbl_reg_user: "اسم المستخدم للدخول",
    lbl_reg_pass: "كلمة المرور (4 أحرف على الأقل)",
    lbl_reg_pass2: "تأكيد كلمة المرور",
    lbl_reg_hint: "تلميح كلمة المرور (يظهر تلقائيًا عند نسيانها بعد 3 محاولات خاطئة)",
    btn_register: "إنشاء الحساب والبدء ←",
    nav_dashboard: "🏠 الرئيسية (منهج الأكاديمية)",
    nav_profile: "👤 الملف الشخصي والصورة",
    nav_analytics: "📊 تحليلات التعلم بالذكاء الاصطناعي",
    nav_survey: "🧭 تعديل الاستبيان والمسار المهني",
    drw_logout: "🚪 تسجيل الخروج",
    replay_voice: "🔊 إعادة سماع الرسالة التحفيزية",
    an_weekly: "📅 التحليل الأسبوعي",
    an_monthly: "🗓️ التحليل الشهري",
    an_compare: "⚖️ مقارنة شهر بشهر",
    logout_title: "تأكيد تسجيل الخروج",
    logout_cancel: "إلغاء والبقاء",
    logout_confirm: "نعم، تسجيل الخروج",
  },
  en: {
    brand_title: "Python & AI Academy",
    brand_sub: "16 Parts × 8 Sections • Zero to AI Mastery",
    auth_title: "Welcome to Python & AI Academy",
    auth_sub: "Sign in or create a local account to save your progress and profile on your laptop",
    tab_login: "Sign In",
    tab_register: "Create Account",
    lbl_user: "Username",
    lbl_pass: "Password",
    btn_login: "Enter Academy →",
    forgot_link: "Forgot password?",
    lbl_fullname: "Your Name (shown in your profile & motivational messages)",
    lbl_reg_user: "Username for login",
    lbl_reg_pass: "Password (at least 4 characters)",
    lbl_reg_pass2: "Confirm Password",
    lbl_reg_hint: "Password Hint (shown automatically after 3 failed login attempts)",
    btn_register: "Create Account & Start →",
    nav_dashboard: "🏠 Dashboard (16-Part Curriculum)",
    nav_profile: "👤 Profile & Avatar",
    nav_analytics: "📊 AI Learning Analytics",
    nav_survey: "🧭 Edit Survey & Career Path",
    drw_logout: "🚪 Sign Out",
    replay_voice: "🔊 Replay Motivational Voice",
    an_weekly: "📅 Weekly Analysis",
    an_monthly: "🗓️ Monthly Analysis",
    an_compare: "⚖️ Month vs. Month",
    logout_title: "Confirm Sign Out",
    logout_cancel: "Stay Signed In",
    logout_confirm: "Yes, Sign Out",
  }
};

function t(key) { return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ar[key] || key; }

function applyLangUI() {
  const isEn = (currentLang === "en");
  document.documentElement.lang = isEn ? "en" : "ar";
  document.documentElement.dir = isEn ? "ltr" : "rtl";
  document.title = t("brand_title");

  const bH1 = document.querySelector(".brand h1"); if (bH1) bH1.textContent = t("brand_title");
  const bSm = document.querySelector(".brand small"); if (bSm) bSm.textContent = t("brand_sub");
  const lBtn = document.getElementById("lang-toggle-btn"); if (lBtn) lBtn.textContent = isEn ? "عربي" : "EN";
  const dBtn = document.getElementById("drw-lang-btn");
  if (dBtn) dBtn.innerHTML = isEn ? "<span>🌐 اللغة: العربية</span><span>AR</span>" : "<span>🌐 Language: English</span><span>EN</span>";

  const arP = document.getElementById("auth-lang-ar");
  const enP = document.getElementById("auth-lang-en");
  if (arP && enP) {
    arP.style.background = !isEn ? "#F7F1E5" : "transparent";
    arP.style.color = !isEn ? "#0E4027" : "#F7F1E5";
    enP.style.background = isEn ? "#F7F1E5" : "transparent";
    enP.style.color = isEn ? "#0E4027" : "#F7F1E5";
  }

  const setTxt = (id, key) => { const e = document.getElementById(id); if (e) e.textContent = t(key); };
  setTxt("auth-title", "auth_title");
  setTxt("auth-sub", "auth_sub");
  setTxt("tab-login", "tab_login");
  setTxt("tab-register", "tab_register");
  const loginForm = document.getElementById("form-login");
  if (loginForm) {
    const lbls = loginForm.querySelectorAll("label");
    if (lbls[0]) lbls[0].textContent = t("lbl_user");
    if (lbls[1]) lbls[1].textContent = t("lbl_pass");
    const sb = loginForm.querySelector("button[type=submit]"); if (sb) sb.textContent = t("btn_login");
    const fl = loginForm.querySelector(".forgot-link"); if (fl) fl.textContent = t("forgot_link");
  }
  const regForm = document.getElementById("form-register");
  if (regForm) {
    const lbls = regForm.querySelectorAll("label");
    if (lbls[0]) lbls[0].textContent = t("lbl_fullname");
    if (lbls[1]) lbls[1].textContent = t("lbl_reg_user");
    if (lbls[2]) lbls[2].textContent = t("lbl_reg_pass");
    if (lbls[3]) lbls[3].textContent = t("lbl_reg_pass2");
    if (lbls[4]) lbls[4].textContent = t("lbl_reg_hint");
    const sb = regForm.querySelector("button[type=submit]"); if (sb) sb.textContent = t("btn_register");
  }

  const arrow = isEn ? "→" : "←";
  const setNav = (id, key) => { const e = document.getElementById(id); if (e) e.innerHTML = `<span>${t(key)}</span><span>${arrow}</span>`; };
  setNav("nav-dashboard", "nav_dashboard");
  setNav("nav-profile", "nav_profile");
  setNav("nav-analytics", "nav_analytics");
  setNav("nav-survey", "nav_survey");
  const df = document.querySelector(".drawer-footer button"); if (df) df.textContent = t("drw_logout");
  setTxt("an-tab-weekly", "an_weekly");
  setTxt("an-tab-monthly", "an_monthly");
  setTxt("an-tab-compare", "an_compare");
  const lmH = document.querySelector("#logout-modal h3"); if (lmH) lmH.textContent = t("logout_title");
  const lmBtns = document.querySelectorAll("#logout-modal .modal-actions button");
  if (lmBtns[0]) lmBtns[0].textContent = t("logout_cancel");
  if (lmBtns[1]) lmBtns[1].textContent = t("logout_confirm");
  const rv = document.querySelector("#modal-voice-wrap button"); if (rv) rv.textContent = t("replay_voice");
  const qSel = (s) => document.querySelector(s);
  const qAll = (s) => document.querySelectorAll(s);
  const sT = (id, ar, en) => { const e = document.getElementById(id); if (e) e.textContent = isEn ? en : ar; };

  sT("drw-lbl-nav", "التنقل السريع", "Quick Navigation");
  sT("drw-lbl-settings", "المظهر والإعدادات", "Appearance & Settings");
  sT("drw-prog-title", "التقدم الكلي في الكورس", "Overall Course Progress");
  sT("lockout-title", "تم إغلاق الاختبارات والدروس القادمة لمدة 24 ساعة", "Quizzes & Upcoming Lessons Locked for 24 Hours");
  sT("demo-box-title", "أدوات المعاينة التجريبية:", "Prototype Demo Tools:");
  sT("demo-btn-seed", "⚡ توليد بيانات تعلم لشهرين", "⚡ Generate 2-Month Demo Data");
  sT("demo-btn-p1", "✓ إكمال 8 أقسام الجزء 1 (لاختبار 40 سؤال)", "✓ Complete Part 1 (Test 40-Q Exam)");
  sT("demo-btn-lock", "🔒 تجربة قفل 24 ساعة", "🔒 Simulate 24h Lockout");
  sT("demo-btn-unlock", "🔓 فك قفل 24 ساعة", "🔓 Unlock 24h Lockout");
  sT("demo-btn-reset", "↺ إعادة ضبط تقدم الحساب", "↺ Reset Account Progress");

  const demoToggle = document.getElementById("demo-toggle-btn");
  if (demoToggle) {
    demoToggle.innerHTML = isEn
      ? (demoMode ? "<span>🧪 Prototype Demo Mode: ON</span><span>✓</span>" : "<span>🧪 Prototype Demo Mode: OFF</span><span></span>")
      : (demoMode ? "<span>🧪 وضع المعاينة التجريبية: مفعّل</span><span>✓</span>" : "<span>🧪 وضع المعاينة التجريبية: مغلق</span><span></span>");
  }

  const svSub = qSel("#view-survey .survey-header p");
  if (svSub) svSub.textContent = isEn
    ? "Answer these 3 questions so we can calculate your schedule and highlight your career-track priorities before unlocking lessons."
    : "أجب عن الأسئلة الثلاثة التالية لنحسب جدولك الزمني ونحدد الأولويات المناسبة لهدفك المهني قبل فتح الدروس.";
  const svQs = qAll("#view-survey .q-title");
  if (svQs[0]) svQs[0].textContent = isEn ? "1. How many hours can you dedicate per week?" : "1. كم ساعة تستطيع تخصيصها أسبوعيًا؟";
  if (svQs[1]) svQs[1].textContent = isEn ? "2. What is your current Python level?" : "2. ما مستواك الحالي في Python؟";
  if (svQs[2]) svQs[2].textContent = isEn ? "3. What is your primary career goal?" : "3. ما هدفك المهني الأساسي؟";
  const optTrans = {
    "5 ساعات": "5 hours", "8 ساعات": "8 hours", "10–12 ساعة": "10–12 hours", "15–20 ساعة": "15–20 hours",
    "مبتدئ تمامًا": "Complete Beginner",
    "أعرف الأساسيات وأكتب برامج بسيطة": "Know Basics & Write Simple Programs",
    "متوسط وأستخدم Python في المشاريع": "Intermediate & Use Python in Projects",
  };
  qAll("#view-survey .opt-card").forEach(c => {
    const v = c.dataset.val;
    if (optTrans[v]) c.textContent = isEn ? optTrans[v] : v;
  });
  const svBtn = qSel("#view-survey button.btn-primary");
  if (svBtn) svBtn.textContent = isEn ? "Save Path & Open Academy →" : "حفظ المسار وفتح الأكاديمية ←";

  const dashProgLbl = qSel("#view-dashboard .prog-header span:first-child");
  if (dashProgLbl) dashProgLbl.textContent = isEn ? "Overall Course Progress" : "شريط التقدم الإجمالي في كامل الكورس";
  const dashStLbls = qAll("#view-dashboard .stat-box .lbl");
  if (dashStLbls[0]) dashStLbls[0].textContent = isEn ? "Sections Completed" : "الأقسام المكتملة";
  if (dashStLbls[1]) dashStLbls[1].textContent = isEn ? "Parts Passed" : "الأجزاء المجتازة";
  if (dashStLbls[2]) dashStLbls[2].textContent = isEn ? "Hours Completed" : "الساعات المنجزة";
  if (dashStLbls[3]) dashStLbls[3].textContent = isEn ? "Weekly Pace" : "وتيرتك الأسبوعية";
  const dashH3 = qSel("#view-dashboard .section-heading h3");
  if (dashH3) dashH3.textContent = isEn ? "Academy Curriculum (16 Progressive Parts — Easy to Advanced)" : "منهج الأكاديمية (16 جزءًا متدرجًا من السهل إلى الصعب)";
  const dashSub = qSel("#view-dashboard .section-heading span");
  if (dashSub) dashSub.textContent = isEn ? "Parts with a gold top border are priorities for your career track" : "الأجزاء المميزة بشريط ذهبي هي أولويات مسارك المهني";

  const profTopBtns = qAll("#view-profile > div:first-child button");
  if (profTopBtns[0]) profTopBtns[0].textContent = isEn ? "← Back to Dashboard" : "→ العودة للوحة التعلم";
  if (profTopBtns[1]) profTopBtns[1].textContent = isEn ? "📊 AI Learning Analytics" : "📊 تحليلات التعلم بالذكاء الاصطناعي";
  if (profTopBtns[2]) profTopBtns[2].textContent = isEn ? "Edit Survey & Path" : "تعديل الاستبيان والمسار";
  const avBtns = qAll("#view-profile .profile-grid > div:first-child button");
  if (avBtns[0]) avBtns[0].textContent = isEn ? "Change Profile Photo" : "تغيير الصورة الشخصية";
  if (avBtns[1]) avBtns[1].textContent = isEn ? "Remove Photo" : "حذف الصورة والعودة للحرف الأول";
  const profH3s = qAll("#view-profile h3");
  if (profH3s[0]) profH3s[0].textContent = isEn ? "Your Academy Progress" : "مستوى تقدمك في الأكاديمية";
  if (profH3s[1]) profH3s[1].textContent = isEn ? "Edit Personal Details" : "تعديل البيانات الشخصية";
  const profProgSpan = qSel("#view-profile .prog-header span:first-child");
  if (profProgSpan) profProgSpan.textContent = isEn ? "Overall Course Progress" : "التقدم الكلي في الكورس";
  const profStL = qAll("#view-profile .stat-box .lbl");
  if (profStL[0]) profStL[0].textContent = isEn ? "Sections Passed" : "الأقسام المجتازة";
  if (profStL[1]) profStL[1].textContent = isEn ? "Parts Completed" : "الأجزاء المكتملة";
  if (profStL[2]) profStL[2].textContent = isEn ? "Study Hours" : "ساعات التعلم";
  if (profStL[3]) profStL[3].textContent = isEn ? "Experience Points" : "نقاط الخبرة";
  const pFormLbls = qAll("#view-profile form label");
  if (pFormLbls[0]) pFormLbls[0].textContent = isEn ? "Display Name (used in motivational messages)" : "الاسم المعروض (يُذكر في رسائل النجاح والتحفيز)";
  if (pFormLbls[1]) pFormLbls[1].textContent = isEn ? "Short Bio or Goal" : "نبذة قصيرة عنك أو هدفك";
  if (pFormLbls[2]) pFormLbls[2].textContent = isEn ? "Password Hint (shown after 3 failed logins)" : "تلميح كلمة المرور (يظهر بعد 3 محاولات دخول خاطئة)";
  if (pFormLbls[3]) pFormLbls[3].textContent = isEn ? "New Password (leave blank to keep current)" : "تغيير كلمة المرور (اتركه فارغًا إن لم ترد تغييرها)";
  const pSave = qSel("#view-profile form button[type=submit]");
  if (pSave) pSave.textContent = isEn ? "Save Changes" : "حفظ التغييرات";
  const pOut = qSel("#view-profile form button.btn-danger-outline");
  if (pOut) pOut.textContent = isEn ? "Sign Out" : "تسجيل الخروج";

  const anTopBtns = qAll("#view-analytics > div:first-child button");
  if (anTopBtns[0]) anTopBtns[0].textContent = isEn ? "← Back to Dashboard" : "→ العودة للوحة التعلم";
  if (anTopBtns[1]) anTopBtns[1].textContent = isEn ? "⚡ Generate 2-Month Demo Data" : "⚡ توليد بيانات تجريبية لشهرين لمعاينة المقارنة";
  const anBadge = qSel("#view-analytics .ai-badge");
  if (anBadge) anBadge.textContent = isEn ? "✨ AI Learning Analytics Coach" : "✨ مدرب التحليل الذكي بالذكاء الاصطناعي";
  const anH2 = qSel("#view-analytics .ai-hero-box h2");
  if (anH2) anH2.textContent = isEn ? "Your Weekly & Monthly Performance Report" : "تقرير أدائك الأسبوعي والشهري";
  const cmpH3 = qSel("#an-panel-compare h3");
  if (cmpH3) cmpH3.textContent = isEn ? "Select Two Months to Compare" : "اختر شهرين للمقارنة التفصيلية";
  const cmpLbls = qAll("#an-panel-compare label");
  if (cmpLbls[0]) cmpLbls[0].textContent = isEn ? "Primary / Newer Month (Green)" : "الشهر الأحدث / الأول (أخضر)";
  if (cmpLbls[1]) cmpLbls[1].textContent = isEn ? "Previous / Baseline Month (Gold)" : "الشهر السابق / الثاني (ذهبي)";

  const partBack = qSel("#view-part .part-detail-header button");
  if (partBack) partBack.textContent = isEn ? "← Back to All Parts" : "→ العودة إلى جميع الأجزاء";
  const partProgLbl = qSel("#view-part .prog-header span:first-child");
  if (partProgLbl) partProgLbl.textContent = isEn ? "Your Progress in This Part" : "تقدّمك في هذا الجزء";
  const exBadge = qSel("#part-exam-card .badge");
  if (exBadge) exBadge.textContent = isEn ? "Part Comprehensive Exam" : "الاختبار الشامل للجزء";
  const exH3 = qSel("#part-exam-card h3");
  if (exH3) exH3.textContent = isEn ? "Part Completion Exam (40 Multiple-Choice Questions)" : "اختبار إتمام الجزء (40 سؤال اختيار من متعدد)";
  const slBack = qSel("#view-slides > div:first-child button");
  if (slBack) slBack.textContent = isEn ? "← Back to Part Sections" : "→ العودة لأقسام الجزء";
  const prevSl = document.getElementById("btn-prev-slide");
  if (prevSl) prevSl.textContent = isEn ? "← Previous Slide" : "→ الشريحة السابقة";
  const nextSl = document.getElementById("btn-next-slide");
  if (nextSl) nextSl.textContent = isEn ? "Next Slide →" : "الشريحة التالية ←";
  const qBtns = qAll("#view-quiz > div:last-child button");
  if (qBtns[0]) qBtns[0].textContent = isEn ? "Cancel & Return" : "إلغاء والعودة";
  if (qBtns[1]) qBtns[1].textContent = isEn ? "Submit Answers & View Score" : "تسليم الإجابات وعرض النتيجة";
  const alBtns = qAll("#quiz-alert-modal .modal-actions button");
  if (alBtns[0]) alBtns[0].textContent = isEn ? "Cancel & Review Lesson" : "إلغاء ومراجعة الدرس";
  if (alBtns[1]) alBtns[1].textContent = isEn ? "I Agree — Start Exam Now" : "أتعهد بالالتزام وبدء الاختبار الآن";

  sT("app-footer-text", "تم العمل بواسطة المهندس القاسم حمران", "Developed by Eng. Alqasem Humran");
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
}

async function setLang(lang) {
  currentLang = (lang === "en") ? "en" : "ar";
  localStorage.setItem(LANG_KEY, currentLang);
  applyLangUI();
  if (getToken()) {
    try { await api("/api/profile", "POST", { lang: currentLang }); } catch (_) {}
    const activeV = ["view-analytics", "view-profile", "view-part", "view-slides"].find(
      id => !document.getElementById(id).classList.contains("hidden")
    );
    const mapV = { "view-analytics": "analytics", "view-profile": "profile", "view-part": "part", "view-slides": "slides" };
    await loadState(mapV[activeV] || "dashboard");
  }
}

function toggleLang() { setLang(currentLang === "ar" ? "en" : "ar"); }

function getToken() { return localStorage.getItem(TOKEN_KEY) || ""; }
function setToken(t) { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); }

// ===== الوضع الفاتح والداكن =====
function applyTheme(theme) {
  const t = (theme === "dark") ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", t);
  localStorage.setItem(THEME_KEY, t);
  const hdrBtn = document.getElementById("theme-toggle-btn");
  if (hdrBtn) hdrBtn.textContent = (t === "dark") ? "☀️" : "🌙";
  const drwBtn = document.getElementById("drw-theme-btn");
  if (drwBtn) drwBtn.innerHTML = (currentLang === "en")
    ? ((t === "dark") ? "<span>☀️ Switch to Light Mode</span><span>ON</span>" : "<span>🌙 Switch to Dark Mode</span><span></span>")
    : ((t === "dark") ? "<span>☀️ التبديل إلى الوضع الفاتح</span><span>مفعّل</span>" : "<span>🌙 التبديل إلى الوضع الداكن</span><span></span>");
}

function openDrawer() {
  document.getElementById("drawer-backdrop").classList.add("open");
  document.getElementById("drawer-panel").classList.add("open");
}

function closeDrawer() {
  document.getElementById("drawer-backdrop").classList.remove("open");
  document.getElementById("drawer-panel").classList.remove("open");
}

function setActiveDrawerNav(key) {
  ["dashboard", "profile", "analytics", "survey"].forEach(k => {
    const el = document.getElementById(`nav-${k}`);
    if (el) el.classList.toggle("active", k === key);
  });
}

function drawerGo(dest) {
  closeDrawer();
  setActiveDrawerNav(dest);
  if (dest === "dashboard") goHome();
  else if (dest === "profile") openProfileView();
  else if (dest === "analytics") openAnalyticsView();
  else if (dest === "survey") openSurveyEdit();
}
applyTheme(localStorage.getItem(THEME_KEY) || "light");

async function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") || "light";
  const next = (cur === "dark") ? "light" : "dark";
  applyTheme(next);
  if (getToken()) {
    try { await api("/api/profile", "POST", { theme: next }); } catch (_) {}
  }
}

const surveySel = { hours: "8 ساعات", level: "مبتدئ تمامًا", goal: "AI Engineer / LLM Engineer" };

function bindSurveyOptions(containerId, key) {
  const el = document.getElementById(containerId);
  el.querySelectorAll(".opt-card").forEach(card => {
    card.addEventListener("click", () => {
      el.querySelectorAll(".opt-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      surveySel[key] = card.dataset.val;
    });
  });
}
bindSurveyOptions("q-hours", "hours");
bindSurveyOptions("q-level", "level");
bindSurveyOptions("q-goal", "goal");

function highlightSurveyDefaults() {
  [["q-hours", "hours"], ["q-level", "level"], ["q-goal", "goal"]].forEach(([id, key]) => {
    document.getElementById(id).querySelectorAll(".opt-card").forEach(c => {
      c.classList.toggle("selected", c.dataset.val === surveySel[key]);
    });
  });
}

const APP_DATA = {"curriculum": [{"id": 1, "title": "أساسيات بايثون وكتابة برامجك الأولى", "subtitle": "Python Basics — كتابة برامج بنفسك", "level": "مبتدئ", "hours": 12, "tracks": ["AI Engineer / LLM Engineer", "Machine Learning Engineer", "Data Scientist", "Computer Vision Engineer"], "sections": [{"id": 1, "title": "تثبيت بايثون وكتابة أول برنامج", "hours": 1.0}, {"id": 2, "title": "المتغيرات وأنواع البيانات الأساسية", "hours": 1.5}, {"id": 3, "title": "المدخلات والمخرجات وتنسيق النصوص", "hours": 1.5}, {"id": 4, "title": "العمليات الحسابية والمنطقية والمقارنات", "hours": 1.5}, {"id": 5, "title": "الجمل الشرطية (if / elif / else)", "hours": 1.5}, {"id": 6, "title": "الحلقات التكرارية (for و while)", "hours": 2.0}, {"id": 7, "title": "التحكم في التدفق (break / continue) والأخطاء الشائعة", "hours": 1.5}, {"id": 8, "title": "مشروع تطبيقي: آلة حاسبة ونظام إدارة درجات", "hours": 1.5}]}, {"id": 2, "title": "هياكل البيانات والدوال وإدارة الملفات", "subtitle": "Data Structures & Functions — كتابة برامج بنفسك", "level": "مبتدئ", "hours": 14, "tracks": ["AI Engineer / LLM Engineer", "Machine Learning Engineer", "Data Scientist", "Computer Vision Engineer"], "sections": [{"id": 1, "title": "القوائم (Lists) والتقطيع (Slicing)", "hours": 2.0}, {"id": 2, "title": "الصفوف (Tuples) والمجموعات (Sets)", "hours": 1.5}, {"id": 3, "title": "القواميس (Dictionaries) وتنظيم البيانات", "hours": 2.0}, {"id": 4, "title": "تعريف الدوال والمعاملات والقيم المرجعة", "hours": 2.0}, {"id": 5, "title": "النطاقات (Scope) والدوال المجهولة (Lambda)", "hours": 1.5}, {"id": 6, "title": "معالجة النصوص والتعابير القياسية", "hours": 1.5}, {"id": 7, "title": "قراءة وكتابة الملفات (TXT / CSV / JSON)", "hours": 2.0}, {"id": 8, "title": "مشروع تطبيقي: مدير مهام ومصروفات بملفات JSON", "hours": 1.5}]}, {"id": 3, "title": "بايثون المتقدمة والبرمجة الكائنية (OOP)", "subtitle": "Advanced Python + OOP — بناء برامج منظمة", "level": "متوسط", "hours": 16, "tracks": ["AI Engineer / LLM Engineer", "Machine Learning Engineer", "Computer Vision Engineer"], "sections": [{"id": 1, "title": "مفاهيم البرمجة الكائنية: الأصناف والكائنات", "hours": 2.0}, {"id": 2, "title": "التغليف والوراثة وتعدد الأشكال", "hours": 2.5}, {"id": 3, "title": "الدوال السحرية (Dunder Methods) و Dataclasses", "hours": 2.0}, {"id": 4, "title": "معالجة الاستثناءات المخصصة (Exceptions)", "hours": 1.5}, {"id": 5, "title": "المولدات (Generators) والمكررات (Iterators)", "hours": 2.0}, {"id": 6, "title": "المزخرفات (Decorators) ومديرو السياق", "hours": 2.0}, {"id": 7, "title": "الوحدات والحزم والبيئات الافتراضية والاختبارات", "hours": 2.0}, {"id": 8, "title": "مشروع تطبيقي: نظام مكتبة إلكترونية متكامل بـ OOP", "hours": 2.0}]}, {"id": 4, "title": "قواعد البيانات SQL والاستعلامات التحليلية", "subtitle": "SQL + Data Analysis — تحليل البيانات", "level": "متوسط", "hours": 14, "tracks": ["Data Scientist", "AI Engineer / LLM Engineer", "Machine Learning Engineer"], "sections": [{"id": 1, "title": "أساسيات قواعد البيانات العلائقية و SQLite", "hours": 1.5}, {"id": 2, "title": "استعلامات SELECT والتصفية والترتيب", "hours": 1.5}, {"id": 3, "title": "دوال التجميع GROUP BY و HAVING", "hours": 2.0}, {"id": 4, "title": "الربط بين الجداول (INNER / LEFT / FULL JOIN)", "hours": 2.0}, {"id": 5, "title": "الاستعلامات الفرعية و CTEs", "hours": 2.0}, {"id": 6, "title": "دوال النافذة (Window Functions) للتحليل", "hours": 2.0}, {"id": 7, "title": "ربط SQL ببايثون وتأمين الاستعلامات", "hours": 1.5}, {"id": 8, "title": "مشروع تطبيقي: تحليل مبيعات متجر بـ SQL وبايثون", "hours": 1.5}]}, {"id": 5, "title": "تحليل البيانات والتصور البصري", "subtitle": "NumPy, Pandas & Visualization — تحليل البيانات", "level": "متوسط", "hours": 16, "tracks": ["Data Scientist", "Machine Learning Engineer", "Computer Vision Engineer"], "sections": [{"id": 1, "title": "المصفوفات والعمليات الشعاعية في NumPy", "hours": 2.0}, {"id": 2, "title": "أساسيات Pandas: Series و DataFrame", "hours": 2.0}, {"id": 3, "title": "تنظيف البيانات ومعالجة القيم المفقودة والشاذة", "hours": 2.5}, {"id": 4, "title": "التجميع والدمج والجداول المحورية", "hours": 2.0}, {"id": 5, "title": "التعامل مع السلاسل الزمنية والتواريخ", "hours": 1.5}, {"id": 6, "title": "الرسوم البيانية الاحترافية بـ Matplotlib و Seaborn", "hours": 2.0}, {"id": 7, "title": "التحليل الاستكشافي للبيانات (EDA) المنهجي", "hours": 2.0}, {"id": 8, "title": "مشروع تطبيقي: تقرير تحليلي شامل لبيانات حقيقية", "hours": 2.0}]}, {"id": 6, "title": "الرياضيات التطبيقية لتعلم الآلة", "subtitle": "Mathematics + ML — فهم وتدريب نماذج ML", "level": "متوسط", "hours": 18, "tracks": ["Machine Learning Engineer", "Data Scientist", "Computer Vision Engineer", "AI Engineer / LLM Engineer"], "sections": [{"id": 1, "title": "المتجهات والمصفوفات والضرب النقطي بـ NumPy", "hours": 2.5}, {"id": 2, "title": "التحويلات الخطية والقيم الذاتية (Eigenvalues)", "hours": 2.5}, {"id": 3, "title": "المشتقات والتدرج (Gradients) وقاعدة السلسلة", "hours": 2.5}, {"id": 4, "title": "خوارزمية الانحدار التدرجي (Gradient Descent)", "hours": 2.5}, {"id": 5, "title": "الاحتمالات ونظرية بايز وتطبيقاتها", "hours": 2.0}, {"id": 6, "title": "التوزيعات الإحصائية والانحراف المعياري والارتباط", "hours": 2.0}, {"id": 7, "title": "اختبار الفرضيات وفترات الثقة (A/B Testing)", "hours": 2.0}, {"id": 8, "title": "مشروع تطبيقي: بناء الانحدار الخطي من الصفر رياضيًا", "hours": 2.0}]}, {"id": 7, "title": "تعلم الآلة — الخوارزميات الأساسية", "subtitle": "Machine Learning Core — فهم وتدريب نماذج ML", "level": "متوسط-متقدم", "hours": 20, "tracks": ["Machine Learning Engineer", "Data Scientist"], "sections": [{"id": 1, "title": "مدخل لتعلم الآلة وتقسيم البيانات ومنع التسرب", "hours": 2.0}, {"id": 2, "title": "الانحدار الخطي ومتعدد الحدود والتنظيم (Ridge/Lasso)", "hours": 2.5}, {"id": 3, "title": "الانحدار اللوجستي ومقاييس التصنيف (ROC/F1)", "hours": 2.5}, {"id": 4, "title": "أقرب الجيران (KNN) وآلات المتجهات الداعمة (SVM)", "hours": 2.5}, {"id": 5, "title": "أشجار القرار (Decision Trees) وتقليل الإفراط", "hours": 2.5}, {"id": 6, "title": "التعلم غير الخاضع للإشراف: K-Means و DBSCAN", "hours": 2.5}, {"id": 7, "title": "تقليص الأبعاد (PCA) واستكشاف الأنماط", "hours": 2.5}, {"id": 8, "title": "مشروع تطبيقي: نظام تصنيف عملاء وتقييم شامل", "hours": 3.0}]}, {"id": 8, "title": "تعلم الآلة المتقدم والمشاريع التنبؤية", "subtitle": "Applied Machine Learning — إنجاز مشاريع تنبؤية", "level": "متقدم", "hours": 20, "tracks": ["Machine Learning Engineer", "Data Scientist"], "sections": [{"id": 1, "title": "هندسة الخصائص (Feature Engineering) والترميز", "hours": 2.5}, {"id": 2, "title": "التعلم الجماعي: Random Forest و Bagging", "hours": 2.5}, {"id": 3, "title": "خوارزميات التعزيز: XGBoost و LightGBM و CatBoost", "hours": 3.0}, {"id": 4, "title": "التحقق المتقاطع وضبط المعاملات الفائقة (Optuna)", "hours": 2.5}, {"id": 5, "title": "معالجة البيانات غير المتوازنة (SMOTE / Class Weights)", "hours": 2.5}, {"id": 6, "title": "بناء خطوط الأنابيب الاحترافية (Scikit-Learn Pipelines)", "hours": 2.0}, {"id": 7, "title": "تفسير النماذج وقابلية الشرح (SHAP و LIME)", "hours": 2.5}, {"id": 8, "title": "مشروع تطبيقي: نظام تنبؤ بأسعار العقارات أو الاحتيال", "hours": 2.5}]}, {"id": 9, "title": "التعلم العميق والشبكات العصبية", "subtitle": "Deep Learning — بناء شبكات عصبية", "level": "متقدم", "hours": 22, "tracks": ["Machine Learning Engineer", "Computer Vision Engineer", "AI Engineer / LLM Engineer"], "sections": [{"id": 1, "title": "بنية العصبون الاصطناعي ودوال التفعيل", "hours": 2.5}, {"id": 2, "title": "الانتشار الأمامي والخلفي (Backpropagation)", "hours": 3.0}, {"id": 3, "title": "أساسيات PyTorch: الموترات (Tensors) و Autograd", "hours": 3.0}, {"id": 4, "title": "بناء وتدريب الشبكات متعددة الطبقات (MLP)", "hours": 3.0}, {"id": 5, "title": "المحسنات (SGD / AdamW) وجدولة معدل التعلم", "hours": 2.5}, {"id": 6, "title": "تقنيات التنظيم: Dropout و BatchNorm و Early Stopping", "hours": 2.5}, {"id": 7, "title": "تجهيز البيانات بـ Dataset و DataLoader والتسريع بالـ GPU", "hours": 2.5}, {"id": 8, "title": "مشروع تطبيقي: بناء شبكة عصبية متكاملة في PyTorch", "hours": 3.0}]}, {"id": 10, "title": "الرؤية الحاسوبية والشبكات الالتفافية (CV)", "subtitle": "Computer Vision & CNNs — تطبيقات الصور والفيديو", "level": "متقدم", "hours": 20, "tracks": ["Computer Vision Engineer", "Machine Learning Engineer"], "sections": [{"id": 1, "title": "معالجة الصور الرقمية بـ OpenCV و Pillow", "hours": 2.5}, {"id": 2, "title": "الشبكات الالتفافية (CNNs) والطبقات التجميعية", "hours": 2.5}, {"id": 3, "title": "المعماريات الشهيرة: ResNet و EfficientNet", "hours": 2.5}, {"id": 4, "title": "التعلم بالانتقال (Transfer Learning) وزيادة البيانات", "hours": 2.5}, {"id": 5, "title": "كشف الكائنات (Object Detection) و YOLO", "hours": 3.0}, {"id": 6, "title": "التقسيم الدلالي للصور (Segmentation & U-Net)", "hours": 2.5}, {"id": 7, "title": "محولات الرؤية (Vision Transformers - ViT)", "hours": 2.0}, {"id": 8, "title": "مشروع تطبيقي: نظام ذكي لكشف وتحليل العناصر بالصور", "hours": 2.5}]}, {"id": 11, "title": "التعلم العميق والمحولات (Transformers)", "subtitle": "Deep Learning + Transformers — فهم النماذج الحديثة", "level": "متقدم", "hours": 22, "tracks": ["AI Engineer / LLM Engineer", "Machine Learning Engineer"], "sections": [{"id": 1, "title": "تمثيل النصوص والتضمينات الكلمية (Embeddings)", "hours": 2.5}, {"id": 2, "title": "الشبكات المتكررة (RNN / LSTM) وحدودها", "hours": 2.5}, {"id": 3, "title": "آلية الانتباه الذاتي (Self-Attention) خطوة بخطوة", "hours": 3.5}, {"id": 4, "title": "الانتباه متعدد الرؤوس والترميز الموضعي", "hours": 3.0}, {"id": 5, "title": "معمارية Transformer الكاملة: Encoder و Decoder", "hours": 3.0}, {"id": 6, "title": "نماذج BERT و GPT ومقارنة أنماط التدريب المسبق", "hours": 2.5}, {"id": 7, "title": "استراتيجيات التوليد: Temperature و Top-K و Top-P", "hours": 2.5}, {"id": 8, "title": "مشروع تطبيقي: بناء Mini-Transformer بلغة PyTorch", "hours": 2.5}]}, {"id": 12, "title": "النماذج اللغوية الكبيرة و Hugging Face", "subtitle": "LLMs + Hugging Face — تطوير تطبيقات لغوية", "level": "احترافي", "hours": 24, "tracks": ["AI Engineer / LLM Engineer", "Machine Learning Engineer"], "sections": [{"id": 1, "title": "منظومة Hugging Face: Models و Datasets و Tokenizers", "hours": 3.0}, {"id": 2, "title": "استخدام Pipelines والاستدلال المحلي السريع", "hours": 2.5}, {"id": 3, "title": "هندسة الأوامر المتقدمة (Prompt Engineering) والمخرجات المهيكلة", "hours": 3.0}, {"id": 4, "title": "الضبط الدقيق للنماذج (Fine-Tuning) باستخدام Trainer", "hours": 3.5}, {"id": 5, "title": "التدريب الفعال للمعاملات: LoRA و QLoRA و PEFT", "hours": 3.5}, {"id": 6, "title": "تكميم النماذج (Quantization) وتشغيلها على موارد محدودة", "hours": 2.5}, {"id": 7, "title": "تقييم النماذج اللغوية وقياس الهلوسة والجودة", "hours": 3.0}, {"id": 8, "title": "مشروع تطبيقي: تخصيص نموذج لغوي لمجال عربي محدد", "hours": 3.0}]}, {"id": 13, "title": "أنظمة الاسترجاع والوكلاء الأذكياء (RAG + Agents)", "subtitle": "RAG + AI Agents — بناء أنظمة ذكية", "level": "احترافي", "hours": 24, "tracks": ["AI Engineer / LLM Engineer"], "sections": [{"id": 1, "title": "معمارية RAG وتقطيع المستندات (Chunking Strategies)", "hours": 3.0}, {"id": 2, "title": "قواعد البيانات الشعاعية (FAISS / Chroma / Qdrant)", "hours": 3.0}, {"id": 3, "title": "البحث الهجين وإعادة الترتيب (Hybrid Search & Reranking)", "hours": 3.0}, {"id": 4, "title": "استدعاء الأدوات والوظائف (Tool / Function Calling)", "hours": 3.0}, {"id": 5, "title": "تصميم الوكلاء الأذكياء (ReAct و Planning و Memory)", "hours": 3.0}, {"id": 6, "title": "الأنظمة متعددة الوكلاء (Multi-Agent Workflows)", "hours": 3.0}, {"id": 7, "title": "تقييم أنظمة RAG ومراقبة الأداء والحماية", "hours": 3.0}, {"id": 8, "title": "مشروع تطبيقي: مساعد معرفي ذكي يقرأ ملفاتك وينفذ المهام", "hours": 3.0}]}, {"id": 14, "title": "تطوير الواجهات البرمجية وقواعد البيانات", "subtitle": "FastAPI + Databases — تطوير تطبيق متكامل", "level": "احترافي", "hours": 18, "tracks": ["AI Engineer / LLM Engineer", "Machine Learning Engineer"], "sections": [{"id": 1, "title": "أساسيات FastAPI والبرمجة غير المتزامنة (Async/Await)", "hours": 2.5}, {"id": 2, "title": "التحقق من البيانات عبر Pydantic والنماذج المهيكلة", "hours": 2.0}, {"id": 3, "title": "ربط قواعد البيانات بـ SQLAlchemy و PostgreSQL", "hours": 2.5}, {"id": 4, "title": "المصادقة والأمان (JWT و OAuth2 وإدارة المفاتيح)", "hours": 2.5}, {"id": 5, "title": "بناء نقاط نهاية لخدمة نماذج الذكاء الاصطناعي والبث (Streaming)", "hours": 2.5}, {"id": 6, "title": "المهام الخلفية والطوابير والتخزين المؤقت (Redis)", "hours": 2.0}, {"id": 7, "title": "الاختبارات الآلية بـ Pytest وتوثيق OpenAPI", "hours": 2.0}, {"id": 8, "title": "مشروع تطبيقي: خادم API متكامل لتطبيق ذكاء اصطناعي", "hours": 2.0}]}, {"id": 15, "title": "الحاويات والنشر السحابي و MLOps", "subtitle": "Docker + Deployment — نشر الأنظمة", "level": "احترافي", "hours": 18, "tracks": ["AI Engineer / LLM Engineer", "Machine Learning Engineer", "Computer Vision Engineer"], "sections": [{"id": 1, "title": "أساسيات Docker وكتابة ملفات Dockerfile احترافية", "hours": 2.5}, {"id": 2, "title": "إدارة الخدمات المتعددة بـ Docker Compose", "hours": 2.5}, {"id": 3, "title": "تتبع التجارب وإصدارات النماذج (MLflow)", "hours": 2.0}, {"id": 4, "title": "أتمتة البناء والاختبار والنشر (CI/CD بـ GitHub Actions)", "hours": 2.5}, {"id": 5, "title": "النشر السحابي وإدارة الموارد وتكاليف الـ GPU", "hours": 2.5}, {"id": 6, "title": "المراقبة والتسجيل واكتشاف انحراف البيانات (Monitoring)", "hours": 2.0}, {"id": 7, "title": "تحسين سرعة الاستدلال (ONNX / vLLM / Caching)", "hours": 2.0}, {"id": 8, "title": "مشروع تطبيقي: تحزيم ونشر نظام ذكي كامل عبر Docker", "hours": 2.0}]}, {"id": 16, "title": "التخصص وبناء معرض الأعمال الاحترافي", "subtitle": "Specialization + Portfolio — الانطلاق لسوق العمل", "level": "خبير", "hours": 24, "tracks": ["AI Engineer / LLM Engineer", "Machine Learning Engineer", "Data Scientist", "Computer Vision Engineer"], "sections": [{"id": 1, "title": "اختيار فكرة مشروع التخرج حسب مسارك المهني", "hours": 2.5}, {"id": 2, "title": "تصميم المعمارية وتجهيز مجموعة البيانات", "hours": 3.0}, {"id": 3, "title": "بناء النواة الذكية وتدريب/ضبط النماذج", "hours": 4.0}, {"id": 4, "title": "تطوير الواجهة والـ API ودمج النظام بالكامل", "hours": 4.0}, {"id": 5, "title": "الاختبار الشامل وتحسين الأداء والتوثيق البرمجي", "hours": 3.0}, {"id": 6, "title": "نشر المشروع وتجهيز عرض توضيحي حي (Live Demo)", "hours": 2.5}, {"id": 7, "title": "بناء معرض الأعمال (GitHub & Portfolio) والسيرة التقنية", "hours": 2.5}, {"id": 8, "title": "الاستعداد للمقابلات التقنية ومناقشة مشروع التخرج", "hours": 2.5}]}], "curriculum_en": {"1": {"title": "Python Fundamentals & First Programs", "subtitle": "Python Basics — Write Programs Yourself", "level": "Beginner", "sections": ["Installing Python & Writing Your First Program", "Variables & Core Data Types", "Input, Output & String Formatting", "Arithmetic, Logical & Comparison Operators", "Conditional Statements (if / elif / else)", "Loops (for and while)", "Flow Control (break / continue) & Common Errors", "Mini Project: Calculator & Grade Manager"]}, "2": {"title": "Data Structures, Functions & File Handling", "subtitle": "Data Structures & Functions — Build Programs", "level": "Beginner", "sections": ["Lists & Slicing", "Tuples & Sets", "Dictionaries & Structured Data", "Functions, Parameters & Return Values", "Scope & Lambda Functions", "Text Processing & Regular Expressions", "Reading & Writing Files (TXT / CSV / JSON)", "Mini Project: JSON Task & Expense Manager"]}, "3": {"title": "Advanced Python & Object-Oriented Programming", "subtitle": "Advanced Python + OOP — Structured Software", "level": "Intermediate", "sections": ["OOP Foundations: Classes & Objects", "Encapsulation, Inheritance & Polymorphism", "Dunder Methods & Dataclasses", "Custom Exception Handling", "Generators & Iterators", "Decorators & Context Managers", "Modules, Virtual Environments & Testing", "Mini Project: OOP Digital Library System"]}, "4": {"title": "SQL Databases & Analytical Queries", "subtitle": "SQL + Data Analysis — Data Analysis", "level": "Intermediate", "sections": ["Relational Databases & SQLite Basics", "SELECT Queries, Filtering & Sorting", "Aggregations: GROUP BY & HAVING", "Table Joins (INNER / LEFT / FULL JOIN)", "Subqueries & CTEs", "Window Functions for Analytics", "Connecting SQL with Python Safely", "Mini Project: Store Sales Analysis with SQL & Python"]}, "5": {"title": "Data Analysis & Visualization", "subtitle": "NumPy, Pandas & Visualization — Data Analysis", "level": "Intermediate", "sections": ["NumPy Arrays & Vectorized Operations", "Pandas Essentials: Series & DataFrame", "Data Cleaning, Missing Values & Outliers", "Grouping, Merging & Pivot Tables", "Time Series & Date Handling", "Professional Charts with Matplotlib & Seaborn", "Systematic Exploratory Data Analysis (EDA)", "Mini Project: End-to-End Real Dataset Report"]}, "6": {"title": "Applied Mathematics for Machine Learning", "subtitle": "Mathematics + ML — Understand & Train ML Models", "level": "Intermediate", "sections": ["Vectors, Matrices & Dot Products in NumPy", "Linear Transformations & Eigenvalues", "Derivatives, Gradients & Chain Rule", "Gradient Descent Algorithm", "Probability & Bayes' Theorem", "Statistical Distributions, Variance & Correlation", "Hypothesis Testing & Confidence Intervals (A/B Testing)", "Mini Project: Linear Regression from Scratch"]}, "7": {"title": "Machine Learning — Core Algorithms", "subtitle": "Machine Learning Core — Understand & Train Models", "level": "Upper-Intermediate", "sections": ["ML Foundations, Data Splitting & Preventing Leakage", "Linear & Polynomial Regression + Regularization (Ridge/Lasso)", "Logistic Regression & Classification Metrics (ROC/F1)", "K-Nearest Neighbors (KNN) & Support Vector Machines (SVM)", "Decision Trees & Controlling Overfitting", "Unsupervised Learning: K-Means & DBSCAN", "Dimensionality Reduction (PCA)", "Mini Project: Customer Classification & Evaluation"]}, "8": {"title": "Applied Machine Learning & Predictive Projects", "subtitle": "Machine Learning — Predictive Projects", "level": "Advanced", "sections": ["Feature Engineering & Encoding", "Ensemble Learning: Random Forest & Bagging", "Gradient Boosting: XGBoost, LightGBM & CatBoost", "Cross-Validation & Hyperparameter Tuning (Optuna)", "Handling Imbalanced Data (SMOTE / Class Weights)", "Production Scikit-Learn Pipelines", "Model Explainability (SHAP & LIME)", "Mini Project: Real Estate Price or Fraud Prediction"]}, "9": {"title": "Deep Learning & Neural Networks", "subtitle": "Deep Learning — Build Neural Networks", "level": "Advanced", "sections": ["Artificial Neuron & Activation Functions", "Forward & Backpropagation", "PyTorch Basics: Tensors & Autograd", "Building & Training Multi-Layer Perceptrons (MLP)", "Optimizers (SGD / AdamW) & Learning Rate Scheduling", "Regularization: Dropout, BatchNorm & Early Stopping", "Dataset, DataLoader & GPU Acceleration", "Mini Project: End-to-End Neural Network in PyTorch"]}, "10": {"title": "Computer Vision & CNNs", "subtitle": "Computer Vision & CNNs — Image & Video AI", "level": "Advanced", "sections": ["Digital Image Processing with OpenCV & Pillow", "Convolutional Neural Networks (CNNs) & Pooling", "Classic Architectures: ResNet & EfficientNet", "Transfer Learning & Data Augmentation", "Object Detection & YOLO", "Semantic Segmentation & U-Net", "Vision Transformers (ViT)", "Mini Project: Smart Visual Detection System"]}, "11": {"title": "Deep Learning & Transformers", "subtitle": "Deep Learning + Transformers — Modern Models", "level": "Advanced", "sections": ["Text Representations & Word Embeddings", "Recurrent Networks (RNN / LSTM) & Their Limits", "Self-Attention Mechanism Step by Step", "Multi-Head Attention & Positional Encoding", "Full Transformer Architecture: Encoder & Decoder", "BERT vs GPT & Pretraining Objectives", "Decoding Strategies: Temperature, Top-K & Top-P", "Mini Project: Build a Mini-Transformer in PyTorch"]}, "12": {"title": "Large Language Models & Hugging Face", "subtitle": "LLMs + Hugging Face — Language Applications", "level": "Professional", "sections": ["Hugging Face Ecosystem: Models, Datasets & Tokenizers", "Pipelines & Fast Local Inference", "Advanced Prompt Engineering & Structured Outputs", "Fine-Tuning Models with Trainer", "Parameter-Efficient Fine-Tuning: LoRA, QLoRA & PEFT", "Model Quantization for Limited Hardware", "LLM Evaluation & Hallucination Measurement", "Mini Project: Domain-Specific Fine-Tuned LLM"]}, "13": {"title": "Retrieval Systems & AI Agents (RAG + Agents)", "subtitle": "RAG + AI Agents — Build Intelligent Systems", "level": "Professional", "sections": ["RAG Architecture & Document Chunking Strategies", "Vector Databases (FAISS / Chroma / Qdrant)", "Hybrid Search & Cross-Encoder Reranking", "Tool & Function Calling", "Designing AI Agents (ReAct, Planning & Memory)", "Multi-Agent Workflows", "Evaluating, Monitoring & Securing RAG Systems", "Mini Project: Autonomous Knowledge Assistant"]}, "14": {"title": "Backend APIs & Databases with FastAPI", "subtitle": "FastAPI + Databases — Full-Stack AI Apps", "level": "Professional", "sections": ["FastAPI Basics & Async/Await Concurrency", "Data Validation with Pydantic Schemas", "Database Integration with SQLAlchemy & PostgreSQL", "Authentication & Security (JWT & OAuth2)", "Serving AI Models & Token Streaming Endpoints", "Background Tasks, Queues & Redis Caching", "Automated Testing with Pytest & OpenAPI Docs", "Mini Project: Production AI API Server"]}, "15": {"title": "Containers, Cloud Deployment & MLOps", "subtitle": "Docker + Deployment — Deploy Systems", "level": "Professional", "sections": ["Docker Fundamentals & Clean Dockerfiles", "Multi-Service Orchestration with Docker Compose", "Experiment Tracking & Model Registry (MLflow)", "CI/CD Automation with GitHub Actions", "Cloud Deployment & GPU Resource Management", "Monitoring, Logging & Data Drift Detection", "Inference Optimization (ONNX / vLLM / Caching)", "Mini Project: Containerized & Deployed AI Service"]}, "16": {"title": "Specialization & Professional Portfolio", "subtitle": "Specialization + Portfolio — Career Launch", "level": "Expert", "sections": ["Selecting Your Capstone Project by Career Track", "System Architecture & Dataset Preparation", "Building & Training/Tuning the AI Core", "Integrating API, UI & Full System Workflow", "End-to-End Testing, Optimization & Documentation", "Cloud Deployment & Live Interactive Demo", "Building Your GitHub Portfolio & Technical Resume", "Technical Interview Prep & Capstone Defense"]}}, "curated_slides": {"1_1": [{"title": "مرحبًا بك في عالم بايثون", "badge": "الشريحة 1 من 5", "body": "لغة بايثون (Python) هي اللغة الأولى عالميًا في الذكاء الاصطناعي وتحليل البيانات وتطوير الأنظمة الحديثة، بفضل بساطة قراءتها وقوة مكتباتها.", "points": ["تُكتب بأسلوب قريب من اللغة الإنجليزية مما يسرّع التعلم والصيانة.", "تعمل على ويندوز وماك ولينكس دون الحاجة لإعادة كتابة الكود.", "تعتمد عليها كبرى شركات الذكاء الاصطناعي في الأبحاث والإنتاج."], "code": "# أول برنامج لك بلغة بايثون\nprint(\"أهلًا بك في رحلة احتراف بايثون والذكاء الاصطناعي!\")", "tip": "نصيحة: لا تكتفِ بالقراءة؛ جرّب كتابة كل مثال بيدك على لابتوبك."}, {"title": "كيف ينفّذ بايثون الكود؟", "badge": "الشريحة 2 من 5", "body": "بايثون لغة مُفسَّرة (Interpreted Language)، حيث يمر الكود بمرحلة تحويل داخلي إلى Bytecode ثم ينفّذه مُفسِّر بايثون سطرًا بسطر من الأعلى للأسفل.", "points": ["ملفات بايثون تنتهي دائمًا بالامتداد .py مثل main.py.", "الأخطاء اللغوية (SyntaxError) تُكتشف قبل بدء تنفيذ أي سطر، بينما أخطاء التشغيل (مثل NameError) تظهر عند الوصول للسطر المخالف.", "بايثون حساس لحالة الأحرف (Case-Sensitive): Print تختلف تمامًا عن print."], "code": "# التنفيذ يتم بالترتيب من الأعلى للأسفل\nprint(\"الخطوة 1: تجهيز البيانات\")\nprint(\"الخطوة 2: تشغيل النموذج\")\nprint(\"الخطوة 3: عرض النتيجة\")", "tip": "انتبه للفرق بين SyntaxError (يمنع تشغيل الملف كله) و NameError (يحدث عند التنفيذ)."}, {"title": "دالة الطباعة print() والمعاملان sep و end", "badge": "الشريحة 3 من 5", "body": "تُستخدم دالة print() لعرض النتائج على الشاشة، وتملك معاملين مهمين: sep لتحديد الفاصل بين العناصر، و end لتحديد ما يُطبع في نهاية السطر (الافتراضي سطر جديد \\n).", "points": ["الافتراضي في print هو sep=' ' (مسافة) و end='\\n' (سطر جديد).", "دالة print() نفسها لا تُرجع قيمة مفيدة، بل تُرجع None دائمًا!", "التعليقات تبدأ برمز # ويتجاهلها المفسّر تمامًا (ما لم تكن داخل علامات تنصيص كنص)."], "code": "print(\"AI\", \"ML\", sep=\"-\", end=\"!\")\nprint(\"Done\")  # الناتج: AI-ML!Done\nres = print(\"Hi\")  # قيمة res هي None", "tip": "سؤال شائع في الاختبارات: ماذا يطبع print(\"# ليس تعليقًا\")؟ يطبع النص كاملًا لأن # داخل نص!"}, {"title": "المسافات البادئة (Indentation) ومعيار PEP 8", "badge": "الشريحة 4 من 5", "body": "تعتمد بايثون على المسافات البادئة لتحديد الكتل البرمجية بدلًا من الأقواس { }. عدم اتساق المسافات داخل نفس الكتلة يوقف البرنامج فورًا بـ IndentationError.", "points": ["القاعدة المعتمدة في PEP 8 هي 4 مسافات لكل مستوى متداخل.", "خلط Tab مع المسافات في بايثون 3 يُنتج خطأ TabError.", "السطور الفارغة والتعليقات لا تؤثر على تسلسل المسافات البادئة."], "code": "score = 9\nif score >= 8:\n    print(\"أحسنت! اجتزت الاختبار بنجاح\")\n    print(\"تم فتح القسم التالي لك\")", "tip": "تأكد دائمًا من تناسق عدد المسافات في جميع سطور الكتلة الواحدة."}, {"title": "خلاصة القسم والاستعداد للاختبار", "badge": "الشريحة 5 من 5", "body": "أنهيت شرائح القسم الأول بنجاح! قبل الدخول للاختبار تذكّر القواعد الصارمة:", "points": ["الوقت في الأعلى 10 دقائق فقط — وممنوع استخدام أدوات الذكاء الاصطناعي.", "10 أسئلة اختيار من متعدد تتطلب تركيزًا وفهمًا دقيقًا، والنجاح من 8/10.", "لديك محاولتان يوميًا؛ عند استنفادهما يُغلق الاختبار والدروس القادمة 24 ساعة مع بقاء هذا الدرس والدروس السابقة مفتوحة للمراجعة."], "code": "# راجع هذه النقاط جيدًا قبل البدء:\n# 1. print() تُرجع None\n# 2. # داخل النص ليس تعليقًا\n# 3. الفرق بين SyntaxError و NameError و IndentationError", "tip": "اضغط على زر «بدء اختبار القسم» بالأسفل عندما تكون جاهزًا تمامًا."}], "1_2": [{"title": "المتغيرات والربط الديناميكي (Dynamic Typing)", "badge": "الشريحة 1 من 5", "body": "المتغير في بايثون هو مرجع (Reference) يشير إلى كائن في الذاكرة. يمكن لنفس الاسم أن يشير لاحقًا إلى نوع بيانات مختلف دون خطأ.", "points": ["يجب أن يبدأ اسم المتغير بحرف أو شرطة سفلية _ ولا يبدأ برقم أو يحتوي مسافات.", "لا يمكن استخدام الكلمات المحجوزة مثل class, def, return, None كأسماء متغيرات.", "التحقق من النوع يتم عبر type(x) أو isinstance(x, int)."], "code": "x = 10\nx = \"عشرة\"   # مسموح في بايثون (Dynamic Typing)\nprint(type(x))  # <class 'str'>", "tip": "انتبه: في بايثون النوع bool هو نوع فرعي (subclass) من int حيث True == 1 و False == 0!"}, {"title": "الأنواع الأساسية ودقة الأعداد العشرية", "badge": "الشريحة 2 من 5", "body": "الأعداد الصحيحة int في بايثون غير محدودة الحجم، بينما float يعتمد على التمثيل الثنائي IEEE 754 مما يسبب فروقات دقيقة مثل 0.1 + 0.2 != 0.3.", "points": ["القسمة العادية (/) تُرجع float دائمًا حتى لو كان الناتج صحيحًا مثل 10 / 2 == 5.0.", "القسمة الصحيحة (//) تقرّب للأسفل نحو السالب: -7 // 2 == -4 وليس -3!", "القيم الفارغة (0, 0.0, \"\", [], None) تُعامل كـ False عند تحويلها عبر bool()."], "code": "print(10 / 2)          # 5.0 (float)\nprint(-7 // 2)         # -4 (تقريب للأسفل)\nprint(bool(\"False\"))   # True لأن النص غير فارغ!", "tip": "خدعة اختبارية شهيرة: bool(\"False\") قيمتها True لأن السلسلة النصية غير فارغة!"}, {"title": "تحويل الأنواع (Type Casting) وحالات الخطأ", "badge": "الشريحة 3 من 5", "body": "التحويل الصريح ضروري عند دمج النصوص والأرقام؛ بايثون لا يجمع str مع int تلقائيًا ويطلق TypeError.", "points": ["int(\"8.9\") يُطلق ValueError مباشرة لأن النص يحتوي فاصلة عشرية.", "للتحويل الآمن من نص عشري إلى صحيح نكتب: int(float(\"8.9\")) -> 8.", "int() يحذف الجزء العشري باتجاه الصفر: int(-3.9) == -3."], "code": "print(int(float(\"8.9\")))  # 8\nprint(int(-3.9))          # -3\nprint(True + True + 5)    # 7 لأن True == 1", "tip": "لاحظ الفرق الدقيق: int(-3.9) هو -3 بينما -7 // 2 هو -4."}, {"title": "الإسناد المتعدد والنسخ المرجعي", "badge": "الشريحة 4 من 5", "body": "يسمح بايثون بتفكيك القيم (Unpacking) وتبديلها في سطر واحد، كما أن الأنواع الأساسية (int, float, str, bool) غير قابلة للتعديل (Immutable).", "points": ["a, b = b, a يقيّم الطرف الأيمن كاملًا أولًا ثم يسنده للطرف الأيسر.", "عند كتابة b = a ثم تغيير a = 20، لا تتغير b لأن الأرقام غير قابلة للتعديل."], "code": "a, b = 3, 5\na, b = b, a + b\nprint(a, b)  # 5 8", "tip": "في السطر a, b = b, a + b تُحسب a + b بالقيمة القديمة لـ a قبل التبديل!"}, {"title": "استعد لاختبار المتغيرات وأنواع البيانات", "badge": "الشريحة 5 من 5", "body": "اختبار هذا القسم يتضمن تتبّع مخرجات كود وحالات حدّية دقيقة (مثل bool للنصوص و int للكسور والقسمة السالبة).", "points": ["الوقت في الأعلى 10 دقائق فقط — وممنوع استخدام أدوات الذكاء الاصطناعي.", "الإجابات ستُوزَّع عشوائيًا في كل محاولة."], "code": "print(type(4 / 2), bool(\"0\"), int(-2.9))", "tip": "فكّر في ناتج السطر أعلاه قبل بدء الاختبار!"}]}, "curated_slides_en": {"1_1": [{"title": "Welcome to Python", "badge": "Slide 1 of 5", "body": "Python is the #1 programming language for AI, data science, and modern software engineering thanks to its readability and rich ecosystem.", "points": ["Clean, English-like syntax accelerates learning and maintenance.", "Runs seamlessly across Windows, macOS, and Linux.", "Powers leading AI research labs and production systems worldwide."], "code": "# Your first Python program\nprint(\"Welcome to Python & AI Mastery!\")", "tip": "Tip: Don't just read—type and run every example yourself on your laptop."}, {"title": "How Python Executes Code", "badge": "Slide 2 of 5", "body": "Python is an interpreted language: source code compiles internally to bytecode and runs line by line from top to bottom.", "points": ["Python files always end with the .py extension (e.g., main.py).", "SyntaxError stops execution before line 1 runs, while runtime errors like NameError occur when execution reaches that line.", "Python is case-sensitive: Print is completely different from print."], "code": "print(\"Step 1: Load data\")\nprint(\"Step 2: Run model\")\nprint(\"Step 3: Show result\")", "tip": "Watch the difference: SyntaxError blocks the whole file; NameError happens at runtime."}, {"title": "print(), sep, end & Comments", "badge": "Slide 3 of 5", "body": "print() displays output to the console. Its sep parameter sets the separator between arguments, and end sets the trailing string (default newline \\n).", "points": ["Defaults: sep=' ' (single space) and end='\\n' (new line).", "print() itself always returns None.", "Comments start with # and are ignored—unless # appears inside a string literal."], "code": "print(\"AI\", \"ML\", sep=\"-\", end=\"!\")\nprint(\"Done\")  # Output: AI-ML!Done\nres = print(\"Hi\")  # res is None", "tip": "Common quiz trap: print(\"# not a comment\") prints the whole string because # is inside quotes!"}, {"title": "Indentation & PEP 8 Standards", "badge": "Slide 4 of 5", "body": "Instead of curly braces { }, Python defines code blocks using consistent indentation. Mismatched indentation raises IndentationError.", "points": ["PEP 8 recommends 4 spaces per indentation level.", "Mixing Tabs and spaces in Python 3 raises TabError.", "Blank lines and comments do not affect indentation blocks."], "code": "score = 9\nif score >= 8:\n    print(\"Great job! Quiz passed.\")\n    print(\"Next section unlocked.\")", "tip": "Always keep spaces consistent within the same block."}, {"title": "Section Summary & Quiz Rules", "badge": "Slide 5 of 5", "body": "You've completed Section 1 slides! Review the strict rules before starting the quiz:", "points": ["Timer at the top is 10 minutes only — using AI tools is strictly prohibited.", "10 multiple-choice questions with randomized answer order; pass score is 8/10.", "You get 2 attempts per day. Failing both locks quizzes & upcoming lessons for 24h while keeping current & past slides open for review."], "code": "# Quick checklist:\n# 1. print() returns None\n# 2. # inside quotes is text, not a comment\n# 3. SyntaxError vs NameError vs IndentationError", "tip": "Click 'Start Section Quiz' below whenever you're ready."}], "1_2": [{"title": "Variables & Dynamic Typing", "badge": "Slide 1 of 5", "body": "In Python, a variable is a reference pointing to an object in memory. The same variable name can later point to a different data type.", "points": ["Names must start with a letter or underscore _ (never a digit or spaces).", "Reserved keywords (class, def, return, None) cannot be used as variable names.", "Inspect types using type(x) or isinstance(x, int)."], "code": "x = 10\nx = \"ten\"   # Allowed via Dynamic Typing\nprint(type(x))  # <class 'str'>", "tip": "Note: bool is a subclass of int in Python, so True == 1 and False == 0!"}, {"title": "Core Types & Floating-Point Precision", "badge": "Slide 2 of 5", "body": "Python int has unlimited precision, while float uses binary IEEE 754 representation (which causes subtle effects like 0.1 + 0.2 != 0.3).", "points": ["True division (/) ALWAYS returns float (e.g., 10 / 2 == 5.0).", "Floor division (//) rounds down toward negative infinity: -7 // 2 == -4!", "Empty/zero values (0, 0.0, \"\", [], None) are falsy in bool(); non-empty strings like \"False\" are truthy!"], "code": "print(10 / 2)          # 5.0 (float)\nprint(-7 // 2)         # -4 (floor division)\nprint(bool(\"False\"))   # True (non-empty string!)", "tip": "Classic trap: bool(\"False\") evaluates to True because the string is non-empty!"}, {"title": "Type Casting & Edge Cases", "badge": "Slide 3 of 5", "body": "Explicit type conversion is required when combining strings and numbers; adding str + int raises TypeError.", "points": ["int(\"8.9\") raises ValueError because the string contains a decimal point.", "Safely convert decimal strings via int(float(\"8.9\")) -> 8.", "int() truncates toward zero: int(-3.9) == -3."], "code": "print(int(float(\"8.9\")))  # 8\nprint(int(-3.9))          # -3\nprint(True + True + 5)    # 7", "tip": "Compare carefully: int(-3.9) is -3, while -7 // 2 is -4."}, {"title": "Tuple Unpacking & Immutability", "badge": "Slide 4 of 5", "body": "Python evaluates the entire right-hand side before assigning in multiple assignment, and primitives (int, float, str, bool) are immutable.", "points": ["a, b = b, a + b computes a + b using the old value of a before swapping.", "Reassigning a after b = a does not change b for immutable types."], "code": "a, b = 3, 5\na, b = b, a + b\nprint(a, b)  # 5 8", "tip": "Trace right-hand expressions completely before updating left-hand names."}, {"title": "Ready for the Variables & Types Quiz", "badge": "Slide 5 of 5", "body": "This quiz includes code-tracing snippets and subtle edge cases (truthiness, floor division, and casting).", "points": ["Time limit: 10 minutes only — no AI tools allowed.", "Answers are randomly shuffled on every attempt."], "code": "print(type(4 / 2), bool(\"0\"), int(-2.9))", "tip": "Predict the output above before starting the quiz!"}]}, "curated_quizzes": {"1_1": [{"q": "ما ناتج تنفيذ السطرين التاليين؟\nres = print(\"Hi\", end=\"\")\nprint(res)", "opts": ["HiHi", "HiNone", "Hi\nNone", "خطأ TypeError"], "ans": 1}, {"q": "ما ناتج تنفيذ: print(\"A\", \"#B\", sep=\"-\", end=\"!\")؟", "opts": ["A-#B!", "A-!", "A #B!", "خطأ SyntaxError بسبب الرمز #"], "ans": 0}, {"q": "أي عبارة تصف بدقة الفرق بين SyntaxError و NameError في بايثون؟", "opts": ["كلاهما يظهر بعد تشغيل نصف البرنامج", "SyntaxError يمنع تشغيل الملف بالكامل قبل التنفيذ، بينما NameError يظهر أثناء التنفيذ عند الوصول للسطر", "NameError يمنع التشغيل قبل البدء و SyntaxError يحدث أثناء التشغيل", "لا يوجد فرق جوهري بينهما"], "ans": 1}, {"q": "ماذا يحدث في بايثون 3 عند خلط مسافات عادية مع زر Tab في نفس الكتلة البرمجية؟", "opts": ["يقوم المفسر بتحويلها تلقائيًا دون خطأ", "يُطلق خطأ TabError / IndentationError ويتوقف التشغيل", "يتجاهل السطر الثاني فقط", "ينفذ الكود بسرعة أبطأ فقط"], "ans": 1}, {"q": "ما ناتج تنفيذ الكود:\nprint(1, 2, 3, sep=\"\")\nprint(4)", "opts": ["1234 في سطر واحد", "123 في السطر الأول ثم 4 في السطر الثاني", "1 2 3 ثم 4", "6 ثم 4"], "ans": 1}, {"q": "أي سطر من التالي سينفذ السطر الأول ثم يتوقف عند السطر الثاني بخطأ تشغيل (Runtime Error)؟", "opts": ["print('OK')\nPrint('Fail')", "print('OK'\nprint('Fail')", "if True:\nprint('Fail')", "print('OK') # Print('Fail')"], "ans": 0}, {"q": "لماذا تطبع print(\"x =\", 5, sep=\":\") الناتج x =:5 وليس x = : 5؟", "opts": ["لأن sep تحل محل المسافة الافتراضية بين المعاملات ولا تضيف مسافات حولها", "لأن الرقم 5 يُلغى فيه الفاصل", "لأن = تلغي المسافة", "لأن print تتجاهل sep مع الأرقام"], "ans": 0}, {"q": "ما الغرض الأساسي من معيار PEP 8 في مجتمع بايثون؟", "opts": ["تسريع تنفيذ المعالج بمقدار 8 أضعاف", "توحيد أسلوب كتابة الكود وقابليته للقراءة (مثل 4 مسافات وتسمية واضحة)", "تشفير ملفات .py قبل النشر", "استبدال المسافات البادئة بالأقواس { }"], "ans": 1}, {"q": "إذا كتبت print(\"Line1\", end=\" \") متبوعًا بـ print(\"Line2\")، فما الناتج الدقيق؟", "opts": ["Line1Line2", "Line1 Line2", "Line1 في سطر و Line2 في سطر جديد", "خطأ لأن end يجب أن تكون \\n"], "ans": 1}, {"q": "أي من التالي يُعد تعليقًا يتجاهله مُفسِّر بايثون تمامًا؟", "opts": ["print(\"# comment\")", "x = \"#100\"", "# print(\"Hello\")", "print('#', 'Hi')"], "ans": 2}], "1_2": [{"q": "ما ناتج تنفيذ: print(type(8 / 2), type(8 // 2))؟", "opts": ["<class 'int'> <class 'int'>", "<class 'float'> <class 'int'>", "<class 'float'> <class 'float'>", "<class 'int'> <class 'float'>"], "ans": 1}, {"q": "ما القيمة المنطقية التي تُرجعها الدالة bool(\"False\") في بايثون؟", "opts": ["False", "True", "None", "خطأ ValueError"], "ans": 1}, {"q": "ما ناتج العملية: print(-7 // 2, int(-3.5))؟", "opts": ["-3 -3", "-4 -4", "-4 -3", "-3 -4"], "ans": 2}, {"q": "ماذا يحدث عند تنفيذ السطر: x = int(\"12.5\")؟", "opts": ["تُخزّن القيمة 12 في x", "تُخزّن القيمة 13 في x", "يُطلق خطأ ValueError لأن النص يحتوي فاصلة عشرية", "تُخزّن القيمة 12.5 كـ float"], "ans": 2}, {"q": "ما ناتج تتبع الكود التالي؟\na, b = 3, 5\na, b = b, a + b\nprint(a, b)", "opts": ["5 10", "5 8", "8 5", "3 8"], "ans": 1}, {"q": "ما ناتج تنفيذ: print(True + True + False * 10 + 3)؟", "opts": ["خطأ TypeError", "5", "15", "True"], "ans": 1}, {"q": "أي اسم متغير من التالي غير صالح تمامًا ويسبب SyntaxError؟", "opts": ["_model_v2", "data2026", "None", "print_count"], "ans": 2}, {"q": "ما ناتج الكود التالي؟\nx = 10\ny = x\nx = 25\nprint(y)", "opts": ["25", "10", "None", "35"], "ans": 1}, {"q": "ما ناتج تنفيذ: print(bool(0), bool(\"0\"), bool(0.0))؟", "opts": ["False False False", "False True False", "True True False", "False True True"], "ans": 1}, {"q": "لماذا قد يعطي التعبير (0.1 + 0.2 == 0.3) القيمة False في بايثون؟", "opts": ["لأن == لا تعمل مع الأعداد العشرية", "بسبب تمثيل الأعداد العشرية الثنائي IEEE 754 الذي يترك فرقًا دقيقًا جدًا", "لأن 0.1 + 0.2 تساوي 0.4", "لأن بايثون يحولها لنصوص قبل المقارنة"], "ans": 1}]}, "curated_quizzes_en": {"1_1": [{"q": "What is the output of:\nres = print(\"Hi\", end=\"\")\nprint(res)", "opts": ["HiHi", "HiNone", "Hi\\nNone", "TypeError"], "ans": 1}, {"q": "What is printed by: print(\"A\", \"#B\", sep=\"-\", end=\"!\")?", "opts": ["A-#B!", "A-!", "A #B!", "SyntaxError due to #"], "ans": 0}, {"q": "Which statement accurately compares SyntaxError and NameError in Python?", "opts": ["Both appear halfway through execution", "SyntaxError prevents the file from running at all, while NameError occurs at runtime when that line executes", "NameError blocks startup and SyntaxError occurs at runtime", "There is no difference"], "ans": 1}, {"q": "What happens in Python 3 if you mix Tabs and spaces in the same indented block?", "opts": ["Python silently converts them", "Python raises TabError / IndentationError and stops", "Only the second line is skipped", "It runs slightly slower"], "ans": 1}, {"q": "What is the output of:\nprint(1, 2, 3, sep=\"\")\nprint(4)", "opts": ["1234 on one line", "123 on line 1, then 4 on line 2", "1 2 3 then 4", "6 then 4"], "ans": 1}, {"q": "Which snippet executes line 1 and then fails on line 2 with a runtime error?", "opts": ["print('OK')\\nPrint('Fail')", "print('OK'\\nprint('Fail')", "if True:\\nprint('Fail')", "print('OK') # Print('Fail')"], "ans": 0}, {"q": "Why does print(\"x =\", 5, sep=\":\") output x =:5 instead of x = : 5?", "opts": ["Because sep replaces the default space between arguments without adding extra spaces", "Because integers disable separators", "Because = removes spaces", "Because print ignores sep with numbers"], "ans": 0}, {"q": "What is the primary purpose of PEP 8 in Python?", "opts": ["Make CPU execution 8x faster", "Provide consistent style guidelines for readable Python code (e.g., 4-space indentation)", "Encrypt .py files", "Replace indentation with { }"], "ans": 1}, {"q": "If you run print(\"Line1\", end=\" \") followed by print(\"Line2\"), what is the exact output?", "opts": ["Line1Line2", "Line1 Line2", "Line1 and Line2 on separate lines", "Error because end must be \\n"], "ans": 1}, {"q": "Which line is completely ignored by the Python interpreter as a comment?", "opts": ["print(\"# comment\")", "x = \"#100\"", "# print(\"Hello\")", "print('#', 'Hi')"], "ans": 2}], "1_2": [{"q": "What is the output of: print(type(8 / 2), type(8 // 2))?", "opts": ["<class 'int'> <class 'int'>", "<class 'float'> <class 'int'>", "<class 'float'> <class 'float'>", "<class 'int'> <class 'float'>"], "ans": 1}, {"q": "What does bool(\"False\") return in Python?", "opts": ["False", "True", "None", "ValueError"], "ans": 1}, {"q": "What is the output of: print(-7 // 2, int(-3.5))?", "opts": ["-3 -3", "-4 -4", "-4 -3", "-3 -4"], "ans": 2}, {"q": "What happens when executing: x = int(\"12.5\")?", "opts": ["x becomes 12", "x becomes 13", "Raises ValueError because the string has a decimal point", "x becomes 12.5"], "ans": 2}, {"q": "What is the output of:\na, b = 3, 5\na, b = b, a + b\nprint(a, b)", "opts": ["5 10", "5 8", "8 5", "3 8"], "ans": 1}, {"q": "What is the output of: print(True + True + False * 10 + 3)?", "opts": ["TypeError", "5", "15", "True"], "ans": 1}, {"q": "Which variable name is invalid and raises a SyntaxError?", "opts": ["_model_v2", "data2026", "None", "print_count"], "ans": 2}, {"q": "What is printed by:\nx = 10\ny = x\nx = 25\nprint(y)", "opts": ["25", "10", "None", "35"], "ans": 1}, {"q": "What is the output of: print(bool(0), bool(\"0\"), bool(0.0))?", "opts": ["False False False", "False True False", "True True False", "False True True"], "ans": 1}, {"q": "Why can (0.1 + 0.2 == 0.3) evaluate to False in Python?", "opts": ["== does not work on floats", "IEEE 754 binary floating-point representation leaves a tiny rounding difference", "0.1 + 0.2 equals 0.4", "Python converts them to strings"], "ans": 1}]}, "topic_banks": {"basics": [{"q": "ما ناتج التعبير: 2 ** 3 ** 2 في بايثون (مع مراعاة أولوية الرفع للأس من اليمين لليسار)؟", "opts": ["64", "512", "36", "12"], "ans": 1}, {"q": "ما ناتج التعبير: \"\" or 0 or \"Python\" or 100؟", "opts": ["True", "False", "\"Python\"", "100"], "ans": 2}, {"q": "في حلقة for مع جملة else، متى يتم تنفيذ كتلة else؟", "opts": ["دائمًا بعد انتهاء الحلقة حتى لو استخدمنا break", "فقط إذا انتهت الحلقة طبيعيًا دون تنفيذ break", "فقط إذا لم تنفذ الحلقة أي دورة", "فقط عند حدوث خطأ داخل الحلقة"], "ans": 1}, {"q": "ما ناتج: list(range(10, 2, -3))؟", "opts": ["[10, 7, 4]", "[10, 7, 4, 1]", "[10, 8, 6, 4]", "[]"], "ans": 0}, {"q": "ما ناتج: 5 < 10 == 10 > 3 في بايثون (Chained Comparison)؟", "opts": ["False", "True", "خطأ SyntaxError", "10"], "ans": 1}, {"q": "ما ناتج: print(10 - 4 // 2 * 3)؟", "opts": ["9", "4", "1", "6"], "ans": 1}, {"q": "ماذا يحدث عند تنفيذ: \"5\" * 3 + \"2\"؟", "opts": ["17", "\"152\"", "\"5552\"", "خطأ TypeError"], "ans": 2}, {"q": "ما قيمة المتغير total بعد:\ntotal = 0\nfor i in range(1, 6):\n    if i % 2 == 0: continue\n    total += i", "opts": ["15", "6", "9", "4"], "ans": 2}, {"q": "ما ناتج: not (False or (True and False))؟", "opts": ["True", "False", "None", "Error"], "ans": 0}, {"q": "أي دالة تحول النص \"  AI_Lab\\n\" إلى \"ai_lab\" في تعبير واحد؟", "opts": ["s.trim().lower()", "s.strip().lower()", "s.cut().small()", "s.clean().lower()"], "ans": 1}, {"q": "ما ناتج: f\"{3.14159:.2f}\"؟", "opts": ["\"3.141\"", "\"3.14\"", "\"3.15\"", "\"03.14\""], "ans": 1}, {"q": "ما ناتج: 10 % -3 في بايثون؟", "opts": ["1", "-2", "-1", "2"], "ans": 1}], "structures": [{"q": "ما ناتج الكود التالي؟\na = [1, 2]\nb = a\nb.append(3)\nprint(len(a))", "opts": ["2", "3", "خطأ", "1"], "ans": 1}, {"q": "ما الخطر البرمجي الشائع في تعريف دالة: def add(x, items=[]): items.append(x); return items؟", "opts": ["القائمة الافتراضية تُنشأ مرة واحدة وتُشارك بين كل الاستدعاءات اللاحقة", "لا يمكن تمرير قائمة كقيمة افتراضية ويحدث SyntaxError", "تُحذف القائمة بعد كل استدعاء", "ترجع None دائمًا"], "ans": 0}, {"q": "ما ناتج التقطيع: \"PYTHON\"[::-2]؟", "opts": ["\"NHY\"", "\"PTO\"", "\"NOHTYP\"", "\"NHT\""], "ans": 0}, {"q": "أي من التالي لا يمكن استخدامه كمفتاح (Key) داخل قاموس Dictionary؟", "opts": ["(1, 2)", "\"key\"", "[1, 2]", "42"], "ans": 2}, {"q": "ما ناتج: {1, 2, 3} & {2, 3, 4} في المجموعات (Sets)؟", "opts": ["{1, 2, 3, 4}", "{2, 3}", "{1, 4}", "خطأ TypeError"], "ans": 1}, {"q": "ما ناتج: d = {'a': 1}; print(d.get('b', 99), 'b' in d)؟", "opts": ["99 True", "99 False", "None False", "خطأ KeyError"], "ans": 1}, {"q": "ما الفرق الجوهري بين list.sort() و sorted(list)؟", "opts": ["sort() تعدل القائمة في مكانها وتُرجع None، بينما sorted() تُرجع قائمة جديدة مرتبة", "sorted() تعدل القائمة الأصلية وتُرجع None", "لا يوجد فرق بينهما", "sort() تعمل مع القواميس فقط"], "ans": 0}, {"q": "ما ناتج التعبير: [x*2 for x in range(4) if x % 2 != 0]؟", "opts": ["[0, 2, 4, 6]", "[2, 6]", "[1, 3]", "[0, 4]"], "ans": 1}, {"q": "كيف نفرّق بين صف (Tuple) بعنصر واحد ورقم داخل أقواس؟", "opts": ["t = (5,)", "t = (5)", "t = [5]", "t = {5}"], "ans": 0}, {"q": "عند فتح ملف JSON للكتابة بنص عربي عبر json.dump، ما المعامل الذي يمنع تحويل العربية إلى \\u0627؟", "opts": ["arabic=True", "ensure_ascii=False", "utf8=True", "raw_text=True"], "ans": 1}], "oop": [{"q": "ما الفرق بين متغير الصنف (Class Attribute) ومتغير الكائن (Instance Attribute)؟", "opts": ["متغير الصنف مشترك بين جميع الكائنات ما لم يُعاد إسناده داخل كائن محدد", "متغير الكائن مشترك بين كل الأصناف", "لا يمكن تعديل متغير الكائن", "متغير الصنف يُحذف بعد __init__"], "ans": 0}, {"q": "ما الفرق بين @staticmethod و @classmethod في بايثون؟", "opts": ["classmethod تستقبل الصنف cls كأول معامل، بينما staticmethod لا تستقبل self ولا cls", "staticmethod تستقبل self دائمًا", "classmethod لا يمكن استدعاؤها من الصنف مباشرة", "كلاهما متطابق تمامًا"], "ans": 0}, {"q": "لماذا يُفضَّل استخدام المولّدات (Generators) عند معالجة ملف بيانات ضخم بحجم 10GB؟", "opts": ["لأنها تقرأ عنصرًا واحدًا عند الطلب (Lazy Evaluation) ولا تحمّل الملف كاملًا في الذاكرة RAM", "لأنها تحذف نصف السطور تلقائيًا", "لأنها تعمل على بطاقة الشاشة فقط", "لأنها تحول الملف إلى SQL"], "ans": 0}, {"q": "ما الترتيب الصحيح لتنفيذ كتل try / except / else / finally عند عدم حدوث أي خطأ؟", "opts": ["try -> finally فقط", "try -> else -> finally", "try -> except -> finally", "try -> else فقط"], "ans": 1}, {"q": "ما الدالتان السحريتان اللتان تجعلان الكائن يعمل مع عبارة with (Context Manager)؟", "opts": ["__open__ و __close__", "__enter__ و __exit__", "__start__ و __stop__", "__in__ و __out__"], "ans": 1}, {"q": "ما فائدة functools.wraps عند كتابة مزخرف (Decorator) مخصص؟", "opts": ["تسريع الحلقة التكرارية", "الحفاظ على اسم الدالة الأصلية ووثائقها (__name__ و __doc__)", "منع تمرير المعاملات", "إلغاء الاستثناءات"], "ans": 1}, {"q": "ما وظيفة super() داخل الصنف الفرعي؟", "opts": ["حذف الصنف الأب", "استدعاء دوال الصنف الأب وفق ترتيب حل التوريث (MRO)", "تحويل الصنف إلى قاموس", "تسريع الذاكرة العشوائية"], "ans": 1}, {"q": "ما الفرق بين is و == في بايثون؟", "opts": ["is تتحقق من تطابق الهوية في الذاكرة (نفس الكائن)، بينما == تتحقق من تساوي القيمة", "is للمقارنة بين الأرقام فقط", "== أسرع دائمًا من is وتفحص الذاكرة", "لا يوجد أي فرق بينهما"], "ans": 0}], "data_sql": [{"q": "ما الترتيب المنطقي الصحيح لتنفيذ بنود استعلام SQL داخل محرك قاعدة البيانات؟", "opts": ["SELECT -> FROM -> WHERE -> GROUP BY", "FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY", "WHERE -> SELECT -> FROM -> ORDER BY", "ORDER BY -> GROUP BY -> SELECT -> FROM"], "ans": 1}, {"q": "ما الفرق الجوهري بين WHERE و HAVING في SQL؟", "opts": ["WHERE تصفّي الصفوف قبل التجميع، بينما HAVING تصفّي المجموعات بعد GROUP BY", "HAVING تصفّي الصفوف قبل FROM", "WHERE تُستخدم مع دوال التجميع SUM فقط", "كلاهما متطابقان تمامًا"], "ans": 0}, {"q": "في Pandas، ما الفرق بين df.loc[0:2] و df.iloc[0:2]؟", "opts": ["loc شاملة للنهاية وتعتمد على التسميات، بينما iloc تعتمد على المواقع العددية وتستثني النهاية", "iloc شاملة للنهاية و loc تستثنيها", "لا يوجد فرق بينهما", "loc للأعمدة فقط و iloc للصفوف فقط"], "ans": 0}, {"q": "لماذا تكون العمليات الشعاعية (Vectorization) في NumPy أسرع بكثير من حلقات for في بايثون؟", "opts": ["لأنها تنفذ على مصفوفات متجانسة في الذاكرة بلغة C دون عبء فحص الأنواع في كل دورة", "لأنها تتخطى نصف العناصر", "لأنها تستخدم الإنترنت", "لأنها تحول الأرقام إلى نصوص"], "ans": 0}, {"q": "في دوال النافذة SQL، ما الفرق بين RANK() و DENSE_RANK() عند وجود تعادل؟", "opts": ["RANK تترك فجوات في الترتيب بعد التعادل (1,1,3)، بينما DENSE_RANK لا تترك فجوات (1,1,2)", "DENSE_RANK تترك فجوات و RANK لا تترك", "كلاهما يعطي أرقامًا فريدة دائمًا مثل ROW_NUMBER", "تعملان مع النصوص فقط"], "ans": 0}, {"q": "لماذا يُحذَّر من تعديل شريحة من DataFrame دون .copy() (تحذير SettingWithCopyWarning)؟", "opts": ["لأن التعديل قد يقع على نسخة مؤقتة فلا ينعكس على الجدول الأصلي أو يعدله بشكل غير متوقع", "لأن Pandas يمنع تعديل الأرقام السالبة", "لأنها تحذف ملف CSV الأصلي", "لأنها تغير نوع العمود لنص"], "ans": 0}, {"q": "في NumPy، ماذا يحدث عند جمع مصفوفة شكلها (3, 1) مع مصفوفة شكلها (1, 4)؟", "opts": ["يحدث خطأ أبعاد دائمًا", "تتم عملية Broadcasting وينتج مصفوفة شكلها (3, 4)", "ينتج رقم واحد فقط", "ينتج مصفوفة شكلها (4, 1)"], "ans": 1}, {"q": "متى يفضّل تعويض القيم المفقودة بالوسيط (Median) بدلًا من المتوسط الحسابي (Mean)؟", "opts": ["عند وجود قيم شاذة (Outliers) أو توزيع شديد الالتواء", "عندما تكون البيانات نصية فقط", "عندما لا توجد أي قيم مفقودة", "عندما يكون عدد الصفوف زوجيًا"], "ans": 0}], "ml_math": [{"q": "ما سبب حدوث تسرب البيانات (Data Leakage) إذا طبّقت StandardScaler على كامل البيانات قبل تقسيم Train/Test؟", "opts": ["لأن المتوسط والانحراف المعياري لبيانات الاختبار يتسربان إلى التدريب مما يعطي تقييمًا متفائلًا ومضللًا", "لأن حجم الذاكرة يتضاعف", "لأن StandardScaler يحذف بيانات الاختبار", "لا يسبب أي مشكلة على الإطلاق"], "ans": 0}, {"q": "ما الفرق الجوهري بين التنظيم L1 (Lasso) و L2 (Ridge)؟", "opts": ["L1 يميل لتصفير أوزان الخصائص غير المهمة (اختيار خصائص)، بينما L2 يقلّص الأوزان دون تصفيرها عادةً", "L2 يصفر جميع الأوزان دائمًا", "L1 يزيد من الإفراط في التخصيص", "كلاهما يستخدم فقط في التصنيف غير الموجه"], "ans": 0}, {"q": "إذا كان معدل التعلم (Learning Rate) في الانحدار التدرجي كبيرًا جدًا، فما الظاهرة المتوقعة؟", "opts": ["تتذبذب دالة الخسارة أو تتباعد (Diverge) بدلًا من التقارب للحد الأدنى", "يصل النموذج للحل الأمثل في خطوة واحدة دائمًا", "يتوقف حساب المشتقة", "تنخفض دقة البيانات إلى صفر قبل البدء"], "ans": 0}, {"q": "في نموذج كشف احتيال بنكي (نسبة الاحتيال 0.5% فقط)، حقق نموذج دقة Accuracy = 99.5% بتوقع «لا احتيال» دائمًا. ما المقياس الأنسب لكشف هذا الخلل؟", "opts": ["Accuracy وحدها كافية", "Recall و Precision و PR-AUC لفئة الاحتيال", "R-Squared", "Mean Squared Error"], "ans": 1}, {"q": "ما الفرق الجوهري بين Bagging (مثل Random Forest) و Boosting (مثل XGBoost)؟", "opts": ["Bagging يبني أشجارًا متوازية ومستقلة لتقليل التباين، بينما Boosting يبنيها تسلسليًا لتصحيح أخطاء السابقة وتقليل التحيز", "Boosting يبني الأشجار بشكل عشوائي مستقل", "Bagging لا يستخدم عينات عشوائية", "كلاهما خوارزمية خطية"], "ans": 0}, {"q": "لماذا نستخدم StratifiedKFold بدلًا من KFold العادي في مهام التصنيف غير المتوازن؟", "opts": ["للحفاظ على نفس نسبة الفئات داخل كل طيّة (Fold) في التدريب والتحقق", "لتقليل عدد الصفوف إلى النصف", "لإلغاء الحاجة لبيانات الاختبار", "لتسريع رسم المخططات"], "ans": 0}, {"q": "ما دور قاعدة السلسلة (Chain Rule) في تدريب الشبكات العصبية؟", "opts": ["تشفير البيانات", "حساب مشتقة دالة الخسارة بالنسبة لكل وزن عبر الطبقات المتتالية أثناء Backpropagation", "توليد أرقام عشوائية", "ترتيب الصفوف أبجديًا"], "ans": 1}, {"q": "في خوارزمية KNN، ماذا يحدث غالبًا عند اختيار K = 1؟", "opts": ["تحيز مرتفع جدًا (Underfitting)", "تباين مرتفع وحساسية شديدة للضوضاء (Overfitting)", "ثبات التنبؤ لجميع النقاط", "عدم الحاجة لحساب المسافات"], "ans": 1}], "dl_ai": [{"q": "لماذا نقسم ناتج الضرب النقطي (Q·Kᵀ) على √d_k في آلية Scaled Dot-Product Attention؟", "opts": ["لمنع تضخم القيم قبل دالة Softmax مما يسبب تلاشي التدرجات (Vanishing Gradients)", "لتقليل عدد الكلمات إلى النصف", "لتحويل المصفوفة إلى أعداد صحيحة", "لإلغاء الحاجة للترميز الموضعي"], "ans": 0}, {"q": "في PyTorch، لماذا نستدعي optimizer.zero_grad() في بداية كل خطوة تدريب؟", "opts": ["لأن PyTorch يراكم التدرجات (Accumulates Gradients) افتراضيًا بدلًا من تصفيرها", "لحذف أوزان النموذج وإعادة التهيئة", "لنقل النموذج من GPU إلى CPU", "لإيقاف دالة الخسارة"], "ans": 0}, {"q": "لماذا نضع النموذج في وضع model.eval() مع torch.no_grad() أثناء الاستدلال (Inference)؟", "opts": ["لتعطيل سلوك التدريب في Dropout/BatchNorm وتوفير الذاكرة بمنع بناء رسم التدرجات", "لزيادة معدل التعلم أثناء الاختبار", "لإعادة تدريب الطبقة الأخيرة", "لضغط ملفات الصور"], "ans": 0}, {"q": "في أنظمة RAG، ما الفائدة العملية من إضافة مرحلة Reranker بعد الاسترجاع الشعاعي الأولي؟", "opts": ["إعادة ترتيب أفضل المقاطع المرشحة بدقة دلالية أعلى (Cross-Encoder) قبل تمريرها للـ LLM", "زيادة طول النص العشوائي", "إلغاء الحاجة لقاعدة البيانات الشعاعية", "تقليل جودة الإجابة لتوفير الوقت"], "ans": 0}, {"q": "كيف تقلل تقنية QLoRA استهلاك ذاكرة GPU بشكل كبير مقارنة بالضبط الدقيق الكامل؟", "opts": ["بتكميم أوزان النموذج الأساسي إلى 4-bit (NF4) وتدريب محولات LoRA صغيرة فقط بدقة أعلى", "بحذف 90% من طبقات المحول", "بتشغيل النموذج بدون Tokenizer", "باستبدال المحول بشجرة قرار"], "ans": 0}, {"q": "في FastAPI، ما المشكلة إذا استدعيت دالة ثقيلة متزامنة (Blocking CPU/IO) داخل مسار async def؟", "opts": ["ستحجب حلقة الأحداث (Event Loop) وتبطئ معالجة بقية الطلبات المتزامنة", "ستعمل أسرع بمرتين تلقائيًا", "سيقوم FastAPI بحذف المسار", "لا يوجد أي تأثير على الأداء"], "ans": 0}, {"q": "في Dockerfile، لماذا نضع COPY requirements.txt و RUN pip install قبل COPY . .؟", "opts": ["للاستفادة من ذاكرة التخزين المؤقت للطبقات (Layer Caching) فلا يُعاد تثبيت المكتبات مع كل تعديل بالكود", "لأن Docker يمنع نسخ الكود أولًا", "لتصغير حجم بايثون إلى الصفر", "لإلغاء الحاجة لملف requirements.txt"], "ans": 0}, {"q": "ما الفرق الجوهري بين معمارية Encoder-only (مثل BERT) و Decoder-only (مثل GPT)؟", "opts": ["BERT يستخدم انتباهًا ثنائي الاتجاه للفهم والتصنيف، بينما GPT يستخدم انتباهًا سببيًا (Causal) لتوليد النص التالي", "GPT لا يستخدم آلية الانتباه", "BERT مخصص لتوليد الفيديو فقط", "لا يوجد فرق معماري بينهما"], "ans": 0}]}, "topic_banks_en": {"basics": [{"q": "What is the result of 2 ** 3 ** 2 in Python (right-to-left exponentiation)?", "opts": ["64", "512", "36", "12"], "ans": 1}, {"q": "What does (\"\" or 0 or \"Python\" or 100) evaluate to?", "opts": ["True", "False", "\"Python\"", "100"], "ans": 2}, {"q": "In a Python for...else loop, when does the else block execute?", "opts": ["Always after the loop, even after break", "Only if the loop finishes normally without hitting break", "Only if the loop runs zero times", "Only when an exception occurs"], "ans": 1}, {"q": "What is list(range(10, 2, -3))?", "opts": ["[10, 7, 4]", "[10, 7, 4, 1]", "[10, 8, 6, 4]", "[]"], "ans": 0}, {"q": "What does the chained comparison (5 < 10 == 10 > 3) evaluate to?", "opts": ["False", "True", "SyntaxError", "10"], "ans": 1}, {"q": "What is the output of print(10 - 4 // 2 * 3)?", "opts": ["9", "4", "1", "6"], "ans": 1}, {"q": "What is the result of \"5\" * 3 + \"2\"?", "opts": ["17", "\"152\"", "\"5552\"", "TypeError"], "ans": 2}, {"q": "What is total after:\ntotal = 0\nfor i in range(1, 6):\n    if i % 2 == 0: continue\n    total += i", "opts": ["15", "6", "9", "4"], "ans": 2}, {"q": "What does not (False or (True and False)) evaluate to?", "opts": ["True", "False", "None", "Error"], "ans": 0}, {"q": "Which expression turns \"  AI_Lab\\n\" into \"ai_lab\"?", "opts": ["s.trim().lower()", "s.strip().lower()", "s.cut().small()", "s.clean().lower()"], "ans": 1}], "structures": [{"q": "What is printed by:\na = [1, 2]\nb = a\nb.append(3)\nprint(len(a))", "opts": ["2", "3", "Error", "1"], "ans": 1}, {"q": "Why is def add(x, items=[]): items.append(x); return items a classic Python bug?", "opts": ["The default list is created once and shared across all subsequent calls", "Lists cannot be default arguments", "The list is deleted after each call", "It always returns None"], "ans": 0}, {"q": "What is the result of \"PYTHON\"[::-2]?", "opts": ["\"NHY\"", "\"PTO\"", "\"NOHTYP\"", "\"NHT\""], "ans": 0}, {"q": "Which object CANNOT be used as a dictionary key?", "opts": ["(1, 2)", "\"key\"", "[1, 2]", "42"], "ans": 2}, {"q": "What is the set intersection {1, 2, 3} & {2, 3, 4}?", "opts": ["{1, 2, 3, 4}", "{2, 3}", "{1, 4}", "TypeError"], "ans": 1}, {"q": "What is the difference between list.sort() and sorted(list)?", "opts": ["sort() mutates in place and returns None; sorted() returns a new sorted list", "sorted() mutates in place and returns None", "They are identical", "sort() only works on dicts"], "ans": 0}, {"q": "What is [x*2 for x in range(4) if x % 2 != 0]?", "opts": ["[0, 2, 4, 6]", "[2, 6]", "[1, 3]", "[0, 4]"], "ans": 1}, {"q": "How do you create a single-element tuple in Python?", "opts": ["t = (5,)", "t = (5)", "t = [5]", "t = {5}"], "ans": 0}], "oop": [{"q": "What is the difference between @staticmethod and @classmethod?", "opts": ["classmethod receives the class (cls) as first arg; staticmethod receives neither self nor cls", "staticmethod always receives self", "classmethod cannot be called on the class", "They are identical"], "ans": 0}, {"q": "Why are Generators preferred when processing a 10GB file?", "opts": ["They yield items lazily one at a time without loading the full file into RAM", "They skip half the lines", "They run on GPUs only", "They convert files to SQL"], "ans": 0}, {"q": "What is the execution order of try / except / else / finally when NO error occurs?", "opts": ["try -> finally only", "try -> else -> finally", "try -> except -> finally", "try -> else only"], "ans": 1}, {"q": "Which two dunder methods implement the Context Manager protocol (with)?", "opts": ["__open__ and __close__", "__enter__ and __exit__", "__start__ and __stop__", "__in__ and __out__"], "ans": 1}, {"q": "What is the difference between is and == in Python?", "opts": ["is checks object identity in memory; == checks value equality", "is only compares integers", "== checks memory identity", "No difference"], "ans": 0}, {"q": "Why use functools.wraps when writing a custom decorator?", "opts": ["Speeds up loops", "Preserves the wrapped function's __name__ and __doc__ metadata", "Blocks arguments", "Suppresses exceptions"], "ans": 1}], "data_sql": [{"q": "What is the logical execution order of SQL clauses?", "opts": ["SELECT -> FROM -> WHERE -> GROUP BY", "FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY", "WHERE -> SELECT -> FROM -> ORDER BY", "ORDER BY -> GROUP BY -> SELECT -> FROM"], "ans": 1}, {"q": "What is the key difference between WHERE and HAVING in SQL?", "opts": ["WHERE filters rows before grouping; HAVING filters groups after GROUP BY", "HAVING runs before FROM", "WHERE only works with SUM()", "They are identical"], "ans": 0}, {"q": "In Pandas, how do df.loc[0:2] and df.iloc[0:2] differ?", "opts": ["loc is label-based and inclusive of the stop bound; iloc is integer-position based and exclusive of stop", "iloc is inclusive and loc is exclusive", "No difference", "loc is columns only"], "ans": 0}, {"q": "Why is NumPy vectorization much faster than Python for-loops?", "opts": ["Operations run in compiled C over contiguous typed arrays without per-iteration Python overhead", "It skips half the elements", "It uses cloud servers", "It converts numbers to strings"], "ans": 0}, {"q": "In SQL Window Functions, how do RANK() and DENSE_RANK() differ on ties?", "opts": ["RANK leaves gaps after ties (1,1,3); DENSE_RANK leaves no gaps (1,1,2)", "DENSE_RANK leaves gaps and RANK does not", "Both behave like ROW_NUMBER()", "Only work on strings"], "ans": 0}, {"q": "In NumPy, what happens when adding arrays of shape (3, 1) and (1, 4)?", "opts": ["Always raises a shape error", "Broadcasting produces a (3, 4) array", "Returns a single scalar", "Returns a (4, 1) array"], "ans": 1}], "ml_math": [{"q": "Why does fitting StandardScaler on the full dataset before train/test split cause Data Leakage?", "opts": ["Test set mean and variance leak into training, yielding overly optimistic evaluation", "It doubles disk size", "It deletes test rows", "It causes no issue"], "ans": 0}, {"q": "How do L1 (Lasso) and L2 (Ridge) regularization differ?", "opts": ["L1 drives less important feature weights to zero (sparsity); L2 shrinks weights smoothly without zeroing them", "L2 always zeros all weights", "L1 increases overfitting", "Both are unsupervised only"], "ans": 0}, {"q": "What happens in Gradient Descent if the learning rate is too large?", "opts": ["Loss oscillates or diverges instead of converging to a minimum", "It always converges in 1 step", "Gradients become zero immediately", "Accuracy drops before training"], "ans": 0}, {"q": "For a 0.5% fraud dataset, a dummy classifier gets 99.5% Accuracy. Which metrics expose this?", "opts": ["Accuracy alone", "Recall, Precision, and PR-AUC on the fraud class", "R-Squared", "MSE"], "ans": 1}, {"q": "What is the core difference between Bagging (Random Forest) and Boosting (XGBoost)?", "opts": ["Bagging trains independent trees in parallel to cut variance; Boosting trains trees sequentially to fix prior errors and cut bias", "Boosting trains independent random trees", "Bagging never samples data", "Both are linear models"], "ans": 0}, {"q": "Why use StratifiedKFold instead of plain KFold on imbalanced classification?", "opts": ["Preserves the original class proportions in every train/validation fold", "Cuts rows in half", "Removes the need for a test set", "Speeds up plotting"], "ans": 0}], "dl_ai": [{"q": "Why divide Q·Kᵀ by √d_k in Scaled Dot-Product Attention?", "opts": ["Prevents large dot-product magnitudes from pushing Softmax into tiny-gradient saturation regions", "Cuts sequence length in half", "Converts floats to ints", "Removes positional encoding"], "ans": 0}, {"q": "In PyTorch, why call optimizer.zero_grad() at the start of each training step?", "opts": ["PyTorch accumulates gradients by default rather than overwriting them", "It resets model weights", "It moves tensors to CPU", "It disables loss computation"], "ans": 0}, {"q": "Why use model.eval() together with torch.no_grad() during inference?", "opts": ["Disables training behavior in Dropout/BatchNorm and saves memory by skipping gradient graphs", "Increases learning rate", "Retrains the final layer", "Compresses images"], "ans": 0}, {"q": "In RAG systems, what is the practical benefit of adding a Cross-Encoder Reranker?", "opts": ["Re-scores retrieved candidate chunks with higher semantic precision before passing context to the LLM", "Adds random tokens", "Eliminates vector search", "Reduces answer quality"], "ans": 0}, {"q": "How does QLoRA dramatically reduce GPU memory during LLM fine-tuning?", "opts": ["Quantizes base weights to 4-bit (NF4) and trains small LoRA adapter matrices in higher precision", "Deletes 90% of Transformer layers", "Removes the tokenizer", "Replaces Transformers with trees"], "ans": 0}, {"q": "In a Dockerfile, why place COPY requirements.txt & RUN pip install before COPY . .?", "opts": ["Leverages Docker layer caching so dependencies aren't reinstalled on every code change", "Docker forbids copying code first", "Shrinks Python to 0 MB", "Removes requirements.txt"], "ans": 0}]}, "motivations": {"sec_pass_ar": ["إنجاز رائع يا {name}! كل قسم تتقنه يقرّبك خطوة ثابتة نحو احتراف الذكاء الاصطناعي.", "أداء متميز يا {name}! الالتزام اليومي الصغير يصنع الفارق الكبير في مسيرتك التقنية.", "ممتاز يا {name}! فتحت الآن القسم التالي — حافظ على هذا الزخم الجميل.", "تقدّم لافت يا {name}! فهمك المتدرج هو الأساس الحقيقي لبناء أنظمة ذكية احترافية."], "sec_pass_en": ["Awesome work, {name}! Every section you master brings you closer to AI engineering mastery.", "Outstanding performance, {name}! Consistent daily steps build extraordinary technical skill.", "Well done, {name}! The next section is now unlocked — keep this great momentum going."], "part_pass_ar": ["إنجاز استثنائي يا {name}! اجتزت الاختبار الشامل (40 سؤالًا) وأتممت الجزء {pid} كاملًا من الأكاديمية!", "عمل بطولي يا {name}! إتمام الجزء {pid} بنجاح يثبت جاهزيتك للانتقال إلى المستوى الأعلى.", "مبارك لك هذا المعلم المهم يا {name}! لقد فتحت الجزء التالي في رحلتك نحو احتراف AI."], "part_pass_en": ["Extraordinary achievement, {name}! You passed the 40-question comprehensive exam and completed Part {pid}!", "Heroic milestone, {name}! Completing Part {pid} proves you're ready for the next level."], "retry_ar": ["لا بأس يا {name}، التعلم الحقيقي يبدأ من المحاولة! تحتاج إلى {pass_score} من {total} للنجاح، وتبقى لك {left} محاولة اليوم — راجع الشرائح ثم أعد المحاولة بثقة.", "قريب جدًا يا {name}! تبقى لك {left} محاولة اليوم لتحقيق {pass_score} من {total}. خذ دقيقتين لمراجعة الدرس وعد بقوة."], "retry_en": ["Keep going, {name}! You need {pass_score}/{total} to pass and have {left} attempt left today — review the slides and try again!", "So close, {name}! You still have {left} attempt left today to reach {pass_score}/{total}. Review the lesson and come back stronger."], "lock_ar": ["لا تقلق يا {name}، استنفدت محاولتيك اليوم لهذا الاختبار. تم قفل الاختبارات والدروس القادمة لمدة 24 ساعة لتمنح نفسك وقتًا للمراجعة، وتبقى شرائح هذا الدرس والدروس السابقة مفتوحة لك!"], "lock_en": ["Don't worry, {name} — you've used both daily attempts. Quizzes and upcoming lessons are locked for 24 hours so you can review, while this lesson and all previous lessons remain open!"]}};

// ============================================================================
// محرك التطبيق الأوفلاين للموبايل (LocalStorage Engine - بدون خادم بايثون)
// ============================================================================
const STORE_KEY = "pyai_academy_mobile_db_v1";

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { users: [], sessions: {}, quiz_sessions: {}, nextUid: 1 };
}

function saveStore(db) {
  localStorage.setItem(STORE_KEY, JSON.stringify(db));
}

function simpleHash(str) {
  let h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

function randHex(len = 24) {
  let out = "";
  for (let i = 0; i < len; i++) out += Math.floor(Math.random() * 16).toString(16);
  return out;
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function nowIso() {
  return new Date().toISOString().slice(0, 19);
}

function parseWeeklyHours(lbl) {
  return { "5 ساعات": 5, "8 ساعات": 8, "10–12 ساعة": 11, "15–20 ساعة": 17.5 }[lbl] || 8;
}

function getPartBankKey(pid) {
  if (pid === 1) return "basics";
  if (pid === 2) return "structures";
  if (pid === 3) return "oop";
  if (pid === 4 || pid === 5) return "data_sql";
  if (pid >= 6 && pid <= 8) return "ml_math";
  return "dl_ai";
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getSlidesLocal(pid, sid, lang) {
  const key = `${pid}_${sid}`;
  if (lang === "en") {
    if (APP_DATA.curated_slides_en[key]) return APP_DATA.curated_slides_en[key];
    const pe = APP_DATA.curriculum_en[String(pid)];
    const secT = pe.sections[sid - 1];
    const hrs = APP_DATA.curriculum[pid - 1].sections[sid - 1].hours;
    return [
      { title: `Introduction to: ${secT}`, badge: "Slide 1 of 4", body: `Part of '${pe.title}' (${pe.subtitle}) — est. ${hrs}h.`, points: [`Core concepts of: ${secT}.`, "Connecting theory to clean Python code.", "Preparing for the 10-question, 10-minute quiz."], code: `# Part ${pid} - Section ${sid}\nprint("Practicing: ${secT}")`, tip: "Try running every concept in Python to build muscle memory." },
      { title: "Core Principles & Best Practices", badge: "Slide 2 of 4", body: `Applying '${secT}' cleanly requires structured design and edge-case testing.`, points: ["Break problems into small testable steps.", "Always validate inputs and outputs.", "Focus on understanding why code works."], code: `steps = ["Understand", "Design", "Code", "Test"]\nfor i, s in enumerate(steps, 1):\n    print(i, s)`, tip: "Progressive mastery from easy to advanced builds lasting confidence." },
      { title: "Common Pitfalls & Edge Cases", badge: "Slide 3 of 4", body: "Knowing frequent mistakes prepares you for tricky quiz questions.", points: ["Check data types and empty values.", "Read error tracebacks carefully.", "Review slides before your second attempt."], code: `data = [10, 20, 30]\nif data:\n    print(f"Avg = {sum(data)/len(data):.2f}")`, tip: "Trace outputs mentally before clicking Start Quiz." },
      { title: "Summary & Ready for Quiz", badge: "Slide 4 of 4", body: `You finished '${secT}'. Remember the quiz rules:`, points: ["10 minutes only at the top — AI tools are strictly prohibited.", "10 randomized multiple-choice questions; pass score is 8/10.", "2 attempts/day; failing both locks quizzes & upcoming lessons for 24h while review slides stay open."], code: `print("Good luck!")`, tip: "Complete all 8 sections to unlock the 40-question Part Exam." },
    ];
  }
  if (APP_DATA.curated_slides[key]) return APP_DATA.curated_slides[key];
  const part = APP_DATA.curriculum[pid - 1];
  const sec = part.sections[sid - 1];
  return [
    { title: `مقدمة في: ${sec.title}`, badge: "الشريحة 1 من 4", body: `يندرج هذا القسم ضمن «${part.title}» (${part.subtitle}) بمدة تقديرية ${sec.hours} ساعة.`, points: [`التركيز على المفاهيم الجوهرية في: ${sec.title}.`, "ربط المفهوم النظري بتطبيق برمجي واضح بلغة بايثون.", "الاستعداد لاختبار القسم المكون من 10 أسئلة خلال 10 دقائق."], code: `# الجزء ${pid} - القسم ${sid}\nprint("جاري تطبيق: ${sec.title}")`, tip: "جرّب كتابة الأمثلة بيدك لترسيخ الفهم." },
    { title: "المبادئ الأساسية وأفضل الممارسات", badge: "الشريحة 2 من 4", body: `تطبيق «${sec.title}» في مشاريع حقيقية يتطلب كودًا منظمًا واختبارًا للحالات الحدية.`, points: ["قسّم المشكلة إلى خطوات صغيرة قابلة للاختبار.", "تحقق دائمًا من المدخلات والمخرجات المتوقعة.", "ركّز على الفهم العميق بدل الحفظ."], code: `steps = ["فهم", "تصميم", "تطبيق", "اختبار"]\nfor i, s in enumerate(steps, 1):\n    print(i, s)`, tip: "التدرج من السهل للصعب يضمن ثبات المعلومة." },
    { title: "أخطاء شائعة وحالات حدّية", badge: "الشريحة 3 من 4", body: "معرفة الأخطاء المتكررة تختصر وقت التصحيح وتجهزك لأسئلة الاختبار.", points: ["تحقق من أنواع البيانات والقيم الفارغة.", "اقرأ رسائل الخطأ بدقة.", "راجع الشرائح قبل المحاولة الثانية."], code: `data = [10, 20, 30]\nif data:\n    print(f"المتوسط = {sum(data)/len(data):.2f}")`, tip: "تتبّع الناتج ذهنيًا قبل بدء الاختبار." },
    { title: "ملخص القسم والانتقال للاختبار", badge: "الشريحة 4 من 4", body: `أتممت شرائح «${sec.title}». تذكّر قواعد التقييم:`, points: ["الوقت في الأعلى 10 دقائق فقط وممنوع استخدام أدوات الذكاء الاصطناعي.", "10 أسئلة بإجابات موزّعة عشوائيًا والنجاح من 8/10.", "محاولتان يوميًا وعند استنفادهما يُقفل الاختبار والدروس القادمة 24 ساعة مع بقاء مراجعة الدرس مفتوحة."], code: `print("بالتوفيق في اختبار القسم")`, tip: "أكمل الأقسام الـ 8 لفتح الاختبار الشامل من 40 سؤالًا." },
  ];
}

function getSectionQuestionsLocal(pid, sid, lang) {
  const key = `${pid}_${sid}`;
  const isEn = (lang === "en");
  const curated = isEn ? APP_DATA.curated_quizzes_en : APP_DATA.curated_quizzes;
  if (curated[key]) return curated[key];

  const banks = isEn ? APP_DATA.topic_banks_en : APP_DATA.topic_banks;
  const pkey = getPartBankKey(pid);
  let pool = banks[pkey].slice();
  Object.keys(banks).forEach(k => { if (k !== pkey) pool = pool.concat(banks[k]); });
  const selected = shuffleArr(pool).slice(0, 9);
  const pt = isEn ? APP_DATA.curriculum_en[String(pid)].title : APP_DATA.curriculum[pid - 1].title;
  const st = isEn ? APP_DATA.curriculum_en[String(pid)].sections[sid - 1] : APP_DATA.curriculum[pid - 1].sections[sid - 1].title;
  const customQ = isEn
    ? { q: `Within '${pt}', which engineering practice is best for '${st}'?`, opts: ["Skip validation and edge tests", `Apply ${st} with modular, testable code and verified outputs`, "Copy-paste without checking performance", "Ignore runtime exceptions"], ans: 1 }
    : { q: `ضمن «${pt}»، أي نهج هندسي يُعد الأدق عند تطبيق «${st}» في مشروع حقيقي؟`, opts: ["تخطي التحقق من المدخلات والحالات الحدية", `تطبيق مبادئ ${st} بكود معياري قابل للاختبار والتحقق من النتائج`, "النسخ دون فهم أثره على الأداء", "تجاهل رسائل الخطأ عند التشغيل"], ans: 1 };
  return [customQ].concat(selected);
}

function getPartExamQuestionsLocal(pid, lang) {
  const isEn = (lang === "en");
  const banks = isEn ? APP_DATA.topic_banks_en : APP_DATA.topic_banks;
  const curated = isEn ? APP_DATA.curated_quizzes_en : APP_DATA.curated_quizzes;
  const secs = isEn ? APP_DATA.curriculum_en[String(pid)].sections : APP_DATA.curriculum[pid - 1].sections.map(s => s.title);
  const qs = [];
  const seen = new Set();

  secs.forEach((secT, idx) => {
    const qObj = isEn
      ? { q: `[Section ${idx + 1}] For '${secT}', which standard best guarantees reliable software?`, opts: ["Structured, tested implementation covering normal & edge cases", "Running one example without edge tests", "Ignoring warnings if it doesn't crash", "Skipping analysis"], ans: 0 }
      : { q: `[القسم ${idx + 1}] في محور «${secT}»، ما المعيار الأصح لضمان موثوقية الحل؟`, opts: ["بناء حل منظم ومختبر على الحالات الطبيعية والحدية", "تشغيل مثال واحد دون اختبار الحالات الاستثنائية", "تجاهل التحذيرات طالما لم يتوقف البرنامج", "تخطي التحليل"], ans: 0 };
    qs.push(qObj);
    seen.add(qObj.q);
  });

  const pkey = getPartBankKey(pid);
  let pools = [];
  if (pid === 1) pools = pools.concat(curated["1_1"] || [], curated["1_2"] || []);
  pools = pools.concat(banks[pkey] || []);
  Object.keys(banks).forEach(k => { if (k !== pkey) pools = pools.concat(banks[k]); });

  for (const q of pools) {
    if (qs.length >= 40) break;
    if (!seen.has(q.q)) { qs.push(q); seen.add(q.q); }
  }
  let n = 1;
  while (qs.length < 40) {
    const base = pools[(n - 1) % pools.length];
    qs.push({ q: isEn ? `(Review #${n}) ${base.q}` : `(مراجعة متقدمة #${n}) ${base.q}`, opts: base.opts, ans: base.ans });
    n++;
  }
  return qs.slice(0, 40);
}

function getLockoutLocal(user) {
  if (!user.lockout || !user.lockout.locked_until) return { locked: false, locked_until: null, remaining_seconds: 0, reason: "" };
  const diff = Math.floor((new Date(user.lockout.locked_until).getTime() - Date.now()) / 1000);
  if (diff <= 0) {
    user.lockout = null;
    return { locked: false, locked_until: null, remaining_seconds: 0, reason: "" };
  }
  return { locked: true, locked_until: user.lockout.locked_until, remaining_seconds: diff, reason: user.lockout.reason || "" };
}

function computeRankLocal(cp, cs, lang) {
  if (lang === "en") {
    if (cp >= 16) return "AI Master Engineer";
    if (cp >= 12) return "LLM & AI Agents Engineer";
    if (cp >= 8) return "Deep Learning Engineer";
    if (cp >= 5) return "ML & Data Engineer";
    if (cp >= 2) return "Advanced Python Developer";
    if (cs >= 1) return "Rising Python Programmer";
    return "New Academy Explorer";
  }
  if (cp >= 16) return "خبير ذكاء اصطناعي متكامل (AI Master)";
  if (cp >= 12) return "مهندس نماذج لغوية ووكلاء أذكياء";
  if (cp >= 8) return "مهندس تعلم عميق وشبكات عصبية";
  if (cp >= 5) return "مهندس تعلم آلة وبيانات";
  if (cp >= 2) return "مطوّر بايثون متقدم";
  if (cs >= 1) return "مبرمج بايثون صاعد";
  return "مستكشف جديد في الأكاديمية";
}

function buildStateLocal(user, demo, lang) {
  const lockout = getLockoutLocal(user);
  const secMap = user.section_progress || {};
  const examMap = user.part_exam_progress || {};
  const hasSurvey = !!(user.weekly_hours && user.python_level && user.career_goal);
  const today = todayStr();

  let totalSecs = 0, compSecs = 0, compParts = 0, totalHrs = 0, compHrs = 0;
  const partsOut = [];
  let prevPartPassed = true;

  APP_DATA.curriculum.forEach(part => {
    const pid = part.id;
    const enP = APP_DATA.curriculum_en[String(pid)];
    const partUnlocked = !!(demo || pid === 1 || prevPartPassed);
    const pe = examMap[pid] || {};
    const pePassed = !!pe.passed;
    const peAtt = (pe.last_attempt_date === today) ? (pe.attempts_today || 0) : 0;

    const secsOut = [];
    let partCompSecs = 0;
    let prevSecPassed = true;

    part.sections.forEach(sec => {
      const sid = sec.id;
      totalSecs++;
      totalHrs += sec.hours;
      const sp = secMap[`${pid}_${sid}`] || {};
      const passed = !!sp.passed;
      const att = (sp.last_attempt_date === today) ? (sp.attempts_today || 0) : 0;
      const totalSlides = getSlidesLocal(pid, sid, lang).length;
      const viewed = Math.min(sp.slides_viewed || 0, totalSlides);
      const secPct = passed ? 100 : (viewed > 0 ? Math.min(50, Math.round((viewed / totalSlides) * 50)) : 0);
      const unlocked = !!(demo || (partUnlocked && (sid === 1 || prevSecPassed)));
      if (passed) { compSecs++; partCompSecs++; compHrs += sec.hours; }

      secsOut.push({
        id: sid,
        title: (lang === "en") ? enP.sections[sid - 1] : sec.title,
        hours: sec.hours,
        passed, unlocked, progress_pct: secPct,
        slides_viewed: viewed, total_slides: totalSlides,
        best_score: sp.best_score || 0,
        attempts_today: att, attempts_left: Math.max(0, 2 - att),
      });
      prevSecPassed = passed;
    });

    const all8 = (partCompSecs === 8);
    const examUnlocked = !!(demo || (partUnlocked && all8));
    if (pePassed) compParts++;
    const partPct = Math.round(((partCompSecs + (pePassed ? 1 : 0)) / 9) * 100);
    const isPriority = !!(hasSurvey && part.tracks.includes(user.career_goal));
    const estWeeks = hasSurvey ? +(part.hours / user.weekly_hours_num).toFixed(1) : null;

    partsOut.push({
      id: pid,
      title: (lang === "en") ? enP.title : part.title,
      subtitle: (lang === "en") ? enP.subtitle : part.subtitle,
      level: (lang === "en") ? enP.level : part.level,
      hours: part.hours, est_weeks: estWeeks, is_priority: isPriority,
      unlocked: partUnlocked, progress_pct: partPct, completed_sections: partCompSecs,
      all_sections_passed: all8, exam_unlocked: examUnlocked, exam_passed: pePassed,
      exam_best_score: pe.best_score || 0, exam_attempts_today: peAtt, exam_attempts_left: Math.max(0, 2 - peAtt),
      sections: secsOut,
    });
    prevPartPassed = pePassed;
  });

  const overallPct = +(((compSecs + compParts) / (totalSecs + 16)) * 100).toFixed(1);
  let roadmap = null;
  if (hasSurvey) {
    const tw = +(totalHrs / user.weekly_hours_num).toFixed(1);
    const tm = +(tw / 4.3).toFixed(1);
    const advMap = (lang === "en")
      ? { "مبتدئ تمامًا": "Start sequentially from Part 1 at a steady pace.", "أعرف الأساسيات وأكتب برامج بسيطة": "Breeze through Parts 1–2 before diving into OOP and Data Analysis.", "متوسط وأستخدم Python في المشاريع": "Early quizzes are a quick refresher; focus on Math, ML & Modern AI." }
      : { "مبتدئ تمامًا": "ابدأ بالترتيب من الجزء 1 وبوتيرة هادئة مع تطبيق كل شريحة بيدك.", "أعرف الأساسيات وأكتب برامج بسيطة": "ستنجز الجزأين 1 و2 بسرعة كمراجعة مركّزة، ثم ينطلق التحدي من OOP وتحليل البيانات.", "متوسط وأستخدم Python في المشاريع": "اختبارات الأجزاء الأولى مراجعة سريعة لك، وتركيزك الأكبر سيكون على الرياضيات وML والنماذج الحديثة." };
    roadmap = { total_hours: +totalHrs.toFixed(1), total_weeks: tw, total_months: tm, level_advice: advMap[user.python_level] || "" };
  }

  return {
    authenticated: true,
    user: {
      id: user.id, username: user.username, full_name: user.full_name, bio: user.bio || "",
      avatar_data: user.avatar_data || "", theme: user.theme || "light", lang: user.lang || "ar",
      password_hint: user.password_hint || "", weekly_hours: user.weekly_hours, weekly_hours_num: user.weekly_hours_num,
      python_level: user.python_level, career_goal: user.career_goal, xp: user.xp || 0, created_at: user.created_at,
    },
    has_survey: hasSurvey, roadmap, lockout,
    stats: {
      overall_pct: overallPct, completed_sections: compSecs, total_sections: totalSecs,
      completed_parts: compParts, total_parts: 16, completed_hours: +compHrs.toFixed(1),
      total_hours: +totalHrs.toFixed(1), xp: user.xp || 0,
      rank_title: computeRankLocal(compParts, compSecs, lang),
    },
    parts: partsOut,
  };
}

function buildAnalyticsLocal(user, lang) {
  const isEn = (lang === "en");
  const uname = user.full_name;
  const targetW = user.weekly_hours_num || 8;
  const targetM = +(targetW * 4.3).toFixed(1);
  const logs = user.activity_log || [];
  const wMap = {}, mMap = {};

  logs.forEach(ev => {
    const dt = new Date(ev.created_at);
    const dayKey = ev.created_at.slice(0, 10);
    const dayIdx = (dt.getDay() + 6) % 7;
    const ws = new Date(dt.getTime() - dayIdx * 86400000);
    const we = new Date(ws.getTime() + 6 * 86400000);
    const pad = n => String(n).padStart(2, "0");
    const wKey = `${ws.getFullYear()}-${pad(ws.getMonth() + 1)}-${pad(ws.getDate())}`;
    const wLbl = `${ws.getFullYear()}/${pad(ws.getMonth() + 1)}/${pad(ws.getDate())} – ${pad(we.getMonth() + 1)}/${pad(we.getDate())}`;
    const mKey = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;

    [[wMap, wKey, wLbl], [mMap, mKey, mKey]].forEach(([bm, k, lbl]) => {
      if (!bm[k]) bm[k] = { key: k, label: lbl, hours: 0, sections_passed: 0, parts_passed: 0, q_tot: 0, q_pass: 0, sc_sum: 0, tot_sum: 0, xp: 0, days: new Set() };
      const b = bm[k];
      b.hours += Number(ev.hours_earned || 0);
      b.xp += Number(ev.xp_earned || 0);
      b.days.add(dayKey);
      if (["section_pass", "quiz_fail", "part_exam_pass", "part_exam_fail"].includes(ev.event_type)) {
        b.q_tot++; b.sc_sum += Number(ev.score || 0); b.tot_sum += Number(ev.total || 0);
      }
      if (ev.event_type === "section_pass") { b.sections_passed++; b.q_pass++; }
      if (ev.event_type === "part_exam_pass") { b.parts_passed++; b.q_pass++; }
    });
  });

  const finalize = (b, targetH, isWeek) => {
    const hrs = +b.hours.toFixed(1);
    const acc = b.tot_sum > 0 ? +((b.sc_sum / b.tot_sum) * 100).toFixed(1) : 0;
    const pr = b.q_tot > 0 ? +((b.q_pass / b.q_tot) * 100).toFixed(1) : 0;
    const gp = targetH > 0 ? Math.min(150, +((hrs / targetH) * 100).toFixed(1)) : 0;
    const ad = b.days.size;
    let ins = "";
    if (isEn) {
      ins = hrs >= targetH ? `Excellent pace, ${uname}! You logged ${hrs}h (${gp}% of ${targetH}h target).` : `You logged ${hrs}h of ${targetH}h target, ${uname}. Steady 45-min daily sessions will boost momentum.`;
      if (b.q_tot > 0) ins += ` Quiz accuracy averaged ${acc}% (${pr}% pass rate).`;
    } else {
      ins = hrs >= targetH ? `أداء ممتاز يا ${uname}! حققت ${hrs} ساعة (${gp}% من هدف ${targetH} ساعة).` : `سجّلت ${hrs} ساعة يا ${uname} (الهدف ${targetH} ساعة). تخصيص 45 دقيقة يوميًا سيرفع وتيرتك.`;
      if (b.q_tot > 0) ins += ` متوسط دقتك في الاختبارات ${acc}% (نسبة النجاح ${pr}%).`;
    }
    return { key: b.key, label: b.label, hours: hrs, target_hours: targetH, goal_pct: gp, sections_passed: b.sections_passed, parts_passed: b.parts_passed, avg_accuracy: acc, active_days: ad, xp: b.xp, ai_summary: ins };
  };

  const weeks = Object.keys(wMap).sort().reverse().map(k => finalize(wMap[k], targetW, true));
  const months = Object.keys(mMap).sort().reverse().map(k => finalize(mMap[k], targetM, false));
  const overallAi = !logs.length
    ? (isEn ? `Welcome, ${uname}! Complete a section or click 'Generate 2-Month Demo Data' to preview AI analytics.` : `مرحبًا يا ${uname}! ابدأ بأول قسم أو اضغط «توليد بيانات تجريبية لشهرين» لمعاينة التحليلات.`)
    : (isEn ? `AI Executive Summary for ${uname}: ${months.reduce((a, m) => a + m.hours, 0).toFixed(1)}h across ${months.length} month(s) toward ${user.career_goal || "AI"}.`
            : `تحليل AI الشامل لرحلتك يا ${uname}: أنجزت ${months.reduce((a, m) => a + m.hours, 0).toFixed(1)} ساعة عبر ${months.length} شهرًا نحو مسار ${user.career_goal || "AI"}.`);

  return { user_name: uname, target_weekly_hours: targetW, target_monthly_hours: targetM, overall_ai: overallAi, weeks, months };
}

function buildXpLocal(user, lang) {
  const isEn = (lang === "en");
  const sp = user.section_progress || {};
  const ep = user.part_exam_progress || {};
  const ps = Object.values(sp).filter(x => x.passed).length;
  const pp = Object.values(ep).filter(x => x.passed).length;
  const badges = [
    { icon: "🌱", name: isEn ? "Welcome Explorer" : "بداية الرحلة", desc: isEn ? "Account created (+50 XP)" : "إنشاء الحساب (+50 XP)", unlocked: true },
    { icon: "⚡", name: isEn ? "First Section Passed" : "أول قسم مجتاز", desc: isEn ? "Pass 1 section quiz" : "اجتياز اختبار قسم واحد", unlocked: ps >= 1 },
    { icon: "🏆", name: isEn ? "Part 1 Champion" : "بطل الجزء الأول", desc: isEn ? "Pass Part 1 Exam" : "اجتياز الاختبار الشامل للجزء 1", unlocked: pp >= 1 },
    { icon: "🐍", name: isEn ? "Python & OOP Builder" : "مطوّر بايثون و OOP", desc: isEn ? "Complete 3 parts" : "إتمام 3 أجزاء كاملة", unlocked: pp >= 3 },
    { icon: "📊", name: isEn ? "Data & ML Analyst" : "محلل بيانات وتعلم آلة", desc: isEn ? "Complete 8 parts" : "إتمام 8 أجزاء كاملة", unlocked: pp >= 8 },
    { icon: "🤖", name: isEn ? "AI & LLM Master" : "محترف الذكاء الاصطناعي", desc: isEn ? "Complete all 16 parts" : "إتمام جميع الـ 16 جزءًا", unlocked: pp >= 16 },
  ];
  const rules = [
    { label: isEn ? "Welcome bonus on registration" : "مكافأة ترحيبية عند إنشاء الحساب", pts: "+50 XP" },
    { label: isEn ? "Pass a Section Quiz (8/10+)" : "اجتياز اختبار قسم (8/10 فأكثر)", pts: "+100 XP" },
    { label: isEn ? "Pass a Part Comprehensive Exam (32/40+)" : "اجتياز الاختبار الشامل للجزء (32/40 فأكثر)", pts: "+500 XP" },
    { label: isEn ? "Review retake / practice attempt" : "إعادة مراجعة أو محاولة تدريبية", pts: "+10 / +50 XP" },
  ];
  const history = (user.activity_log || []).slice().reverse().slice(0, 14).map(r => {
    const lbl = r.event_type === "section_pass"
      ? (isEn ? `Passed Part ${r.part_id} - Section ${r.section_id} (${r.score}/${r.total})` : `اجتياز الجزء ${r.part_id} - القسم ${r.section_id} (${r.score}/${r.total})`)
      : r.event_type === "part_exam_pass"
      ? (isEn ? `Passed Part ${r.part_id} Exam (${r.score}/${r.total})` : `اجتياز الاختبار الشامل للجزء ${r.part_id} (${r.score}/${r.total})`)
      : (isEn ? `Quiz Attempt (${r.score}/${r.total})` : `محاولة اختبار (${r.score}/${r.total})`);
    return { label: lbl, xp: `+${r.xp_earned} XP`, date: (r.created_at || "").slice(0, 16).replace("T", " ") };
  });
  history.push({ label: isEn ? "Welcome Bonus — Joined Academy" : "مكافأة الترحيب — الانضمام للأكاديمية", xp: "+50 XP", date: (user.created_at || "").slice(0, 16).replace("T", " ") });
  return { user_name: user.full_name, xp: user.xp || 0, rank: computeRankLocal(pp, ps, lang), badges, rules, history };
}

function makeErr(msg, status = 400, data = null) {
  const e = new Error(msg);
  e.status = status;
  e.data = data || { error: msg };
  return e;
}

async function api(path, method = "GET", body = null) {
  const db = loadStore();
  const lang = currentLang;
  const isEn = (lang === "en");
  const tok = getToken();

  const getAuthedUser = () => {
    const uid = db.sessions[tok];
    const u = db.users.find(x => x.id === uid);
    if (!u) throw makeErr(isEn ? "Please sign in first." : "يرجى تسجيل الدخول أولًا.", 401);
    return u;
  };

  // Auth routes
  if (path === "/api/auth/register" && method === "POST") {
    const fn = String(body.full_name || "").trim();
    const un = String(body.username || "").trim().toLowerCase();
    const pw = String(body.password || "");
    const hint = String(body.password_hint || "").trim();
    if (!fn || !un || pw.length < 4) throw makeErr(isEn ? "Please enter name, username, and password (4+ chars)." : "يرجى إدخال الاسم واسم المستخدم وكلمة مرور لا تقل عن 4 أحرف.", 400);
    if (db.users.some(u => u.username === un)) throw makeErr(isEn ? "Username already exists." : "اسم المستخدم مسجّل مسبقًا، اختر اسمًا آخر أو سجّل الدخول.", 409);
    const uid = db.nextUid++;
    db.users.push({
      id: uid, username: un, full_name: fn, password_hash: simpleHash(pw), password_hint: hint,
      failed_login_count: 0, bio: "", avatar_data: "", theme: localStorage.getItem(THEME_KEY) || "light",
      lang: currentLang, xp: 50, created_at: nowIso(),
      section_progress: {}, part_exam_progress: {}, lockout: null, activity_log: [],
    });
    const token = randHex(24);
    db.sessions[token] = uid;
    saveStore(db);
    return { ok: true, token };
  }

  if (path === "/api/auth/login" && method === "POST") {
    const un = String(body.username || "").trim().toLowerCase();
    const pw = String(body.password || "");
    const u = db.users.find(x => x.username === un);
    if (!u) throw makeErr(isEn ? "Invalid username or password." : "اسم المستخدم أو كلمة المرور غير صحيحة.", 401);
    if (u.password_hash !== simpleHash(pw)) {
      u.failed_login_count = (u.failed_login_count || 0) + 1;
      saveStore(db);
      const payload = { error: isEn ? `Incorrect password (Attempt ${u.failed_login_count}).` : `كلمة المرور غير صحيحة (المحاولة ${u.failed_login_count}).`, failed_attempts: u.failed_login_count };
      if (u.failed_login_count >= 3) {
        payload.show_hint = true;
        payload.password_hint = u.password_hint || (isEn ? "No hint saved — you can add one in Profile." : "لم تقم بإضافة تلميح عند التسجيل — يمكنك إضافته من ملفك الشخصي.");
      }
      throw makeErr(payload.error, 401, payload);
    }
    u.failed_login_count = 0;
    const token = randHex(24);
    db.sessions[token] = u.id;
    saveStore(db);
    return { ok: true, token };
  }

  if (path === "/api/auth/logout" && method === "POST") {
    delete db.sessions[tok];
    saveStore(db);
    return { ok: true };
  }

  const user = getAuthedUser();
  const uname = user.full_name;

  if (path === "/api/state") return buildStateLocal(user, demoMode, lang);
  if (path === "/api/analytics") return buildAnalyticsLocal(user, lang);
  if (path === "/api/xp") return buildXpLocal(user, lang);

  if (path === "/api/profile" && method === "POST") {
    if ("theme" in body) user.theme = body.theme;
    if ("lang" in body) user.lang = body.lang;
    if ("avatar_data" in body) user.avatar_data = body.avatar_data;
    if ("full_name" in body && body.full_name.trim()) user.full_name = body.full_name.trim();
    if ("bio" in body) user.bio = body.bio;
    if ("password_hint" in body) user.password_hint = body.password_hint;
    if (body.new_password && body.new_password.length >= 4) user.password_hash = simpleHash(body.new_password);
    saveStore(db);
    return { ok: true };
  }

  if (path === "/api/survey" && method === "POST") {
    user.weekly_hours = body.weekly_hours;
    user.weekly_hours_num = parseWeeklyHours(body.weekly_hours);
    user.python_level = body.python_level;
    user.career_goal = body.career_goal;
    saveStore(db);
    return { ok: true };
  }

  if (path === "/api/slide/progress" && method === "POST") {
    const k = `${body.part_id}_${body.section_id}`;
    if (!user.section_progress[k]) user.section_progress[k] = { passed: 0, best_score: 0, attempts_today: 0, slides_viewed: 0 };
    user.section_progress[k].slides_viewed = Math.max(user.section_progress[k].slides_viewed || 0, Number(body.slide_num || 1));
    saveStore(db);
    return { ok: true };
  }

  if (path.startsWith("/api/section/")) {
    const parts = path.split("/").filter(Boolean);
    const pid = Number(parts[2]), sid = Number(parts[3]);
    const st = buildStateLocal(user, demoMode, lang);
    const secSt = st.parts[pid - 1].sections[sid - 1];
    if (parts.length === 4) {
      if (!secSt.unlocked && !demoMode) throw makeErr(isEn ? "Complete the previous section first." : "يجب إكمال القسم السابق أولًا.", 403);
      return { part_id: pid, section_id: sid, section_title: secSt.title, slides: getSlidesLocal(pid, sid, lang), quiz_locked: !!(st.lockout.locked && !demoMode) };
    }
    if (parts.length === 5 && parts[4] === "quiz") {
      if (st.lockout.locked && !demoMode) throw makeErr(isEn ? "Quizzes are locked for 24h. You can review slides." : "الاختبارات مقفلة لمدة 24 ساعة. يمكنك مراجعة الشرائح.", 403);
      if (!secSt.unlocked && !demoMode) throw makeErr(isEn ? "Complete the previous section first." : "يجب إكمال القسم السابق أولًا.", 403);
      const raw = shuffleArr(getSectionQuestionsLocal(pid, sid, lang));
      const clientQs = [], correct = [];
      raw.forEach(q => {
        const idxOpts = shuffleArr(q.opts.map((txt, i) => [i, txt]));
        clientQs.push({ q: q.q, opts: idxOpts.map(x => x[1]) });
        correct.push(idxOpts.findIndex(x => x[0] === q.ans));
      });
      const sessId = randHex(16);
      db.quiz_sessions[sessId] = { uid: user.id, type: "section", correct };
      saveStore(db);
      return { part_id: pid, section_id: sid, session_id: sessId, section_title: secSt.title, questions: clientQs };
    }
  }

  if (path.startsWith("/api/part_exam/") && method === "GET") {
    const pid = Number(path.split("/").filter(Boolean)[2]);
    const st = buildStateLocal(user, demoMode, lang);
    if (st.lockout.locked && !demoMode) throw makeErr(isEn ? "Exams are locked for 24h." : "الاختبارات مقفلة لمدة 24 ساعة.", 403);
    if (!st.parts[pid - 1].exam_unlocked && !demoMode) throw makeErr(isEn ? "Complete all 8 sections first." : "أكمل الأقسام الـ 8 أولًا.", 403);
    const raw = shuffleArr(getPartExamQuestionsLocal(pid, lang));
    const clientQs = [], correct = [];
    raw.forEach(q => {
      const idxOpts = shuffleArr(q.opts.map((txt, i) => [i, txt]));
      clientQs.push({ q: q.q, opts: idxOpts.map(x => x[1]) });
      correct.push(idxOpts.findIndex(x => x[0] === q.ans));
    });
    const sessId = randHex(16);
    db.quiz_sessions[sessId] = { uid: user.id, type: "part", correct };
    saveStore(db);
    return { part_id: pid, session_id: sessId, part_title: st.parts[pid - 1].title, questions: clientQs };
  }

  if (path === "/api/quiz/submit" && method === "POST") {
    const sess = db.quiz_sessions[body.session_id];
    if (!sess) throw makeErr("Session expired", 400);
    delete db.quiz_sessions[body.session_id];
    const score = sess.correct.reduce((acc, ans, i) => acc + (body.answers[i] === ans ? 1 : 0), 0);
    const passed = score >= 8;
    const k = `${body.part_id}_${body.section_id}`;
    const today = todayStr();
    const cur = user.section_progress[k] || { passed: 0, best_score: 0, attempts_today: 0, last_attempt_date: today, slides_viewed: 5 };
    const prevAtt = (cur.last_attempt_date === today) ? (cur.attempts_today || 0) : 0;
    const newAtt = prevAtt + 1;
    const alreadyPassed = !!cur.passed;
    cur.passed = (alreadyPassed || passed) ? 1 : 0;
    cur.best_score = Math.max(cur.best_score || 0, score);
    cur.attempts_today = newAtt;
    cur.last_attempt_date = today;
    user.section_progress[k] = cur;

    let locked24 = false, title = "", message = "";
    const M = APP_DATA.motivations;
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const secHrs = APP_DATA.curriculum[body.part_id - 1].sections[body.section_id - 1].hours;

    if (passed) {
      const xpG = alreadyPassed ? 20 : 100;
      user.xp = (user.xp || 0) + xpG;
      user.activity_log.push({ event_type: "section_pass", part_id: body.part_id, section_id: body.section_id, score, total: 10, hours_earned: alreadyPassed ? 0.5 : secHrs, xp_earned: xpG, created_at: nowIso() });
      title = isEn ? `Congratulations, ${uname}! Quiz Passed!` : `مبارك يا ${uname}! اجتزت الاختبار بنجاح`;
      message = pick(isEn ? M.sec_pass_en : M.sec_pass_ar).replace("{name}", uname);
    } else {
      user.activity_log.push({ event_type: "quiz_fail", part_id: body.part_id, section_id: body.section_id, score, total: 10, hours_earned: 0.3, xp_earned: 10, created_at: nowIso() });
      if (newAtt >= 2 && !demoMode) {
        locked24 = true;
        const until = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
        user.lockout = { locked_until: until, reason: isEn ? `24h review break for ${uname}. Current & previous slides remain open.` : `استراحة مراجعة 24 ساعة يا ${uname}. شرائح الدرس الحالي والدروس السابقة تبقى مفتوحة.` };
        title = isEn ? `24-Hour Review Break, ${uname}` : `استراحة مراجعة لمدة 24 ساعة يا ${uname}`;
        message = (isEn ? M.lock_en[0] : M.lock_ar[0]).replace("{name}", uname);
      } else {
        const left = Math.max(0, 2 - newAtt);
        title = isEn ? `Try Again, ${uname}` : `حاول مجددًا يا ${uname}`;
        message = pick(isEn ? M.retry_en : M.retry_ar).replace("{name}", uname).replace("{pass_score}", "8").replace("{total}", "10").replace("{left}", String(left));
      }
    }
    saveStore(db);
    return { passed, score, total: 10, locked_24h: locked24, title, message };
  }

  if (path === "/api/part_exam/submit" && method === "POST") {
    const sess = db.quiz_sessions[body.session_id];
    if (!sess) throw makeErr("Session expired", 400);
    delete db.quiz_sessions[body.session_id];
    const score = sess.correct.reduce((acc, ans, i) => acc + (body.answers[i] === ans ? 1 : 0), 0);
    const passed = score >= 32;
    const pid = body.part_id;
    const today = todayStr();
    const cur = user.part_exam_progress[pid] || { passed: 0, best_score: 0, attempts_today: 0, last_attempt_date: today };
    const prevAtt = (cur.last_attempt_date === today) ? (cur.attempts_today || 0) : 0;
    const newAtt = prevAtt + 1;
    const alreadyPassed = !!cur.passed;
    cur.passed = (alreadyPassed || passed) ? 1 : 0;
    cur.best_score = Math.max(cur.best_score || 0, score);
    cur.attempts_today = newAtt;
    cur.last_attempt_date = today;
    user.part_exam_progress[pid] = cur;

    let locked24 = false, title = "", message = "";
    const M = APP_DATA.motivations;
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    if (passed) {
      const xpG = alreadyPassed ? 50 : 500;
      user.xp = (user.xp || 0) + xpG;
      user.activity_log.push({ event_type: "part_exam_pass", part_id: pid, section_id: null, score, total: 40, hours_earned: 1.0, xp_earned: xpG, created_at: nowIso() });
      title = isEn ? `Heroic Milestone, ${uname}! Part ${pid} Completed!` : `إنجاز بطولي يا ${uname}! أتممت الجزء ${pid}`;
      message = pick(isEn ? M.part_pass_en : M.part_pass_ar).replace("{name}", uname).replace("{pid}", String(pid));
    } else {
      user.activity_log.push({ event_type: "part_exam_fail", part_id: pid, section_id: null, score, total: 40, hours_earned: 0.7, xp_earned: 25, created_at: nowIso() });
      if (newAtt >= 2 && !demoMode) {
        locked24 = true;
        user.lockout = { locked_until: new Date(Date.now() + 24 * 3600 * 1000).toISOString(), reason: isEn ? `24h review break for ${uname}.` : `استراحة مراجعة 24 ساعة يا ${uname}.` };
        title = isEn ? `24-Hour Review Break, ${uname}` : `استراحة مراجعة لمدة 24 ساعة يا ${uname}`;
        message = (isEn ? M.lock_en[0] : M.lock_ar[0]).replace("{name}", uname);
      } else {
        const left = Math.max(0, 2 - newAtt);
        title = isEn ? `Try Again, ${uname}` : `حاول مجددًا يا ${uname}`;
        message = pick(isEn ? M.retry_en : M.retry_ar).replace("{name}", uname).replace("{pass_score}", "32").replace("{total}", "40").replace("{left}", String(left));
      }
    }
    saveStore(db);
    return { passed, score, total: 40, locked_24h: locked24, title, message };
  }

  if (path === "/api/demo/action" && method === "POST") {
    const act = body.action;
    if (act === "reset_lockout") user.lockout = null;
    else if (act === "simulate_lockout") user.lockout = { locked_until: new Date(Date.now() + 24 * 3600 * 1000).toISOString(), reason: isEn ? `Demo 24h Lockout for ${uname}.` : `معاينة تجريبية لقفل 24 ساعة يا ${uname}.` };
    else if (act === "unlock_part1_sections") {
      for (let s = 1; s <= 8; s++) user.section_progress[`1_${s}`] = { passed: 1, best_score: 9, attempts_today: 1, last_attempt_date: todayStr(), slides_viewed: 5 };
    } else if (act === "seed_analytics") {
      const now = Date.now();
      const samples = [
        [44, "section_pass", 1, 1, 8, 10, 1.5, 100], [41, "quiz_fail", 1, 2, 6, 10, 0.5, 10],
        [40, "section_pass", 1, 2, 8, 10, 1.5, 100], [36, "section_pass", 1, 3, 9, 10, 1.5, 100],
        [33, "section_pass", 1, 4, 8, 10, 1.5, 100], [18, "section_pass", 1, 5, 9, 10, 1.5, 100],
        [15, "section_pass", 1, 6, 9, 10, 2.0, 100], [11, "section_pass", 1, 7, 10, 10, 1.5, 100],
        [8, "section_pass", 1, 8, 9, 10, 1.5, 100], [5, "part_exam_pass", 1, null, 36, 40, 2.0, 500],
        [2, "section_pass", 2, 1, 9, 10, 2.0, 100], [0, "section_pass", 2, 2, 10, 10, 1.5, 100],
      ];
      user.activity_log = samples.map(r => ({
        event_type: r[1], part_id: r[2], section_id: r[3], score: r[4], total: r[5],
        hours_earned: r[6], xp_earned: r[7], created_at: new Date(now - r[0] * 86400000).toISOString().slice(0, 19),
      }));
    } else if (act === "reset_progress") {
      user.section_progress = {}; user.part_exam_progress = {}; user.lockout = null; user.activity_log = [];
      user.xp = 50; user.weekly_hours = null; user.python_level = null; user.career_goal = null;
    }
    saveStore(db);
    return { ok: true };
  }

  throw makeErr("Not found", 404);
}


function showView(id) {
  ["view-auth", "view-survey", "view-dashboard", "view-profile", "view-analytics", "view-part", "view-slides", "view-quiz"].forEach(v => {
    document.getElementById(v).classList.toggle("hidden", v !== id);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAvatarEl(el, fullName, avatarData) {
  if (avatarData) el.innerHTML = `<img src="${avatarData}" alt="صورة الملف الشخصي" />`;
  else el.textContent = (fullName || "م").trim().charAt(0) || "م";
}

// ===== المصادقة =====
function switchAuthTab(tab) {
  document.getElementById("auth-err").classList.remove("show");
  document.getElementById("auth-hint").classList.remove("show");
  document.getElementById("tab-login").classList.toggle("active", tab === "login");
  document.getElementById("tab-register").classList.toggle("active", tab === "register");
  document.getElementById("form-login").classList.toggle("hidden", tab !== "login");
  document.getElementById("form-register").classList.toggle("hidden", tab !== "register");
}

function showAuthError(msg) {
  const el = document.getElementById("auth-err");
  el.textContent = msg;
  el.classList.add("show");
}

function showAuthHint(msg) {
  const el = document.getElementById("auth-hint");
  el.textContent = msg;
  el.classList.add("show");
}

function showForgotInfo() {
  showAuthHint("💡 لأمان حسابك: سيظهر تلميح كلمة المرور الخاص بحسابك تلقائيًا بعد المحاولة الثالثة الخاطئة لتسجيل الدخول.");
}

async function handleLogin(e) {
  e.preventDefault();
  document.getElementById("auth-err").classList.remove("show");
  document.getElementById("auth-hint").classList.remove("show");
  try {
    const res = await api("/api/auth/login", "POST", {
      username: document.getElementById("login-username").value.trim(),
      password: document.getElementById("login-password").value,
    });
    setToken(res.token);
    await loadState();
  } catch (err) {
    showAuthError(err.message);
    if (err.data && err.data.show_hint) {
      showAuthHint(`💡 تلميح كلمة المرور: ${err.data.password_hint}`);
    }
  }
}

async function handleRegister(e) {
  e.preventDefault();
  document.getElementById("auth-err").classList.remove("show");
  document.getElementById("auth-hint").classList.remove("show");
  const p1 = document.getElementById("reg-password").value;
  const p2 = document.getElementById("reg-password2").value;
  if (p1 !== p2) return showAuthError("كلمتا المرور غير متطابقتين.");
  try {
    const res = await api("/api/auth/register", "POST", {
      full_name: document.getElementById("reg-fullname").value.trim(),
      username: document.getElementById("reg-username").value.trim(),
      password: p1,
      password_hint: document.getElementById("reg-hint").value.trim(),
    });
    setToken(res.token);
    await loadState();
  } catch (err) { showAuthError(err.message); }
}

function requestLogout() {
  const name = (appState && appState.user) ? appState.user.full_name : "";
  document.getElementById("logout-modal-msg").textContent = name
    ? `هل أنت متأكد من تسجيل الخروج يا ${name}؟ جميع تقدمك وبياناتك محفوظة بأمان على جهازك.`
    : "هل أنت متأكد من تسجيل الخروج؟ تقدمك وبياناتك محفوظة بأمان على جهازك.";
  document.getElementById("logout-modal").classList.add("active");
}

function closeLogoutModal() {
  document.getElementById("logout-modal").classList.remove("active");
}

async function confirmLogout() {
  closeLogoutModal();
  if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} }
  try { await api("/api/auth/logout", "POST"); } catch (_) {}
  setToken("");
  appState = null;
  demoMode = false;
  document.getElementById("drawer-demo-box").classList.remove("active");
  closeDrawer();
  document.getElementById("lockout-banner").classList.remove("active");
  document.getElementById("hdr-authed-controls").classList.add("hidden");
  document.getElementById("hdr-hamburger-btn").classList.add("hidden");
  showView("view-auth");
}

// ===== تحميل الحالة =====
async function loadState(targetView = null) {
  if (!getToken()) {
    document.getElementById("hdr-authed-controls").classList.add("hidden");
    document.getElementById("hdr-hamburger-btn").classList.add("hidden");
    showView("view-auth");
    return;
  }
  try {
    appState = await api("/api/state");
  } catch (err) {
    if (err.status === 401) {
      setToken("");
      document.getElementById("hdr-authed-controls").classList.add("hidden");
      showView("view-auth");
      return;
    }
    alert(err.message);
    return;
  }

  if (appState.user && appState.user.theme) applyTheme(appState.user.theme);
  applyLangUI();
  document.getElementById("hdr-authed-controls").classList.remove("hidden");
  document.getElementById("hdr-hamburger-btn").classList.remove("hidden");
  document.getElementById("hdr-progress").textContent = `${appState.stats.overall_pct}%`;
  document.getElementById("hdr-user-name").textContent = appState.user.full_name;
  renderAvatarEl(document.getElementById("hdr-avatar"), appState.user.full_name, appState.user.avatar_data);
  // تحديث بطاقة الملف الشخصي داخل الـ Drawer
  document.getElementById("drw-name").textContent = appState.user.full_name;
  document.getElementById("drw-rank").textContent = appState.stats.rank_title;
  document.getElementById("drw-xp").textContent = `${appState.stats.xp} XP ✦`;
  document.getElementById("drw-pct-lbl").textContent = `${appState.stats.overall_pct}%`;
  document.getElementById("drw-prog-fill").style.width = `${appState.stats.overall_pct}%`;
  renderAvatarEl(document.getElementById("drw-avatar"), appState.user.full_name, appState.user.avatar_data);
  updateLockoutUI();

  if (!appState.has_survey) {
    document.getElementById("survey-heading").textContent = `مرحبًا يا ${appState.user.full_name}! حدّد مسارك التعليمي`;
    highlightSurveyDefaults();
    showView("view-survey");
    return;
  }

  surveySel.hours = appState.user.weekly_hours;
  surveySel.level = appState.user.python_level;
  surveySel.goal = appState.user.career_goal;

  renderDashboard();
  if (targetView === "profile") {
    renderProfileView(); showView("view-profile");
  } else if (targetView === "analytics") {
    await openAnalyticsView();
  } else if (targetView === "part" && currentPartId) {
    renderPart(currentPartId); showView("view-part");
  } else if (targetView === "slides" && currentPartId && currentSectionId) {
    await openSectionSlides(currentPartId, currentSectionId);
  } else {
    showView("view-dashboard");
  }
}

function updateLockoutUI() {
  if (lockoutInterval) clearInterval(lockoutInterval);
  const banner = document.getElementById("lockout-banner");
  const l = appState.lockout;
  if (l && l.locked && !demoMode) {
    banner.classList.add("active");
    document.getElementById("lockout-reason").textContent = l.reason;
    let rem = l.remaining_seconds;
    const tick = () => {
      if (rem <= 0) { clearInterval(lockoutInterval); loadState(); return; }
      const h = String(Math.floor(rem / 3600)).padStart(2, "0");
      const m = String(Math.floor((rem % 3600) / 60)).padStart(2, "0");
      const s = String(rem % 60).padStart(2, "0");
      document.getElementById("lockout-countdown").textContent = `${h}:${m}:${s}`;
      rem--;
    };
    tick();
    lockoutInterval = setInterval(tick, 1000);
  } else {
    banner.classList.remove("active");
  }
}

// ===== تحليلات الذكاء الاصطناعي (أسبوعي / شهري / مقارنة شهر بشهر) =====
async function openAnalyticsView() {
  if (!appState) return;
  if (activeQuiz && activeQuiz.timerInterval) clearInterval(activeQuiz.timerInterval);
  activeQuiz = null;
  analyticsData = await api("/api/analytics");
  document.getElementById("an-overall-ai").textContent = analyticsData.overall_ai;
  renderPeriodList("an-panel-weekly", analyticsData.weeks, "أسبوع");
  renderPeriodList("an-panel-monthly", analyticsData.months, "شهر");
  populateCompareSelectors();
  renderMonthComparison();
  showView("view-analytics");
}

function switchAnalyticsTab(tab) {
  ["weekly", "monthly", "compare"].forEach(t => {
    document.getElementById(`an-tab-${t}`).classList.toggle("active", t === tab);
    document.getElementById(`an-panel-${t}`).classList.toggle("hidden", t !== tab);
  });
}

function renderPeriodList(containerId, list, unitLabel) {
  const isEn = (currentLang === "en");
  const uLbl = isEn ? (unitLabel === "أسبوع" ? "Week" : "Month") : unitLabel;
  const wrap = document.getElementById(containerId);
  if (!list || list.length === 0) {
    wrap.innerHTML = `<div class="panel-card" style="text-align:center;color:var(--text-muted);">
      ${isEn ? "No study records yet. Complete a section or click 'Generate 2-Month Demo Data' above to preview AI analytics!" : "لا توجد سجلات تعلم حتى الآن. ابدأ بدراسة أول قسم أو اضغط على زر «توليد بيانات تجريبية لشهرين» بالأعلى لمعاينة التحليلات!"}
    </div>`;
    return;
  }
  wrap.innerHTML = list.map(item => `
    <div class="period-card">
      <div class="period-top">
        <div><span class="badge badge-pine">${uLbl}: ${item.label}</span></div>
        <span class="prog-pct-badge">${isEn ? "Goal" : "تحقيق الهدف"}: ${Math.min(100, item.goal_pct)}%</span>
      </div>
      <div class="prog-block" style="margin-bottom:14px;">
        <div class="prog-header" style="font-size:12.5px;">
          <span>${isEn ? `Hours Completed (${item.hours} / ${item.target_hours}h)` : `الساعات المنجزة (${item.hours} / ${item.target_hours} ساعة)`}</span>
          <span>${item.goal_pct}%</span>
        </div>
        <div class="prog-track-long sm">
          <div class="prog-fill-green" style="width:${Math.min(100, item.goal_pct)}%"></div>
        </div>
      </div>
      <div class="kpi-mini-grid">
        <div class="kpi-mini"><div class="v">${item.hours}${isEn ? "h" : " س"}</div><div class="l">${isEn ? "Study Hours" : "ساعات التعلم"}</div></div>
        <div class="kpi-mini"><div class="v">${item.sections_passed}</div><div class="l">${isEn ? "Sections" : "أقسام مكتملة"}</div></div>
        <div class="kpi-mini"><div class="v">${item.avg_accuracy}%</div><div class="l">${isEn ? "Avg Accuracy" : "متوسط الدقة"}</div></div>
        <div class="kpi-mini"><div class="v">${item.active_days}</div><div class="l">${isEn ? "Active Days" : "أيام الالتزام"}</div></div>
        <div class="kpi-mini"><div class="v">${item.xp} XP</div><div class="l">${isEn ? "XP Earned" : "نقاط الخبرة"}</div></div>
      </div>
      <div class="ai-note">🤖 ${isEn ? "AI Analysis" : "تحليل الذكاء الاصطناعي"}: ${item.ai_summary}</div>
    </div>
  `).join("");
}

function populateCompareSelectors() {
  const selA = document.getElementById("cmp-month-a");
  const selB = document.getElementById("cmp-month-b");
  const months = analyticsData.months || [];
  if (months.length === 0) {
    selA.innerHTML = `<option value="">لا توجد أشهر بعد</option>`;
    selB.innerHTML = `<option value="">لا توجد أشهر بعد</option>`;
    return;
  }
  const opts = months.map(m => `<option value="${m.key}">${m.label} (${m.hours} ساعة)</option>`).join("");
  selA.innerHTML = opts;
  selB.innerHTML = opts;
  selA.selectedIndex = 0;
  selB.selectedIndex = months.length > 1 ? 1 : 0;
}

function renderMonthComparison() {
  const wrap = document.getElementById("cmp-results-wrap");
  const months = analyticsData.months || [];
  if (months.length < 2) {
    wrap.innerHTML = `<div class="panel-card" style="text-align:center;color:var(--text-muted);">
      تحتاج إلى شهرين على الأقل من بيانات التعلم لإجراء مقارنة شهر بشهر. يمكنك الضغط على زر «توليد بيانات تجريبية لشهرين» بالأعلى لتجربتها فورًا!
    </div>`;
    return;
  }
  const kA = document.getElementById("cmp-month-a").value;
  const kB = document.getElementById("cmp-month-b").value;
  const mA = months.find(m => m.key === kA) || months[0];
  const mB = months.find(m => m.key === kB) || months[1];

  const isEn = (currentLang === "en");
  const metrics = isEn ? [
    { label: "Study Hours", a: mA.hours, b: mB.hours, unit: "h" },
    { label: "Sections Completed", a: mA.sections_passed, b: mB.sections_passed, unit: "" },
    { label: "Average Quiz Accuracy", a: mA.avg_accuracy, b: mB.avg_accuracy, unit: "%" },
    { label: "Active Study Days", a: mA.active_days, b: mB.active_days, unit: "d" },
    { label: "Experience Points (XP)", a: mA.xp, b: mB.xp, unit: " XP" },
  ] : [
    { label: "ساعات التعلم", a: mA.hours, b: mB.hours, unit: " س" },
    { label: "الأقسام المكتملة", a: mA.sections_passed, b: mB.sections_passed, unit: " قسم" },
    { label: "متوسط دقة الاختبارات", a: mA.avg_accuracy, b: mB.avg_accuracy, unit: "%" },
    { label: "أيام الالتزام النشطة", a: mA.active_days, b: mB.active_days, unit: " يوم" },
    { label: "نقاط الخبرة (XP)", a: mA.xp, b: mB.xp, unit: " XP" },
  ];

  const rowsHtml = metrics.map(mt => {
    const diff = +(mt.a - mt.b).toFixed(1);
    const maxV = Math.max(mt.a, mt.b, 1);
    const pctA = Math.round((mt.a / maxV) * 100);
    const pctB = Math.round((mt.b / maxV) * 100);
    const cls = diff > 0 ? "delta-up" : (diff < 0 ? "delta-down" : "delta-flat");
    const sign = diff > 0 ? "+" : "";
    return `
      <div class="cmp-metric-row">
        <div class="cmp-head">
          <span>${mt.label}</span>
          <span class="delta-pill ${cls}">${sign}${diff}${mt.unit}</span>
        </div>
        <div style="display:grid;gap:8px;">
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:3px;">
              <span>${mA.label}</span><strong>${mt.a}${mt.unit}</strong>
            </div>
            <div class="prog-track-long sm"><div class="prog-fill-green" style="width:${pctA}%"></div></div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:3px;">
              <span>${mB.label}</span><strong>${mt.b}${mt.unit}</strong>
            </div>
            <div class="prog-track-long sm"><div class="prog-fill-gold" style="width:${pctB}%"></div></div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  const hDiff = +(mA.hours - mB.hours).toFixed(1);
  const accDiff = +(mA.avg_accuracy - mB.avg_accuracy).toFixed(1);
  let verdict = "";
  if (isEn) {
    if (hDiff > 0 && accDiff >= 0) verdict = `Strong upward trend, ${analyticsData.user_name}! In ${mA.label}, study hours grew by +${hDiff}h and accuracy rose by +${accDiff}% compared to ${mB.label}. Keep this momentum!`;
    else if (hDiff > 0) verdict = `Great commitment, ${analyticsData.user_name}: hours grew by +${hDiff}h in ${mA.label} vs ${mB.label}, while accuracy shifted by ${accDiff}%. Spend extra time reviewing code slides before quizzes.`;
    else if (hDiff < 0) verdict = `Pace slowed slightly in ${mA.label} (${hDiff}h vs ${mB.label}), ${analyticsData.user_name}. Scheduling 3 fixed sessions per week will quickly restore momentum.`;
    else verdict = `Steady, consistent pace between ${mA.label} and ${mB.label}, ${analyticsData.user_name}. Adding 1 extra hour per week will accelerate your progress next month.`;
  } else {
    if (hDiff > 0 && accDiff >= 0) verdict = `تطور ملحوظ جدًا يا ${analyticsData.user_name}! في ${mA.label} زادت ساعات تعلمك بمقدار +${hDiff} ساعة وارتفعت دقتك بـ +${accDiff}% مقارنة بـ ${mB.label}. استمر على هذا النسق التصاعدي!`;
    else if (hDiff > 0) verdict = `إنجاز جيد في الالتزام يا ${analyticsData.user_name}: زادت ساعاتك بـ +${hDiff} ساعة في ${mA.label} مقارنة بـ ${mB.label}، لكن الدقة تغيرت بـ ${accDiff}%؛ خصّص وقتًا أطول لمراجعة الشرائح قبل الاختبار.`;
    else if (hDiff < 0) verdict = `تباطأت وتيرة التعلم قليلًا يا ${analyticsData.user_name} في ${mA.label} بفارق ${hDiff} ساعة عن ${mB.label}. حاول جدولة 3 جلسات ثابتة أسبوعيًا لاستعادة الزخم.`;
    else verdict = `أداؤك متوازن ومستقر بين ${mA.label} و${mB.label} يا ${analyticsData.user_name}. رفع الالتزام بساعة إضافية أسبوعيًا سيصنع فارقًا واضحًا الشهر القادم.`;
  }
  wrap.innerHTML = `<div class="ai-note" style="margin-top:0;margin-bottom:16px;">🤖 ${isEn ? `AI Month-vs-Month Verdict (${mA.label} vs ${mB.label})` : `خلاصة مقارنة الذكاء الاصطناعي (${mA.label} مقابل ${mB.label})`}: ${verdict}</div>` + rowsHtml;
}

async function seedDemoAnalyticsFromPage() {
  await api("/api/demo/action", "POST", { action: "seed_analytics" });
  await loadState("analytics");
}

// ===== الملف الشخصي =====
function openProfileView() {
  if (!appState) return;
  if (activeQuiz && activeQuiz.timerInterval) clearInterval(activeQuiz.timerInterval);
  activeQuiz = null;
  renderProfileView();
  showView("view-profile");
}

function renderProfileView() {
  const { user, stats } = appState;
  renderAvatarEl(document.getElementById("prof-avatar-box"), user.full_name, user.avatar_data);
  document.getElementById("prof-display-name").textContent = user.full_name;
  document.getElementById("prof-username-lbl").textContent = `@${user.username}`;
  document.getElementById("prof-rank-badge").textContent = stats.rank_title;
  document.getElementById("prof-bio-preview").textContent = user.bio || "لم تُضف نبذة شخصية بعد.";
  document.getElementById("prof-joined").textContent = (user.created_at || "").slice(0, 10);
  document.getElementById("prof-goal").textContent = user.career_goal || "غير محدد";
  document.getElementById("prof-level").textContent = user.python_level || "غير محدد";
  document.getElementById("prof-weekly").textContent = user.weekly_hours || "غير محدد";

  document.getElementById("prof-pct-badge").textContent = `${stats.overall_pct}%`;
  document.getElementById("prof-prog-fill").style.width = `${stats.overall_pct}%`;
  document.getElementById("prof-st-sec").textContent = `${stats.completed_sections} / ${stats.total_sections}`;
  document.getElementById("prof-st-parts").textContent = `${stats.completed_parts} / ${stats.total_parts}`;
  document.getElementById("prof-st-hours").textContent = `${stats.completed_hours} / ${stats.total_hours} س`;
  document.getElementById("prof-st-xp").textContent = `${stats.xp} XP`;

  document.getElementById("edit-fullname").value = user.full_name || "";
  document.getElementById("edit-bio").value = user.bio || "";
  document.getElementById("edit-password-hint").value = user.password_hint || "";
  document.getElementById("edit-new-password").value = "";
  document.getElementById("prof-ok").classList.remove("show");
  document.getElementById("prof-err").classList.remove("show");
}

function handleAvatarFile(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext("2d");
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      await api("/api/profile", "POST", { avatar_data: dataUrl });
      await loadState("profile");
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

async function removeAvatar() {
  await api("/api/profile", "POST", { avatar_data: "" });
  await loadState("profile");
}

async function saveProfileChanges(e) {
  e.preventDefault();
  const okEl = document.getElementById("prof-ok");
  const errEl = document.getElementById("prof-err");
  okEl.classList.remove("show"); errEl.classList.remove("show");
  try {
    await api("/api/profile", "POST", {
      full_name: document.getElementById("edit-fullname").value.trim(),
      bio: document.getElementById("edit-bio").value.trim(),
      password_hint: document.getElementById("edit-password-hint").value.trim(),
      new_password: document.getElementById("edit-new-password").value,
    });
    await loadState("profile");
    okEl.textContent = "تم حفظ بيانات ملفك الشخصي بنجاح!";
    okEl.classList.add("show");
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.add("show");
  }
}

// ===== الاستبيان واللوحة =====
async function submitSurvey() {
  await api("/api/survey", "POST", {
    weekly_hours: surveySel.hours,
    python_level: surveySel.level,
    career_goal: surveySel.goal,
  });
  await loadState("dashboard");
}

function openSurveyEdit() {
  document.getElementById("survey-heading").textContent = `تحديث المسار التعليمي يا ${appState.user.full_name}`;
  highlightSurveyDefaults();
  showView("view-survey");
}

function goHome() {
  if (activeQuiz && activeQuiz.timerInterval) clearInterval(activeQuiz.timerInterval);
  activeQuiz = null;
  if (!appState) return showView("view-auth");
  if (!appState.has_survey) return showView("view-survey");
  renderDashboard();
  showView("view-dashboard");
}

function renderDashboard() {
  const isEn = (currentLang === "en");
  const { user, roadmap, stats, parts } = appState;
  const lvlMap = { "مبتدئ تمامًا": "Complete Beginner", "أعرف الأساسيات وأكتب برامج بسيطة": "Basics", "متوسط وأستخدم Python في المشاريع": "Intermediate" };
  const hrMap = { "5 ساعات": "5h / wk", "8 ساعات": "8h / wk", "10–12 ساعة": "10–12h / wk", "15–20 ساعة": "15–20h / wk" };
  document.getElementById("dash-goal-title").textContent = isEn
    ? `Welcome, ${user.full_name} — Track: ${user.career_goal}`
    : `أهلًا يا ${user.full_name} — مسارك: ${user.career_goal}`;
  document.getElementById("dash-advice").textContent = `${isEn ? (lvlMap[user.python_level] || user.python_level) : user.python_level} • ${roadmap.level_advice}`;
  document.getElementById("dash-eta").textContent = isEn
    ? `Est. Duration: ~${roadmap.total_weeks} weeks (${roadmap.total_months} mo)`
    : `المدة التقديرية: ~${roadmap.total_weeks} أسبوعًا (${roadmap.total_months} شهر)`;
  document.getElementById("dash-pct-label").textContent = `${stats.overall_pct}%`;
  document.getElementById("dash-progress-fill").style.width = `${stats.overall_pct}%`;

  document.getElementById("st-sections").textContent = `${stats.completed_sections} / ${stats.total_sections}`;
  document.getElementById("st-parts").textContent = `${stats.completed_parts} / ${stats.total_parts}`;
  document.getElementById("st-hours").textContent = isEn ? `${stats.completed_hours} / ${stats.total_hours} h` : `${stats.completed_hours} / ${stats.total_hours} س`;
  document.getElementById("st-weekly").textContent = isEn ? (hrMap[user.weekly_hours] || user.weekly_hours) : user.weekly_hours;

  const grid = document.getElementById("parts-grid");
  grid.innerHTML = "";
  parts.forEach(p => {
    const card = document.createElement("div");
    card.className = `part-card ${p.unlocked ? "unlocked" : "locked"} ${p.is_priority ? "priority" : ""}`;
    card.innerHTML = `
      <div class="part-top">
        <span class="badge badge-pine">${isEn ? "Part" : "الجزء"} ${p.id}</span>
        ${p.exam_passed ? `<span class="badge badge-success">${isEn ? "✓ Completed" : "✓ مكتمل"}</span>` :
          p.is_priority ? `<span class="badge badge-gold">${isEn ? "★ Track Priority" : "★ أولوية مسارك"}</span>` :
          `<span class="badge badge-muted">${p.level}</span>`}
      </div>
      <h3>${p.title}</h3>
      <div class="sub">${p.subtitle}</div>
      <div class="prog-block">
        <div class="prog-header" style="font-size:12px;">
          <span>${p.completed_sections}/8 ${isEn ? "sections" : "أقسام"}</span>
          <span class="prog-pct-badge">${p.progress_pct}%</span>
        </div>
        <div class="prog-track-long sm">
          <div class="prog-fill-green" style="width:${p.progress_pct}%"></div>
        </div>
      </div>
      <div class="part-footer">
        <span>${isEn ? `~${p.hours}h training` : `~${p.hours} ساعة تدريبية`}</span>
        <strong>${p.unlocked ? (isEn ? "Open Part →" : "فتح الجزء ←") : (isEn ? "🔒 Locked" : "🔒 مقفل")}</strong>
      </div>
    `;
    if (p.unlocked) card.addEventListener("click", () => openPart(p.id));
    grid.appendChild(card);
  });
}

function openPart(partId) { currentPartId = partId; renderPart(partId); showView("view-part"); }
function backToPart() { if (currentPartId) loadState("part"); else goHome(); }

function renderPart(partId) {
  const isEn = (currentLang === "en");
  const p = appState.parts.find(x => x.id === partId);
  const locked24 = appState.lockout.locked && !demoMode;

  document.getElementById("part-title").textContent = `${isEn ? "Part" : "الجزء"} ${p.id}: ${p.title}`;
  document.getElementById("part-sub").textContent = isEn
    ? `${p.subtitle} • Level: ${p.level} • Est. ~${p.est_weeks} weeks`
    : `${p.subtitle} • المستوى: ${p.level} • المدة التقديرية: ~${p.est_weeks} أسبوع`;
  document.getElementById("part-hours-badge").textContent = isEn ? `~${p.hours}h training` : `~${p.hours} ساعة تدريبية`;
  document.getElementById("part-pct-label").textContent = `${p.progress_pct}%`;
  document.getElementById("part-progress-fill").style.width = `${p.progress_pct}%`;

  const list = document.getElementById("sections-list");
  list.innerHTML = "";
  p.sections.forEach(s => {
    const canOpenSlides = s.unlocked;
    let btnLabel = isEn ? "Start Lesson →" : "ابدأ التعلم ←";
    if (!s.unlocked) btnLabel = locked24 ? (isEn ? "🔒 Upcoming Lesson" : "🔒 درس قادم (مقفل)") : (isEn ? "🔒 Finish Previous" : "🔒 أكمل القسم السابق");
    else if (s.passed) btnLabel = isEn ? "Review Slides" : "مراجعة الشرائح";
    else if (locked24) btnLabel = isEn ? "Review Slides (Quiz Locked 24h)" : "مراجعة شرائح الدرس (الاختبار مقفل 24س)";

    const row = document.createElement("div");
    row.className = `sec-row ${s.passed ? "passed" : ""} ${!s.unlocked ? "locked" : ""}`;
    row.innerHTML = `
      <div class="sec-row-top">
        <div class="sec-info">
          <div class="sec-num">${s.passed ? "✓" : s.id}</div>
          <div>
            <strong style="font-size:15.5px;display:block;">${isEn ? "Section" : "القسم"} ${s.id}: ${s.title}</strong>
            <small style="color:var(--text-muted);">
              ${isEn ? `Est. ${s.hours}h` : `المدة التقديرية: ${s.hours} ساعة`} •
              ${s.passed ? (isEn ? `Best Score: ${s.best_score}/10` : `أعلى نتيجة: ${s.best_score}/10`) : (isEn ? `Attempts left today: ${s.attempts_left}/2` : `المحاولات المتبقية اليوم: ${s.attempts_left}/2`)}
            </small>
          </div>
        </div>
        <div>
          <button class="btn ${s.passed || locked24 ? "btn-outline" : "btn-primary"}" ${canOpenSlides ? "" : "disabled"}>
            ${btnLabel}
          </button>
        </div>
      </div>
      <div class="prog-block">
        <div class="prog-header" style="font-size:12px;">
          <span>${isEn ? "Section Progress" : "تقدّم القسم"}</span>
          <span class="prog-pct-badge">${s.progress_pct}%</span>
        </div>
        <div class="prog-track-long sm">
          <div class="prog-fill-green" style="width:${s.progress_pct}%"></div>
        </div>
      </div>
    `;
    if (canOpenSlides) row.querySelector("button").addEventListener("click", () => openSectionSlides(p.id, s.id));
    list.appendChild(row);
  });

  const examBtn = document.getElementById("start-part-exam-btn");
  const examMeta = document.getElementById("part-exam-meta");
  if (p.exam_passed) {
    examMeta.textContent = isEn ? `✓ Comprehensive Exam Passed! Best score: ${p.exam_best_score}/40` : `✓ اجتزت الاختبار الشامل بنجاح! أعلى درجة: ${p.exam_best_score}/40`;
    examBtn.textContent = locked24 ? (isEn ? "🔒 Exam Locked 24h" : "🔒 الاختبار مقفل 24 ساعة") : (isEn ? "Retake Exam" : "إعادة الاختبار الشامل");
    examBtn.disabled = locked24;
  } else if (p.exam_unlocked) {
    examMeta.textContent = isEn ? `Pass: 32/40 • 40 min • Attempts left today: ${p.exam_attempts_left}/2` : `النجاح من 32/40 • المدة 40 دقيقة • المحاولات المتبقية اليوم: ${p.exam_attempts_left}/2`;
    examBtn.textContent = locked24 ? (isEn ? "🔒 Exam Locked 24h" : "🔒 الاختبار مقفل 24 ساعة") : (isEn ? "Start Comprehensive Exam (40 Q)" : "بدء الاختبار الشامل (40 سؤال)");
    examBtn.disabled = locked24;
  } else {
    examMeta.textContent = isEn ? `Unlocks after passing all 8 sections (${p.completed_sections}/8 done)` : `يُفتح تلقائيًا بعد اجتياز جميع الأقسام الثمانية (${p.completed_sections}/8 مكتمل)`;
    examBtn.textContent = isEn ? "🔒 Complete All 8 Sections First" : "🔒 أكمل الأقسام الـ 8 أولًا";
    examBtn.disabled = true;
  }
}

async function openSectionSlides(partId, sectionId) {
  try {
    const data = await api(`/api/section/${partId}/${sectionId}`);
    currentPartId = partId;
    currentSectionId = sectionId;
    currentSlides = data.slides;
    slideIdx = 0;
    document.getElementById("slide-sec-label").textContent = `الجزء ${partId} • القسم ${sectionId}`;
    document.getElementById("slide-header-title").textContent = data.section_title;
    renderSlide();
    showView("view-slides");
    recordSlideProgress(partId, sectionId, 1);
  } catch (e) { alert(e.message); }
}

async function recordSlideProgress(partId, sectionId, slideNumber) {
  try { await api("/api/slide/progress", "POST", { part_id: partId, section_id: sectionId, slide_num: slideNumber }); } catch (_) {}
}

function renderSlide() {
  const s = currentSlides[slideIdx];
  const pct = Math.round(((slideIdx + 1) / currentSlides.length) * 100);
  const isEn = (currentLang === "en");
  document.getElementById("slide-sec-label").textContent = isEn ? `Part ${currentPartId} • Section ${currentSectionId}` : `الجزء ${currentPartId} • القسم ${currentSectionId}`;
  document.getElementById("slide-counter").textContent = isEn ? `Slide ${slideIdx + 1} of ${currentSlides.length} (${pct}%)` : `الشريحة ${slideIdx + 1} من ${currentSlides.length} (${pct}%)`;
  document.getElementById("slide-progress-fill").style.width = `${pct}%`;
  document.getElementById("slide-title").textContent = s.title;
  document.getElementById("slide-body").textContent = s.body;
  document.getElementById("slide-points").innerHTML = s.points.map(pt => `<li>${pt}</li>`).join("");
  document.getElementById("slide-code").textContent = s.code;
  document.getElementById("slide-tip").textContent = s.tip;

  document.getElementById("btn-prev-slide").disabled = (slideIdx === 0);
  const isLast = (slideIdx === currentSlides.length - 1);
  document.getElementById("btn-next-slide").classList.toggle("hidden", isLast);

  const quizBtn = document.getElementById("btn-start-quiz");
  quizBtn.classList.toggle("hidden", !isLast);
  const locked24 = appState && appState.lockout.locked && !demoMode;
  if (locked24) {
    quizBtn.disabled = true;
    quizBtn.textContent = isEn ? "🔒 Quiz Locked for 24h (Slides Open for Review)" : "🔒 الاختبار مقفل لمدة 24 ساعة (يمكنك مراجعة الشرائح)";
  } else {
    quizBtn.disabled = false;
    quizBtn.textContent = isEn ? "Start Section Quiz (10 Questions / 10 Min)" : "بدء اختبار القسم (10 أسئلة / 10 دقائق)";
  }
}

function prevSlide() { if (slideIdx > 0) { slideIdx--; renderSlide(); } }
function nextSlide() {
  if (slideIdx < currentSlides.length - 1) {
    slideIdx++;
    renderSlide();
    recordSlideProgress(currentPartId, currentSectionId, slideIdx + 1);
  }
}

function requestStartExam(type) {
  const locked24 = appState && appState.lockout.locked && !demoMode;
  if (locked24) {
    alert("الاختبار مقفل لمدة 24 ساعة بعد استنفاد المحاولتين. يمكنك مراجعة شرائح هذا الدرس والدروس السابقة.");
    return;
  }
  pendingExamType = type;
  const isSection = (type === "section");
  const mins = isSection ? 10 : 40;
  const count = isSection ? 10 : 40;
  const pass = isSection ? 8 : 32;
  const name = appState.user.full_name;

  const isEn = (currentLang === "en");
  document.getElementById("alert-modal-title").textContent = isEn
    ? (isSection ? `Important Notice, ${name} — Section Quiz` : `Important Notice, ${name} — Comprehensive Exam`)
    : (isSection ? `تنبيه مهم يا ${name} قبل بدء اختبار القسم` : `تنبيه مهم يا ${name} قبل بدء الاختبار الشامل`);

  document.getElementById("alert-rules-list").innerHTML = isEn
    ? `<li>⏱️ The timer at the top is <strong>${mins} minutes only</strong> (${count} questions) and auto-submits when time expires.</li>
       <li class="warn">🚫 Using AI tools or external search during the exam is strictly prohibited.</li>
       <li>🔀 Questions and answer options are randomly shuffled on every attempt. Pass score: <strong>${pass}/${count}</strong>.</li>`
    : `<li>⏱️ الوقت الظاهر في أعلى الشاشة هو <strong>${mins} دقيقة فقط</strong> (${count} سؤالًا)، ويُسلَّم الاختبار تلقائيًا عند انتهاء الوقت.</li>
       <li class="warn">🚫 ممنوع استخدام أدوات الذكاء الاصطناعي أو البحث الخارجي أثناء الاختبار لقياس مستواك الحقيقي.</li>
       <li>🔀 ترتيب الأسئلة وخيارات الإجابة موزّع عشوائيًا في كل محاولة، ودرجة النجاح المطلوبة هي <strong>${pass} من ${count}</strong>.</li>`;
  document.getElementById("quiz-alert-modal").classList.add("active");
}

function closeQuizAlert() { pendingExamType = null; document.getElementById("quiz-alert-modal").classList.remove("active"); }

async function confirmStartExam() {
  const type = pendingExamType;
  closeQuizAlert();
  if (type === "section") await startSectionQuiz();
  else if (type === "part") await startPartExam();
}

async function startSectionQuiz() {
  try {
    const data = await api(`/api/section/${currentPartId}/${currentSectionId}/quiz`);
    launchQuiz("section", currentPartId, currentSectionId, data.session_id, data.section_title, data.questions, 10, 8);
  } catch (e) { alert(e.message); }
}

async function startPartExam() {
  try {
    const data = await api(`/api/part_exam/${currentPartId}`);
    launchQuiz("part", currentPartId, null, data.session_id, `الاختبار الشامل — الجزء ${currentPartId}: ${data.part_title}`, data.questions, 40, 32);
  } catch (e) { alert(e.message); }
}

function launchQuiz(type, partId, sectionId, sessionId, title, questions, minutes, passScore) {
  if (activeQuiz && activeQuiz.timerInterval) clearInterval(activeQuiz.timerInterval);
  activeQuiz = {
    type, partId, sectionId, sessionId, questions,
    answers: new Array(questions.length).fill(-1),
    secondsLeft: minutes * 60,
    timerInterval: null,
  };

  document.getElementById("quiz-title").textContent = title;
  const isEn = (currentLang === "en");
  document.getElementById("quiz-rules").textContent = isEn
    ? `${questions.length} questions • Pass: ${passScore}/${questions.length} • Randomized answers`
    : `${questions.length} سؤال • النجاح من ${passScore}/${questions.length} • الإجابات موزّعة عشوائيًا`;
  document.getElementById("quiz-integrity-strip").textContent = isEn
    ? `⏱️ Notice: ${minutes} minutes only at the top • 🚫 AI tools are strictly prohibited`
    : `⏱️ تنبيه: الوقت في الأعلى ${minutes} دقيقة فقط • 🚫 ممنوع استخدام أدوات الذكاء الاصطناعي`;
  updateAnsweredCount();

  const wrap = document.getElementById("quiz-questions-wrap");
  wrap.innerHTML = "";
  questions.forEach((q, qi) => {
    const card = document.createElement("div");
    card.className = "quiz-q-card";
    card.innerHTML = `<h4>${qi + 1}. ${q.q}</h4><div class="quiz-opts"></div>`;
    const optsEl = card.querySelector(".quiz-opts");
    q.opts.forEach((optText, oi) => {
      const opt = document.createElement("div");
      opt.className = "quiz-opt";
      opt.textContent = optText;
      opt.addEventListener("click", () => {
        activeQuiz.answers[qi] = oi;
        optsEl.querySelectorAll(".quiz-opt").forEach((o, idx) => o.classList.toggle("chosen", idx === oi));
        updateAnsweredCount();
      });
      optsEl.appendChild(opt);
    });
    wrap.appendChild(card);
  });

  showView("view-quiz");
  const timerEl = document.getElementById("quiz-timer");
  const tick = () => {
    const m = String(Math.floor(activeQuiz.secondsLeft / 60)).padStart(2, "0");
    const s = String(activeQuiz.secondsLeft % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
    timerEl.classList.toggle("urgent", activeQuiz.secondsLeft <= 60);
    if (activeQuiz.secondsLeft <= 0) {
      clearInterval(activeQuiz.timerInterval);
      submitActiveQuiz(true);
      return;
    }
    activeQuiz.secondsLeft--;
  };
  tick();
  activeQuiz.timerInterval = setInterval(tick, 1000);
}

function updateAnsweredCount() {
  const done = activeQuiz.answers.filter(a => a !== -1).length;
  document.getElementById("quiz-answered").textContent = (currentLang === "en") ? `Answered: ${done} / ${activeQuiz.questions.length}` : `أجبت: ${done} / ${activeQuiz.questions.length}`;
}

function cancelQuiz() {
  if (confirm("هل تريد الخروج من الاختبار الحالي دون تسليم؟")) {
    if (activeQuiz && activeQuiz.timerInterval) clearInterval(activeQuiz.timerInterval);
    activeQuiz = null;
    backToPart();
  }
}

async function submitActiveQuiz(timedOut = false) {
  if (!activeQuiz) return;
  if (!timedOut) {
    const unanswered = activeQuiz.answers.filter(a => a === -1).length;
    if (unanswered > 0 && !confirm(`تبقى ${unanswered} سؤالًا بدون إجابة. هل تريد التسليم الآن؟`)) return;
  }
  clearInterval(activeQuiz.timerInterval);
  const finishedType = activeQuiz.type;
  const finishedPart = activeQuiz.partId;
  const finishedSec = activeQuiz.sectionId;

  try {
    const endpoint = finishedType === "section" ? "/api/quiz/submit" : "/api/part_exam/submit";
    const res = await api(endpoint, "POST", {
      part_id: finishedPart,
      section_id: finishedSec,
      session_id: activeQuiz.sessionId,
      answers: activeQuiz.answers,
    });
    activeQuiz = null;
    await loadState("part");
    showResultModal(res, finishedType, finishedPart, finishedSec);
  } catch (e) { alert(e.message); }
}

let lastSuccessSpokenText = "";

function playSuccessChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 - E5 - G5 - C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.11;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  } catch (_) {}
}

function speakArabicText(text) {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const targetPrefix = (currentLang === "en") ? "en" : "ar";
    utter.lang = (currentLang === "en") ? "en-US" : "ar-SA";
    utter.rate = 0.98;
    utter.pitch = 1.04;
    const voices = window.speechSynthesis.getVoices() || [];
    const matchedVoice = voices.find(v => (v.lang || "").toLowerCase().startsWith(targetPrefix));
    if (matchedVoice) utter.voice = matchedVoice;
    window.speechSynthesis.speak(utter);
  } catch (_) {}
}

function replaySuccessVoice() {
  if (lastSuccessSpokenText) speakArabicText(lastSuccessSpokenText);
}

function launchConfetti() {
  const layer = document.getElementById("confetti-layer");
  layer.innerHTML = "";
  layer.classList.remove("hidden");
  const colors = ["#27995B", "#F7F1E5", "#D4A75E", "#44C47C", "#0E4027"];
  for (let i = 0; i < 42; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.left = `${Math.random() * 100}%`;
    el.style.background = colors[i % colors.length];
    el.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
    el.style.animationDelay = `${Math.random() * 0.45}s`;
    layer.appendChild(el);
  }
  setTimeout(() => { layer.classList.add("hidden"); layer.innerHTML = ""; }, 3600);
}

function showResultModal(res, examType, partId, sectionId) {
  const iconEl = document.getElementById("modal-icon");
  iconEl.textContent = res.passed ? "🏆" : (res.locked_24h ? "🔒" : "↻");
  iconEl.classList.toggle("celebrate", !!res.passed);
  document.getElementById("modal-title").textContent = res.title;
  document.getElementById("modal-score").textContent = `${res.score} / ${res.total}`;
  document.getElementById("modal-msg").textContent = res.message;

  const voiceWrap = document.getElementById("modal-voice-wrap");
  if (res.passed) {
    lastSuccessSpokenText = `${res.title}. ${res.message}`;
    voiceWrap.classList.remove("hidden");
    playSuccessChime();
    launchConfetti();
    setTimeout(() => speakArabicText(lastSuccessSpokenText), 420);
  } else {
    lastSuccessSpokenText = "";
    voiceWrap.classList.add("hidden");
  }

  const actions = document.getElementById("modal-actions");
  actions.innerHTML = "";

  const isEn = (currentLang === "en");
  if (res.passed) {
    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.textContent = isEn ? "Continue Journey →" : "متابعة الرحلة ←";
    btn.onclick = () => closeModal();
    actions.appendChild(btn);
  } else if (!res.locked_24h) {
    const retryBtn = document.createElement("button");
    retryBtn.className = "btn btn-primary";
    retryBtn.textContent = isEn ? "Retry Attempt Now" : "إعادة المحاولة الآن";
    retryBtn.onclick = () => {
      closeModal();
      currentPartId = partId;
      currentSectionId = sectionId;
      requestStartExam(examType);
    };
    actions.appendChild(retryBtn);

    if (examType === "section") {
      const reviewBtn = document.createElement("button");
      reviewBtn.className = "btn btn-outline";
      reviewBtn.textContent = isEn ? "Review Lesson" : "مراجعة الدرس";
      reviewBtn.onclick = () => { closeModal(); openSectionSlides(partId, sectionId); };
      actions.appendChild(reviewBtn);
    } else {
      const backBtn = document.createElement("button");
      backBtn.className = "btn btn-outline";
      backBtn.textContent = "مراجعة دروس الجزء";
      backBtn.onclick = () => closeModal();
      actions.appendChild(backBtn);
    }
  } else {
    if (examType === "section") {
      const reviewBtn = document.createElement("button");
      reviewBtn.className = "btn btn-primary";
      reviewBtn.textContent = isEn ? "Review Current Lesson" : "مراجعة الدرس الحالي";
      reviewBtn.onclick = () => { closeModal(); openSectionSlides(partId, sectionId); };
      actions.appendChild(reviewBtn);
    }
    const closeBtn = document.createElement("button");
    closeBtn.className = "btn btn-outline";
    closeBtn.textContent = isEn ? "Back to Sections" : "العودة لقائمة الأقسام";
    closeBtn.onclick = () => closeModal();
    actions.appendChild(closeBtn);
  }

  document.getElementById("result-modal").classList.add("active");
}

async function openXpModal() {
  if (!getToken()) return;
  closeDrawer();
  try {
    const data = await api("/api/xp");
    const isEn = (currentLang === "en");
    document.getElementById("xp-modal-title").textContent = isEn
      ? `Experience Points & Badges — ${data.user_name}`
      : `نقاط الخبرة والشارات — ${data.user_name}`;
    document.getElementById("xp-modal-total").textContent = `${data.xp} XP`;
    document.getElementById("xp-modal-rank").textContent = data.rank;
    document.getElementById("xp-lbl-badges").textContent = isEn ? "🏅 Badges & Milestones" : "🏅 الشارات والمستويات";
    document.getElementById("xp-lbl-rules").textContent = isEn ? "⚡ How You Earn XP" : "⚡ كيف تكسب نقاط XP؟";
    document.getElementById("xp-lbl-history").textContent = isEn ? "📜 Recent XP Log" : "📜 سجل النقاط الأخيرة";
    document.getElementById("xp-close-btn").textContent = isEn ? "Close" : "إغلاق";

    document.getElementById("xp-badges-grid").innerHTML = data.badges.map(b => `
      <div style="background:var(--ivory);border:1.5px solid ${b.unlocked ? 'var(--gold)' : 'var(--border)'};opacity:${b.unlocked ? 1 : 0.55};border-radius:11px;padding:9px 10px;text-align:center;">
        <div style="font-size:20px;">${b.icon}</div>
        <div style="font-size:12.5px;font-weight:800;margin-top:2px;">${b.name}</div>
        <div style="font-size:11px;color:var(--text-muted);">${b.desc}</div>
        <div style="font-size:11px;font-weight:800;margin-top:4px;color:${b.unlocked ? 'var(--success)' : 'var(--text-muted)'};">${b.unlocked ? (isEn ? "✓ Unlocked" : "✓ مفتوحة") : (isEn ? "🔒 Locked" : "🔒 مقفلة")}</div>
      </div>
    `).join("");

    document.getElementById("xp-rules-list").innerHTML = data.rules.map(r => `
      <div style="display:flex;justify-content:space-between;align-items:center;background:var(--ivory);border:1px solid var(--border);border-radius:9px;padding:7px 12px;font-size:13px;">
        <span>${r.label}</span>
        <strong style="color:var(--success);direction:ltr;">${r.pts}</strong>
      </div>
    `).join("");

    document.getElementById("xp-history-list").innerHTML = data.history.map(h => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--ivory);border:1px solid var(--border);border-radius:9px;padding:7px 12px;font-size:12.5px;">
        <div>
          <div style="font-weight:700;">${h.label}</div>
          <small style="color:var(--text-muted);direction:ltr;display:inline-block;">${h.date}</small>
        </div>
        <strong style="color:var(--gold-text);direction:ltr;white-space:nowrap;">${h.xp}</strong>
      </div>
    `).join("");

    document.getElementById("xp-modal").classList.add("active");
  } catch (e) { alert(e.message); }
}

function closeXpModal() { document.getElementById("xp-modal").classList.remove("active"); }

function closeModal() { if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (_) {} } document.getElementById("result-modal").classList.remove("active"); }

function toggleDemoMode() {
  demoMode = !demoMode;
  document.getElementById("drawer-demo-box").classList.toggle("active", demoMode);
  document.getElementById("demo-toggle-btn").innerHTML = demoMode
    ? "<span>🧪 وضع المعاينة التجريبية: مفعّل</span><span>✓</span>"
    : "<span>🧪 وضع المعاينة التجريبية: مغلق</span><span></span>";
  loadState(currentPartId ? "part" : "dashboard");
}

async function demoAction(action) {
  closeDrawer();
  await api("/api/demo/action", "POST", { action });
  if (action === "seed_analytics") await loadState("analytics");
  else await loadState(currentPartId ? "part" : "dashboard");
}

applyLangUI();
loadState();
