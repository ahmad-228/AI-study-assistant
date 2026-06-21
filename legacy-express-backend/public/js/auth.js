// Simple client-side auth using Local Storage (beginner-friendly)
// Stores users in `users` (array) and the logged-in user in `currentUser`.

function getUsers() {
  return JSON.parse(localStorage.getItem('users') || '[]');
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('currentUser') || 'null');
}

function setCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem('currentUser');
}

function getUserStatKey(name) {
  const user = getCurrentUser();
  const id = user ? user.id : 'guest';
  return `aiStudy_${id}_${name}`;
}

function getStat(name) {
  return parseInt(localStorage.getItem(getUserStatKey(name)) || '0', 10);
}

function setStat(name, value) {
  localStorage.setItem(getUserStatKey(name), String(value));
}

function incrementStat(name, amount = 1) {
  const next = getStat(name) + amount;
  setStat(name, next);
  return next;
}

function decrementStat(name, amount = 1) {
  const next = Math.max(0, getStat(name) - amount);
  setStat(name, next);
  return next;
}

function getAllStats() {
  return {
    notes: getStat('notes'),
    quizzes: getStat('quizzes'),
    plans: getStat('plans')
  };
}

function signupHandler(event) {
  event.preventDefault();
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim().toLowerCase();
  const password = document.getElementById('signup-password').value;
  const msg = document.getElementById('signup-msg');

  if (!name || !email || !password) {
    msg.textContent = 'Please fill all fields.';
    msg.style.color = 'crimson';
    return;
  }

  const users = getUsers();
  if (users.find(u => u.email === email)) {
    msg.textContent = 'An account with that email already exists.';
    msg.style.color = 'crimson';
    return;
  }

  // Note: Passwords are stored in plain text here for simplicity and learning purposes only.
  const user = { id: Date.now(), name, email, password };
  users.push(user);
  saveUsers(users);
  setCurrentUser({ id: user.id, name: user.name, email: user.email });
  window.location.href = '/dashboard';
}

function loginHandler(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const msg = document.getElementById('login-msg');

  if (!email || !password) {
    msg.textContent = 'Please enter email and password.';
    msg.style.color = 'crimson';
    return;
  }

  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    msg.textContent = 'Invalid credentials.';
    msg.style.color = 'crimson';
    return;
  }

  setCurrentUser({ id: user.id, name: user.name, email: user.email });
  window.location.href = '/dashboard';
}

function logout() {
  clearCurrentUser();
  window.location.href = '/';
}

function requireAuth(redirect = '/') {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = redirect;
    return null;
  }
  return user;
}

function renderUserName(selector) {
  const el = document.querySelector(selector);
  const user = getCurrentUser();
  if (el && user) el.textContent = user.name;
}

// Attach handlers when forms exist on the page
document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.getElementById('signup-form');
  if (signupForm) signupForm.addEventListener('submit', signupHandler);

  const loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.addEventListener('submit', loginHandler);

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
});
