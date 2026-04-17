const express = require('express');
const router = express.Router();
const quizService = require('../services/quizService');

router.post('/generate', (req, res) => {
  try {
    const { topic, numQuestions } = req.body;
    
    if (!topic || !numQuestions) {
      return res.status(400).json({ error: 'Missing topic or numQuestions' });
    }
    
    if (numQuestions <= 0 || numQuestions > 50) {
      return res.status(400).json({ error: 'numQuestions must be between 1 and 50' });
    }

    const quizData = quizService.createQuiz(topic, parseInt(numQuestions));
    res.json(quizData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'An error occurred while generating the quiz' });
  }
});

router.post('/submit', (req, res) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Invalid payload: quizId and answers array are required' });
    }

    const result = quizService.submitQuiz(quizId, answers);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
