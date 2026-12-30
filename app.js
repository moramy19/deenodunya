(() => {
  'use strict';

  const KAABA = { lat: 21.422487, lon: 39.826206 };
  const STORAGE = {
    settings: 'deenflow_settings_v1',
    bookmarks: 'deenflow_quran_bookmarks_v1',
    lastRead: 'deenflow_last_read_v1',
    dhikr: 'deenflow_dhikr_counts_v1'
  };

  const DEFAULT_SETTINGS = {
    city: 'Phoenix',
    country: 'US',
    lat: 33.4484,
    lon: -112.0740,
    useCoords: false,
    method: 2,   // ISNA
    school: 0,   // Standard Shafi/Maliki/Hanbali
    translation: 'haleem', // 'haleem' | 'khattab' | 'saheeh'
    showTranslit: true,
    wordByWord: false,
    arabicSize: 30,
    theme: 'dark'
  };

  const COUNCIL_NAMES = {
    1: 'Karachi', 2: 'ISNA', 3: 'MWL', 4: 'Umm al-Qura',
    5: 'Egypt', 8: 'Gulf', 9: 'Kuwait', 10: 'Qatar',
    12: 'UOIF', 13: 'Diyanet', 15: 'Moonsighting'
  };

  // ---- Pure Helper Functions (Unit Tested) ----

  function calculateQiblahBearing(lat, lon) {
    const toRad = (d) => (d * Math.PI) / 180;
    const toDeg = (r) => (r * 180) / Math.PI;
    const phi1 = toRad(lat);
    const phi2 = toRad(KAABA.lat);
    const dLon = toRad(KAABA.lon - lon);
    const y = Math.sin(dLon);
    const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLon);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  function calculateDistanceMiles(lat1, lon1, lat2, lon2) {
    const R = 3958.7613;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function compassDirectionLabel(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(((deg % 360) / 45)) % 8];
  }

  function formatTime12h(raw) {
    if (!raw) return '--:--';
    const clean = String(raw).split(' ')[0];
    const [hStr, mStr] = clean.split(':');
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return raw;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function parsePrayerTimeToday(raw, baseDate = new Date()) {
    const clean = String(raw || '').split(' ')[0];
    const [hStr, mStr] = clean.split(':');
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), h, m, 0, 0);
    return d;
  }

  function cleanTranslationHTML(text) {
    if (!text) return '';
    return String(text)
      .replace(/<sup[^>]*>.*?<\/sup>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function buildWordTransliteration(words) {
    if (!Array.isArray(words)) return '';
    return words
      .filter((w) => w && w.char_type_name === 'word' && w.transliteration && w.transliteration.text)
      .map((w) => w.transliteration.text.trim())
      .join(' ');
  }

  function computeRamadanStatus(hijriDay, hijriMonth, hijriYear, nextRamadanGregDate, now = new Date()) {
    if (hijriMonth === 9) {
      return {
        inRamadan: true,
        dayOfRamadan: hijriDay,
        hijriYear,
        days: 0,
        hours: 0,
        mins: 0,
        label: `Ramadan Mubarak · Day ${hijriDay} of 30 (${hijriYear} AH)`
      };
    }
    const target = nextRamadanGregDate instanceof Date && !isNaN(nextRamadanGregDate)
      ? nextRamadanGregDate
      : new Date(now.getTime() + 30 * 86400000);
    const diffMs = Math.max(0, target.getTime() - now.getTime());
    const totalMins = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMins / (60 * 24));
    const hours = Math.floor((totalMins % (60 * 24)) / 60);
    const mins = totalMins % 60;
    const targetYear = hijriMonth < 9 ? hijriYear : hijriYear + 1;
    return {
      inRamadan: false,
      dayOfRamadan: 0,
      hijriYear: targetYear,
      days,
      hours,
      mins,
      label: `Until Ramadan ${targetYear} AH (est. ${target.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })})`
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      KAABA,
      DEFAULT_SETTINGS,
      calculateQiblahBearing,
      calculateDistanceMiles,
      compassDirectionLabel,
      formatTime12h,
      parsePrayerTimeToday,
      cleanTranslationHTML,
      buildWordTransliteration,
      computeRamadanStatus
    };
  }

  if (typeof document === 'undefined') return;

  // ---- Browser App State ----

  const $ = (id) => document.getElementById(id);
  let settings = loadJSON(STORAGE.settings, DEFAULT_SETTINGS);
  let bookmarks = loadJSON(STORAGE.bookmarks, []);
  let lastRead = loadJSON(STORAGE.lastRead, null);
  let dhikrState = loadJSON(STORAGE.dhikr, { date: todayStamp(), counts: {} });
  if (dhikrState.date !== todayStamp()) {
    dhikrState = { date: todayStamp(), counts: {} };
    saveJSON(STORAGE.dhikr, dhikrState);
  }

  let todayTimings = null;
  let todayHijri = null;
  let nextRamadanDate = null;
  let prayerTimerId = null;

  let surahs = [];
  let quranFilter = 'all';
  let activeSurah = null;
  let activeVerses = [];
  let audioEl = new Audio();
  let playingIndex = -1;

  let qiblahBearing = 29.4;
  let compassActive = false;

  let activeDuaCategory = 'daily';

  let activeHadithBook = 'nawawi';
  let hadithCache = {};
  let hadithVisibleCount = 20;

  function todayStamp() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return Array.isArray(fallback) ? [...fallback] : (fallback && typeof fallback === 'object' ? { ...fallback } : fallback);
      const parsed = JSON.parse(raw);
      if (fallback && typeof fallback === 'object' && !Array.isArray(fallback)) {
        return { ...fallback, ...parsed };
      }
      return parsed;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', settings.theme);
    $('themeToggleBtn').textContent = settings.theme === 'dark' ? '☀️' : '🌙';
    document.documentElement.style.setProperty('--arabic-size', `${settings.arabicSize}px`);
  }

  // ---- Tab Navigation ----

  function switchTab(tabName) {
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    const panel = $(`tab-${tabName}`);
    if (panel) panel.classList.add('active');
    const btn = document.querySelector(`.nav-btn[data-tab="${tabName}"]`);
    if (btn) btn.classList.add('active');

    if (tabName === 'quran' && surahs.length === 0) loadSurahs();
    if (tabName === 'hadith' && !hadithCache[activeHadithBook]) loadHadithBook(activeHadithBook);
    if (tabName === 'qiblah') updateQiblahDisplay();
  }

  // ---- Prayer Times, Ramadan Countdown & Masjids ----

  async function loadPrayerTimes() {
    const label = settings.useCoords ? 'GPS Location' : `${settings.city}, ${settings.country}`;
    $('headerCityLabel').textContent = label;
    $('qiblahCityBadge').textContent = label;
    $('councilBadge').textContent = COUNCIL_NAMES[settings.method] || 'ISNA';

    const stamp = Math.floor(Date.now() / 1000);
    const url = settings.useCoords
      ? `https://api.aladhan.com/v1/timings/${stamp}?latitude=${settings.lat}&longitude=${settings.lon}&method=${settings.method}&school=${settings.school}`
      : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(settings.city)}&country=${encodeURIComponent(settings.country)}&method=${settings.method}&school=${settings.school}`;

    try {
      const res = await fetch(url);
      const json = await res.json();
      if (json.code !== 200 || !json.data) throw new Error('Bad prayer response');
      const data = json.data;
      todayTimings = data.timings;
      todayHijri = data.date.hijri;

      if (data.meta && Number.isFinite(data.meta.latitude) && Number.isFinite(data.meta.longitude)) {
        settings.lat = data.meta.latitude;
        settings.lon = data.meta.longitude;
        saveJSON(STORAGE.settings, settings);
      }

      $('hijriHeaderDate').textContent = `${todayHijri.day} ${todayHijri.month.en} ${todayHijri.year} AH`;
      $('suhoorTime').textContent = formatTime12h(todayTimings.Fajr);
      $('imsakTime').textContent = `Imsak ${formatTime12h(todayTimings.Imsak)}`;
      $('iftarTime').textContent = formatTime12h(todayTimings.Maghrib);

      renderPrayerList();
      updateQiblahDisplay();
      await resolveNextRamadanDate();
      startLiveClocks();
    } catch {
      $('prayerTimesList').innerHTML = '<p class="muted-note">Could not load prayer times for that city. Tap City & Council to check the spelling.</p>';
    }
  }

  async function resolveNextRamadanDate() {
    if (!todayHijri) return;
    const hMonth = parseInt(todayHijri.month.number, 10);
    const hYear = parseInt(todayHijri.year, 10);
    const targetYear = hMonth < 9 ? hYear : hYear + 1;

    try {
      const res = await fetch(`https://api.aladhan.com/v1/hToG/01-09-${targetYear}`);
      const json = await res.json();
      if (json.code === 200 && json.data && json.data.gregorian) {
        const g = json.data.gregorian;
        nextRamadanDate = new Date(parseInt(g.year, 10), parseInt(g.month.number, 10) - 1, parseInt(g.day, 10), 0, 0, 0);
      }
    } catch {
      nextRamadanDate = null;
    }
    updateRamadanUI();
  }

  function updateRamadanUI() {
    if (!todayHijri) return;
    const hDay = parseInt(todayHijri.day, 10);
    const hMonth = parseInt(todayHijri.month.number, 10);
    const hYear = parseInt(todayHijri.year, 10);
    const st = computeRamadanStatus(hDay, hMonth, hYear, nextRamadanDate, new Date());

    if (st.inRamadan) {
      $('ramadanPhaseBadge').textContent = `🌙 RAMADAN DAY ${st.dayOfRamadan} OF 30`;
      $('cdDays').textContent = String(st.dayOfRamadan);
      $('cdHours').textContent = String(30 - st.dayOfRamadan);
      $('cdMins').textContent = '30';
      const labels = $('ramadanCountdownMain').querySelectorAll('small');
      if (labels.length === 3) {
        labels[0].textContent = 'DAY';
        labels[1].textContent = 'LEFT';
        labels[2].textContent = 'TOTAL';
      }
    } else {
      $('ramadanPhaseBadge').textContent = `🌙 RAMADAN ${st.hijriYear} COUNTDOWN`;
      $('cdDays').textContent = String(st.days);
      $('cdHours').textContent = String(st.hours).padStart(2, '0');
      $('cdMins').textContent = String(st.mins).padStart(2, '0');
    }
    $('ramadanSubtitle').textContent = st.label;
  }

  function getNextPrayer(now = new Date()) {
    if (!todayTimings) return null;
    const order = [
      { key: 'Fajr', name: 'Fajr', ar: 'الفجر', icon: '🌌' },
      { key: 'Sunrise', name: 'Sunrise', ar: 'الشروق', icon: '🌅' },
      { key: 'Dhuhr', name: 'Dhuhr', ar: 'الظهر', icon: '☀️' },
      { key: 'Asr', name: 'Asr', ar: 'العصر', icon: '🌤️' },
      { key: 'Maghrib', name: 'Maghrib', ar: 'المغرب', icon: '🌇' },
      { key: 'Isha', name: 'Isha', ar: 'العشاء', icon: '🌙' }
    ];
    for (const p of order) {
      const dt = parsePrayerTimeToday(todayTimings[p.key], now);
      if (dt && dt > now) return { ...p, date: dt, raw: todayTimings[p.key] };
    }
    // Tomorrow's Fajr
    const fajrToday = parsePrayerTimeToday(todayTimings.Fajr, now);
    const fajrTomorrow = fajrToday ? new Date(fajrToday.getTime() + 86400000) : null;
    return { ...order[0], date: fajrTomorrow, raw: todayTimings.Fajr };
  }

  function renderPrayerList() {
    if (!todayTimings) return;
    const next = getNextPrayer(new Date());
    const order = [
      { key: 'Fajr', name: 'Fajr', ar: 'الفجر', icon: '🌌' },
      { key: 'Sunrise', name: 'Sunrise', ar: 'الشروق', icon: '🌅' },
      { key: 'Dhuhr', name: 'Dhuhr', ar: 'الظهر', icon: '☀️' },
      { key: 'Asr', name: 'Asr', ar: 'العصر', icon: '🌤️' },
      { key: 'Maghrib', name: 'Maghrib', ar: 'المغرب', icon: '🌇' },
      { key: 'Isha', name: 'Isha', ar: 'العشاء', icon: '🌙' }
    ];
    $('prayerTimesList').innerHTML = order.map((p) => {
      const isNext = next && next.key === p.key;
      return `
        <div class="prayer-row ${isNext ? 'is-next' : ''}">
          <div class="prayer-left">
            <span class="prayer-icon">${p.icon}</span>
            <div>
              <span class="prayer-title">${p.name}</span>
              <span class="prayer-ar">${p.ar}</span>
            </div>
          </div>
          <span class="prayer-time">${formatTime12h(todayTimings[p.key])}</span>
        </div>
      `;
    }).join('');
  }

  function startLiveClocks() {
    if (prayerTimerId) clearInterval(prayerTimerId);
    const lastDayStamp = todayStamp();
    const tick = () => {
      if (todayStamp() !== lastDayStamp) {
        loadPrayerTimes();
        return;
      }
      const now = new Date();
      const next = getNextPrayer(now);
      if (next && next.date) {
        $('nextPrayerName').textContent = next.name;
        $('nextPrayerAt').textContent = `at ${formatTime12h(next.raw)}`;
        const diff = Math.max(0, Math.floor((next.date.getTime() - now.getTime()) / 1000));
        const h = Math.floor(diff / 3600);
        const m = Math.floor((diff % 3600) / 60);
        const s = diff % 60;
        $('nextPrayerCountdown').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      updateRamadanUI();
    };
    tick();
    prayerTimerId = setInterval(tick, 1000);
  }

  async function openRamadanTimetable() {
    $('ramadanModal').classList.remove('hidden');
    $('ramadanTableBody').innerHTML = '<p class="muted-note">Loading full 30-day Ramadan Suhoor &amp; Iftar schedule…</p>';
    const hMonth = todayHijri ? parseInt(todayHijri.month.number, 10) : 1;
    const hYear = todayHijri ? parseInt(todayHijri.year, 10) : 1448;
    const ramYear = hMonth <= 9 ? hYear : hYear + 1;
    $('ramadanModalTitle').textContent = `🌙 Ramadan ${ramYear} AH · ${settings.city}`;

    const url = settings.useCoords
      ? `https://api.aladhan.com/v1/hijriCalendar/${ramYear}/9?latitude=${settings.lat}&longitude=${settings.lon}&method=${settings.method}&school=${settings.school}`
      : `https://api.aladhan.com/v1/hijriCalendarByCity/${ramYear}/9?city=${encodeURIComponent(settings.city)}&country=${encodeURIComponent(settings.country)}&method=${settings.method}&school=${settings.school}`;

    try {
      const res = await fetch(url);
      const json = await res.json();
      const days = json.data || [];
      if (!days.length) throw new Error('Empty');
      let html = '<div class="ramadan-row header"><span>Day</span><span>Date</span><span>Suhoor</span><span>Iftar</span></div>';
      html += days.map((d) => `
        <div class="ramadan-row">
          <span>Day ${d.date.hijri.day}</span>
          <span>${d.date.readable}</span>
          <span style="color:var(--emerald)">${formatTime12h(d.timings.Fajr)}</span>
          <span style="color:var(--gold)">${formatTime12h(d.timings.Maghrib)}</span>
        </div>
      `).join('');
      $('ramadanTableBody').innerHTML = html;
    } catch {
      $('ramadanTableBody').innerHTML = '<p class="muted-note">Could not load Ramadan timetable right now. Please try again.</p>';
    }
  }

  async function findNearestMasjids() {
    $('masjidStatus').textContent = 'Searching nearby masjids & Islamic centers…';
    $('masjidList').innerHTML = '';

    const runQuery = async (lat, lon) => {
      const radiusMeters = 18000;
      const overpassQuery = `[out:json][timeout:15];(node["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusMeters},${lat},${lon});way["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusMeters},${lat},${lon}););out center 18;`;
      try {
        const res = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(overpassQuery)}`
        });
        const json = await res.json();
        const raw = (json.elements || []).map((el) => {
          const eLat = el.lat || (el.center && el.center.lat);
          const eLon = el.lon || (el.center && el.center.lon);
          if (!eLat || !eLon) return null;
          const tags = el.tags || {};
          const name = tags.name || tags['name:en'] || 'Masjid / Islamic Center';
          const addr = [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', ');
          const dist = calculateDistanceMiles(lat, lon, eLat, eLon);
          return { name, addr, lat: eLat, lon: eLon, dist };
        }).filter(Boolean).sort((a, b) => a.dist - b.dist).slice(0, 10);

        if (!raw.length) {
          $('masjidStatus').textContent = 'No mosques found within 11 miles in OpenStreetMap — tap below to open Maps directly.';
          $('masjidList').innerHTML = `<a class="btn-sm btn-sapphire" target="_blank" rel="noopener" href="https://maps.apple.com/?q=mosque&ll=${lat},${lon}">Open Mosques in Apple Maps</a>`;
          return;
        }

        $('masjidStatus').textContent = `Found ${raw.length} nearby masjids sorted by distance:`;
        $('masjidList').innerHTML = raw.map((m) => `
          <div class="masjid-item">
            <div class="masjid-info">
              <strong>🕌 ${escapeHTML(m.name)}</strong>
              <small>${m.dist.toFixed(1)} mi away${m.addr ? ` · ${escapeHTML(m.addr)}` : ''}</small>
            </div>
            <div class="masjid-actions">
              <a class="btn-sm btn-emerald" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=${m.lat},${m.lon}&q=${encodeURIComponent(m.name)}">Maps</a>
              <a class="btn-sm btn-sapphire" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lon}">Go</a>
            </div>
          </div>
        `).join('');
      } catch {
        $('masjidStatus').textContent = 'Live lookup busy — open Maps directly to see all nearby masjids:';
        $('masjidList').innerHTML = `<a class="btn-sm btn-sapphire" target="_blank" rel="noopener" href="https://maps.apple.com/?q=masjid+near+me">Search Masjids in Apple Maps</a>`;
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          settings.lat = pos.coords.latitude;
          settings.lon = pos.coords.longitude;
          saveJSON(STORAGE.settings, settings);
          runQuery(pos.coords.latitude, pos.coords.longitude);
        },
        () => runQuery(settings.lat, settings.lon),
        { timeout: 6000 }
      );
    } else {
      runQuery(settings.lat, settings.lon);
    }
  }

  // ---- Holy Quran (Uthmani + Certified Word Pronunciation + Abdel Haleem / Mustafa Khattab + Audio) ----

  async function loadSurahs() {
    $('surahList').innerHTML = '<p class="muted-note">Loading all 114 Surahs…</p>';
    updateContinueReadingUI();
    $('quranBookmarkCount').textContent = String(bookmarks.length);
    try {
      const res = await fetch('https://api.quran.com/api/v4/chapters?language=en');
      const json = await res.json();
      surahs = json.chapters || [];
      renderSurahList();
    } catch {
      $('surahList').innerHTML = '<p class="muted-note">Could not load Surahs. Check your connection and try again.</p>';
    }
  }

  function updateContinueReadingUI() {
    if (lastRead && lastRead.surahId) {
      $('continueReadingBar').classList.remove('hidden');
      $('continueReadingText').textContent = `${lastRead.surahName} · Ayah ${lastRead.ayahNum || 1}`;
    } else {
      $('continueReadingBar').classList.add('hidden');
    }
  }

  function renderSurahList() {
    const q = ($('surahSearchInput').value || '').trim().toLowerCase();
    if (quranFilter === 'bookmarks') {
      if (!bookmarks.length) {
        $('surahList').innerHTML = '<div class="card"><p class="muted-note">No bookmarked ayahs yet. Tap ☆ on any verse while reading to save it here.</p></div>';
        return;
      }
      $('surahList').innerHTML = bookmarks.map((b) => `
        <button class="surah-card" data-open-surah="${b.surahId}" data-open-ayah="${b.ayahNum}">
          <div class="surah-num">★</div>
          <div class="surah-mid">
            <strong>${escapeHTML(b.surahName)} · ${b.verseKey}</strong>
            <small>${escapeHTML(b.preview || '')}</small>
          </div>
        </button>
      `).join('');
      bindSurahCardClicks();
      return;
    }

    const popularIds = new Set([1, 2, 18, 36, 55, 56, 67, 78, 87, 93, 94, 112, 113, 114]);
    const list = surahs.filter((s) => {
      if (quranFilter === 'popular' && !popularIds.has(s.id)) return false;
      if (!q) return true;
      return String(s.id) === q ||
        s.name_simple.toLowerCase().includes(q) ||
        (s.translated_name && s.translated_name.name.toLowerCase().includes(q));
    });

    $('surahList').innerHTML = list.map((s) => `
      <button class="surah-card" data-open-surah="${s.id}">
        <div class="surah-num">${s.id}</div>
        <div class="surah-mid">
          <strong>${escapeHTML(s.name_simple)}</strong>
          <small>${escapeHTML(s.translated_name ? s.translated_name.name : '')} · ${s.verses_count} Ayahs · ${s.revelation_place}</small>
        </div>
        <div class="surah-ar">${escapeHTML(s.name_arabic)}</div>
      </button>
    `).join('');
    bindSurahCardClicks();
  }

  function bindSurahCardClicks() {
    $('surahList').querySelectorAll('[data-open-surah]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = parseInt(btn.getAttribute('data-open-surah'), 10);
        const ayah = parseInt(btn.getAttribute('data-open-ayah') || '1', 10);
        openSurah(sid, ayah);
      });
    });
  }

  async function openSurah(surahId, scrollToAyah = 1) {
    stopAudio();
    activeSurah = surahs.find((s) => s.id === surahId) || { id: surahId, name_simple: `Surah ${surahId}`, verses_count: 0, bismillah_pre: surahId !== 9 };
    $('quranListView').classList.add('hidden');
    $('quranReaderView').classList.remove('hidden');
    $('readerSurahName').textContent = `${activeSurah.id}. ${activeSurah.name_simple}`;
    $('readerSurahMeta').textContent = `${activeSurah.translated_name ? activeSurah.translated_name.name + ' · ' : ''}${activeSurah.verses_count || ''} Ayahs`;
    $('bismillahBanner').classList.toggle('hidden', surahId === 1 || surahId === 9);
    $('ayahList').innerHTML = '<div class="card"><p class="muted-note">Loading certified Uthmani text, pronunciation &amp; translation…</p></div>';

    lastRead = { surahId: activeSurah.id, surahName: activeSurah.name_simple, ayahNum: scrollToAyah };
    saveJSON(STORAGE.lastRead, lastRead);
    updateContinueReadingUI();

    await loadSurahVerses(surahId, scrollToAyah);
  }

  async function loadSurahVerses(surahId, scrollToAyah = 1) {
    const transMode = settings.translation;
    const quranComTransId = transMode === 'saheeh' ? 20 : 85; // 85 = M.A.S. Abdel Haleem

    try {
      // Fetch all verses of this Surah paginated cleanly (Quran.com max 50/page)
      let page = 1;
      let totalPages = 1;
      let allVerses = [];
      while (page <= totalPages) {
        const u = `https://api.quran.com/api/v4/verses/by_chapter/${surahId}?language=en&words=true&word_fields=text_uthmani,transliteration&translations=${quranComTransId}&fields=text_uthmani&per_page=50&page=${page}`;
        const r = await fetch(u);
        const j = await r.json();
        allVerses = allVerses.concat(j.verses || []);
        totalPages = (j.pagination && j.pagination.total_pages) || 1;
        page++;
      }

      // If user chose Dr. Mustafa Khattab (The Clear Quran), fetch his verified edition too
      let khattabMap = {};
      if (transMode === 'khattab') {
        try {
          const kr = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/eng-mustafakhattaba/${surahId}.json`);
          const kj = await kr.json();
          (kj.chapter || []).forEach((item) => { khattabMap[item.verse] = item.text; });
        } catch {}
      }

      activeVerses = allVerses.map((v) => {
        const ayahNum = v.verse_number;
        const wordTr = buildWordTransliteration(v.words);
        const qTrans = v.translations && v.translations[0] ? cleanTranslationHTML(v.translations[0].text) : '';
        const finalTranslation = (transMode === 'khattab' && khattabMap[ayahNum]) ? khattabMap[ayahNum] : qTrans;
        const authorLabel = transMode === 'khattab'
          ? 'Dr. Mustafa Khattab (The Clear Quran)'
          : (transMode === 'saheeh' ? 'Saheeh International' : 'M.A.S. Abdel Haleem');
        const audioPad = `${String(surahId).padStart(3, '0')}${String(ayahNum).padStart(3, '0')}`;
        return {
          verseKey: v.verse_key,
          surahId,
          ayahNum,
          uthmani: v.text_uthmani,
          translit: wordTr,
          words: (v.words || []).filter((w) => w.char_type_name === 'word'),
          translation: finalTranslation,
          authorLabel,
          audioURL: `https://everyayah.com/data/Alafasy_128kbps/${audioPad}.mp3`
        };
      });

      renderVerses();
      if (scrollToAyah > 1) {
        const targetEl = document.querySelector(`[data-ayah-num="${scrollToAyah}"]`);
        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch {
      $('ayahList').innerHTML = '<div class="card"><p class="muted-note">Unable to load Surah right now. Please check your connection.</p></div>';
    }
  }

  function renderVerses() {
    const bookmarkedKeys = new Set(bookmarks.map((b) => b.verseKey));
    $('ayahList').innerHTML = activeVerses.map((v, idx) => {
      const isSaved = bookmarkedKeys.has(v.verseKey);
      const isPlaying = idx === playingIndex;
      let translitBlock = '';
      if (settings.showTranslit) {
        if (settings.wordByWord && v.words.length) {
          translitBlock = `<div class="wbw-grid">${v.words.map((w) => `
            <div class="wbw-chip">
              <span class="wbw-ar">${escapeHTML(w.text_uthmani || '')}</span>
              <span class="wbw-tr">${escapeHTML((w.transliteration && w.transliteration.text) || '')}</span>
            </div>
          `).join('')}</div>`;
        } else if (v.translit) {
          translitBlock = `<div class="translit-text">${escapeHTML(v.translit)}</div>`;
        }
      }
      return `
        <article class="ayah-card ${isPlaying ? 'playing' : ''}" data-ayah-num="${v.ayahNum}" data-ayah-idx="${idx}">
          <div class="ayah-top">
            <span class="ayah-key">${v.verseKey}</span>
            <div class="ayah-actions">
              <button class="mini-btn" data-play-idx="${idx}" title="Listen to Ayah">${isPlaying ? '🔊 Playing' : '▶ Listen'}</button>
              <button class="mini-btn" data-bm-idx="${idx}" title="Bookmark">${isSaved ? '★ Saved' : '☆ Save'}</button>
            </div>
          </div>
          <div class="arabic-text">${escapeHTML(v.uthmani)}</div>
          ${translitBlock}
          <div class="translation-text">${escapeHTML(v.translation)}</div>
          <div class="translation-author">— ${escapeHTML(v.authorLabel)}</div>
        </article>
      `;
    }).join('');

    $('ayahList').querySelectorAll('[data-play-idx]').forEach((btn) => {
      btn.addEventListener('click', () => playAyahAt(parseInt(btn.getAttribute('data-play-idx'), 10)));
    });
    $('ayahList').querySelectorAll('[data-bm-idx]').forEach((btn) => {
      btn.addEventListener('click', () => toggleBookmark(activeVerses[parseInt(btn.getAttribute('data-bm-idx'), 10)]));
    });
  }

  function playAyahAt(idx) {
    if (idx < 0 || idx >= activeVerses.length) { stopAudio(); return; }
    playingIndex = idx;
    const v = activeVerses[idx];
    lastRead = { surahId: v.surahId, surahName: activeSurah.name_simple, ayahNum: v.ayahNum };
    saveJSON(STORAGE.lastRead, lastRead);
    updateContinueReadingUI();

    $('audioPlayerBar').classList.remove('hidden');
    $('audioStatusLabel').textContent = `Reciting ${v.verseKey} · Mishary Alafasy`;
    renderVerses();

    const el = document.querySelector(`[data-ayah-idx="${idx}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });

    audioEl.src = v.audioURL;
    audioEl.play().catch(() => {});
  }

  function stopAudio() {
    audioEl.pause();
    audioEl.src = '';
    playingIndex = -1;
    if ($('audioPlayerBar')) $('audioPlayerBar').classList.add('hidden');
    if (activeVerses.length) renderVerses();
  }

  audioEl.addEventListener('ended', () => {
    if (playingIndex >= 0 && playingIndex + 1 < activeVerses.length) {
      playAyahAt(playingIndex + 1);
    } else {
      stopAudio();
    }
  });

  function toggleBookmark(v) {
    if (!v) return;
    const exists = bookmarks.findIndex((b) => b.verseKey === v.verseKey);
    if (exists >= 0) bookmarks.splice(exists, 1);
    else bookmarks.unshift({ surahId: v.surahId, surahName: activeSurah.name_simple, ayahNum: v.ayahNum, verseKey: v.verseKey, preview: v.translation.slice(0, 75) });
    saveJSON(STORAGE.bookmarks, bookmarks);
    $('quranBookmarkCount').textContent = String(bookmarks.length);
    renderVerses();
  }

  // ---- Qiblah Compass ----

  function updateQiblahDisplay() {
    qiblahBearing = calculateQiblahBearing(settings.lat, settings.lon);
    const dist = calculateDistanceMiles(settings.lat, settings.lon, KAABA.lat, KAABA.lon);
    $('qiblahBearingText').textContent = `${qiblahBearing.toFixed(1)}° ${compassDirectionLabel(qiblahBearing)}`;
    $('qiblahDistanceText').textContent = `${Math.round(dist).toLocaleString()} mi`;
    $('qiblahNeedle').style.transform = `rotate(${qiblahBearing}deg)`;
  }

  function handleCompassEvent(e) {
    let heading = null;
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
      heading = e.webkitCompassHeading;
    } else if (typeof e.alpha === 'number' && e.absolute) {
      heading = (360 - e.alpha) % 360;
    }
    if (heading === null) return;

    $('compassDial').style.transform = `rotate(${-heading}deg)`;
    let diff = Math.abs(((qiblahBearing - heading + 540) % 360) - 180);
    const banner = $('qiblahAlignBanner');
    if (diff <= 6) {
      banner.textContent = '✓ ALIGNED WITH QIBLAH (MAKKAH)';
      banner.classList.add('aligned');
    } else {
      const turnDir = ((qiblahBearing - heading + 360) % 360) < 180 ? 'right' : 'left';
      banner.textContent = `Turn ${turnDir} ${Math.round(diff)}° to face the Kaaba`;
      banner.classList.remove('aligned');
    }
  }

  async function enableLiveCompass() {
    if (compassActive) return;
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const resp = await DeviceOrientationEvent.requestPermission();
        if (resp !== 'granted') {
          $('compassStatusNote').textContent = 'Compass permission was denied. Enable Motion & Orientation in Safari Settings.';
          return;
        }
      } catch {
        $('compassStatusNote').textContent = 'Could not request compass permission.';
        return;
      }
    }
    window.addEventListener('deviceorientation', handleCompassEvent, true);
    window.addEventListener('deviceorientationabsolute', handleCompassEvent, true);
    compassActive = true;
    $('enableCompassBtn').textContent = '🧭 Live Compass Active';
    $('compassStatusNote').textContent = 'Live compass active — rotate your iPhone slowly until the gold Kaaba points straight up.';
  }

  // ---- Hisnul Muslim Duas & Adhkar ----

  function renderDuaCategories() {
    const { DUA_CATEGORIES, DUAS_COLLECTION } = window.DEENFLOW_DUAS;
    $('duaCategoryGrid').innerHTML = DUA_CATEGORIES.map((c) => {
      const count = DUAS_COLLECTION.filter((d) => d.category === c.id).length;
      return `
        <button class="dua-cat-btn ${activeDuaCategory === c.id ? 'active' : ''}" data-dua-cat="${c.id}" style="background:${c.gradient}">
          <strong>${c.icon} ${c.name}</strong>
          <small>${c.subtitle} · ${count}</small>
        </button>
      `;
    }).join('');

    $('duaCategoryGrid').querySelectorAll('[data-dua-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDuaCategory = btn.getAttribute('data-dua-cat');
        renderDuaCategories();
        renderDuaList();
      });
    });
  }

  function renderDuaList() {
    const { DUAS_COLLECTION } = window.DEENFLOW_DUAS;
    const q = ($('duaSearchInput').value || '').trim().toLowerCase();
    const list = DUAS_COLLECTION.filter((d) => {
      if (q) {
        return d.title.toLowerCase().includes(q) || d.translation.toLowerCase().includes(q) || d.transliteration.toLowerCase().includes(q);
      }
      return d.category === activeDuaCategory;
    });

    if (!list.length) {
      $('duaList').innerHTML = '<div class="card"><p class="muted-note">No matching duas found.</p></div>';
      return;
    }

    $('duaList').innerHTML = list.map((d) => {
      const cur = dhikrState.counts[d.id] || 0;
      const done = cur >= d.repeat;
      return `
        <article class="dua-card">
          <div class="dua-head">
            <h3 class="dua-title">${escapeHTML(d.title)}</h3>
            <span class="source-tag">${escapeHTML(d.source)}</span>
          </div>
          <div class="arabic-text">${escapeHTML(d.arabic)}</div>
          <div class="translit-text">${escapeHTML(d.transliteration)}</div>
          <div class="translation-text">${escapeHTML(d.translation)}</div>
          <div class="dhikr-counter-bar">
            <button class="dhikr-btn ${done ? 'done' : ''}" data-dhikr-inc="${d.id}" data-dhikr-max="${d.repeat}">
              ${done ? `✓ Completed (${cur}/${d.repeat})` : `Tap to Count · ${cur} / ${d.repeat}`}
            </button>
            ${cur > 0 ? `<button class="mini-btn" data-dhikr-reset="${d.id}">Reset</button>` : ''}
          </div>
        </article>
      `;
    }).join('');

    $('duaList').querySelectorAll('[data-dhikr-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dhikr-inc');
        const max = parseInt(btn.getAttribute('data-dhikr-max'), 10) || 1;
        dhikrState.counts[id] = Math.min(max, (dhikrState.counts[id] || 0) + 1);
        saveJSON(STORAGE.dhikr, dhikrState);
        renderDuaList();
      });
    });
    $('duaList').querySelectorAll('[data-dhikr-reset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dhikr-reset');
        delete dhikrState.counts[id];
        saveJSON(STORAGE.dhikr, dhikrState);
        renderDuaList();
      });
    });
  }

  // ---- Authentic Hadith Collection ----

  const HADITH_BOOKS = {
    nawawi: { title: '40 Hadith Nawawi', en: 'eng-nawawi', ar: 'ara-nawawi', grade: 'Authentic' },
    bukhari: { title: 'Sahih al-Bukhari', en: 'eng-bukhari', ar: 'ara-bukhari', grade: 'Sahih' },
    muslim: { title: 'Sahih Muslim', en: 'eng-muslim', ar: 'ara-muslim', grade: 'Sahih' },
    abudawud: { title: 'Sunan Abi Dawud', en: 'eng-abudawud', ar: 'ara-abudawud', grade: 'Sunan' },
    tirmidhi: { title: 'Jamiʿ at-Tirmidhi', en: 'eng-tirmidhi', ar: 'ara-tirmidhi', grade: 'Sunan' }
  };

  async function loadHadithBook(bookKey) {
    activeHadithBook = bookKey;
    hadithVisibleCount = 20;
    const spec = HADITH_BOOKS[bookKey];
    $('hadithStatusNote').textContent = `Loading ${spec.title}…`;
    $('hadithList').innerHTML = '';

    if (hadithCache[bookKey]) {
      renderHadithList();
      return;
    }

    try {
      const [enRes, arRes] = await Promise.all([
        fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${spec.en}.min.json`),
        fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${spec.ar}.min.json`).catch(() => null)
      ]);
      const enJson = await enRes.json();
      const arJson = arRes && arRes.ok ? await arRes.json() : { hadiths: [] };
      const arMap = {};
      (arJson.hadiths || []).forEach((h) => { arMap[h.hadithnumber] = h.text; });

      const cleanList = (enJson.hadiths || [])
        .filter((h) => h && h.text && h.text.trim().length > 12)
        .map((h) => ({
          num: h.hadithnumber,
          text: h.text.trim(),
          arabic: arMap[h.hadithnumber] || '',
          bookTitle: spec.title,
          grade: (h.grades && h.grades[0] && h.grades[0].grade) || spec.grade
        }));

      hadithCache[bookKey] = cleanList;

      // Populate Hadith of the Day from Nawawi
      if (bookKey === 'nawawi' && cleanList.length > 0) {
        const dayIdx = Math.floor(Date.now() / 86400000) % cleanList.length;
        const daily = cleanList[dayIdx];
        $('hadithDailySource').textContent = `${daily.bookTitle} #${daily.num}`;
        $('hadithDailyText').textContent = daily.text.length > 320 ? `${daily.text.slice(0, 320)}…` : daily.text;
      }

      renderHadithList();
    } catch {
      $('hadithStatusNote').textContent = 'Could not load Hadith collection right now. Pull to retry.';
    }
  }

  function renderHadithList() {
    const all = hadithCache[activeHadithBook] || [];
    const q = ($('hadithSearchInput').value || '').trim().toLowerCase();
    const filtered = q
      ? all.filter((h) => h.text.toLowerCase().includes(q) || String(h.num) === q)
      : all;

    $('hadithStatusNote').textContent = `${filtered.length.toLocaleString()} authentic hadiths in ${HADITH_BOOKS[activeHadithBook].title}`;

    const slice = filtered.slice(0, hadithVisibleCount);
    $('hadithList').innerHTML = slice.map((h) => `
      <article class="hadith-card">
        <div class="dua-head">
          <span class="source-tag">${escapeHTML(h.bookTitle)} #${h.num}</span>
          <span class="pill pill-emerald" style="font-size:10px;padding:3px 8px">${escapeHTML(h.grade)}</span>
        </div>
        ${h.arabic ? `<div class="arabic-text" style="font-size:22px;line-height:1.9">${escapeHTML(h.arabic)}</div>` : ''}
        <div class="translation-text">${escapeHTML(h.text)}</div>
      </article>
    `).join('');

    $('loadMoreHadithBtn').classList.toggle('hidden', filtered.length <= hadithVisibleCount);
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Event Wiring ----

  function initEvents() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    $('themeToggleBtn').addEventListener('click', () => {
      settings.theme = settings.theme === 'dark' ? 'light' : 'dark';
      saveJSON(STORAGE.settings, settings);
      applyTheme();
    });

    const openSettings = () => {
      $('cityInput').value = settings.city;
      $('countryInput').value = settings.country;
      $('councilSelect').value = String(settings.method);
      $('schoolSelect').value = String(settings.school);
      $('settingsModal').classList.remove('hidden');
    };
    $('locationChipBtn').addEventListener('click', openSettings);
    $('editPrayerSettingsBtn').addEventListener('click', openSettings);
    $('closeSettingsModal').addEventListener('click', () => $('settingsModal').classList.add('hidden'));

    $('savePrayerSettingsBtn').addEventListener('click', () => {
      settings.city = ($('cityInput').value || 'Phoenix').trim();
      settings.country = ($('countryInput').value || 'US').trim();
      settings.method = parseInt($('councilSelect').value, 10) || 2;
      settings.school = parseInt($('schoolSelect').value, 10) || 0;
      settings.useCoords = false;
      saveJSON(STORAGE.settings, settings);
      $('settingsModal').classList.add('hidden');
      loadPrayerTimes();
    });

    const triggerGPS = () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition((pos) => {
        settings.lat = pos.coords.latitude;
        settings.lon = pos.coords.longitude;
        settings.useCoords = true;
        saveJSON(STORAGE.settings, settings);
        $('settingsModal').classList.add('hidden');
        loadPrayerTimes();
      });
    };
    $('useGpsCityBtn').addEventListener('click', triggerGPS);
    $('useGpsQiblahBtn').addEventListener('click', triggerGPS);

    $('openRamadanTableBtn').addEventListener('click', openRamadanTimetable);
    $('closeRamadanModal').addEventListener('click', () => $('ramadanModal').classList.add('hidden'));
    $('findMasjidsBtn').addEventListener('click', findNearestMasjids);
    $('enableCompassBtn').addEventListener('click', enableLiveCompass);

    // Quran Controls
    $('surahSearchInput').addEventListener('input', renderSurahList);
    document.querySelectorAll('[data-quran-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-quran-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        quranFilter = btn.getAttribute('data-quran-filter');
        renderSurahList();
      });
    });
    $('continueReadingBtn').addEventListener('click', () => {
      if (lastRead) openSurah(lastRead.surahId, lastRead.ayahNum || 1);
    });
    $('backToSurahsBtn').addEventListener('click', () => {
      stopAudio();
      $('quranReaderView').classList.add('hidden');
      $('quranListView').classList.remove('hidden');
      renderSurahList();
    });
    $('playSurahBtn').addEventListener('click', () => {
      if (playingIndex >= 0) stopAudio();
      else playAyahAt(0);
    });
    $('stopAudioBtn').addEventListener('click', stopAudio);

    $('translationSelect').value = settings.translation;
    $('translationSelect').addEventListener('change', () => {
      settings.translation = $('translationSelect').value;
      saveJSON(STORAGE.settings, settings);
      if (activeSurah) loadSurahVerses(activeSurah.id);
    });

    $('showTranslitToggle').checked = settings.showTranslit;
    $('showTranslitToggle').addEventListener('change', () => {
      settings.showTranslit = $('showTranslitToggle').checked;
      saveJSON(STORAGE.settings, settings);
      renderVerses();
    });

    $('wordByWordToggle').checked = settings.wordByWord;
    $('wordByWordToggle').addEventListener('change', () => {
      settings.wordByWord = $('wordByWordToggle').checked;
      saveJSON(STORAGE.settings, settings);
      renderVerses();
    });

    $('fontSmallerBtn').addEventListener('click', () => {
      settings.arabicSize = Math.max(22, settings.arabicSize - 2);
      saveJSON(STORAGE.settings, settings);
      applyTheme();
    });
    $('fontLargerBtn').addEventListener('click', () => {
      settings.arabicSize = Math.min(44, settings.arabicSize + 2);
      saveJSON(STORAGE.settings, settings);
      applyTheme();
    });

    // Duas & Hadith
    $('duaSearchInput').addEventListener('input', renderDuaList);
    $('hadithSearchInput').addEventListener('input', () => {
      hadithVisibleCount = 20;
      renderHadithList();
    });
    document.querySelectorAll('[data-hadith-book]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-hadith-book]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        loadHadithBook(btn.getAttribute('data-hadith-book'));
      });
    });
    $('loadMoreHadithBtn').addEventListener('click', () => {
      hadithVisibleCount += 20;
      renderHadithList();
    });
  }

  // ---- Boot ----
  applyTheme();
  initEvents();
  renderDuaCategories();
  renderDuaList();
  loadPrayerTimes();
  loadHadithBook('nawawi');

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
