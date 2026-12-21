// Coach sync (DECISIONS #60): sends workouts and body measurements to the user's Google Sheet through an
// Apps Script web app (the script lives in the Makrologg repo: data/coach/Kode.gs), so Claude can follow the training.
// Only records that changed since the last send go out; their fingerprints are kept per device in SYNC_KEY.
import { state, getExercise, allExercises, offReason, OFF_REASONS, loadProblem } from './store.js';
import { blockSize, blockDoneCount } from './blocks.js';
import { myProgram } from './today.js';
import { e1rm, dateKey, addDays } from './utils.js';
import { profileName } from './profile.js';

const SYNC_KEY = 'gymapp.sync'; // per device, not part of backups
const PID = 'p0'; // same person id as "Meg" in Makrologg, so both apps meet on one row per day
const sync = { busy: false, timer: null, err: null };
const listeners = new Set();

export const sheetUrl = () => String(state.settings.sheetUrl || '').trim();

function readState() {
  try {
    const s = JSON.parse(localStorage.getItem(SYNC_KEY) || '{}');
    s.sent = s.sent || {};
    return s;
  } catch {
    return { sent: {} };
  }
}
function writeState(s) {
  try { localStorage.setItem(SYNC_KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ }
}

function hash(str) {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return h;
}

const r1 = (n) => Math.round(n * 10) / 10;

// Several exercises share a name (Bench Press with a barbell, dumbbells, Smith …). Add the equipment to those names
// so the sheet can tell them apart: "Incline Bench Press (Dumbbell)".
function nameOf(ex) {
  const shared = allExercises().filter((x) => x.name === ex.name).length > 1;
  return shared && ex.equip ? `${ex.name} (${ex.equip})` : ex.name;
}

// One record per logged day and one per body measurement, newest first
function records() {
  const person = profileName() || 'Me';
  const out = [];
  for (const [date, day] of Object.entries(state.log || {})) {
    const sets = [];
    let planned = 0;
    for (const e of day.entries || []) {
      const ex = getExercise(e.ex);
      e.sets.forEach((s) => {
        if (!s.done) { planned++; return; }
        sets.push([nameOf(ex), ex.group || '', s.w ?? '', s.r ?? '', s.t ?? '', s.d ?? '', s.lvl || '',
          (s.tags || []).join(' '), s.c || '', ex.type === 'wr' && s.w && s.r ? r1(e1rm(s.w, s.r)) : '']);
      });
    }
    if (!sets.length && !planned && !day.note && !offReason(date)) continue;
    const times = (day.entries || []).flatMap((e) => e.sets.filter((s) => s.done && s.at).map((s) => s.at));
    const min = day.duration || (times.length > 1 ? Math.round((Math.max(...times) - Math.min(...times)) / 60000) : '');
    // Notes are only added when there are any, so days without notes keep their fingerprint and are not re-sent
    const notes = (day.entries || []).filter((e) => e.note).map((e) => [nameOf(getExercise(e.ex)), e.note]);
    out.push({
      t: 'workout', pid: PID, person, date, title: day.title || OFF_REASONS[offReason(date)]?.label || '', min, unit: state.settings.unit, planned, sets,
      ...(day.note ? { note: day.note } : {}), ...(notes.length ? { notes } : {}), ...(offReason(date) ? { off: offReason(date), ...(offReason(date) === 'sick' ? { sick: true } : {}) } : {}),
    });
  }
  out.push(setupRecord(person));
  for (const b of state.body || []) {
    if (!b?.date) continue;
    const { date, ...rest } = b;
    out.push({ t: 'body', pid: PID, person, date, unit: state.settings.unit, ...rest });
  }
  // The setup row goes first (its fixed date would otherwise put it last), then the newest days
  return out.sort((a, b) => (a.t === 'setup') - (b.t === 'setup') ? (a.t === 'setup' ? -1 : 1) : (a.date < b.date ? 1 : -1));
}

// The user's own programs, running blocks (1RMs and progress) and a few settings, so the coach sees changes made on the
// phone (DECISIONS #70). One row per person in «Oppsett»; the fixed date keeps it a single row that is updated in place.
function setupRecord(person) {
  const target = (x) => {
    const ex = getExercise(x.ex);
    return `${nameOf(ex)} ${x.sets}×${x.reps ?? '–'}${ex.type === 't' ? 's' : ''}`;
  };
  const programs = (state.customPrograms || []).map((p) => `${p.name}: ${p.workouts.map((w) => `${w.name} = ${w.exercises.map(target).join(', ')}`).join(' | ')}`).join(' || ');
  const blocks = (state.blocks || []).filter((b) => !b.finished).map((b) => {
    const maxes = Object.entries(b.maxes || {}).map(([id, kg]) => `${nameOf(getExercise(id))} ${kg}`).join(', ');
    const next = b.weeks[b.pos.w]?.days[b.pos.d]?.name || '';
    return `${b.name}: 1RM ${maxes} · base ${b.base} % · ${blockDoneCount(b)} of ${blockSize(b)} days done · next W${b.pos.w + 1} D${b.pos.d + 1} ${next}`;
  }).join(' || ');
  const st = state.settings;
  const settings = `unit ${st.unit} · rest ${st.rest}s · plan first ${st.planFirst ? 'on' : 'off'}`;
  return { t: 'setup', pid: PID, person, date: '2000-01-01', mine: myProgram()?.name || '', programs, blocks, settings };
}

const recKey = (r) => `${r.t}|${r.pid}|${r.date}`;

// Days that were sent earlier and then deleted or moved on the phone: an empty record clears them in the sheet
// (DECISIONS #87). Only a few recent ones, so an emptied or restored phone can never wipe the coach's history.
function removed(st, recs) {
  if (loadProblem || recs.length < 3) return [];
  const have = new Set(recs.map(recKey));
  const from = addDays(dateKey(), -60);
  const gone = Object.keys(st.sent).filter((k) => /^(workout|body)\|/.test(k) && !have.has(k) && k.split('|')[2] >= from);
  if (gone.length > 5) return [];
  const person = profileName() || 'Me';
  return gone.map((k) => {
    const [t, pid, date] = k.split('|');
    return { t, pid, person, date, unit: state.settings.unit, ...(t === 'workout' ? { title: '', min: '', planned: 0, sets: [] } : {}), gone: true };
  });
}

function pendingRecords(st) {
  const recs = records();
  return [...recs.filter((r) => st.sent[recKey(r)] !== hash(JSON.stringify(r))), ...removed(st, recs)];
}

export function pendingCount() {
  return pendingRecords(readState()).length;
}

async function send(url, rec) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  try {
    // text/plain keeps this a simple request (no CORS preflight); Apps Script answers with JSON
    const res = await fetch(url, { method: 'POST', body: JSON.stringify(rec), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: ctl.signal, redirect: 'follow' });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) throw new Error(json?.error || `Reply ${res.status}`);
  } finally {
    clearTimeout(t);
  }
}

export async function runSync() {
  const url = sheetUrl();
  if (!url || sync.busy) return;
  if (!navigator.onLine) { sync.err = 'No connection'; notify(); return; }
  sync.busy = true;
  sync.err = null;
  notify();
  const st = readState();
  const pending = pendingRecords(st).filter((r) => !(r.t === 'setup' && sync.skipSetup));
  sync.left = pending.length;
  const todo = pending.slice(0, 40);
  try {
    for (const r of todo) {
      try {
        await send(url, r);
      } catch (e) {
        // An older Apps Script without the «Oppsett» tab: skip the setup row (not marked as sent, so it goes once the
        // script is updated) instead of blocking everything else
        if (r.t !== 'setup' || !/ukjent type/.test(e?.message || '')) throw e;
        sync.skipSetup = true;
        continue;
      }
      sync.left = Math.max(0, (sync.left || 0) - 1);
      notify();
      if (r.gone) delete st.sent[recKey(r)]; else st.sent[recKey(r)] = hash(JSON.stringify(r));
      st.last = Date.now();
      writeState(st);
    }
  } catch (e) {
    sync.err = e?.name === 'AbortError' || e instanceof TypeError ? 'No connection' : (e?.message || 'Unknown error');
  }
  sync.busy = false;
  notify();
  if (sync.err) syncSoon(10 * 60000); // try again in 10 minutes
  else if (pendingCount() > (sync.skipSetup ? 1 : 0)) syncSoon(1000);
}

export function syncSoon(ms = 5000) {
  if (!sheetUrl()) return;
  clearTimeout(sync.timer);
  sync.timer = setTimeout(runSync, ms);
}

export function resendAll() {
  const st = readState();
  st.sent = {};
  writeState(st);
  syncSoon(0);
}

export function syncStatus() {
  if (!sheetUrl()) return 'Not connected.';
  if (sync.busy) return sync.left ? `Sending… ${sync.left} left.` : 'Sending…';
  const st = readState();
  const last = st.last ? `Last sent ${new Date(st.last).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.` : 'Nothing sent yet.';
  if (sync.err) return `${sync.err}. ${last} Trying again later.`;
  const n = pendingCount();
  return `${last} ${n ? `${n} waiting.` : 'Everything is sent.'}`;
}

export function onSyncChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notify() { listeners.forEach((fn) => { try { fn(); } catch { /* view is gone */ } }); }

export function initSync() {
  window.addEventListener('gymapp:saved', () => syncSoon());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncSoon(3000); });
  window.addEventListener('online', () => syncSoon(2000));
  syncSoon(3000);
}
