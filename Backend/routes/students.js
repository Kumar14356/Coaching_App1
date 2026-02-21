const express = require('express');
const router = express.Router();
const StudentController = require('../controllers/StudentController');

// Get top students (leaderboard)
router.get('/top', StudentController.getTopStudents);

module.exports = router;