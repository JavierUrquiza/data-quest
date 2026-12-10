const KEY = 'dataQuestSaveV1';
const GH_CFG_KEY = 'dataQuestGithubConfigV1';
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const territories = [
  { id: 'sql', name: 'Bosque SQL', emoji: '🌲', desc: 'Consultas analíticas, joins, CTEs y validación de reglas de negocio.', missions: [
    { id: 'sql-0', title: 'Dominar SELECT, JOIN, GROUP BY y HAVING en consultas de auditoría', xp: 30 },
    { id: 'sql-1', title: 'Escribir CTEs y Window Functions para detectar duplicados y huecos', xp: 40 },
    { id: 'sql-2', title: 'Crear suite de 10 queries de reconciliación origen vs destino', xp: 50 },
    { id: 'sql-3', title: 'Documentar casos borde de nulos, tipos y zonas horarias', xp: 35 }
  ]},
  { id: 'etl', name: 'Cañón ETL', emoji: '🏞️', desc: 'Conteos, integridad referencial, idempotencia y cargas incrementales.', missions: [
    { id: 'etl-0', title: 'Diseñar matriz de pruebas ETL: conteos, sumas, esquemas y llaves', xp: 45 },
    { id: 'etl-1', title: 'Probar carga inicial vs incremental y reprocesos sin duplicar', xp: 55 },
    { id: 'etl-2', title: 'Validar reglas de transformación y manejo de registros rechazados', xp: 50 },
    { id: 'etl-3', title: 'Construir reporte claro de defectos de datos con evidencia SQL', xp: 40 }
  ]},
  { id: 'warehouse', name: 'Reino BigQuery', emoji: '🏰', desc: 'Modelado analítico, particiones, costos de consulta y pruebas en GCP.', missions: [
    { id: 'wh-0', title: 'Configurar proyecto sandbox en BigQuery y cargar dataset de prueba', xp: 45 },
    { id: 'wh-1', title: 'Validar tablas particionadas, clustering y frescura de datos', xp: 55 },
    { id: 'wh-2', title: 'Automatizar checks de calidad en Python contra BigQuery', xp: 65 },
    { id: 'wh-3', title: 'Medir tiempo de ejecución y optimización de consultas', xp: 45 }
  ]},
  { id: 'automation', name: 'Cumbres QA', emoji: '⛰️', desc: 'Pytest, Great Expectations / Soda, CI en GitHub Actions y portafolio.', missions: [
    { id: 'qa-0', title: 'Crear pruebas automatizadas de calidad de datos con Python + Pytest', xp: 60 },
    { id: 'qa-1', title: 'Ejecutar validaciones automáticas en GitHub Actions en cada push', xp: 70 },
    { id: 'qa-2', title: 'Publicar proyecto El Guardián del Pipeline con README técnico', xp: 80 },
    { id: 'qa-3', title: 'Optimizar perfil de LinkedIn y compartir caso de estudio Data QA', xp: 50 }
  ]}
];

const bossStepsList = [
  '1. Repositorio GitHub estructurado con arquitectura ETL + Data QA',
  '2. Script de extracción y transformación con datos de prueba reales',
  '3. Suite de validaciones SQL / Python (nulos, duplicados, esquemas y conteos)',
  '4. Workflow CI en GitHub Actions ejecutando pruebas automáticamente',
  '5. README profesional con métricas, capturas de reporte y hallazgos'
];

/* 17 coordenadas (0 = Campamento base, 1..16 = progreso subiendo la montaña hasta la cumbre) */
const explorerWaypoints = [
  { left: 15.0, bottom: 11.0, label: 'Campamento' },
  { left: 21.5, bottom: 11.5, label: '01 · SQL (1/4)' },
  { left: 25.0, bottom: 13.5, label: '01 · SQL (2/4)' },
  { left: 28.5, bottom: 17.5, label: '01 · SQL (3/4)' },
  { left: 32.0, bottom: 22.5, label: '01 · SQL Completo' },
  { left: 36.0, bottom: 26.5, label: '02 · ETL (1/4)' },
  { left: 40.0, bottom: 30.0, label: '02 · ETL (2/4)' },
  { left: 44.5, bottom: 33.5, label: '02 · ETL (3/4)' },
  { left: 49.0, bottom: 37.5, label: '02 · ETL Completo' },
  { left: 53.5, bottom: 42.0, label: '03 · BigQuery (1/4)' },
  { left: 58.0, bottom: 46.5, label: '03 · BigQuery (2/4)' },
  { left: 62.5, bottom: 51.0, label: '03 · BigQuery (3/4)' },
  { left: 67.0, bottom: 56.0, label: '03 · BQ Completo' },
  { left: 71.0, bottom: 61.5, label: '04 · Cumbres (1/4)' },
  { left: 74.5, bottom: 67.0, label: '04 · Cumbres (2/4)' },
  { left: 77.5, bottom: 72.5, label: '04 · Cumbres (3/4)' },
  { left: 80.2, bottom: 77.5, label: '¡Cumbre conquistada!' }
];

const validMissionIds = new Set(territories.flatMap(t => t.missions.map(m => m.id)));
const defaults = {
  completed: [],
  missionNotes: {},
  hours: 0,
  goalHours: 64,
  timeLog: [],
  courses: [],
  bossSteps: [],
  repoUrl: '',
  xp: 0,
  coins: 0,
  lastStudyDate: null,
  streak: 0,
  profile: { name: 'Explorador Data QA', avatar: 'DQ' }
};

function validState(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const completed = Array.isArray(raw.completed) ? [...new Set(raw.completed)].filter(id => validMissionIds.has(id)) : [];
  const timeLog = Array.isArray(raw.timeLog) ? raw.timeLog.filter(x => x && Number(x.hours) > 0 && typeof x.note === 'string').slice(0, 60) : [];
  const courses = Array.isArray(raw.courses) ? raw.courses.filter(x => x && typeof x.name === 'string').slice(0, 60) : [];
  const bossSteps = Array.isArray(raw.bossSteps) ? [...new Set(raw.bossSteps)].filter(i => Number.isInteger(i) && i >= 0 && i < bossStepsList.length) : [];
  const p = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
  return {
    completed,
    missionNotes: raw.missionNotes && typeof raw.missionNotes === 'object' ? raw.missionNotes : {},
    hours: Math.max(0, Number(raw.hours) || 0),
    goalHours: Math.min(500, Math.max(10, Number(raw.goalHours) || 64)),
    timeLog,
    courses,
    bossSteps,
    repoUrl: typeof raw.repoUrl === 'string' ? raw.repoUrl.slice(0, 200) : '',
    xp: Math.max(0, Number(raw.xp) || 0),
    coins: Math.max(0, Number(raw.coins) || 0),
    lastStudyDate: typeof raw.lastStudyDate === 'string' ? raw.lastStudyDate : null,
    streak: typeof raw.lastStudyDate === 'string' ? Math.max(0, Number(raw.streak) || 0) : 0,
    profile: {
      name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 32) : defaults.profile.name,
      avatar: typeof p.avatar === 'string' && p.avatar.trim() ? p.avatar.trim().slice(0, 4).toUpperCase() : defaults.profile.avatar
    }
  };
}

function load() {
  try {
    return validState(JSON.parse(localStorage.getItem(KEY) || 'null')) || structuredClone(defaults);
  } catch {
    return structuredClone(defaults);
  }
}

function loadGhConfig() {
  try {
    return JSON.parse(localStorage.getItem(GH_CFG_KEY) || '{}');
  } catch {
    return {};
  }
}

let state = load();
let ghConfig = loadGhConfig();
let selectedTerritory = 'sql';
let missionFilter = 'pending';
let pendingEvidenceMission = null;
let syncTimer = null;
let timerSeconds = 25 * 60;
let remaining = timerSeconds;
let interval = null;

// Control de audio compartido y disparo único por ciclo Pomodoro
let sharedAudioCtx = null;
let endAlarmPlayed = false;

function unlockAudioContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 3200);
}

function isTerritoryUnlocked(index) {
  if (index === 0) return true;
  const prev = territories[index - 1];
  const prevDone = prev.missions.filter(m => state.completed.includes(m.id)).length;
  return prevDone >= 2;
}

async function syncToGithub(manual = false) {
  if (!ghConfig.token) return;
  const badge = document.getElementById('syncBadge');
  const footerStatus = document.getElementById('footerSyncStatus');
  if (badge) badge.textContent = 'Sincronizando GitHub...';

  const payload = {
    description: 'DATA QUEST — Respaldo automático de progreso Data QA',
    public: false,
    files: {
      'data-quest-progress.json': {
        content: JSON.stringify(state, null, 2)
      }
    }
  };

  try {
    const url = ghConfig.gistId
      ? `https://api.github.com/gists/${encodeURIComponent(ghConfig.gistId)}`
      : 'https://api.github.com/gists';
    const method = ghConfig.gistId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${ghConfig.token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.id && data.id !== ghConfig.gistId) {
      ghConfig.gistId = data.id;
      localStorage.setItem(GH_CFG_KEY, JSON.stringify(ghConfig));
      const gistInput = document.getElementById('ghGistIdInput');
      if (gistInput) gistInput.value = data.id;
    }

    const now = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    if (badge) {
      badge.textContent = `☁ GitHub Sync · ${now}`;
      badge.classList.add('synced');
    }
    if (footerStatus) footerStatus.textContent = `Sincronizado en GitHub Gist (${ghConfig.gistId.slice(0, 8)}…) a las ${now}.`;
    if (manual) toast('Progreso guardado en GitHub.');
  } catch (err) {
    if (badge) badge.textContent = 'Error al sincronizar GitHub';
    if (manual) toast(`No se pudo sincronizar con GitHub (${err.message}).`);
  }
}

async function pullFromGithub() {
  if (!ghConfig.token || !ghConfig.gistId) {
    toast('Ingresa tu Token y Gist ID de GitHub primero.');
    return;
  }
  try {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(ghConfig.gistId)}`, {
      headers: {
        'Authorization': `Bearer ${ghConfig.token}`,
        'Accept': 'application/vnd.github+json'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const rawContent = data?.files?.['data-quest-progress.json']?.content;
    const imported = validState(JSON.parse(rawContent || 'null'));
    if (!imported) throw new Error('Formato inválido en Gist');
    state = imported;
    localStorage.setItem(KEY, JSON.stringify(state));
    render();
    toast('Progreso restaurado desde GitHub.');
  } catch (err) {
    toast(`Error al restaurar desde GitHub (${err.message}).`);
  }
}

function persist() {
  localStorage.setItem(KEY, JSON.stringify(state));
  if (ghConfig.token) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncToGithub(false), 1200);
  }
}

function markStudy() {
  const today = dayKey();
  if (state.lastStudyDate === today) return;
  const yesterday = dayKey(new Date(Date.now() - 86400000));
  state.streak = state.lastStudyDate === yesterday ? state.streak + 1 : 1;
  state.lastStudyDate = today;
}

function playTone(type, durationSeconds = timerSeconds) {
  const soundToggle = document.getElementById('soundEnabled');
  if (soundToggle && !soundToggle.checked) return;

  const ctx = unlockAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const scheduleBeep = (freq, startOffset, duration, waveType = 'sawtooth', peakGain = 0.85) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(freq, now + startOffset);
    osc.type = waveType;

    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.02);
    gain.gain.setValueAtTime(peakGain, now + startOffset + Math.max(0.03, duration - 0.04));
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration);
  };

  if (type === 'start') {
    scheduleBeep(440, 0, 0.12, 'sine', 0.18);
    scheduleBeep(554, 0.13, 0.16, 'sine', 0.18);
    return;
  }

  // Evita múltiples disparos al finalizar un mismo ciclo
  if (endAlarmPlayed) return;
  endAlarmPlayed = true;

  const mins = Math.round(durationSeconds / 60);

  if (mins >= 25) {
    // 1. FIN DE ENFOQUE (25 min o más): Alarma triple aguda y penetrante
    for (let i = 0; i < 3; i++) {
      const step = i * 0.42;
      scheduleBeep(880, step, 0.14, 'square', 0.85);
      scheduleBeep(1174.66, step + 0.15, 0.22, 'sawtooth', 0.9);
    }
  } else if (mins <= 5) {
    // 2. FIN DE DESCANSO CORTO (5 min o menos): Doble claxon/bocina grave
    scheduleBeep(320, 0, 0.26, 'sawtooth', 0.9);
    scheduleBeep(320, 0.35, 0.44, 'sawtooth', 0.9);
  } else {
    // 3. FIN DE DESCANSO LARGO (15 min / otros presets): Fanfarria ascendente de 4 golpes
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      scheduleBeep(freq, i * 0.19, i === 3 ? 0.52 : 0.16, 'sawtooth', 0.85);
    });
  }
}

function updateExplorerPosition() {
  const hero = document.getElementById('heroExplorer');
  const tag = document.getElementById('explorerProgressTag');
  if (!hero) return;
  const step = Math.min(explorerWaypoints.length - 1, state.completed.length);
  const wp = explorerWaypoints[step];
  hero.style.left = `${wp.left}%`;
  hero.style.bottom = `${wp.bottom}%`;
  if (tag) tag.textContent = wp.label;
}

function render() {
  const total = territories.reduce((a, t) => a + t.missions.length, 0);
  const done = state.completed.length;
  const pct = Math.round(done / total * 100);

  document.getElementById('completion').textContent = `${pct}%`;
  document.getElementById('progressBar').style.width = `${pct}%`;
  document.getElementById('missionsDone').textContent = `${done} de ${total} misiones`;
  document.getElementById('xp').textContent = `${state.xp} XP`;
  document.getElementById('coins').textContent = state.coins;
  document.getElementById('level').textContent = 1 + Math.floor(state.xp / 250);
  document.getElementById('hours').textContent = `${state.hours.toFixed(1)} h`;
  document.getElementById('goalLabel').textContent = `Meta: ${state.goalHours} h`;
  document.getElementById('streak').textContent = `${state.streak} ${state.streak === 1 ? 'día' : 'días'}`;
  document.getElementById('profileName').textContent = state.profile.name;
  document.getElementById('profileAvatar').textContent = state.profile.avatar;

  updateExplorerPosition();

  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const idx = (new Date().getDay() + 6) % 7;
  document.getElementById('weekDays').innerHTML = days.map((d, i) =>
    `<span class="${i === idx && state.lastStudyDate === dayKey() ? 'today' : ''}">${d}</span>`
  ).join('');

  document.getElementById('regionStrip').innerHTML = territories.map((t, tIdx) => {
    const unlocked = isTerritoryUnlocked(tIdx);
    const n = t.missions.filter(m => state.completed.includes(m.id)).length;
    const p = Math.round(n / t.missions.length * 100);
    return `<button type="button" class="region-chip ${unlocked ? '' : 'locked-chip'}" data-open="${t.id}">
      <b>${unlocked ? t.emoji : '🔒'} ${t.name}</b>
      <small>${unlocked ? `${n}/${t.missions.length} desafíos · ${p}%` : 'Completa 2 del previo'}</small>
    </button>`;
  }).join('');

  document.querySelectorAll('[data-open]').forEach(btn => {
    btn.onclick = () => selectTerritory(btn.dataset.open);
  });

  territories.forEach((t, tIdx) => {
    const node = document.querySelector(`[data-territory="${t.id}"]`);
    if (!node) return;
    const unlocked = isTerritoryUnlocked(tIdx);
    const allDone = t.missions.every(m => state.completed.includes(m.id));
    node.classList.toggle('completed', allDone);
    node.classList.toggle('locked', !unlocked);
    node.classList.toggle('selected', t.id === selectedTerritory);
    const icon = node.querySelector('.node-icon');
    if (icon) icon.textContent = allDone ? '✓' : (unlocked ? '▶' : '🔒');
  });

  const currentTerrIdx = territories.findIndex(t => t.id === selectedTerritory);
  const currentTerr = territories[currentTerrIdx] || territories[0];
  const allMissions = territories.flatMap((t, tIdx) =>
    t.missions.map(m => ({ ...m, territory: t.name, unlocked: isTerritoryUnlocked(tIdx) }))
  );

  const visibleMissions = missionFilter === 'all'
    ? currentTerr.missions.map(m => ({ ...m, territory: currentTerr.name, unlocked: isTerritoryUnlocked(currentTerrIdx) }))
    : allMissions.filter(m => !state.completed.includes(m.id) && m.unlocked);

  document.getElementById('activeCount').textContent = allMissions.filter(m => !state.completed.includes(m.id)).length;
  showMissions(visibleMissions);

  document.querySelector('.reward-row').innerHTML = done === 0
    ? '<span class="reward-icon">🌱</span><div><b>Primeros pasos</b><small>Completa tu primera misión para desbloquearlo.</small></div>'
    : `<span class="reward-icon">🏅</span><div><b>Explorador en marcha</b><small>${done} ${done === 1 ? 'misión completada' : 'misiones completadas'} · Sigue subiendo.</small></div>`;

  // Cursos y certificados
  document.getElementById('courseList').innerHTML = state.courses.map((c, i) => `
    <div class="entry">
      <span>
        <b>${esc(c.name)}</b>
        <small>${esc(c.provider || 'Ruta propia')} · ${esc(c.status)}</small>
      </span>
      <div class="entry-actions">
        ${c.status !== 'Completado' ? `<button type="button" data-complete-course="${i}" title="Marcar completado (+50 XP)">✅</button>` : ''}
        <button type="button" data-del-course="${i}" aria-label="Eliminar curso">✕</button>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('[data-complete-course]').forEach(b => {
    b.onclick = () => {
      const idxCourse = Number(b.dataset.completeCourse);
      if (state.courses[idxCourse] && state.courses[idxCourse].status !== 'Completado') {
        state.courses[idxCourse].status = 'Completado';
        state.xp += 50;
        state.coins += 4;
        markStudy();
        persist();
        render();
        toast('Curso completado (+50 XP).');
      }
    };
  });

  document.querySelectorAll('[data-del-course]').forEach(b => {
    b.onclick = () => {
      state.courses.splice(Number(b.dataset.delCourse), 1);
      persist();
      render();
    };
  });

  // Bitácora de tiempo
  document.getElementById('timeLog').innerHTML = state.timeLog.map((t, i) => `
    <div class="entry">
      <span><b>${t.hours} h</b> · ${esc(t.note)}</span>
      <button type="button" data-del-time="${i}" aria-label="Eliminar registro">✕</button>
    </div>
  `).join('');

  document.querySelectorAll('[data-del-time]').forEach(b => {
    b.onclick = () => {
      const item = state.timeLog.splice(Number(b.dataset.delTime), 1)[0];
      state.hours = Math.max(0, +(state.hours - item.hours).toFixed(2));
      persist();
      render();
    };
  });

  // Proyecto Final (Boss Checklist + Repo URL)
  const repoInput = document.getElementById('repoUrlInput');
  if (repoInput && document.activeElement !== repoInput) repoInput.value = state.repoUrl || '';
  const bossBox = document.getElementById('bossChecklist');
  if (bossBox) {
    bossBox.innerHTML = bossStepsList.map((label, idxStep) => {
      const isChecked = state.bossSteps.includes(idxStep);
      return `<label class="boss-step ${isChecked ? 'completed' : ''}">
        <input type="checkbox" data-boss-step="${idxStep}" ${isChecked ? 'checked' : ''}>
        <span>${label}</span>
      </label>`;
    }).join('');

    bossBox.querySelectorAll('[data-boss-step]').forEach(cb => {
      cb.onchange = () => {
        const sIdx = Number(cb.dataset.bossStep);
        if (cb.checked && !state.bossSteps.includes(sIdx)) {
          state.bossSteps.push(sIdx);
          state.xp += 40;
          state.coins += 3;
          markStudy();
          toast('Hito de portafolio completado (+40 XP).');
        } else if (!cb.checked && state.bossSteps.includes(sIdx)) {
          state.bossSteps = state.bossSteps.filter(x => x !== sIdx);
          state.xp = Math.max(0, state.xp - 40);
          state.coins = Math.max(0, state.coins - 3);
        }
        persist();
        render();
      };
    });
  }
}

function showMissions(list) {
  const box = document.getElementById('activeMissionList');
  if (!list.length) {
    box.innerHTML = '<small>No hay misiones en esta vista. Cambia a "Todas" o selecciona otro territorio.</small>';
    return;
  }
  box.innerHTML = list.slice(0, 6).map(m => {
    const done = state.completed.includes(m.id);
    const note = state.missionNotes[m.id];
    return `<label class="active-item ${done ? 'done-item' : ''}">
      <input type="checkbox" data-mission="${m.id}" ${done ? 'checked' : ''}>
      <span>
        ${m.title}
        <small>${m.territory}${note ? ` · Evidencia: ${esc(note.slice(0, 42))}` : ''}</small>
      </span>
      <em>+${m.xp} XP</em>
    </label>`;
  }).join('');

  box.querySelectorAll('input').forEach(cb => {
    cb.onclick = e => {
      const id = cb.dataset.mission;
      if (e.isTrusted && cb.checked && !state.completed.includes(id)) {
        e.preventDefault();
        openEvidenceModal(id);
      }
    };
    cb.onchange = () => toggleMission(cb.dataset.mission, cb.checked);
  });
}

function openEvidenceModal(missionId) {
  const m = territories.flatMap(t => t.missions).find(x => x.id === missionId);
  if (!m) return;
  pendingEvidenceMission = m;
  document.getElementById('evidenceMissionTitle').textContent = `${m.title} (+${m.xp} XP)`;
  document.getElementById('evidenceText').value = state.missionNotes[m.id] || '';
  document.getElementById('evidenceDialog').showModal();
}

function toggleMission(id, checked, evidenceNote = '') {
  const m = territories.flatMap(t => t.missions).find(x => x.id === id);
  if (!m) return;
  const coins = Math.max(1, Math.ceil(m.xp / 15));

  if (checked && !state.completed.includes(id)) {
    state.completed.push(id);
    if (evidenceNote) state.missionNotes[id] = evidenceNote;
    state.xp += m.xp;
    state.coins += coins;
    markStudy();
    toast(`Misión completada: +${m.xp} XP y +${coins} monedas.`);
  } else if (!checked && state.completed.includes(id)) {
    state.completed = state.completed.filter(x => x !== id);
    state.xp = Math.max(0, state.xp - m.xp);
    state.coins = Math.max(0, state.coins - coins);
    toast('Misión reabierta.');
  }
  persist();
  render();
}

function selectTerritory(id) {
  const idx = territories.findIndex(t => t.id === id);
  const t = territories[idx];
  if (!t) return;
  if (!isTerritoryUnlocked(idx)) {
    const prevName = territories[idx - 1].name;
    toast(`🔒 Territorio bloqueado. Completa al menos 2 misiones en ${prevName} para avanzar.`);
    return;
  }
  selectedTerritory = id;
  missionFilter = 'all';
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p.dataset.filter === 'all'));
  render();
  toast(`${t.emoji} ${t.name}: ${t.desc}`);
}

document.querySelectorAll('[data-territory]').forEach(btn => {
  btn.onclick = () => selectTerritory(btn.dataset.territory);
});

document.querySelectorAll('.filter-pill').forEach(btn => {
  btn.onclick = () => {
    missionFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p === btn));
    render();
  };
});

// Formulario de evidencia de misión
document.getElementById('evidenceForm').onsubmit = e => {
  e.preventDefault();
  if (!pendingEvidenceMission) return;
  const note = document.getElementById('evidenceText').value.trim();
  if (note.length < 12) return;
  const id = pendingEvidenceMission.id;
  pendingEvidenceMission = null;
  document.getElementById('evidenceDialog').close();
  toggleMission(id, true, note);
};

document.getElementById('cancelEvidence').onclick = () => {
  pendingEvidenceMission = null;
  document.getElementById('evidenceDialog').close();
  render();
};

// Cursos
document.getElementById('courseForm').onsubmit = e => {
  e.preventDefault();
  const status = document.getElementById('courseStatus').value;
  state.courses.unshift({
    name: document.getElementById('courseName').value.trim(),
    provider: document.getElementById('courseProvider').value.trim(),
    status
  });
  if (status === 'Completado') {
    state.xp += 50;
    state.coins += 4;
    markStudy();
    toast('Curso completado añadido (+50 XP).');
  } else {
    toast('Curso añadido a tu equipo.');
  }
  e.target.reset();
  persist();
  render();
};

// Registro manual de horas
document.getElementById('timeForm').onsubmit = e => {
  e.preventDefault();
  const hours = +document.getElementById('timeInput').value;
  if (hours <= 0 || hours > 12) return;
  const note = document.getElementById('timeNote').value.trim() || 'Práctica Data QA';
  state.hours = +(state.hours + hours).toFixed(2);
  state.timeLog.unshift({ hours, note });
  state.xp += Math.round(hours * 15);
  markStudy();
  e.target.reset();
  persist();
  render();
  toast(`+${hours} h registradas en tu bitácora.`);
};

// Guardar URL de repositorio del Proyecto Final
document.getElementById('saveRepoBtn').onclick = () => {
  const val = document.getElementById('repoUrlInput').value.trim();
  state.repoUrl = val;
  persist();
  toast(val ? 'Repositorio del proyecto guardado.' : 'Enlace limpiado.');
};

// LinkedIn
document.getElementById('postBtn').onclick = () => {
  const total = territories.reduce((a, t) => a + t.missions.length, 0);
  const repoLine = state.repoUrl ? `\n🔗 Proyecto práctico: ${state.repoUrl}` : '';
  document.getElementById('postDraft').value = `Avanzando en mi ruta hacia Data QA Engineer (ETL Testing):\n\n✅ ${state.completed.length}/${total} misiones técnicas completadas\n⏱ ${state.hours.toFixed(1)} horas de práctica acumuladas en SQL, validación ETL y calidad de datos\n🔥 Racha actual: ${state.streak} ${state.streak === 1 ? 'día' : 'días'}${repoLine}\n\n#DataQA #ETLTesting #SQL #DataEngineering #QualityAssurance`;
  toast('Borrador listo para revisar.');
};

document.getElementById('copyPost').onclick = async () => {
  const text = document.getElementById('postDraft').value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    toast('Texto copiado al portapapeles.');
  } catch {
    toast('Selecciona el texto y cópialo manualmente.');
  }
};

// Pomodoro con alarma diferenciada por preset y registro de horas (sin alterar XP ni posición)
function renderTimer() {
  const m = String(Math.floor(remaining / 60)).padStart(2, '0');
  const s = String(remaining % 60).padStart(2, '0');
  document.getElementById('timerDisplay').textContent = `${m}:${s}`;
}

function logPomodoroSession(secondsCompleted) {
  const mins = Math.round(secondsCompleted / 60);
  if (mins < 15) return;
  const hours = +(mins / 60).toFixed(2);
  state.hours = +(state.hours + hours).toFixed(2);
  state.timeLog.unshift({ hours, note: `Sesión Pomodoro (${mins} min)` });
  markStudy();
  persist();
  render();
  toast(`⏱ Bloque Pomodoro de ${mins} min guardado en tu bitácora.`);
}

document.getElementById('timerStart').onclick = () => {
  unlockAudioContext();
  if (interval) {
    clearInterval(interval);
    interval = null;
    document.getElementById('timerStart').textContent = 'Iniciar';
    return;
  }
  if (remaining === timerSeconds) {
    endAlarmPlayed = false;
  }
  playTone('start');
  document.getElementById('timerStart').textContent = 'Pausar';
  interval = setInterval(() => {
    remaining -= 1;
    renderTimer();
    if (remaining <= 0) {
      clearInterval(interval);
      interval = null;
      document.getElementById('timerStart').textContent = 'Iniciar';
      playTone('end', timerSeconds);
      logPomodoroSession(timerSeconds);
      remaining = timerSeconds;
      endAlarmPlayed = false;
      renderTimer();
    }
  }, 1000);
};

document.getElementById('timerReset').onclick = () => {
  clearInterval(interval);
  interval = null;
  endAlarmPlayed = false;
  document.getElementById('timerStart').textContent = 'Iniciar';
  remaining = timerSeconds;
  renderTimer();
};

document.querySelectorAll('.preset').forEach(btn => {
  btn.onclick = () => {
    unlockAudioContext();
    clearInterval(interval);
    interval = null;
    endAlarmPlayed = false;
    document.getElementById('timerStart').textContent = 'Iniciar';
    document.querySelectorAll('.preset').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const mins = +btn.dataset.minutes;
    timerSeconds = mins * 60;
    remaining = timerSeconds;
    document.getElementById('pomodoroMode').textContent = mins === 25 ? 'ENFOQUE' : 'DESCANSO';
    renderTimer();
  };
});

// Configuración, Perfil (hasta 4 iniciales), GitHub Sync y Reinicio
function openProfile() {
  document.getElementById('profileNameInput').value = state.profile.name;
  document.getElementById('profileAvatarInput').value = state.profile.avatar;
  document.getElementById('goalHoursInput').value = state.goalHours;
  document.getElementById('ghTokenInput').value = ghConfig.token || '';
  document.getElementById('ghGistIdInput').value = ghConfig.gistId || '';
  document.getElementById('ghSyncStatusText').textContent = ghConfig.token
    ? `Conectado a GitHub Gist${ghConfig.gistId ? ` (${ghConfig.gistId})` : ''}.`
    : 'Aún no has vinculado tu token de GitHub.';
  document.getElementById('profileDialog').showModal();
}

document.getElementById('settingsBtn').onclick = openProfile;
document.getElementById('editProfile').onclick = openProfile;
document.getElementById('cancelSettings').onclick = () => document.getElementById('profileDialog').close();

document.getElementById('saveProfile').onclick = e => {
  e.preventDefault();
  const name = document.getElementById('profileNameInput').value.trim().slice(0, 32);
  const avatar = document.getElementById('profileAvatarInput').value.trim().slice(0, 4).toUpperCase();
  const goalHours = Math.min(500, Math.max(10, Number(document.getElementById('goalHoursInput').value) || 64));
  const token = document.getElementById('ghTokenInput').value.trim();
  const gistId = document.getElementById('ghGistIdInput').value.trim();

  if (name) state.profile.name = name;
  state.profile.avatar = avatar || name.slice(0, 4).toUpperCase() || 'DQ';
  state.goalHours = goalHours;

  ghConfig = { token, gistId };
  localStorage.setItem(GH_CFG_KEY, JSON.stringify(ghConfig));

  document.getElementById('profileDialog').close();
  persist();
  render();
  toast(token ? 'Configuración guardada y sincronizada con GitHub.' : 'Perfil actualizado.');
};

document.getElementById('syncNowBtn').onclick = () => {
  ghConfig.token = document.getElementById('ghTokenInput').value.trim();
  ghConfig.gistId = document.getElementById('ghGistIdInput').value.trim();
  localStorage.setItem(GH_CFG_KEY, JSON.stringify(ghConfig));
  syncToGithub(true);
};

document.getElementById('pullGithubBtn').onclick = () => {
  ghConfig.token = document.getElementById('ghTokenInput').value.trim();
  ghConfig.gistId = document.getElementById('ghGistIdInput').value.trim();
  localStorage.setItem(GH_CFG_KEY, JSON.stringify(ghConfig));
  pullFromGithub();
};

document.getElementById('resetAllProgressBtn')?.addEventListener('click', () => {
  if (!confirm('¿Seguro que quieres reiniciar todo tu progreso (XP, monedas, horas, racha y misiones) a 0?')) return;
  const currentProfile = structuredClone(state.profile);
  const currentGoal = state.goalHours;
  state = structuredClone(defaults);
  state.profile = currentProfile;
  state.goalHours = currentGoal;
  localStorage.setItem(KEY, JSON.stringify(state));
  if (ghConfig.token) syncToGithub(false);
  document.getElementById('profileDialog').close();
  render();
  toast('Progreso reiniciado a 0 XP y 0.0 h.');
});

const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

render();
renderTimer();
if (ghConfig.token && ghConfig.gistId && state.completed.length === 0 && state.hours === 0) {
  pullFromGithub();
}
