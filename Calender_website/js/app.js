import { auth, db } from "./firebase.js";

console.log("Firebase Connected!");
console.log(auth);
console.log(db);
'use strict';

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'cuiSahiwal_v3';

const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTH_FULL  = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const SEMESTERS = [
  { code:'FA 26', name:'FALL 2026',   range:'Sep-Dec 2026', months:[8,9,10,11], year:2026, type:'fall'   },
  { code:'SP 27', name:'SPRING 2027', range:'Feb-May 2027', months:[1,2,3,4],   year:2027, type:'spring' },
  { code:'FA 27', name:'FALL 2027',   range:'Sep-Dec 2027', months:[8,9,10,11], year:2027, type:'fall'   },
  { code:'SP 28', name:'SPRING 2028', range:'Feb-May 2028', months:[1,2,3,4],   year:2028, type:'spring' },
];

const SOC_COLOR = {
  'CMC Society':             { pill:'pill-purple', bg:'#ede9fe', txt:'#6d28d9', dot:'#7c3aed' },
  'CFAS Society':            { pill:'pill-blue',   bg:'#dbeafe', txt:'#1d4ed8', dot:'#3b82f6' },
  'CARC Society':            { pill:'pill-green',  bg:'#dcfce7', txt:'#166534', dot:'#16a34a' },
  'CDS Society':             { pill:'pill-pink',   bg:'#fce7f3', txt:'#be185d', dot:'#ec4899' },
  'Literary Society':        { pill:'pill-purple', bg:'#ede9fe', txt:'#5b21b6', dot:'#8b5cf6' },
  'Health Society':          { pill:'pill-red',    bg:'#fee2e2', txt:'#b91c1c', dot:'#ef4444' },
  'Sports Society':          { pill:'pill-green',  bg:'#dcfce7', txt:'#15803d', dot:'#22c55e' },
  'CSDS Society':            { pill:'pill-blue',   bg:'#dbeafe', txt:'#1e40af', dot:'#60a5fa' },
  'Media Cell':              { pill:'pill-blue',   bg:'#e0f2fe', txt:'#0369a1', dot:'#0ea5e9' },
  'Incharge Student Affairs':{ pill:'pill-orange', bg:'#ffedd5', txt:'#9a3412', dot:'#ea580c' },
};

const CAT_TAG = {
  Competition : 'tag-competition',
  Workshop    : 'tag-workshop',
  Cultural    : 'tag-cultural',
  Sports      : 'tag-sports',
  Literary    : 'tag-literary',
  General     : 'tag-general',
};

// ─── DEFAULT SEED DATA ────────────────────────────────────────────────────────
const DEFAULT_EVENTS = [
  { id:'e01', name:'Script Writing Competition',   society:'CDS Society',  date:'2026-09-10', time:'10:00', semester:'FA 26', category:'Competition', venue:'Main Auditorium', desc:'Annual script writing competition for CDS members.' },
  { id:'e02', name:'Opening Ceremony + Movie Day', society:'CDS Society',  date:'2026-09-15', time:'14:00', semester:'FA 26', category:'Cultural',    venue:'Auditorium',      desc:'Official opening ceremony followed by movie screening.' },
  { id:'e03', name:'A Desi Ball',                  society:'CDS Society',  date:'2026-09-22', time:'18:00', semester:'FA 26', category:'Cultural',    venue:'Open Ground',     desc:'Traditional desi cultural ball night.' },
  { id:'e04', name:'Voice Acting Competition',     society:'CDS Society',  date:'2026-09-28', time:'11:00', semester:'FA 26', category:'Competition', venue:'Studio Room',     desc:'Showcase your voice acting talent.' },
  { id:'e05', name:'Mismatch Day',                 society:'CARC Society', date:'2026-10-08', time:'09:00', semester:'FA 26', category:'Cultural',    venue:'Campus Wide',     desc:'Fun mismatch clothing day for all students.' },
  { id:'e06', name:'Filmography Competition',      society:'CDS Society',  date:'2027-02-12', time:'10:00', semester:'SP 27', category:'Competition', venue:'Media Lab',       desc:'Short film making competition.' },
  { id:'e07', name:'Pet Show',                     society:'CARC Society', date:'2027-02-18', time:'15:00', semester:'SP 27', category:'Cultural',    venue:'Lawn Area',       desc:'Bring your pets and show them off!' },
  { id:'e08', name:'Actors Arena (Stage Play)',    society:'CDS Society',  date:'2027-02-25', time:'17:00', semester:'SP 27', category:'Cultural',    venue:'Main Stage',      desc:'Annual stage play performance by CDS Society.' },
  { id:'e09', name:'Snakes & Ladders',             society:'CARC Society', date:'2027-02-27', time:'13:00', semester:'SP 27', category:'General',     venue:'Sports Ground',   desc:'Giant-sized snakes and ladders board game.' },
  { id:'e10', name:'Masla Sara Kursi Da',          society:'CARC Society', date:'2027-03-06', time:'11:00', semester:'SP 27', category:'Cultural',    venue:'Basketball Court',desc:'Musical chairs competition.' },
  { id:'e11', name:'Secret Mission Day',           society:'CARC Society', date:'2027-03-13', time:'14:00', semester:'SP 27', category:'General',     venue:'Campus Wide',     desc:'Mystery treasure hunt across campus.' },
  { id:'e12', name:'Whisper Challenge',            society:'CARC Society', date:'2027-03-20', time:'15:30', semester:'SP 27', category:'Competition', venue:'Student Center',  desc:'Fun whisper challenge game.' },
  { id:'e13', name:'Reel-Making Competition',      society:'CARC Society', date:'2027-03-27', time:'10:00', semester:'SP 27', category:'Competition', venue:'Media Lab',       desc:'Short video / reel making competition.' },
];

// ─── STATE ────────────────────────────────────────────────────────────────────
let events      = [];
let currentView = 'overview';
let miniCalDate = new Date();
let fullCalDate = new Date();
let editingId   = null;
let detailId    = null;
let socFilter   = 'all';

// ─── INIT ─────────────────────────────────────────────────────────────────────
function init() {
  loadEvents();
  bindNav();
  bindSocFilter();
  bindAddModal();
  bindDetailModal();
  bindCalNav();
  renderMiniCal();
  renderView('overview');
}

// ─── STORAGE ──────────────────────────────────────────────────────────────────
function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    events = raw ? JSON.parse(raw) : DEFAULT_EVENTS.map(e => ({...e}));
    if (!Array.isArray(events) || events.length === 0) throw new Error();
  } catch {
    events = DEFAULT_EVENTS.map(e => ({...e}));
    saveEvents();
  }
}
function saveEvents() { localStorage.setItem(STORAGE_KEY, JSON.stringify(events)); }

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function uid() { return 'ev_' + Date.now().toString(36) + Math.random().toString(36).slice(2,5); }

function fmtDate(str) {
  if (!str) return '';
  const d = new Date(str + 'T00:00:00');
  return d.toLocaleDateString('en-US', { day:'numeric', month:'short', year:'numeric' });
}

function autoSem(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  const m = d.getMonth(), y = d.getFullYear();
  for (const s of SEMESTERS) {
    if (s.year === y && s.months.includes(m)) return s.code;
  }
  return '';
}

function socColor(society) {
  return SOC_COLOR[society] || { pill:'pill-purple', bg:'#ede9fe', txt:'#6d28d9', dot:'#7c3aed' };
}
function tagCls(cat) { return CAT_TAG[cat] || 'tag-general'; }


// ─── NAV ──────────────────────────────────────────────────────────────────────
function bindNav() {
  // "All Events" tab — resets society filter and shows overview
  const navAll = document.getElementById('navAllEvents');
  if (navAll) {
    navAll.addEventListener('click', ev => {
      ev.preventDefault();
      socFilter = 'all';
      document.querySelectorAll('.rsoc-icon').forEach(x => x.classList.remove('soc-active'));
      document.querySelectorAll('.nav-item').forEach(x => x.classList.remove('active'));
      navAll.classList.add('active');
      document.querySelectorAll('#mobileNav a').forEach(x => x.classList.remove('active'));
      renderView('overview');
    });
  }

  document.querySelectorAll('.nav-item[data-view]').forEach(el => {
    el.addEventListener('click', ev => {
      ev.preventDefault();
      document.querySelectorAll('.nav-item').forEach(x => x.classList.remove('active'));
      el.classList.add('active');
      // sync mobile nav
      document.querySelectorAll('#mobileNav a').forEach(x => {
        x.classList.toggle('active', x.dataset.view === el.dataset.view);
      });
      renderView(el.dataset.view);
    });
  });
}

function renderView(view) {
  currentView = view;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active-view'));
  const el = document.getElementById('view-' + view);
  if (el) el.classList.add('active-view');

  switch (view) {
    case 'overview':     renderOverview();  break;
    case 'calendar':     renderFullCal();   break;
    case 'bymonth':      renderByMonth();   break;
    case 'bysociety':    renderBySociety(); break;
    case 'competitions': renderCategory('Competition', 'competitions', 'fa-trophy',         'Competitions');    break;
    case 'workshops':    renderCategory('Workshop',    'workshops',    'fa-book-open',       'Workshops');       break;
    case 'cultural':     renderCategory('Cultural',    'cultural',     'fa-masks-theater',   'Cultural Events'); break;
    case 'sports':       renderCategory('Sports',      'sports',       'fa-person-running',  'Sports Events');   break;
    case 'literary':     renderCategory('Literary',    'literary',     'fa-feather',         'Literary Events'); break;
  }
}

// ─── SOCIETY FILTER ───────────────────────────────────────────────────────────
function bindSocFilter() {
  document.querySelectorAll('.rsoc-icon').forEach(el => {
    el.addEventListener('click', () => {
      socFilter = el.dataset.society;
      document.querySelectorAll('.rsoc-icon').forEach(x => {
        x.classList.toggle('soc-active', x.dataset.society === socFilter);
      });
      // deactivate "All Events" tab when a society is selected
      const navAll = document.getElementById('navAllEvents');
      if (navAll) navAll.classList.remove('active');
      renderView(currentView);
    });
  });
}

// strictly filter by society, or return all
function getFiltered() {
  if (!socFilter || socFilter === 'all') return events.slice();
  return events.filter(e => e.society === socFilter);
}

// ─── OVERVIEW / TIMELINE ─────────────────────────────────────────────────────
function renderOverview() {
  const evs = getFiltered();
  let html = '';

  SEMESTERS.forEach(sem => {
    const isSpring = sem.type === 'spring';
    const sprCls   = isSpring ? ' spring' : '';
    const semEvs   = evs.filter(e => (e.semester || autoSem(e.date)) === sem.code);

    html += `<div class="sem-block">
      <div class="sem-hdr${sprCls}">
        <div class="sem-code">${sem.code}</div>
        <div class="sem-subname">${sem.name}</div>
        <div class="sem-range">${sem.range}</div>
      </div>`;

    sem.months.forEach(mIdx => {
      const mLabel = MONTH_SHORT[mIdx].toUpperCase();
      const mEvs = semEvs
        .filter(e => {
          const d = new Date(e.date + 'T00:00:00');
          return d.getMonth() === mIdx && d.getFullYear() === sem.year;
        })
        .sort((a, b) => a.date.localeCompare(b.date));

      html += `<div class="month-row${sprCls}">
        <div class="month-badge">${mLabel}</div>
        <div class="tl-line"><div class="tl-dot"></div></div>
        <div class="events-wrap">`;

      mEvs.forEach(ev => { html += buildEvCard(ev); });
      html += buildEmptySlot(mIdx, sem.year, sem.code);

      html += `</div></div>`;
    });

    html += `</div>`;
  });

  const container = document.getElementById('timelineContainer');
  container.innerHTML = html;

  container.querySelectorAll('.ev-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('.ev-del-btn')) return;
      openDetail(card.dataset.id);
    });
  });
  container.querySelectorAll('.ev-del-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); confirmDelete(btn.dataset.id); });
  });
  container.querySelectorAll('.empty-slot').forEach(slot => {
    slot.addEventListener('click', () => {
      const m = String(parseInt(slot.dataset.month) + 1).padStart(2, '0');
      openAddModal(`${slot.dataset.year}-${m}-01`, slot.dataset.sem, 'General');
    });
  });
}

function buildEvCard(ev) {
  const tag = tagCls(ev.category || 'General');
  return `<div class="ev-card" data-id="${ev.id}">
    <button class="ev-del-btn" data-id="${ev.id}" title="Delete"><i class="fa-solid fa-xmark"></i></button>
    <div class="ev-title">${ev.name}</div>
    <div class="ev-soc">${ev.society}</div>
    <div class="ev-date"><i class="fa-regular fa-calendar"></i>${fmtDate(ev.date)}</div>
    <span class="ev-tag ${tag}">${ev.category || 'General'}</span>
  </div>`;
}

function buildEmptySlot(mIdx, year, semCode) {
  return `<div class="empty-slot" data-month="${mIdx}" data-year="${year}" data-sem="${semCode}" title="Add event for ${MONTH_SHORT[mIdx]}">
    <i class="fa-solid fa-plus"></i>
  </div>`;
}

// ─── FULL CALENDAR ────────────────────────────────────────────────────────────
function renderFullCal() {
  const y = fullCalDate.getFullYear();
  const m = fullCalDate.getMonth();
  document.getElementById('fcTitle').textContent = `${MONTH_FULL[m]} ${y}`;

  const evs = getFiltered().filter(e => {
    const d = new Date(e.date + 'T00:00:00');
    return d.getFullYear() === y && d.getMonth() === m;
  });

  let startDow = new Date(y, m, 1).getDay();
  startDow = startDow === 0 ? 6 : startDow - 1; // Mon-first
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date();
  const totalCells = Math.ceil((startDow + daysInMonth) / 7) * 7;

  let html = '';
  let day = 1;
  let afterDays = 1;

  for (let i = 0; i < totalCells; i++) {
    if (i < startDow) {
      const prevDay = new Date(y, m, 1 - (startDow - i));
      html += `<div class="fc-cell other-m"><div class="fc-num">${prevDay.getDate()}</div></div>`;
    } else if (day > daysInMonth) {
      html += `<div class="fc-cell other-m"><div class="fc-num">${afterDays++}</div></div>`;
    } else {
      const isToday = today.getFullYear() === y && today.getMonth() === m && today.getDate() === day;
      const dayEvs = evs.filter(e => new Date(e.date + 'T00:00:00').getDate() === day);
      const dateStr = `${y}-${String(m + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
      html += `<div class="fc-cell${isToday ? ' today' : ''}" data-date="${dateStr}">
        <div class="fc-num">${day}</div>`;
      dayEvs.slice(0, 3).forEach(ev => {
        const c = socColor(ev.society);
        html += `<div class="fc-ev-pill ${c.pill}" data-id="${ev.id}" title="${ev.name}">${ev.name}</div>`;
      });
      if (dayEvs.length > 3) {
        html += `<div style="font-size:9.5px;color:#94a3b8;padding:1px 4px">+${dayEvs.length - 3} more</div>`;
      }
      html += `</div>`;
      day++;
    }
  }

  document.getElementById('fcGrid').innerHTML = html;

  document.querySelectorAll('#fcGrid .fc-ev-pill[data-id]').forEach(el => {
    el.addEventListener('click', e => { e.stopPropagation(); openDetail(el.dataset.id); });
  });
  document.querySelectorAll('#fcGrid .fc-cell:not(.other-m)').forEach(cell => {
    cell.addEventListener('dblclick', () => openAddModal(cell.dataset.date, ''));
  });
}

function bindCalNav() {
  document.getElementById('fcPrev').addEventListener('click', () => { fullCalDate.setMonth(fullCalDate.getMonth() - 1); renderFullCal(); });
  document.getElementById('fcNext').addEventListener('click', () => { fullCalDate.setMonth(fullCalDate.getMonth() + 1); renderFullCal(); });
  document.getElementById('mcPrev').addEventListener('click', () => { miniCalDate.setMonth(miniCalDate.getMonth() - 1); renderMiniCal(); });
  document.getElementById('mcNext').addEventListener('click', () => { miniCalDate.setMonth(miniCalDate.getMonth() + 1); renderMiniCal(); });
}

// ─── MINI CALENDAR ───────────────────────────────────────────────────────────
function renderMiniCal() {
  const y = miniCalDate.getFullYear();
  const m = miniCalDate.getMonth();
  document.getElementById('mcTitle').textContent = `${MONTH_SHORT[m]} ${y}`;

  let startDow = new Date(y, m, 1).getDay();
  startDow = startDow === 0 ? 6 : startDow - 1;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date();

  const evDays = new Set(
    events
      .filter(e => { const d = new Date(e.date + 'T00:00:00'); return d.getFullYear() === y && d.getMonth() === m; })
      .map(e => new Date(e.date + 'T00:00:00').getDate())
  );

  let html = '';
  for (let i = 0; i < startDow; i++) html += '<div class="mc-day other-m"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = today.getFullYear() === y && today.getMonth() === m && today.getDate() === d;
    const hasEv   = evDays.has(d);
    html += `<div class="mc-day${isToday ? ' today' : ''}${hasEv ? ' has-event' : ''}">${d}</div>`;
  }
  document.getElementById('mcGrid').innerHTML = html;
}

// ─── BY MONTH ─────────────────────────────────────────────────────────────────
function renderByMonth() {
  const evs = getFiltered();
  const groups = {};

  evs.forEach(ev => {
    const d   = new Date(ev.date + 'T00:00:00');
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2,'0')}`;
    if (!groups[key]) groups[key] = { month: d.getMonth(), year: d.getFullYear(), evs: [] };
    groups[key].evs.push(ev);
  });

  const sorted = Object.values(groups).sort((a, b) =>
    a.year !== b.year ? a.year - b.year : a.month - b.month
  );

  if (!sorted.length) {
    document.getElementById('byMonthContainer').innerHTML = noEvents();
    return;
  }

  let html = '<div class="bm-grid">';
  sorted.forEach(g => {
    const isFall = [8, 9, 10, 11].includes(g.month);
    html += `<div class="bm-card">
      <div class="bm-head${isFall ? '' : ' spring'}">
        ${MONTH_FULL[g.month]} ${g.year}
        <span class="bm-badge">${g.evs.length} event${g.evs.length !== 1 ? 's' : ''}</span>
      </div>
      <div class="bm-body">`;
    g.evs.sort((a, b) => a.date.localeCompare(b.date)).forEach(ev => {
      html += `<div class="bm-row" data-id="${ev.id}">
        <div class="bm-dot" style="background:${socColor(ev.society).dot}"></div>
        <div style="flex:1;min-width:0">
          <div class="bm-name">${ev.name}</div>
          <div class="bm-soc">${ev.society}</div>
        </div>
        <div style="font-size:10px;color:#94a3b8;white-space:nowrap;flex-shrink:0">${fmtDate(ev.date)}</div>
      </div>`;
    });
    html += `</div></div>`;
  });
  html += '</div>';

  document.getElementById('byMonthContainer').innerHTML = html;
  document.querySelectorAll('#byMonthContainer .bm-row').forEach(el => {
    el.addEventListener('click', () => openDetail(el.dataset.id));
  });
}

// ─── BY SOCIETY ───────────────────────────────────────────────────────────────
function renderBySociety() {
  const evs = getFiltered();
  const groups = {};

  evs.forEach(ev => {
    if (!groups[ev.society]) groups[ev.society] = [];
    groups[ev.society].push(ev);
  });

  const socs = Object.keys(groups).sort();
  if (!socs.length) {
    document.getElementById('bySocietyContainer').innerHTML = noEvents();
    return;
  }

  let html = '<div class="bs-grid">';
  socs.forEach(soc => {
    const socEvs = groups[soc].sort((a, b) => a.date.localeCompare(b.date));
    html += `<div class="bs-card">
      <div class="bs-head">
        <i class="fa-solid fa-users"></i>${soc}
        <span style="margin-left:auto;background:rgba(255,255,255,0.2);font-size:10px;padding:2px 9px;border-radius:20px">${socEvs.length}</span>
      </div>
      <div class="bs-body">`;
    socEvs.forEach(ev => {
      html += `<div class="bs-row" data-id="${ev.id}">
        <div class="bs-date">${fmtDate(ev.date)}</div>
        <div class="bs-name">${ev.name}</div>
        <span class="ev-tag ${tagCls(ev.category)}" style="font-size:9px;flex-shrink:0">${ev.category || 'General'}</span>
      </div>`;
    });
    html += `</div></div>`;
  });
  html += '</div>';

  document.getElementById('bySocietyContainer').innerHTML = html;
  document.querySelectorAll('#bySocietyContainer .bs-row').forEach(el => {
    el.addEventListener('click', () => openDetail(el.dataset.id));
  });
}

// ─── CATEGORY VIEWS (Competitions / Workshops / Cultural / Sports / Literary) ─
function renderCategory(category, viewId, iconClass, title) {
  // NOTE: "all" filter still applies — but category views show ALL societies for that category
  // unless a specific society filter is active
  const evs = getFiltered()
    .filter(e => e.category === category)
    .sort((a, b) => a.date.localeCompare(b.date));

  const containerId = viewId + 'Container';
  let html = `<div class="cat-header">
    <i class="fa-solid ${iconClass}"></i>
    <h2>${title}</h2>
    <span class="cat-badge">${evs.length}</span>
  </div>`;

  if (!evs.length) {
    html += `<div class="no-ev">
      <i class="fa-solid ${iconClass}"></i>
      <p>No ${title.toLowerCase()} found</p>
      <p style="font-size:12px;margin-top:6px;color:#9ca3af">Add an event with category "${category}" to see it here</p>
    </div>`;
  } else {
    html += '<div class="cat-grid">';
    evs.forEach(ev => {
      html += `<div class="cat-card" data-id="${ev.id}">
        <div class="cat-name">${ev.name}</div>
        <div class="cat-meta">
          <div class="cat-meta-row"><i class="fa-solid fa-users"></i>${ev.society}</div>
          <div class="cat-meta-row"><i class="fa-regular fa-calendar"></i>${fmtDate(ev.date)}${ev.time ? ' · ' + ev.time : ''}</div>
          ${ev.venue ? `<div class="cat-meta-row"><i class="fa-solid fa-location-dot"></i>${ev.venue}</div>` : ''}
        </div>
        ${ev.desc ? `<div class="cat-desc">${ev.desc}</div>` : ''}
      </div>`;
    });
    html += '</div>';
  }

  document.getElementById(containerId).innerHTML = html;
  document.querySelectorAll('#' + containerId + ' .cat-card').forEach(el => {
    el.addEventListener('click', () => openDetail(el.dataset.id));
  });
}

function noEvents() {
  return `<div class="no-ev"><i class="fa-regular fa-calendar-xmark"></i><p>No events to display</p></div>`;
}

// ─── ADD / EDIT MODAL ─────────────────────────────────────────────────────────
// Map view name → default category for that tab
const VIEW_TO_CATEGORY = {
  competitions: 'Competition',
  workshops:    'Workshop',
  cultural:     'Cultural',
  sports:       'Sports',
  literary:     'Literary',
};

function bindAddModal() {
  document.getElementById('openAddEvent').addEventListener('click', () => {
    const autoCat = VIEW_TO_CATEGORY[currentView] || 'General';
    openAddModal('', '', autoCat);
  });
  document.getElementById('closeModal').addEventListener('click', closeAddModal);
  document.getElementById('cancelModal').addEventListener('click', closeAddModal);
  document.getElementById('eventModal').addEventListener('click', e => {
    if (e.target === document.getElementById('eventModal')) closeAddModal();
  });
  document.getElementById('eventForm').addEventListener('submit', saveEvent);
}

function openAddModal(dateStr, semCode, catHint) {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Add New Event';
  document.getElementById('eventForm').reset();
  if (dateStr) document.getElementById('evDate').value = dateStr;
  if (semCode) document.getElementById('evSemester').value = semCode;
  // Pre-select category based on current view tab
  const cat = catHint || VIEW_TO_CATEGORY[currentView] || 'General';
  document.getElementById('evCategory').value = cat;
  document.getElementById('eventModal').classList.add('open');
}

function openEditModal(id) {
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  editingId = id;
  document.getElementById('modalTitle').textContent = 'Edit Event';
  document.getElementById('evName').value     = ev.name     || '';
  document.getElementById('evSociety').value  = ev.society  || '';
  document.getElementById('evDate').value     = ev.date     || '';
  document.getElementById('evTime').value     = ev.time     || '';
  document.getElementById('evSemester').value = ev.semester || '';
  document.getElementById('evCategory').value = ev.category || 'General';
  document.getElementById('evVenue').value    = ev.venue    || '';
  document.getElementById('evDesc').value     = ev.desc     || '';
  document.getElementById('detailModal').classList.remove('open');
  document.getElementById('eventModal').classList.add('open');
}

function closeAddModal() {
  document.getElementById('eventModal').classList.remove('open');
  editingId = null;
}

function saveEvent(e) {
  e.preventDefault();
  const name     = document.getElementById('evName').value.trim();
  const society  = document.getElementById('evSociety').value;
  const date     = document.getElementById('evDate').value;
  const time     = document.getElementById('evTime').value;
  const semester = document.getElementById('evSemester').value || autoSem(date);
  const category = document.getElementById('evCategory').value || 'General';
  const venue    = document.getElementById('evVenue').value.trim();
  const desc     = document.getElementById('evDesc').value.trim();

  if (!name || !society || !date) return;

  if (editingId) {
    const idx = events.findIndex(ev => ev.id === editingId);
    if (idx !== -1) {
      events[idx] = { ...events[idx], name, society, date, time, semester, category, venue, desc };
    }
    toast('Event updated ✓');
  } else {
    events.push({ id: uid(), name, society, date, time, semester, category, venue, desc });
    toast('Event added ✓');
  }

  saveEvents();
  closeAddModal();
  renderView(currentView);
  renderMiniCal();
}

// ─── DETAIL MODAL ─────────────────────────────────────────────────────────────
function bindDetailModal() {
  document.getElementById('closeDetail').addEventListener('click', closeDetail);
  document.getElementById('detailModal').addEventListener('click', e => {
    if (e.target === document.getElementById('detailModal')) closeDetail();
  });
  document.getElementById('editEventBtn').addEventListener('click', () => {
    if (detailId) openEditModal(detailId);
  });
  document.getElementById('deleteEventBtn').addEventListener('click', () => {
    if (detailId) { confirmDelete(detailId); closeDetail(); }
  });
}

function openDetail(id) {
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  detailId = id;
  const c = socColor(ev.society);

  document.getElementById('detailTitle').textContent = ev.name;
  document.getElementById('detailBody').innerHTML = `
    <div class="d-row">
      <i class="fa-solid fa-users d-icon"></i>
      <div>
        <div class="d-label">Society</div>
        <div class="d-val">
          <span style="background:${c.bg};color:${c.txt};padding:3px 12px;border-radius:20px;font-size:12.5px;font-weight:600;display:inline-block">${ev.society}</span>
        </div>
      </div>
    </div>
    <div class="d-row">
      <i class="fa-regular fa-calendar d-icon"></i>
      <div>
        <div class="d-label">Date &amp; Time</div>
        <div class="d-val">${fmtDate(ev.date)}${ev.time ? ' &nbsp;·&nbsp; ' + ev.time : ''}</div>
      </div>
    </div>
    ${ev.venue ? `<div class="d-row">
      <i class="fa-solid fa-location-dot d-icon"></i>
      <div><div class="d-label">Venue</div><div class="d-val">${ev.venue}</div></div>
    </div>` : ''}
    <div class="d-row">
      <i class="fa-solid fa-tag d-icon"></i>
      <div>
        <div class="d-label">Category</div>
        <div class="d-val"><span class="ev-tag ${tagCls(ev.category)}">${ev.category || 'General'}</span></div>
      </div>
    </div>
    ${ev.semester ? `<div class="d-row">
      <i class="fa-solid fa-graduation-cap d-icon"></i>
      <div><div class="d-label">Semester</div><div class="d-val">${ev.semester}</div></div>
    </div>` : ''}
    ${ev.desc ? `<div class="d-row">
      <i class="fa-solid fa-align-left d-icon"></i>
      <div><div class="d-label">Description</div><div class="d-val" style="line-height:1.6">${ev.desc}</div></div>
    </div>` : ''}
  `;
  document.getElementById('detailModal').classList.add('open');
}

function closeDetail() {
  document.getElementById('detailModal').classList.remove('open');
  detailId = null;
}

// ─── DELETE ───────────────────────────────────────────────────────────────────
function confirmDelete(id) {
  if (!confirm('Delete this event? This cannot be undone.')) return;
  events = events.filter(e => e.id !== id);
  saveEvents();
  renderView(currentView);
  renderMiniCal();
  toast('Event deleted.');
}

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
document.getElementById('notifBtn').addEventListener('click', async () => {
  if (!('Notification' in window)) { toast('Notifications not supported.'); return; }
  const perm = await Notification.requestPermission();
  if (perm === 'granted') {
    new Notification('COMSATS Calendar', { body: "You'll be notified about upcoming events!" });
    toast('Notifications enabled!');
    const btn = document.getElementById('notifBtn');
    btn.textContent = 'Enabled ✓';
    btn.classList.add('enabled');
  } else {
    toast('Permission denied.');
  }
});

// ─── MOBILE FAB ───────────────────────────────────────────────────────────────
document.getElementById('fabAddEvent').addEventListener('click', () => {
  const autoCat = VIEW_TO_CATEGORY[currentView] || 'General';
  openAddModal('', '', autoCat);
});

// ─── MOBILE BOTTOM NAV ────────────────────────────────────────────────────────
document.querySelectorAll('#mobileNav a').forEach(el => {
  el.addEventListener('click', ev => {
    ev.preventDefault();
    // sync both navbars
    document.querySelectorAll('.nav-item').forEach(x => x.classList.remove('active'));
    document.querySelectorAll(`#mobileNav a`).forEach(x => x.classList.remove('active'));
    el.classList.add('active');
    // also highlight matching sidebar item
    const match = document.querySelector(`.nav-item[data-view="${el.dataset.view}"]`);
    if (match) match.classList.add('active');
    renderView(el.dataset.view);
  });
});

// Keep mobile nav in sync when sidebar nav is clicked
const _origBindNav = bindNav;
// Sync mobile nav active state whenever renderView is called
const _origRenderView = renderView;

// ─── KEYBOARD SHORTCUTS ───────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeAddModal(); closeDetail(); }
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') { e.preventDefault(); openAddModal('', ''); }
});

// ─── TOAST ────────────────────────────────────────────────────────────────────
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2800);
}

// ─── START ────────────────────────────────────────────────────────────────────
init();
