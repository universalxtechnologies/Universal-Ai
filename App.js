/* ============================================================
   Universal Ai — Web App Logic Engine
   ============================================================ */

// ---- Telegram Web App SDK ----
const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor('#0a0a14');
  tg.setBackgroundColor('#0a0a14');
}

// ---- State ----
const state = {
  currentPage: 'dashboard',
  chatHistory: [],
  settings: {
    theme: 'dark',
    model: 'universal-ai-v1',
    temperature: 0.7,
    sound: true,
    notifications: true,
    language: 'en'
  },
  user: null,
  codeEditor: null
};

// ---- DOM Helpers ----
const $ = (sel, root = document) =&gt; root.querySelector(sel);
const $$ = (sel, root = document) =&gt; [...root.querySelectorAll(sel)];
const el = (tag, cls, html = '') =&gt; {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};

// ---- Storage ----
const storage = {
  get: (key) =&gt; { try { return JSON.parse(localStorage.getItem('ua_' + key)); } catch { return null; } },
  set: (key, val) =&gt; localStorage.setItem('ua_' + key, JSON.stringify(val)),
  remove: (key) =&gt; localStorage.removeItem('ua_' + key)
};

// ---- Init ----
function init() {
  loadSettings();
  setupNavigation();
  setupTelegramUser();
  setupChat();
  setupCodeEditor();
  setupTools();
  setupSettings();
  setupAnimations();
  restoreState();
  console.log('✅ Universal Ai Web App initialized');
}

// ---- Settings ----
function loadSettings() {
  const saved = storage.get('settings');
  if (saved) Object.assign(state.settings, saved);
  applySettings();
}

function applySettings() {
  document.documentElement.dataset.theme = state.settings.theme;
  const modelSelect = $('#modelSelect');
  if (modelSelect) modelSelect.value = state.settings.model;
  const tempSlider = $('#tempSlider');
  if (tempSlider) tempSlider.value = state.settings.temperature;
  const tempVal = $('#tempVal');
  if (tempVal) tempVal.textContent = state.settings.temperature;
}

function saveSettings() {
  storage.set('settings', state.settings);
  toast('Settings saved ✅', 'success');
}

// ---- Telegram User ----
function setupTelegramUser() {
  if (tg?.initDataUnsafe?.user) {
    state.user = tg.initDataUnsafe.user;
    const avatar = $('#userAvatar');
    const name = $('#userName');
    if (avatar) avatar.textContent = state.user.first_name?.[0] || 'U';
    if (name) name.textContent = state.user.first_name || 'User';
  } else {
    const avatar = $('#userAvatar');
    const name = $('#userName');
    if (avatar) avatar.textContent = 'U';
    if (name) name.textContent = 'Guest';
  }
}

// ---- Navigation ----
function setupNavigation() {
  $$('.nav a').forEach(link =&gt; {
    link.addEventListener('click', (e) =&gt; {
      e.preventDefault();
      const page = link.dataset.page;
      if (page) navigateTo(page);
    });
  });
  // Mobile toggle
  const toggle = $('#sidebarToggle');
  if (toggle) {
    toggle.addEventListener('click', () =&gt; {
      $('.sidebar')?.classList.toggle('open');
    });
  }
}

function navigateTo(page) {
  state.currentPage = page;
  $$('.page').forEach(p =&gt; p.classList.remove('active'));
  $(`#${page}`)?.classList.add('active');
  $$('.nav a').forEach(a =&gt; a.classList.toggle('active', a.dataset.page === page));
  // Update topbar title
  const titles = {
    dashboard: 'Dashboard',
    chat: 'AI Chat',
    code: 'Code Playground',
    tools: 'Quick Tools',
    settings: 'Settings',
    about: 'About Universal Ai'
  };
  const titleEl = $('#pageTitle');
  if (titleEl) titleEl.textContent = titles[page] || 'Universal Ai';
