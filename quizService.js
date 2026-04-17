const { v4: uuidv4 } = require('uuid');

const quizzes = new Map();

function generateRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function generateTimeAndWorkQuestion(id) {
  const A = generateRandomInt(5, 30);
  const B = generateRandomInt(5, 30);
  
  const workRate = (1 / A) + (1 / B);
  const totalDays = (1 / workRate).toFixed(2).replace(/\.00$/, '');
  
  const question = `A can complete a work in ${A} days and B in ${B} days. In how many days will they finish together?`;
  
  const correctAnswer = `${totalDays} days`;
  
  const options = [correctAnswer];
  while (options.length < 4) {
    const wrongDays = (1 / ((1 / generateRandomInt(5, 30)) + (1 / generateRandomInt(5, 30)))).toFixed(2).replace(/\.00$/, '');
    const wrongAns = `${wrongDays} days`;
    if (!options.includes(wrongAns)) {
      options.push(wrongAns);
    }
  }

  const explanation = `A's 1 day work = 1/${A}. B's 1 day work = 1/${B}. Total 1 day work = 1/${A} + 1/${B} = ${(A+B)}/${(A*B)}. Total days = ${(A*B)}/${(A+B)} = ${totalDays}.`;

  return {
    id,
    question,
    options: shuffleArray(options),
    correctAnswer,
    explanation
  };
}

function generateProfitLossQuestion(id) {
  const cp = generateRandomInt(10, 100) * 10;
  const profitPercent = generateRandomInt(5, 50);
  
  const sp = cp + (cp * profitPercent / 100);
  
  const question = `An item costs ₹${cp}. If profit is ${profitPercent}%, find the selling price.`;
  const correctAnswer = `₹${sp}`;
  
  const options = [correctAnswer];
  while (options.length < 4) {
    const wrongSp = cp + (cp * generateRandomInt(1, 60) / 100);
    const wrongAns = `₹${wrongSp}`;
    if (!options.includes(wrongAns)) {
      options.push(wrongAns);
    }
  }

  const explanation = `Cost Price = ₹${cp}. Profit = ${profitPercent}% of ₹${cp} = ₹${(profitPercent/100)*cp}. Selling Price = ₹${cp} + ₹${(profitPercent/100)*cp} = ₹${sp}.`;

  return {
    id,
    question,
    options: shuffleArray(options),
    correctAnswer,
    explanation
  };
}

function createQuiz(topic, numQuestions) {
  const quizId = uuidv4();
  const questions = [];

  for (let i = 1; i <= numQuestions; i++) {
    if (topic === 'time_and_work') {
      questions.push(generateTimeAndWorkQuestion(i));
    } else if (topic === 'profit_loss') {
      questions.push(generateProfitLossQuestion(i));
    }
  }

  quizzes.set(quizId, questions);
  
  const safeQuestions = questions.map(q => ({
    id: q.id,
    question: q.question,
    options: q.options
  }));

  return {
    quizId,
    questions: safeQuestions
  };
}

function submitQuiz(quizId, userAnswers) {
  const quiz = quizzes.get(quizId);
  if (!quiz) {
    throw new Error('Quiz not found. It might have expired or submitted already.');
  }

  let score = 0;
  const results = quiz.map((q, index) => {
    const userAnswer = userAnswers[index];
    const isCorrect = userAnswer === q.correctAnswer;
    if (isCorrect) score++;

    return {
      question: q.question,
      correctAnswer: q.correctAnswer,
      userAnswer: userAnswer || "Not Answered",
      isCorrect,
      explanation: q.explanation
    };
  });

  return {
    score,
    total: quiz.length,
    results
  };
}

module.exports = {
  createQuiz,
  submitQuiz
};
