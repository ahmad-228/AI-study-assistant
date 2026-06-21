// Simple client-side quiz generator based on uploaded notes
function shuffle(a) {
  return a.sort(() => Math.random() - 0.5);
}

function pickAnswerWord(sentence) {
  const stop = new Set(['the','and','that','with','this','from','which','when','where','what','how','are','for','was','were','will','would','can','could','should','a','an','in','on','of','to','is','as','by','be','or','it']);
  const words = sentence.replace(/[^a-zA-Z0-9\s]/g,'').split(/\s+/).filter(Boolean);
  const candidates = words.filter(w => w.length > 4 && !stop.has(w.toLowerCase()));
  if (candidates.length === 0) return null;
  return candidates.reduce((a,b)=> a.length>=b.length?a:b);
}

function buildQuestionsFromText(text, count=10) {
  const sentences = text.split(/[.?!]\s+/).map(s=>s.trim()).filter(s=>s.length>30);
  if (sentences.length === 0) return [];
  const poolWords = text.replace(/[^a-zA-Z\s]/g,'').split(/\s+/).filter(w=>w.length>3).map(w=>w.toLowerCase());
  const uniquePool = Array.from(new Set(poolWords));
  const questions = [];
  const used = new Set();
  for (let i=0; i<sentences.length && questions.length<count; i++) {
    const s = sentences[i];
    const answer = pickAnswerWord(s);
    if (!answer) continue;
    if (used.has(answer.toLowerCase())) continue;
    used.add(answer.toLowerCase());
    const wrongs = shuffle(uniquePool.filter(w=>w!==answer.toLowerCase())).slice(0,3).map(w=>w);
    if (wrongs.length < 3) continue;
    const opts = shuffle([answer, ...wrongs]);
    const ansIndex = opts.findIndex(o=>o===answer);
    questions.push({ question: s, options: opts, answer: ansIndex });
  }
  // if not enough from first pass, try random sampling
  let idx = 0;
  while (questions.length < count && idx < sentences.length) {
    const s = sentences[Math.floor(Math.random()*sentences.length)];
    const answer = pickAnswerWord(s);
    if (!answer || used.has(answer.toLowerCase())) { idx++; continue; }
    used.add(answer.toLowerCase());
    const wrongs = shuffle(uniquePool.filter(w=>w!==answer.toLowerCase())).slice(0,3);
    if (wrongs.length<3) { idx++; continue; }
    const opts = shuffle([answer, ...wrongs]);
    const ansIndex = opts.findIndex(o=>o===answer);
    questions.push({ question: s, options: opts, answer: ansIndex });
  }
  return questions.slice(0,count);
}

function renderQuiz(questions) {
  const quizArea = document.getElementById('quiz-area');
  if (!quizArea) return;
  if (questions.length === 0) {
    quizArea.innerHTML = '<div class="muted">Unable to generate questions from this file. Try another file.</div>';
    return;
  }

  quizArea.innerHTML = `
    <form id="quiz-form-playback" class="auth-form">
      ${questions.map((question, index) => `
        <article class="question-card">
          <p><strong>Q${index + 1}.</strong> ${question.question}</p>
          <div class="option-group">
            ${question.options.map((option, optionIndex) => `
              <label class="option-item">
                <input type="radio" name="q${index}" value="${optionIndex}" required />
                ${option}
              </label>
            `).join('')}
          </div>
        </article>
      `).join('')}
      <button type="submit" class="primary">Submit Answers</button>
      <div id="quiz-result" class="muted" style="font-weight:700;margin-top:1rem"></div>
    </form>
  `;

  const quizFormPlayback = document.getElementById('quiz-form-playback');
  quizFormPlayback.addEventListener('submit', (event) => {
    event.preventDefault();
    calculateQuizScore(questions);
  });
}

function calculateQuizScore(questions) {
  const quizResult = document.getElementById('quiz-result');
  if (!quizResult) return;

  let score = 0;
  questions.forEach((question, index) => {
    const selected = document.querySelector(`input[name="q${index}"]:checked`);
    const userSelectedIndex = selected ? parseInt(selected.value, 10) : null;
    
    if (userSelectedIndex === question.answer) {
      score += 1;
    }

    // Highlighting inline
    const inputs = document.querySelectorAll(`input[name="q${index}"]`);
    inputs.forEach((input, optIndex) => {
      input.disabled = true; // disable choices
      const optionLabel = input.parentElement;
      optionLabel.style.transition = 'all 0.3s ease';
      
      if (optIndex === question.answer) {
        // Correct answer highlighted green
        optionLabel.style.backgroundColor = '#ecfdf5';
        optionLabel.style.borderColor = '#10b981';
        optionLabel.style.color = '#065f46';
        optionLabel.insertAdjacentHTML('beforeend', ' <span style="color:#10b981;font-weight:700;margin-left:0.5rem;">✓ (Correct)</span>');
      } else if (userSelectedIndex === optIndex) {
        // Wrong answer selected by user highlighted red
        optionLabel.style.backgroundColor = '#fef2f2';
        optionLabel.style.borderColor = '#ef4444';
        optionLabel.style.color = '#991b1b';
        optionLabel.insertAdjacentHTML('beforeend', ' <span style="color:#ef4444;font-weight:700;margin-left:0.5rem;">✗ (Your Answer)</span>');
      }
    });
  });

  const total = questions.length;
  quizResult.innerHTML = `<div style="padding:1rem;background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;border-radius:8px;margin-bottom:1rem;font-size:1.1rem;text-align:center;">You scored <strong>${score} / ${total}</strong> (${Math.round((score/total)*100)}%)</div>`;

  // Hide the submit button
  const submitBtn = document.querySelector('#quiz-form-playback button[type="submit"]');
  if (submitBtn) {
    submitBtn.style.display = 'none';
  }
}

async function loadUploadedNotes() {
  const listEl = document.getElementById('uploaded-notes');
  if (!listEl) return;
  listEl.innerHTML = '<div class="muted">Loading uploaded notes...</div>';
  try {
    const user = getCurrentUser();
    const userId = user ? user.id : 'guest';
    const res = await fetch('/notes', {
      headers: {
        'X-User-Id': userId
      }
    });
    const files = await res.json();
    if (!Array.isArray(files) || files.length === 0) {
      listEl.innerHTML = '<div class="muted">No uploaded notes found. Upload files on the Upload page.</div>';
      return;
    }
    listEl.innerHTML = files.map(f => `
      <label class="note-select-row" style="display:flex;align-items:center;justify-content:space-between;padding:.4rem;border:1px solid var(--border);border-radius:.4rem;margin-bottom:.5rem;background:#fff;">
        <div style="flex:1">
          <input type="radio" name="selected-note" value="${f.filename}" />
          <strong style="margin-left:.5rem">${f.originalname || f.filename}</strong>
          <div class="muted" style="margin-left:1.8rem">${new Date(f.uploadedAt).toLocaleString()}</div>
        </div>
        <div style="margin-left:1rem">${Math.round(f.size/1024)} KB</div>
      </label>
    `).join('');
  } catch (e) {
    listEl.innerHTML = '<div class="muted">Unable to load notes.</div>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth('/');
  loadUploadedNotes();

  const generateBtn = document.getElementById('generate-from-note');
  if (!generateBtn) return;
  const msg = document.getElementById('quiz-msg');

  generateBtn.addEventListener('click', async (ev) => {
    ev.preventDefault();
    const selected = document.querySelector('input[name="selected-note"]:checked');
    if (!selected) {
      if (msg) msg.textContent = 'Please choose an uploaded note to generate a quiz.';
      return;
    }
    const filename = selected.value;
    if (msg) { msg.textContent = 'Generating quiz from selected note...'; msg.style.color = 'var(--primary)'; }

    try {
      const user = getCurrentUser();
      const userId = user ? user.id : 'guest';
      const res = await fetch('/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': userId
        },
        body: JSON.stringify({ fileName: filename })
      });
      const contentType = res.headers.get('content-type') || '';
      let data;
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(`Server did not return JSON: ${res.status} ${res.statusText} - ${text.substring(0, 160)}`);
      }

      if (!res.ok) {
        if (msg) msg.textContent = `Error: ${data.error || res.statusText}`;
        return;
      }

      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        if (msg) msg.textContent = 'No quiz questions were returned from the server.';
        return;
      }

      renderQuiz(data.questions);
      incrementStat('quizzes');
      if (msg) msg.textContent = 'Quiz generated from selected note.';
    } catch (err) {
      console.error('Quiz generation error', err);
      if (msg) msg.textContent = `Failed to generate quiz: ${err && err.message ? err.message : err}`;
    }
  });
});
