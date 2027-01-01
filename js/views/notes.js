// Notes: one permanent page for things to remember in later workouts, not tied to a day or an exercise (DECISIONS #88).
import { state, save } from '../store.js';
import { esc, icon, openModal, confirmDialog, topBar, fmtDate, dateKey, uid, toast } from '../utils.js';

let rootEl;
const rerender = () => { if (rootEl?.isConnected && document.body.dataset.screen === 'notes') renderNotes(rootEl); };

// Full-height editor. The text is saved while typing and when the dialog closes, so the back button never loses anything.
function openNote(id = null) {
  let note = state.notes.find((n) => n.id === id);
  let timer;
  let flush = () => {};
  openModal(`
    <div class="modal-head"><h2>${note ? 'Note' : 'New note'}</h2>
      <div class="actions">
        ${note ? `<button class="icon-btn" data-del aria-label="Delete note">${icon('trash')}</button>` : ''}
        <button class="text-btn accent" data-close>Done</button>
      </div></div>
    <textarea class="input note-input" aria-label="Note" placeholder="Something to remember for later workouts …">${esc(note?.text)}</textarea>`, {
    className: 'tall',
    onMount(m, close) {
      const inp = m.querySelector('textarea');
      if (!note) setTimeout(() => inp.focus(), 50);
      const store = () => {
        const text = inp.value.trim();
        if (text === (note?.text || '')) return;
        if (!note) { note = { id: uid(), text: '', at: 0 }; state.notes.unshift(note); }
        note.text = text;
        note.at = Date.now();
        save();
      };
      inp.oninput = () => { clearTimeout(timer); timer = setTimeout(store, 300); };
      flush = () => { clearTimeout(timer); store(); };
      m.querySelector('[data-del]')?.addEventListener('click', async () => {
        if (!await confirmDialog('Delete this note?')) return;
        inp.value = ''; // an empty note is removed on close
        close();
        toast('Note deleted');
      });
    },
    onClose() {
      flush();
      if (note && !note.text) { state.notes = state.notes.filter((n) => n !== note); save(); }
      rerender();
    },
  });
}

export function renderNotes(root) {
  rootEl = root;
  const notes = [...state.notes].sort((a, b) => b.at - a.at);
  root.innerHTML = `${topBar('Notes')}
    ${notes.length ? `<div class="notes">${notes.map((n) => `<button class="home-card note-card" data-note="${esc(n.id)}">
      <span class="note-text">${esc(n.text)}</span>
      <small class="muted">${fmtDate(dateKey(new Date(n.at)), false)}</small></button>`).join('')}</div>`
    : '<p class="empty">No notes yet. Write down what you want to remember for later workouts.</p>'}
    <div class="fab-wrap wide"><button class="add-bar" data-new>${icon('plus')}Add note</button></div>`;
  root.onclick = (e) => {
    if (e.target.closest('[data-new]')) return openNote();
    const b = e.target.closest('[data-note]');
    if (b) openNote(b.dataset.note);
  };
}
