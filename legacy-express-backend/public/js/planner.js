function getPlannerKey() {
  const user = getCurrentUser();
  return user ? `studyPlanner_${user.id}` : 'studyPlanner_guest';
}

function loadPlannerData() {
  return JSON.parse(localStorage.getItem(getPlannerKey()) || '[]');
}

function savePlannerData(plans) {
  localStorage.setItem(getPlannerKey(), JSON.stringify(plans));
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString();
}

function calculateDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end - start;
  return Math.max(Math.ceil(diffMs / (1000 * 60 * 60 * 24)), 0);
}

function generateStudySchedule(examDate, subjects) {
  const today = new Date();
  const formattedToday = today.toISOString().slice(0, 10);
  const totalDays = calculateDays(formattedToday, examDate);
  const cleanedSubjects = subjects
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  if (cleanedSubjects.length === 0) return [];
  if (totalDays <= 0) return [];

  const schedule = [];
  const tasksPerDay = Math.max(1, Math.ceil(cleanedSubjects.length / totalDays));
  let day = new Date(formattedToday);

  for (let i = 0; i < totalDays; i += 1) {
    const dateLabel = day.toISOString().slice(0, 10);
    const taskSlice = cleanedSubjects.slice(i * tasksPerDay, i * tasksPerDay + tasksPerDay);
    if (taskSlice.length === 0) break;

    schedule.push({
      date: dateLabel,
      tasks: taskSlice
    });
    day.setDate(day.getDate() + 1);
  }

  return schedule;
}

function renderSchedulePreview(schedule) {
  const container = document.getElementById('schedule-preview');
  if (!container) return;

  if (schedule.length === 0) {
    container.innerHTML = '<p>No schedule generated yet.</p>';
    return;
  }

  container.innerHTML = schedule
    .map(day => `
      <article class="schedule-card">
        <div class="schedule-date">${formatDate(day.date)}</div>
        <ul>${day.tasks.map(task => `<li>${task}</li>`).join('')}</ul>
      </article>
    `)
    .join('');
}

function renderSavedPlans(plans) {
  const list = document.getElementById('planner-list');
  if (!list) return;

  if (plans.length === 0) {
    list.innerHTML = '<p>No saved study plans. Generate one to save it.</p>';
    return;
  }

  list.innerHTML = plans
    .map(plan => `
      <div class="planner-card saved-plan">
        <div>
          <strong>Exam: ${formatDate(plan.examDate)}</strong>
          <p>${plan.subjects.join(', ')}</p>
          <p class="muted">Created: ${formatDate(plan.createdAt)}</p>
        </div>
        <div class="planner-actions">
          <button class="edit-plan" data-id="${plan.id}">Edit</button>
          <button class="delete-plan" data-id="${plan.id}">Delete</button>
        </div>
      </div>
    `)
    .join('');

  list.querySelectorAll('.edit-plan').forEach(button => {
    button.addEventListener('click', () => {
      const planId = button.dataset.id;
      const plan = plans.find(p => p.id === planId);
      if (!plan) return;
      populateForm(plan);
      renderSchedulePreview(plan.schedule);
      showPlannerMessage('Editing saved plan. Update values and save again.', 'var(--primary)');
    });
  });

  list.querySelectorAll('.delete-plan').forEach(button => {
    button.addEventListener('click', () => {
      const planId = button.dataset.id;
      if (!confirm('Delete this plan?')) return;
      const updatedPlans = plans.filter(p => p.id !== planId);
      savePlannerData(updatedPlans);
        setStat('plans', updatedPlans.length);
      renderSavedPlans(updatedPlans);
      showPlannerMessage('Plan deleted successfully.', 'green');
    });
  });
}

function populateForm(plan) {
  document.getElementById('exam-date').value = plan.examDate;
  document.getElementById('subject-list').value = plan.subjects.join(', ');
  document.getElementById('planner-form').dataset.editingId = plan.id;
}

function clearForm() {
  document.getElementById('exam-date').value = '';
  document.getElementById('subject-list').value = '';
  delete document.getElementById('planner-form').dataset.editingId;
}

function showPlannerMessage(message, color = 'var(--text)') {
  const element = document.getElementById('planner-message');
  if (element) {
    element.textContent = message;
    element.style.color = color;
  }
}

function createPlan(examDate, subjects, schedule) {
  return {
    id: Date.now().toString(),
    examDate,
    subjects: subjects.split(',').map(s => s.trim()).filter(Boolean),
    schedule,
    createdAt: new Date().toISOString()
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('planner-form');
  const savedPlans = loadPlannerData();
  setStat('plans', savedPlans.length);
  renderSavedPlans(savedPlans);
  renderSchedulePreview([]);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const examDate = document.getElementById('exam-date').value;
    const subjects = document.getElementById('subject-list').value;

    if (!examDate || !subjects.trim()) {
      showPlannerMessage('Please provide both exam date and subjects.', 'crimson');
      return;
    }

    const schedule = generateStudySchedule(examDate, subjects);
    if (schedule.length === 0) {
      showPlannerMessage('Exam date must be in the future and subjects cannot be empty.', 'crimson');
      renderSchedulePreview([]);
      return;
    }

    renderSchedulePreview(schedule);

    const planId = form.dataset.editingId;
    const plans = loadPlannerData();
    if (planId) {
      const updatedPlans = plans.map(plan => plan.id === planId ? { ...plan, examDate, subjects: subjects.split(',').map(s => s.trim()).filter(Boolean), schedule } : plan);
      savePlannerData(updatedPlans);
      setStat('plans', updatedPlans.length);
      renderSavedPlans(updatedPlans);
      showPlannerMessage('Study plan updated and saved.', 'green');
      clearForm();
      return;
    }

    const newPlan = createPlan(examDate, subjects, schedule);
    plans.unshift(newPlan);
    savePlannerData(plans);
    setStat('plans', plans.length);
    renderSavedPlans(plans);
    showPlannerMessage('Study plan generated and saved.', 'green');
    clearForm();
  });
});
