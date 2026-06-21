// Dashboard UI interactions
document.addEventListener('DOMContentLoaded', () => {
  const user = requireAuth('/');
  if (user) renderUserName('#user-name');

  if (user) renderDashboardStats();

  // Enhance keyboard accessibility for card buttons
  document.querySelectorAll('.card[role="button"]').forEach(card => {
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        card.click();
      }
    });
  });
  // Load uploaded notes and render list
  loadNotes();
});


async function loadNotes() {
  const containerId = 'uploaded-files';
  let container = document.getElementById(containerId);
  if (!container) {
    // create section under cards
    container = document.createElement('section');
    container.id = containerId;
    container.style.marginTop = '1.5rem';
    const main = document.querySelector('.main-content');
    if (main) main.appendChild(container);
  }

  container.innerHTML = '<h2>Uploaded Notes</h2><div class="notes-list">Loading...</div>';
  try {
    const user = getCurrentUser();
    const userId = user ? user.id : 'guest';
    const res = await fetch('/notes', {
      headers: {
        'X-User-Id': userId
      }
    });
    const files = await res.json();
    const listEl = container.querySelector('.notes-list');
    if (!files.length) {
      listEl.innerHTML = '<p>No uploaded notes yet. Use Upload Notes to add files.</p>';
      return;
    }
    listEl.innerHTML = files.map(f => `
      <div class="note-row" style="display:flex;align-items:center;justify-content:space-between;padding:.5rem;border:1px solid var(--border);border-radius:.5rem;margin-bottom:.5rem;background:#fff;">
         <div>
           <a href="${f.url}" target="_blank">${f.filename}</a>
           <div style="font-size:.85rem;color:var(--muted)">${new Date(f.uploadedAt).toLocaleString()} • ${Math.round(f.size/1024)} KB</div>
         </div>
         <div>
           <button data-fn="${f.filename}" class="delete-note" style="background:#fecaca;padding:.4rem .6rem;border-radius:.5rem;border:none;">Delete</button>
         </div>
       </div>
    `).join('');

    setStat('notes', files.length);
    renderDashboardStats();

    listEl.querySelectorAll('.delete-note').forEach(btn => {
      btn.addEventListener('click', async () => {
        const filename = btn.getAttribute('data-fn');
        if (!confirm('Delete this file?')) return;
        const currentUser = getCurrentUser();
        const currentUserId = currentUser ? currentUser.id : 'guest';
        const res = await fetch('/notes', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': currentUserId
          },
          body: JSON.stringify({ filename })
        });
        const data = await res.json();
        if (res.ok) {
          decrementStat('notes');
          loadNotes();
          renderDashboardStats();
        } else alert(data.error || 'Delete failed');
      });
    });
  } catch (err) {
    const listEl = container.querySelector('.notes-list');
    if (listEl) listEl.innerHTML = '<p>Error loading notes.</p>';
  }
}

function updateStatElement(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function renderDashboardStats() {
  updateStatElement('notes-count', getStat('notes'));
  updateStatElement('quiz-count', getStat('quizzes'));
  updateStatElement('plan-count', getStat('plans'));
}
