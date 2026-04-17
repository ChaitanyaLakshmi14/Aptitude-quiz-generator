const express = require('express');
const cors = require('cors');
const path = require('path');
const quizRoutes = require('./routes/quiz');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json()); // Parses incoming JSON requests

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/quiz', quizRoutes);

// Start Server
app.listen(PORT, () => {
  console.log(`Aptitude Quiz Generator server is running at http://localhost:${PORT}`);
});
