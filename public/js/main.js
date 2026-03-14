// public/js/main.js — SkillVerse Client JS

// ── Toggle any element by ID ──────────────────────
function toggleEl(id) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('hidden');
}

// ── Character counter for post textarea ──────────────
document.addEventListener('DOMContentLoaded', () => {
  const ta      = document.getElementById('postContent');
  const counter = document.getElementById('charCount');
  if (ta && counter) {
    ta.addEventListener('input', () => {
      counter.textContent = `${ta.value.length}/3000`;
      counter.style.color = ta.value.length > 2800 ? '#dc2626' : '#6b7280';
    });
  }

  // ── Auto-expand textarea ──────────────────────────
  document.querySelectorAll('textarea').forEach(t => {
    t.addEventListener('input', () => {
      t.style.height = 'auto';
      t.style.height = t.scrollHeight + 'px';
    });
  });

  // ── Scroll chat to bottom ─────────────────────────
  const chat = document.getElementById('chatMsgs');
  if (chat) chat.scrollTop = chat.scrollHeight;

  // ── Auto-dismiss flash alerts ─────────────────────
  document.querySelectorAll('.alert').forEach(a => {
    setTimeout(() => a.style.opacity = '0', 4000);
  });
});
