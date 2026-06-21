const path = require('path');
const express = require('express');
const router = express.Router();

const VIEWS_DIR = path.join(__dirname, '..', 'views');

router.get('/', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'login.html'));
});

router.get('/signup', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'signup.html'));
});

router.get('/dashboard', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'dashboard.html'));
});

router.get('/planner', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'planner.html'));
});

router.get('/upload', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'upload.html'));
});

router.get('/quiz', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'quiz.html'));
});

router.get('/viva', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'viva.html'));
});

module.exports = router;
