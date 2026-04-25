/* ============================================================
   TranslatePro v2 – Frontend Application
   Powered by MyMemory Free API — no API key required
   ============================================================ */

(function () {
  'use strict';

  // ── Storage keys ─────────────────────────────────────────────
  const KEY_BACKEND = 'tp_backend_url';
  const KEY_HISTORY = 'tp_history';
  const KEY_THEME   = 'tp_theme';
  const DEFAULT_URL = 'http://localhost:3001';
  const MAX_HISTORY = 50;

  // ── State ────────────────────────────────────────────────────
  let debounceTimer;

  // ── DOM helpers ──────────────────────────────────────────────
  const $ = id => document.getElementById(id);

  const el = {
    html:             document.documentElement,
    themeBtn:         $('themeBtn'),
    settingsBtn:      $('settingsBtn'),
    historyBtn:       $('historyBtn'),
    sourceLang:       $('sourceLang'),
    targetLang:       $('targetLang'),
    swapBtn:          $('swapBtn'),
    sourceText:       $('sourceText'),
    charCount:        $('charCount'),
    clearBtn:         $('clearBtn'),
    translateBtn:     $('translateBtn'),
    detectedLang:     $('detectedLang'),
    resultArea:       $('resultArea'),
    copyBtn:          $('copyBtn'),
    speakBtn:         $('speakBtn'),
    copyToast:        $('copyToast'),
    progressBar:      $('progressBar'),
    errorBanner:      $('errorBanner'),
    sourceLangLabel:  $('sourceLangLabel'),
    targetLangLabel:  $('targetLangLabel'),
    historyDrawer:    $('historyDrawer'),
    closeHistoryBtn:  $('closeHistoryBtn'),
    historyList:      $('historyList'),
    clearHistoryBtn:  $('clearHistoryBtn'),
    settingsOverlay:  $('settingsOverlay'),
    closeSettingsBtn: $('closeSettingsBtn'),
    cancelSettingsBtn:$('cancelSettingsBtn'),
    saveSettingsBtn:  $('saveSettingsBtn'),
    backendUrl:       $('backendUrl'),
    saveStatus:       $('saveStatus'),
    backdrop:         $('backdrop'),
  };

  // ── Theme ─────────────────────────────────────────────────────
  function initTheme() {
    const saved = localStorage.getItem(KEY_THEME) || 'dark';
    el.html.setAttribute('data-theme', saved);
  }

  function toggleTheme() {
    const next = el.html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    el.html.setAttribute('data-theme', next);
    localStorage.setItem(KEY_THEME, next);
  }

  // ── Backend URL ───────────────────────────────────────────────
  function getBackendUrl() {
    return (localStorage.getItem(KEY_BACKEND) || DEFAULT_URL).replace(/\/$/, '');
  }

  // ── Settings ──────────────────────────────────────────────────
  function openSettings() {
    el.backendUrl.value = getBackendUrl();
    el.saveStatus.className = 'save-status';
    el.settingsOverlay.classList.add('open');
    el.settingsOverlay.setAttribute('aria-hidden', 'false');
    showBackdrop();
  }

  function closeSettings() {
    el.settingsOverlay.classList.remove('open');
    el.settingsOverlay.setAttribute('aria-hidden', 'true');
    hideBackdrop();
  }

  function saveSettings() {
    const url = el.backendUrl.value.trim() || DEFAULT_URL;
    localStorage.setItem(KEY_BACKEND, url);
    el.saveStatus.textContent = 'Settings saved!';
    el.saveStatus.className = 'save-status success';
    setTimeout(closeSettings, 700);
  }

  // ── Languages ─────────────────────────────────────────────────
  // MyMemory supports standard BCP-47 / ISO 639-1 codes
  const LANGUAGES = [
    { code: 'af', name: 'Afrikaans' },  { code: 'sq', name: 'Albanian' },
    { code: 'am', name: 'Amharic' },    { code: 'ar', name: 'Arabic' },
    { code: 'hy', name: 'Armenian' },   { code: 'az', name: 'Azerbaijani' },
    { code: 'eu', name: 'Basque' },     { code: 'be', name: 'Belarusian' },
    { code: 'bn', name: 'Bengali' },    { code: 'bs', name: 'Bosnian' },
    { code: 'bg', name: 'Bulgarian' },  { code: 'ca', name: 'Catalan' },
    { code: 'zh-CN', name: 'Chinese (Simplified)' },
    { code: 'zh-TW', name: 'Chinese (Traditional)' },
    { code: 'hr', name: 'Croatian' },   { code: 'cs', name: 'Czech' },
    { code: 'da', name: 'Danish' },     { code: 'nl', name: 'Dutch' },
    { code: 'en', name: 'English' },    { code: 'eo', name: 'Esperanto' },
    { code: 'et', name: 'Estonian' },   { code: 'fi', name: 'Finnish' },
    { code: 'fr', name: 'French' },     { code: 'gl', name: 'Galician' },
    { code: 'ka', name: 'Georgian' },   { code: 'de', name: 'German' },
    { code: 'el', name: 'Greek' },      { code: 'gu', name: 'Gujarati' },
    { code: 'ht', name: 'Haitian Creole'},{ code: 'ha', name: 'Hausa' },
    { code: 'he', name: 'Hebrew' },     { code: 'hi', name: 'Hindi' },
    { code: 'hu', name: 'Hungarian' },  { code: 'is', name: 'Icelandic' },
    { code: 'id', name: 'Indonesian' }, { code: 'ga', name: 'Irish' },
    { code: 'it', name: 'Italian' },    { code: 'ja', name: 'Japanese' },
    { code: 'kn', name: 'Kannada' },    { code: 'kk', name: 'Kazakh' },
    { code: 'km', name: 'Khmer' },      { code: 'ko', name: 'Korean' },
    { code: 'ku', name: 'Kurdish' },    { code: 'lo', name: 'Lao' },
    { code: 'la', name: 'Latin' },      { code: 'lv', name: 'Latvian' },
    { code: 'lt', name: 'Lithuanian' }, { code: 'mk', name: 'Macedonian' },
    { code: 'ms', name: 'Malay' },      { code: 'ml', name: 'Malayalam' },
    { code: 'mt', name: 'Maltese' },    { code: 'mi', name: 'Maori' },
    { code: 'mr', name: 'Marathi' },    { code: 'mn', name: 'Mongolian' },
    { code: 'ne', name: 'Nepali' },     { code: 'no', name: 'Norwegian' },
    { code: 'fa', name: 'Persian' },    { code: 'pl', name: 'Polish' },
    { code: 'pt', name: 'Portuguese' }, { code: 'pa', name: 'Punjabi' },
    { code: 'ro', name: 'Romanian' },   { code: 'ru', name: 'Russian' },
    { code: 'sr', name: 'Serbian' },    { code: 'si', name: 'Sinhala' },
    { code: 'sk', name: 'Slovak' },     { code: 'sl', name: 'Slovenian' },
    { code: 'so', name: 'Somali' },     { code: 'es', name: 'Spanish' },
    { code: 'sw', name: 'Swahili' },    { code: 'sv', name: 'Swedish' },
    { code: 'tl', name: 'Tagalog' },    { code: 'tg', name: 'Tajik' },
    { code: 'ta', name: 'Tamil' },      { code: 'te', name: 'Telugu' },
    { code: 'th', name: 'Thai' },       { code: 'tr', name: 'Turkish' },
    { code: 'uk', name: 'Ukrainian' },  { code: 'ur', name: 'Urdu' },
    { code: 'uz', name: 'Uzbek' },      { code: 'vi', name: 'Vietnamese' },
    { code: 'cy', name: 'Welsh' },      { code: 'yi', name: 'Yiddish' },
    { code: 'yo', name: 'Yoruba' },     { code: 'zu', name: 'Zulu' }
  ];

  function getLangName(code) {
    const found = LANGUAGES.find(l => l.code === code);
    return found ? found.name : code.toUpperCase();
  }

  function populateLanguages() {
    LANGUAGES.forEach(lang => {
      const srcOpt = document.createElement('option');
      srcOpt.value = lang.code;
      srcOpt.textContent = lang.name;
      el.sourceLang.appendChild(srcOpt);

      const tgtOpt = srcOpt.cloneNode(true);
      if (lang.code === 'es') tgtOpt.selected = true;
      el.targetLang.appendChild(tgtOpt);
    });
  }

  function updateLabels() {
    const src = el.sourceLang.value;
    el.sourceLangLabel.textContent = src === 'auto' ? 'Source Text' : getLangName(src);
    el.targetLangLabel.textContent = getLangName(el.targetLang.value);
  }

  // ── Char counter ──────────────────────────────────────────────
  function updateCharCount() {
    const len = el.sourceText.value.length;
    el.charCount.textContent = `${len} / 5000`;
    el.charCount.classList.toggle('warn', len > 4500);
  }

  // ── Swap ──────────────────────────────────────────────────────
  function swapLanguages() {
    const srcVal = el.sourceLang.value;
    const tgtVal = el.targetLang.value;
    const srcText = el.sourceText.value;
    const resultEl = el.resultArea.querySelector('.result-text');
    const resultText = resultEl ? resultEl.textContent : '';

    if (srcVal !== 'auto') {
      el.sourceLang.value = tgtVal;
      el.targetLang.value = srcVal;
    } else {
      el.sourceLang.value = tgtVal;
    }

    if (resultText) {
      el.sourceText.value = resultText;
      showResult(srcText);
    }

    updateLabels();
    updateCharCount();
    el.detectedLang.classList.remove('visible');
  }

  // ── Translate ─────────────────────────────────────────────────
  async function translate() {
    const text = el.sourceText.value.trim();
    if (!text) return;

    const backend    = getBackendUrl();
    const sourceLang = el.sourceLang.value;
    const targetLang = el.targetLang.value;

    setLoading(true);
    hideError();

    try {
      const res = await fetch(`${backend}/api/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, sourceLang, targetLang })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Translation failed.');

      showResult(data.translatedText);

      // Show detected language badge
      if (data.detectedSourceLanguage) {
        el.detectedLang.textContent = `Detected: ${getLangName(data.detectedSourceLanguage)}`;
        el.detectedLang.classList.add('visible');
      }

      // Enable TTS if browser supports it
      if ('speechSynthesis' in window) {
        el.speakBtn.style.display = 'flex';
        el.speakBtn._text = data.translatedText;
        el.speakBtn._lang = targetLang;
      }

      // Save to history
      addToHistory({
        source: text,
        result: data.translatedText,
        sourceLang: data.detectedSourceLanguage || sourceLang,
        targetLang,
        time: new Date().toISOString()
      });

    } catch (err) {
      const msg = err.message.includes('fetch')
        ? 'Cannot connect to backend. Is the server running? Check Settings.'
        : err.message;
      showError(msg);
    } finally {
      setLoading(false);
    }
  }

  // ── UI helpers ────────────────────────────────────────────────
  function showResult(text) {
    el.resultArea.innerHTML = '';
    const div = document.createElement('div');
    div.className = 'result-text';
    div.textContent = text;
    el.resultArea.appendChild(div);
  }

  function resetResult() {
    el.resultArea.innerHTML = `
      <div class="result-placeholder">
        <div class="placeholder-grid">
          <span></span><span></span><span></span>
          <span></span><span></span>
          <span></span><span></span><span></span><span></span>
        </div>
        <p>Translation appears here</p>
      </div>`;
  }

  function setLoading(state) {
    el.translateBtn.disabled = state;
    el.translateBtn.classList.toggle('loading', state);
    if (state) {
      el.progressBar.classList.add('active');
      el.progressBar.classList.remove('done');
    } else {
      el.progressBar.classList.remove('active');
      el.progressBar.classList.add('done');
      setTimeout(() => el.progressBar.classList.remove('done'), 600);
    }
  }

  function showError(msg) {
    el.errorBanner.textContent = `⚠ ${msg}`;
    el.errorBanner.classList.add('visible');
  }

  function hideError() {
    el.errorBanner.classList.remove('visible');
  }

  // ── Copy ──────────────────────────────────────────────────────
  function copyResult() {
    const resultEl = el.resultArea.querySelector('.result-text');
    if (!resultEl) return;
    navigator.clipboard.writeText(resultEl.textContent).then(() => {
      el.copyToast.classList.add('show');
      setTimeout(() => el.copyToast.classList.remove('show'), 2000);
    }).catch(() => {
      const range = document.createRange();
      range.selectNodeContents(resultEl);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      document.execCommand('copy');
      window.getSelection().removeAllRanges();
    });
  }

  // ── Speak ─────────────────────────────────────────────────────
  function speakResult() {
    if (!('speechSynthesis' in window) || !el.speakBtn._text) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(el.speakBtn._text);
    utt.lang = el.speakBtn._lang || 'en';
    window.speechSynthesis.speak(utt);
  }

  // ── History ───────────────────────────────────────────────────
  function getHistory() {
    try { return JSON.parse(localStorage.getItem(KEY_HISTORY) || '[]'); }
    catch { return []; }
  }

  function addToHistory(item) {
    const history = getHistory();
    history.unshift(item);
    if (history.length > MAX_HISTORY) history.pop();
    localStorage.setItem(KEY_HISTORY, JSON.stringify(history));
    if (el.historyDrawer.classList.contains('open')) renderHistory();
  }

  function renderHistory() {
    const history = getHistory();
    if (!history.length) {
      el.historyList.innerHTML = '<div class="empty-state">No translations yet</div>';
      return;
    }
    el.historyList.innerHTML = history.map((item, i) => `
      <div class="history-item" data-index="${i}">
        <div class="history-meta">
          <span class="history-langs">${getLangName(item.sourceLang)} → ${getLangName(item.targetLang)}</span>
          <span class="history-time">${formatTime(item.time)}</span>
        </div>
        <div class="history-source">${esc(item.source)}</div>
        <div class="history-result">${esc(item.result)}</div>
      </div>`).join('');

    el.historyList.querySelectorAll('.history-item').forEach(node => {
      node.addEventListener('click', () => {
        const entry = getHistory()[parseInt(node.dataset.index)];
        if (!entry) return;
        el.sourceText.value = entry.source;
        if (entry.sourceLang && entry.sourceLang !== 'auto') el.sourceLang.value = entry.sourceLang;
        el.targetLang.value = entry.targetLang;
        showResult(entry.result);
        updateLabels();
        updateCharCount();
        closeHistoryDrawer();
      });
    });
  }

  function formatTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' +
             d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch { return ''; }
  }

  function esc(str) {
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // ── Drawer ────────────────────────────────────────────────────
  function openHistoryDrawer() {
    renderHistory();
    el.historyDrawer.classList.add('open');
    el.historyDrawer.setAttribute('aria-hidden', 'false');
    showBackdrop();
  }

  function closeHistoryDrawer() {
    el.historyDrawer.classList.remove('open');
    el.historyDrawer.setAttribute('aria-hidden', 'true');
    hideBackdrop();
  }

  function showBackdrop() { el.backdrop.classList.add('visible'); }
  function hideBackdrop() { el.backdrop.classList.remove('visible'); }

  // ── Input events ──────────────────────────────────────────────
  function handleInput() {
    updateCharCount();
    hideError();
    el.detectedLang.classList.remove('visible');
    clearTimeout(debounceTimer);
    if (el.sourceText.value.trim()) {
      debounceTimer = setTimeout(translate, 1200);
    }
  }

  function handleKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); translate(); }
    if (e.key === 'Escape') { closeSettings(); closeHistoryDrawer(); }
  }

  // ── Init ──────────────────────────────────────────────────────
  function init() {
    initTheme();
    populateLanguages();
    updateLabels();
    updateCharCount();

    // Bind events
    el.themeBtn.addEventListener('click', toggleTheme);
    el.settingsBtn.addEventListener('click', openSettings);
    el.historyBtn.addEventListener('click', openHistoryDrawer);
    el.closeHistoryBtn.addEventListener('click', closeHistoryDrawer);
    el.clearHistoryBtn.addEventListener('click', () => {
      localStorage.removeItem(KEY_HISTORY);
      renderHistory();
    });
    el.closeSettingsBtn.addEventListener('click', closeSettings);
    el.cancelSettingsBtn.addEventListener('click', closeSettings);
    el.saveSettingsBtn.addEventListener('click', saveSettings);
    el.backdrop.addEventListener('click', () => { closeSettings(); closeHistoryDrawer(); });

    el.swapBtn.addEventListener('click', swapLanguages);
    el.clearBtn.addEventListener('click', () => {
      el.sourceText.value = '';
      resetResult();
      el.speakBtn.style.display = 'none';
      el.detectedLang.classList.remove('visible');
      hideError();
      updateCharCount();
    });

    el.translateBtn.addEventListener('click', translate);
    el.copyBtn.addEventListener('click', copyResult);
    el.speakBtn.addEventListener('click', speakResult);
    el.sourceText.addEventListener('input', handleInput);
    el.sourceLang.addEventListener('change', updateLabels);
    el.targetLang.addEventListener('change', updateLabels);
    document.addEventListener('keydown', handleKeydown);
  }

  document.addEventListener('DOMContentLoaded', init);

})();
