(() => {
  const CHAPTERS = [
    'Al-Fatihah','Al-Baqarah','Ali Imran','An-Nisa','Al-Ma’idah','Al-An’am','Al-A’raf','Al-Anfal','At-Tawbah','Yunus','Hud','Yusuf','Ar-Ra’d','Ibrahim','Al-Hijr','An-Nahl','Al-Isra','Al-Kahf','Maryam','Ta-Ha','Al-Anbiya','Al-Hajj','Al-Mu’minun','An-Nur','Al-Furqan','Ash-Shu’ara','An-Naml','Al-Qasas','Al-Ankabut','Ar-Rum','Luqman','As-Sajdah','Al-Ahzab','Saba','Fatir','Ya-Sin','As-Saffat','Sad','Az-Zumar','Ghafir','Fussilat','Ash-Shura','Az-Zukhruf','Ad-Dukhan','Al-Jathiyah','Al-Ahqaf','Muhammad','Al-Fath','Al-Hujurat','Qaf','Adh-Dhariyat','At-Tur','An-Najm','Al-Qamar','Ar-Rahman','Al-Waqi’ah','Al-Hadid','Al-Mujadila','Al-Hashr','Al-Mumtahanah','As-Saff','Al-Jumu’ah','Al-Munafiqun','At-Taghabun','At-Talaq','At-Tahrim','Al-Mulk','Al-Qalam','Al-Haqqah','Al-Ma’arij','Nuh','Al-Jinn','Al-Muzzammil','Al-Muddaththir','Al-Qiyamah','Al-Insan','Al-Mursalat','An-Naba','An-Nazi’at','Abasa','At-Takwir','Al-Infitar','Al-Mutaffifin','Al-Inshiqaq','Al-Buruj','At-Tariq','Al-A’la','Al-Ghashiyah','Al-Fajr','Al-Balad','Ash-Shams','Al-Layl','Ad-Duha','Ash-Sharh','At-Tin','Al-Alaq','Al-Qadr','Al-Bayyinah','Az-Zalzalah','Al-Adiyat','Al-Qari’ah','At-Takathur','Al-Asr','Al-Humazah','Al-Fil','Quraysh','Al-Ma’un','Al-Kawthar','Al-Kafirun','An-Nasr','Al-Masad','Al-Ikhlas','Al-Falaq','An-Nas'
  ];

  const RECITERS = [
    { id: 'ar.alafasy', name: 'Mishary Alafasy' },
    { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit Murattal' },
    { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary' },
    { id: 'ar.minshawi', name: 'Mohamed Siddiq Al-Minshawi' },
    { id: 'ar.saoodshuraym', name: 'Saud Al-Shuraim' }
  ];

  const PREFERRED_ENGLISH_VOICES = [
    'Microsoft Aria',
    'Microsoft Jenny',
    'Google UK English Female',
    'Siri'
  ];

  const QURAN_BOOKMARK_KEY = 'dhikrTownQuranBookmark_v1';

  const FALLBACK = [
    { number: 1, arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', transliteration: 'Bismi Allāhi ar-Raḥmāni ar-Raḥīm', translation: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.', audio: '' },
    { number: 2, arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ', transliteration: 'Al-ḥamdu lillāhi rabbi al-ʿālamīn', translation: 'All praise is due to Allah, Lord of the worlds.', audio: '' }
  ];

  let loadedChapter = null;
  let loadedReciter = null;
  let currentAyahs = [];
  let audioEl = null;
  let isPlaying = false;
  let playIndex = 0;
  let speechReady = false;

  function injectStyles() {
    if (document.getElementById('quran-reader-styles')) return;
    const style = document.createElement('style');
    style.id = 'quran-reader-styles';
    style.textContent = `
      .quran-reader-modal{position:fixed;inset:0;z-index:7000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(8,10,18,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
      .quran-reader-modal.hidden{display:none}.quran-reader-panel{width:min(96vw,940px);height:min(90dvh,820px);display:flex;flex-direction:column;background:#1c2331;border:4px solid #3d4b63;box-shadow:0 24px 70px rgba(0,0,0,.48);color:#fff3cf;font-family:var(--pixel-font,monospace)}
      .quran-reader-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:4px solid #3d4b63;background:rgba(15,23,42,.88)}.quran-reader-title{font-size:1.65rem;line-height:1;color:#facc15;text-shadow:0 0 10px rgba(250,204,21,.65)}
      .quran-reader-controls{display:grid;grid-template-columns:repeat(3,minmax(150px,1fr));gap:8px;align-items:center;max-width:680px}.quran-reader-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;margin-top:8px;grid-column:1/-1}
      .quran-reader-select,.quran-reader-close,.quran-reader-btn{font-family:var(--pixel-font,monospace);border:3px solid #475569;background:#050816;color:#fff;padding:8px 10px;font-size:1rem}.quran-reader-close{cursor:pointer;background:#ef4444;border-color:#991b1b;color:#fff;font-size:1.25rem;line-height:1}.quran-reader-btn{cursor:pointer;background:#2563eb;border-color:#1d4ed8}.quran-reader-btn.stop{background:#dc2626;border-color:#991b1b}.quran-reader-btn.next{background:#059669;border-color:#047857}.quran-reader-btn:disabled{opacity:.45;cursor:not-allowed}
      .quran-reader-body{padding:14px;overflow:auto;display:flex;flex-direction:column;gap:12px}.quran-reader-status{font-size:1.1rem;color:#67e8f9;padding:12px;text-align:center;background:rgba(15,23,42,.72);border:3px solid #334155}.quran-ayah{background:rgba(15,23,42,.9);border:3px solid #334155;padding:14px;box-shadow:4px 4px 0 rgba(0,0,0,.22);transition:filter .2s,border-color .2s,transform .2s}.quran-ayah.is-playing{border-color:#facc15;filter:drop-shadow(0 0 12px rgba(250,204,21,.65));transform:translateY(-2px)}
      .quran-ayah-number{color:#facc15;font-size:1rem;margin-bottom:8px}.quran-arabic{font-family:'Amiri',serif;direction:rtl;text-align:right;font-size:2rem;line-height:2.05;color:#fff}.quran-translit{font-size:1.05rem;color:#93c5fd;line-height:1.25;margin-top:8px}.quran-translation{font-size:1.08rem;color:#e2e8f0;line-height:1.25;margin-top:8px}.quran-reader-foot{padding:10px 14px;border-top:4px solid #3d4b63;display:flex;justify-content:space-between;gap:10px;align-items:center;background:rgba(15,23,42,.88)}.quran-reader-hint{color:#cbd5e1;font-size:.95rem;line-height:1.1}
      @media(max-width:760px){.quran-reader-panel{height:92dvh}.quran-reader-head{display:block}.quran-reader-title{font-size:1.25rem;margin-bottom:8px}.quran-reader-controls{grid-template-columns:1fr}.quran-reader-actions{grid-column:auto}.quran-arabic{font-size:1.55rem}.quran-reader-select{width:100%}}
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    injectStyles();
    let modal = document.getElementById('quran-reader-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'quran-reader-modal';
    modal.className = 'quran-reader-modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="quran-reader-panel">
        <div class="quran-reader-head">
          <div class="quran-reader-title">📖 Quran Reader</div>
          <div class="quran-reader-controls">
            <select id="quran-reader-chapter" class="quran-reader-select" aria-label="Choose surah"></select>
            <select id="quran-reader-reciter" class="quran-reader-select" aria-label="Choose Arabic reciter"></select>
            <select id="quran-reader-voice" class="quran-reader-select" aria-label="Choose English voice"><option value="auto">Best English Voice</option></select>
            <select id="quran-reader-mode" class="quran-reader-select" aria-label="Choose voice mode">
              <option value="bilingual">Arabic + English</option>
              <option value="arabic">Arabic only</option>
            </select>
            <select id="quran-reader-flow" class="quran-reader-select" aria-label="Choose playback flow">
              <option value="auto">Auto play</option>
              <option value="perayah">Stop per ayah</option>
            </select>
            <div class="quran-bookmark-bar">
              <span id="quran-bookmark-status" class="quran-bookmark-status">No Quran bookmark yet.</span>
              <button id="quran-save-bookmark-btn" class="quran-bookmark-btn" type="button">Save Bookmark</button>
              <button id="quran-continue-bookmark-btn" class="quran-bookmark-btn continue" type="button">Continue</button>
              <button id="quran-clear-bookmark-btn" class="quran-bookmark-btn clear" type="button">Clear</button>
            </div>
            <div class="quran-reader-actions">
              <button id="quran-listen-btn" class="quran-reader-btn" type="button">Listen</button>
              <button id="quran-next-btn" class="quran-reader-btn next" type="button" disabled>Next Ayah</button>
              <button id="quran-stop-btn" class="quran-reader-btn stop" type="button">Stop</button>
              <button class="quran-reader-close" type="button" aria-label="Close Quran reader">×</button>
            </div>
          </div>
        </div>
        <div id="quran-reader-body" class="quran-reader-body"></div>
      </div>`;
    document.body.appendChild(modal);

    const chapterSelect = modal.querySelector('#quran-reader-chapter');
    CHAPTERS.forEach((name, i) => {
      const opt = document.createElement('option'); opt.value = String(i + 1); opt.textContent = `${i + 1}. ${name}`; if (i + 1 === 18) opt.selected = true; chapterSelect.appendChild(opt);
    });

    const reciterSelect = modal.querySelector('#quran-reader-reciter');
    RECITERS.forEach(r => { const opt = document.createElement('option'); opt.value = r.id; opt.textContent = r.name; reciterSelect.appendChild(opt); });

    chapterSelect.addEventListener('change', () => loadChapter(Number(chapterSelect.value), reciterSelect.value));
    reciterSelect.addEventListener('change', () => loadChapter(Number(chapterSelect.value), reciterSelect.value));
    modal.querySelector('#quran-listen-btn').addEventListener('click', startListening);
    modal.querySelector('#quran-stop-btn').addEventListener('click', stopListening);
    modal.querySelector('#quran-next-btn').addEventListener('click', playNextManual);
    modal.querySelector('#quran-save-bookmark-btn').addEventListener('click', () => saveBookmark(getCurrentPositionForBookmark()));
    modal.querySelector('#quran-continue-bookmark-btn').addEventListener('click', continueFromBookmark);
    modal.querySelector('#quran-clear-bookmark-btn').addEventListener('click', clearBookmark);
    ['#quran-reader-mode','#quran-reader-flow','#quran-reader-voice'].forEach(sel => modal.querySelector(sel)?.addEventListener('change', () => saveReaderSettingsToBookmark(false)));
    modal.querySelectorAll('.quran-reader-close').forEach(btn => btn.addEventListener('click', closeQuranReader));
    modal.addEventListener('click', ev => { if (ev.target === modal) closeQuranReader(); });
    window.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeQuranReader(); });
    loadVoicesIntoSelect();
    hydrateReaderFromBookmark();
    renderBookmarkStatus();
    if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = loadVoicesIntoSelect;
    return modal;
  }

  function loadVoicesIntoSelect() {
    if (!('speechSynthesis' in window)) return;
    const select = document.getElementById('quran-reader-voice');
    if (!select) return;
    const current = select.value || 'auto';
    const voices = window.speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang) || /english/i.test(v.name));
    const ranked = [...voices].sort((a, b) => voiceScore(b) - voiceScore(a));
    select.innerHTML = '<option value="auto">Best English Voice</option>';
    ranked.forEach((v, idx) => {
      const opt = document.createElement('option'); opt.value = v.name; opt.textContent = `${v.name} (${v.lang})`; select.appendChild(opt);
    });
    select.value = [...select.options].some(o => o.value === current) ? current : 'auto';
    speechReady = true;
  }

  function voiceScore(v) {
    const n = v.name.toLowerCase();
    const index = PREFERRED_ENGLISH_VOICES.findIndex(name => n.includes(name.toLowerCase()));
    if (index >= 0) return 100 - index;
    if (n.includes('neural')) return 70;
    if (n.includes('google') || n.includes('microsoft') || n.includes('siri')) return 60;
    if (/^en[-_]gb/i.test(v.lang)) return 45;
    if (/^en/i.test(v.lang)) return 30;
    return 0;
  }

  function pickBestEnglishVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    const selected = document.getElementById('quran-reader-voice')?.value || 'auto';
    if (selected !== 'auto') return voices.find(v => v.name === selected) || null;
    return voices.filter(v => /^en[-_]/i.test(v.lang) || /english/i.test(v.name)).sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null;
  }

  function setStatus(message) {
    const body = document.getElementById('quran-reader-body');
    if (body) body.innerHTML = `<div class="quran-reader-status">${escapeHtml(message)}</div>`;
  }

  async function loadChapter(chapter = 18, reciter = 'ar.alafasy') {
    stopListening();
    loadedChapter = chapter; loadedReciter = reciter; saveReaderSettingsToBookmark(false); setStatus('Loading verses and audio...');
    try {
      const url = `https://api.alquran.cloud/v1/surah/${chapter}/editions/quran-uthmani,en.sahih,en.transliteration,${reciter}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Quran API request failed');
      const json = await res.json();
      const [arabic, english, translit, audio] = json.data || [];
      if (!arabic?.ayahs || !english?.ayahs) throw new Error('Unexpected Quran API response');
      currentAyahs = arabic.ayahs.map((a, i) => ({ number: i + 1, arabic: a.text, translation: english.ayahs[i]?.text || '', transliteration: translit?.ayahs?.[i]?.text || '', audio: audio?.ayahs?.[i]?.audio || '' }));
      renderAyahs(currentAyahs);
    } catch (err) {
      console.warn(err); currentAyahs = FALLBACK; renderAyahs(currentAyahs);
      const body = document.getElementById('quran-reader-body');
      const note = document.createElement('div'); note.className = 'quran-reader-status'; note.textContent = 'Offline fallback shown. Connect to the internet to load full surah audio.'; body?.prepend(note);
    }
  }

  function renderAyahs(ayahs) {
    const body = document.getElementById('quran-reader-body'); if (!body) return;
    body.innerHTML = ayahs.map((a, idx) => `
      <article class="quran-ayah" id="quran-ayah-${idx}">
        <div class="quran-ayah-number">Ayah ${a.number}</div>
        <div class="quran-arabic">${escapeHtml(a.arabic)}</div>
        <div class="quran-translit">${escapeHtml(a.transliteration || 'Transliteration unavailable for this ayah.')}</div>
        <div class="quran-translation">${escapeHtml(a.translation)}</div>
      </article>`).join('');
  }

  function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[c])); }

  function openQuranReader() {
    const modal = ensureModal(); modal.classList.remove('hidden'); loadVoicesIntoSelect();
    renderBookmarkStatus();
    const chapter = Number(document.getElementById('quran-reader-chapter')?.value || 18);
    const reciter = document.getElementById('quran-reader-reciter')?.value || 'ar.alafasy';
    if (loadedChapter !== chapter || loadedReciter !== reciter || !currentAyahs.length) loadChapter(chapter, reciter);
  }

  function closeQuranReader() { saveBookmark(getCurrentPositionForBookmark(), false); stopListening(); document.getElementById('quran-reader-modal')?.classList.add('hidden'); }
  function getMode() { return document.getElementById('quran-reader-mode')?.value || 'bilingual'; }
  function getFlow() { return document.getElementById('quran-reader-flow')?.value || 'auto'; }

  function startListening() {
    if (!currentAyahs.length) return;
    stopListening(false); isPlaying = true; playIndex = 0; setNextEnabled(false); playCurrentAyah();
  }

  function stopListening(clear = true) {
    isPlaying = false;
    if (audioEl) { audioEl.pause(); audioEl.src = ''; audioEl = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setNextEnabled(false);
    if (clear) clearHighlights();
  }

  function playNextManual() {
    if (playIndex >= currentAyahs.length) return;
    isPlaying = true; setNextEnabled(false); playCurrentAyah();
  }

  async function playCurrentAyah() {
    if (!isPlaying || playIndex >= currentAyahs.length) { stopListening(); return; }
    const ayah = currentAyahs[playIndex]; highlightAyah(playIndex); saveBookmark(getCurrentPositionForBookmark(), false);
    try { await playArabicAudio(ayah); } catch (err) { console.warn('Arabic audio failed:', err); }
    if (!isPlaying) return;
    if (getMode() === 'bilingual') {
      await wait(300);
      try { await speakEnglish(ayah.translation); } catch (err) { console.warn('English voice failed:', err); }
    }
    if (!isPlaying) return;
    playIndex += 1;
    if (getFlow() === 'perayah') { isPlaying = false; setNextEnabled(playIndex < currentAyahs.length); return; }
    await wait(420); playCurrentAyah();
  }

  function playArabicAudio(ayah) {
    return new Promise((resolve) => {
      if (!ayah.audio) return resolve();
      if (audioEl) { audioEl.pause(); audioEl.src = ''; }
      audioEl = new Audio(ayah.audio);
      audioEl.onended = resolve;
      audioEl.onerror = resolve;
      audioEl.play().catch(resolve);
    });
  }

  function speakEnglish(text) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window) || !text) return resolve();
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickBestEnglishVoice(); if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'en-GB'; utterance.rate = 0.88; utterance.pitch = 1; utterance.volume = 1;
      utterance.onend = resolve; utterance.onerror = resolve;
      window.speechSynthesis.speak(utterance);
    });
  }

  function highlightAyah(idx) {
    clearHighlights();
    const el = document.getElementById(`quran-ayah-${idx}`);
    if (el) { el.classList.add('is-playing'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
  function clearHighlights() { document.querySelectorAll('.quran-ayah.is-playing').forEach(el => el.classList.remove('is-playing')); }
  function setNextEnabled(enabled) { const btn = document.getElementById('quran-next-btn'); if (btn) btn.disabled = !enabled; }
  function wait(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }


  function safeGetBookmark() {
    try {
      const raw = localStorage.getItem(QURAN_BOOKMARK_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function safeSetBookmark(bookmark) {
    try { localStorage.setItem(QURAN_BOOKMARK_KEY, JSON.stringify(bookmark)); } catch {}
  }

  function getCurrentPositionForBookmark() {
    const chapter = Number(document.getElementById('quran-reader-chapter')?.value || loadedChapter || 18);
    const reciter = document.getElementById('quran-reader-reciter')?.value || loadedReciter || 'ar.alafasy';
    const ayahNumber = currentAyahs[Math.max(0, Math.min(playIndex, currentAyahs.length - 1))]?.number || 1;
    return {
      chapter,
      ayah: ayahNumber,
      reciter,
      englishVoice: document.getElementById('quran-reader-voice')?.value || 'auto',
      voiceMode: getMode(),
      playbackFlow: getFlow(),
      savedAt: new Date().toISOString()
    };
  }

  function saveBookmark(position = null, showToast = true) {
    const current = position || getCurrentPositionForBookmark();
    safeSetBookmark(current);
    renderBookmarkStatus();
    if (showToast) flashBookmarkStatus('Bookmark saved.');
  }

  function saveReaderSettingsToBookmark(showToast = false) {
    const bookmark = safeGetBookmark();
    if (!bookmark) { renderBookmarkStatus(); return; }
    const updated = {
      ...bookmark,
      reciter: document.getElementById('quran-reader-reciter')?.value || bookmark.reciter,
      englishVoice: document.getElementById('quran-reader-voice')?.value || bookmark.englishVoice || 'auto',
      voiceMode: getMode(),
      playbackFlow: getFlow(),
      savedAt: new Date().toISOString()
    };
    safeSetBookmark(updated);
    renderBookmarkStatus();
    if (showToast) flashBookmarkStatus('Bookmark settings updated.');
  }

  function clearBookmark() {
    try { localStorage.removeItem(QURAN_BOOKMARK_KEY); } catch {}
    renderBookmarkStatus();
    flashBookmarkStatus('Bookmark cleared.');
  }

  async function continueFromBookmark() {
    const bookmark = safeGetBookmark();
    if (!bookmark) return flashBookmarkStatus('No bookmark yet.');
    const chapterSelect = document.getElementById('quran-reader-chapter');
    const reciterSelect = document.getElementById('quran-reader-reciter');
    const voiceSelect = document.getElementById('quran-reader-voice');
    const modeSelect = document.getElementById('quran-reader-mode');
    const flowSelect = document.getElementById('quran-reader-flow');
    if (chapterSelect) chapterSelect.value = String(bookmark.chapter || 18);
    if (reciterSelect) reciterSelect.value = bookmark.reciter || 'ar.alafasy';
    if (voiceSelect && [...voiceSelect.options].some(o => o.value === (bookmark.englishVoice || 'auto'))) voiceSelect.value = bookmark.englishVoice || 'auto';
    if (modeSelect) modeSelect.value = bookmark.voiceMode || 'bilingual';
    if (flowSelect) flowSelect.value = bookmark.playbackFlow || 'auto';
    await loadChapter(Number(bookmark.chapter || 18), bookmark.reciter || 'ar.alafasy');
    playIndex = Math.max(0, Number(bookmark.ayah || 1) - 1);
    highlightAyah(playIndex);
    flashBookmarkStatus(`Continued from ${getChapterName(bookmark.chapter)} ${bookmark.chapter}:${bookmark.ayah}.`);
  }

  function hydrateReaderFromBookmark() {
    const bookmark = safeGetBookmark();
    if (!bookmark) return;
    const chapterSelect = document.getElementById('quran-reader-chapter');
    const reciterSelect = document.getElementById('quran-reader-reciter');
    const voiceSelect = document.getElementById('quran-reader-voice');
    const modeSelect = document.getElementById('quran-reader-mode');
    const flowSelect = document.getElementById('quran-reader-flow');
    if (chapterSelect) chapterSelect.value = String(bookmark.chapter || 18);
    if (reciterSelect) reciterSelect.value = bookmark.reciter || 'ar.alafasy';
    if (voiceSelect && [...voiceSelect.options].some(o => o.value === (bookmark.englishVoice || 'auto'))) voiceSelect.value = bookmark.englishVoice || 'auto';
    if (modeSelect) modeSelect.value = bookmark.voiceMode || 'bilingual';
    if (flowSelect) flowSelect.value = bookmark.playbackFlow || 'auto';
  }

  function renderBookmarkStatus() {
    const status = document.getElementById('quran-bookmark-status');
    const continueBtn = document.getElementById('quran-continue-bookmark-btn');
    const clearBtn = document.getElementById('quran-clear-bookmark-btn');
    if (!status) return;
    const bookmark = safeGetBookmark();
    if (!bookmark) {
      status.textContent = 'No Quran bookmark yet.';
      if (continueBtn) continueBtn.disabled = true;
      if (clearBtn) clearBtn.disabled = true;
      return;
    }
    status.textContent = `Bookmark: ${getChapterName(bookmark.chapter)} ${bookmark.chapter}:${bookmark.ayah}`;
    if (continueBtn) continueBtn.disabled = false;
    if (clearBtn) clearBtn.disabled = false;
  }

  function flashBookmarkStatus(message) {
    const status = document.getElementById('quran-bookmark-status');
    if (!status) return;
    const bookmark = safeGetBookmark();
    status.textContent = message;
    window.clearTimeout(status._quranBookmarkTimer);
    status._quranBookmarkTimer = window.setTimeout(() => {
      if (bookmark) renderBookmarkStatus(); else status.textContent = 'No Quran bookmark yet.';
    }, 1200);
  }

  function getChapterName(chapter) {
    return CHAPTERS[(Number(chapter) || 1) - 1] || 'Surah';
  }

  function bindCourtyardQuran() {
    const quran = document.getElementById('courtyard-quran');
    const wrap = document.getElementById('courtyard-quran-wrap');
    [quran, wrap].filter(Boolean).forEach(el => {
      if (el.dataset.quranReady === '1') return;
      el.dataset.quranReady = '1';
      el.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); openQuranReader(); });
      el.addEventListener('touchend', ev => { ev.preventDefault(); ev.stopPropagation(); openQuranReader(); }, { passive: false });
      el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openQuranReader(); } });
    });
  }

  document.addEventListener('DOMContentLoaded', bindCourtyardQuran);
  window.openQuranReader = openQuranReader;
  window.closeQuranReader = closeQuranReader;
})();
