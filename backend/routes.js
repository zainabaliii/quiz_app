const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');
require('dotenv').config();

// Register User
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
    );

    const token = jwt.sign({ id: result.insertId }, process.env.JWT_SECRET);
    res.status(201).json({ message: 'User registered', token, userId: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.json({ message: 'Login successful', token, userId: user.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Quizzes
router.get('/quizzes', async (req, res) => {
  try {
    const [quizzes] = await pool.query('SELECT * FROM quizzes');
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Quiz Questions
router.get('/quiz/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [questions] = await pool.query(
      'SELECT id, quiz_id, question_text, option_a, option_b, option_c, option_d FROM questions WHERE quiz_id = ?',
      [id]
    );
    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit Quiz Results
router.post('/submit-quiz', async (req, res) => {
  try {
    const { userId, quizId, answers } = req.body;
    
    const [questions] = await pool.query(
      'SELECT id, correct_answer FROM questions WHERE quiz_id = ?',
      [quizId]
    );

    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct_answer) score++;
    });

    const percentage = (score / questions.length) * 100;

    await pool.query(
      'INSERT INTO results (user_id, quiz_id, score, total_questions, percentage) VALUES (?, ?, ?, ?, ?)',
      [userId, quizId, score, questions.length, percentage]
    );

    res.json({ score, total: questions.length, percentage });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get User Results
router.get('/results/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [results] = await pool.query(
      'SELECT r.*, q.title FROM results r JOIN quizzes q ON r.quiz_id = q.id WHERE r.user_id = ?',
      [userId]
    );
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;