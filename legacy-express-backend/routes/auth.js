const path = require('path');
const express = require('express');
const router = express.Router();

const VIEWS_DIR = path.join(__dirname, '..', 'views');

router.get('/login', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'login.html'));
});

router.get('/signup', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'signup.html'));
});

router.post('/login', (req, res) => {
  // Handle login via client-side localStorage in the browser
  res.redirect('/dashboard');
});

router.post('/signup', (req, res) => {
  // Handle signup via client-side localStorage in the browser
  res.redirect('/dashboard');
});

router.post('/logout', (req, res) => {
  res.redirect('/');
});

module.exports = router;
