document.addEventListener('DOMContentLoaded', () => {
  const plannerForm = document.getElementById('planner-form');
  const plannerList = document.getElementById('planner-list');

  if (plannerForm && plannerList) {
    const storedTasks = JSON.parse(localStorage.getItem('studyPlanner') || '[]');
    renderPlanner(storedTasks);

    plannerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const taskInput = document.getElementById('task');
      const dateInput = document.getElementById('date');

      const task = {
        id: Date.now(),
        title: taskInput.value,
        date: dateInput.value
      };

      storedTasks.push(task);
      localStorage.setItem('studyPlanner', JSON.stringify(storedTasks));
      renderPlanner(storedTasks);
      taskInput.value = '';
      dateInput.value = '';
    });
  }
});

function renderPlanner(tasks) {
  const plannerList = document.getElementById('planner-list');
  if (!plannerList) return;

  if (tasks.length === 0) {
    plannerList.innerHTML = '<p>No planner tasks yet. Add one to get started.</p>';
    return;
  }

  plannerList.innerHTML = tasks
    .map(task => `
      <div class="planner-card">
        <strong>${task.title}</strong>
        <p>${task.date}</p>
      </div>
    `)
    .join('');
}
