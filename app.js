document.addEventListener('DOMContentLoaded', () => {
    // --- UTILS ---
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

    // --- MOCKED BACKEND LOGIC ---
    function generateTimeAndWorkQuestion(id, diff) {
      let min = 5, max = 30;
      if (diff === 'easy') { min = 2; max = 12; }
      else if (diff === 'hard') { min = 15; max = 60; }
      const A = generateRandomInt(min, max);
      const B = generateRandomInt(min, max);
      const workRate = (1 / A) + (1 / B);
      const totalDays = (1 / workRate).toFixed(2).replace(/\.00$/, '');
      const question = `A can complete a work in ${A} days and B in ${B} days. In how many days will they finish together?`;
      const correctAnswer = `${totalDays} days`;
      const options = [correctAnswer];
      while (options.length < 4) {
        const wrongDays = (1 / ((1 / generateRandomInt(min, max)) + (1 / generateRandomInt(min, max)))).toFixed(2).replace(/\.00$/, '');
        const wrongAns = `${wrongDays} days`;
        if (!options.includes(wrongAns)) options.push(wrongAns);
      }
      return { id, question, options: shuffleArray(options), correctAnswer, explanation: `A's 1 day work = 1/${A}. B's 1 day work = 1/${B}. Total days = ${totalDays}.` };
    }

    function generateProfitLossQuestion(id, diff) {
      let cpMult = 10, pctMax = 50;
      if (diff === 'easy') { cpMult = 5; pctMax = 20; }
      else if (diff === 'hard') { cpMult = 50; pctMax = 80; }
      const cp = generateRandomInt(10, 100) * cpMult;
      const profitPercent = generateRandomInt(5, pctMax);
      const sp = cp + (cp * profitPercent / 100);
      const question = `An item costs \u20B9${cp}. If profit is ${profitPercent}%, find the selling price.`;
      const correctAnswer = `\u20B9${sp}`;
      const options = [correctAnswer];
      while (options.length < 4) {
        const wrongSp = cp + (cp * generateRandomInt(1, pctMax+10) / 100);
        const wrongAns = `\u20B9${wrongSp}`;
        if (!options.includes(wrongAns) && wrongSp !== sp) options.push(wrongAns);
      }
      return { id, question, options: shuffleArray(options), correctAnswer, explanation: `Cost Price = \u20B9${cp}. Profit = ${profitPercent}%. Selling Price = \u20B9${sp}.` };
    }

    function generateSimpleInterestQuestion(id, diff) {
      let pMin = 10, pMax = 100, pMult = 100, rMax = 15, tMax = 10;
      if (diff === 'easy') { pMin = 1; pMax = 10; pMult = 100; rMax = 5; tMax = 3; }
      else if (diff === 'hard') { pMin = 50; pMax = 500; pMult = 100; rMax = 25; tMax = 20; }
      const p = generateRandomInt(pMin, pMax) * pMult;
      const r = generateRandomInt(2, rMax);
      const t = generateRandomInt(1, tMax);
      const si = (p * r * t) / 100;
      const question = `Find the Simple Interest on \u20B9${p} at ${r}% per annum for ${t} years.`;
      const correctAnswer = `\u20B9${si}`;
      const options = [correctAnswer];
      while (options.length < 4) {
        const wrongSi = (p * generateRandomInt(2, rMax+5) * generateRandomInt(1, tMax+2)) / 100;
        const wrongAns = `\u20B9${wrongSi}`;
        if (!options.includes(wrongAns) && wrongSi !== si) options.push(wrongAns);
      }
      return { id, question, options: shuffleArray(options), correctAnswer, explanation: `SI = (P \u00D7 R \u00D7 T) / 100 = (${p} \u00D7 ${r} \u00D7 ${t}) / 100 = \u20B9${si}.` };
    }

    function generateSpeedDistanceTimeQuestion(id, diff) {
      let sMin = 20, sMax = 120, tMin = 2, tMax = 12;
      if (diff === 'easy') { sMin = 10; sMax = 60; tMin = 1; tMax = 5; }
      else if (diff === 'hard') { sMin = 60; sMax = 200; tMin = 5; tMax = 24; }
      const speed = generateRandomInt(sMin, sMax);
      const time = generateRandomInt(tMin, tMax);
      const dist = speed * time;
      const question = `A car travels at a speed of ${speed} km/hr for ${time} hours. What is the total distance covered?`;
      const correctAnswer = `${dist} km`;
      const options = [correctAnswer];
      while (options.length < 4) {
        const wrongDist = generateRandomInt(sMin, sMax) * generateRandomInt(tMin, tMax);
        const wrongAns = `${wrongDist} km`;
        if (!options.includes(wrongAns) && wrongDist !== dist) options.push(wrongAns);
      }
      return { id, question, options: shuffleArray(options), correctAnswer, explanation: `Distance = Speed \u00D7 Time = ${speed} \u00D7 ${time} = ${dist} km.` };
    }

    let serverQuizzes = new Map();
    let pseudoQuizIdCounter = 1;

    // --- FRONTEND APP LOGIC ---
    let currentQuizId = null;
    let questionsData = [];

    const elements = {
        navDashboard: document.getElementById('nav-dashboard'),
        navQuiz: document.getElementById('nav-quiz'),
        dashboardSection: document.getElementById('dashboard-section'),
        configSection: document.getElementById('config-section'),
        quizSection: document.getElementById('quiz-section'),
        resultSection: document.getElementById('result-section'),
        spinner: document.getElementById('spinner'),
        
        generateBtn: document.getElementById('generate-btn'),
        topicSelect: document.getElementById('topic'),
        difficultySelect: document.getElementById('difficulty'),
        numQuestionsInput: document.getElementById('num-questions'),
        configError: document.getElementById('config-error'),
        
        questionsContainer: document.getElementById('questions-container'),
        quizForm: document.getElementById('quiz-form'),
        quizProgress: document.getElementById('quiz-progress'),
        
        finalScore: document.getElementById('final-score'),
        totalScore: document.getElementById('total-score'),
        scoreMessage: document.getElementById('score-message'),
        resultsContainer: document.getElementById('results-container'),
        restartBtn: document.getElementById('restart-btn'),

        dashTotal: document.getElementById('dash-total'),
        dashAvg: document.getElementById('dash-avg'),
        dashHistory: document.getElementById('dash-history'),
    };

    const showSection = (sectionName) => {
        elements.dashboardSection.classList.remove('active');
        elements.configSection.classList.remove('active');
        elements.quizSection.classList.remove('active');
        elements.resultSection.classList.remove('active');
        
        elements.dashboardSection.classList.add('hidden');
        elements.configSection.classList.add('hidden');
        elements.quizSection.classList.add('hidden');
        elements.resultSection.classList.add('hidden');

        elements[sectionName].classList.remove('hidden');
        void elements[sectionName].offsetWidth;
        elements[sectionName].classList.add('active');

        // Update Nav Buttons
        elements.navDashboard.classList.remove('active');
        elements.navQuiz.classList.remove('active');
        
        if(sectionName === 'dashboardSection') {
            elements.navDashboard.classList.add('active');
            loadDashboard();
        } else if (sectionName === 'configSection') {
            elements.navQuiz.classList.add('active');
        }
    };

    const showSpinner = () => elements.spinner.classList.remove('hidden');
    const hideSpinner = () => elements.spinner.classList.add('hidden');

    // Navigation
    elements.navDashboard.addEventListener('click', () => showSection('dashboardSection'));
    elements.navQuiz.addEventListener('click', () => {
        elements.quizForm.reset();
        showSection('configSection');
    });

    // Dashboard Logic
    function getHistory() {
        return JSON.parse(localStorage.getItem('quizHistory') || '[]');
    }

    function saveToHistory(topic, difficulty, score, total) {
        const history = getHistory();
        history.unshift({
            topic: topic.replace(/_/g, ' '),
            difficulty: difficulty,
            score: score,
            total: total,
            date: new Date().toLocaleDateString()
        });
        localStorage.setItem('quizHistory', JSON.stringify(history.slice(0, 50))); // Keep last 50
    }

    function loadDashboard() {
        const history = getHistory();
        elements.dashTotal.textContent = history.length;
        
        let avg = 0;
        if(history.length > 0) {
            const sumPercentages = history.reduce((acc, curr) => acc + (curr.score / curr.total), 0);
            avg = Math.round((sumPercentages / history.length) * 100);
        }
        elements.dashAvg.textContent = `${avg}%`;

        elements.dashHistory.innerHTML = '';
        if (history.length === 0) {
            elements.dashHistory.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 1rem;">No quizzes taken yet.</p>';
        } else {
            history.forEach(item => {
                const div = document.createElement('div');
                div.className = 'history-item';
                div.innerHTML = `
                    <div class="history-details">
                        <span class="history-topic">${item.topic} <span style="font-size: 0.8rem; font-weight: normal;">(${item.difficulty})</span></span>
                        <span class="history-meta">${item.date}</span>
                    </div>
                    <div class="history-score">${item.score}/${item.total}</div>
                `;
                elements.dashHistory.appendChild(div);
            });
        }
    }

    // Generator logic
    elements.generateBtn.addEventListener('click', () => {
        const topic = elements.topicSelect.value;
        const difficulty = elements.difficultySelect.value || 'medium';
        const numQuestions = parseInt(elements.numQuestionsInput.value, 10);
        
        elements.configError.textContent = '';

        if (!topic) { elements.configError.textContent = 'Please select a topic.'; return; }
        if (isNaN(numQuestions) || numQuestions < 1 || numQuestions > 20) {
            elements.configError.textContent = 'Please enter a valid number of questions (1-20).'; return;
        }

        showSpinner();

        setTimeout(() => {
            currentQuizId = (pseudoQuizIdCounter++).toString();
            const questions = [];
            for (let i = 1; i <= numQuestions; i++) {
                if (topic === 'time_and_work') questions.push(generateTimeAndWorkQuestion(i, difficulty));
                else if (topic === 'profit_loss') questions.push(generateProfitLossQuestion(i, difficulty));
                else if (topic === 'simple_interest') questions.push(generateSimpleInterestQuestion(i, difficulty));
                else if (topic === 'speed_distance_time') questions.push(generateSpeedDistanceTimeQuestion(i, difficulty));
            }
            // Save metadata on server mock
            serverQuizzes.set(currentQuizId, { topic, difficulty, questions });
            
            questionsData = questions.map(q => ({ id: q.id, question: q.question, options: q.options }));
            renderQuiz();
            showSection('quizSection');
            hideSpinner();
        }, 600);
    });

    elements.quizForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userAnswers = [];
        for (let i = 0; i < questionsData.length; i++) {
            const qId = questionsData[i].id;
            const selectedOption = document.querySelector(`input[name="question-${qId}"]:checked`);
            userAnswers.push(selectedOption ? selectedOption.value : null);
        }

        const unansCount = userAnswers.filter(a => a === null).length;
        if (unansCount > 0) {
            const confirmSubmit = confirm(`You have ${unansCount} unanswered question(s). Submit anyway?`);
            if (!confirmSubmit) return;
        }

        showSpinner();

        setTimeout(() => {
            const mockContainer = serverQuizzes.get(currentQuizId);
            const quiz = mockContainer.questions;
            let score = 0;
            const results = quiz.map((q, index) => {
                const userAnswer = userAnswers[index];
                const isCorrect = userAnswer === q.correctAnswer;
                if (isCorrect) score++;
                return {
                    question: q.question, correctAnswer: q.correctAnswer, userAnswer: userAnswer || "Not Answered",
                    isCorrect, explanation: q.explanation
                };
            });

            // Save to local storage history
            saveToHistory(mockContainer.topic, mockContainer.difficulty, score, quiz.length);

            const resultData = { score, total: quiz.length, results };
            renderResults(resultData);
            showSection('resultSection');
            hideSpinner();
        }, 500);
    });

    elements.restartBtn.addEventListener('click', () => {
        currentQuizId = null;
        questionsData = [];
        elements.quizForm.reset();
        showSection('dashboardSection');
    });

    const renderQuiz = () => {
        elements.quizProgress.textContent = `${questionsData.length} Questions`;
        elements.questionsContainer.innerHTML = '';
        questionsData.forEach((q, index) => {
            const qItem = document.createElement('div');
            qItem.className = 'question-item';
            const qText = document.createElement('div');
            qText.className = 'question-text';
            qText.textContent = `${index + 1}. ${q.question}`;
            const optionsGrid = document.createElement('div');
            optionsGrid.className = 'options-grid';
            q.options.forEach((opt) => {
                const optLabel = document.createElement('label');
                optLabel.className = 'option-label';
                const optInput = document.createElement('input');
                optInput.type = 'radio';
                optInput.name = `question-${q.id}`;
                optInput.value = opt;
                optInput.addEventListener('change', () => {
                    const siblings = document.querySelectorAll(`input[name="question-${q.id}"]`);
                    siblings.forEach(sib => sib.parentElement.classList.remove('selected'));
                    optLabel.classList.add('selected');
                });
                const optText = document.createTextNode(opt);
                optLabel.appendChild(optInput);
                optLabel.appendChild(optText);
                optionsGrid.appendChild(optLabel);
            });
            qItem.appendChild(qText);
            qItem.appendChild(optionsGrid);
            elements.questionsContainer.appendChild(qItem);
        });
    };

    const renderResults = (resultData) => {
        elements.finalScore.textContent = resultData.score;
        elements.totalScore.textContent = resultData.total;
        const percentage = (resultData.score / resultData.total) * 100;
        if (percentage === 100) elements.scoreMessage.textContent = 'Perfect! Exceptional skills!';
        else if (percentage >= 80) elements.scoreMessage.textContent = 'Excellent job!';
        else if (percentage >= 50) elements.scoreMessage.textContent = 'Good effort! Keep practicing.';
        else elements.scoreMessage.textContent = 'Room for improvement!';

        elements.resultsContainer.innerHTML = '';
        resultData.results.forEach((res, index) => {
            const resItem = document.createElement('div');
            resItem.className = `result-item ${res.isCorrect ? 'correct' : 'incorrect'}`;
            const qText = document.createElement('div');
            qText.className = 'result-q-text';
            qText.textContent = `Q${index + 1}. ${res.question}`;
            const ansDiv = document.createElement('div');
            ansDiv.className = 'result-answers';
            const userAnsSpan = document.createElement('span');
            userAnsSpan.className = 'user-answer';
            userAnsSpan.innerHTML = `Your Answer: <strong>${res.userAnswer}</strong>`;
            ansDiv.appendChild(userAnsSpan);
            if (!res.isCorrect && res.userAnswer !== "Not Answered") {
                const correctAnsSpan = document.createElement('span');
                correctAnsSpan.className = 'correct-answer-text';
                correctAnsSpan.innerHTML = `Correct Answer: ${res.correctAnswer}`;
                ansDiv.appendChild(correctAnsSpan);
            }
            if (res.userAnswer === "Not Answered") {
                const correctAnsSpan = document.createElement('span');
                correctAnsSpan.className = 'correct-answer-text';
                correctAnsSpan.innerHTML = `Correct Answer: ${res.correctAnswer}`;
                ansDiv.appendChild(correctAnsSpan);
            }
            const explanationDiv = document.createElement('div');
            explanationDiv.className = 'explanation';
            explanationDiv.innerHTML = `<strong>Explanation:</strong> ${res.explanation}`;
            resItem.appendChild(qText);
            resItem.appendChild(ansDiv);
            resItem.appendChild(explanationDiv);
            elements.resultsContainer.appendChild(resItem);
        });
    };

    // Initialize Dashboard straight away
    loadDashboard();
});
