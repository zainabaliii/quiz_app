let quizzes = [];
let currentQuizId = null;
let quizAnswers = {};

async function loadQuizzes() {
    try {
        const response = await fetch(`${API_URL}/quizzes`);
        quizzes = await response.json();
        displayQuizzes();
    } catch (error) {
        console.error('Error loading quizzes:', error);
    }
}

function displayQuizzes() {
    const container = document.getElementById('quizzesContainer');
    container.innerHTML = quizzes.map(quiz => `
        <div class="col-md-6 col-lg-4 mb-4">
            <div class="quiz-card" onclick="startQuiz(${quiz.id})">
                <h5>${quiz.title}</h5>
                <p class="text-muted">${quiz.description}</p>
                <small>📝 ${quiz.total_questions} Questions</small>
            </div>
        </div>
    `).join('');
}

async function startQuiz(quizId) {
    currentQuizId = quizId;
    quizAnswers = {};

    try {
        const response = await fetch(`${API_URL}/quiz/${quizId}`);
        const questions = await response.json();
        const quiz = quizzes.find(q => q.id === quizId);

        document.getElementById('quizList').style.display = 'none';
        document.getElementById('quizContainer').style.display = 'block';
        document.getElementById('quizTitle').textContent = quiz.title;

        displayQuestions(questions);
    } catch (error) {
        alert('Error loading quiz: ' + error.message);
    }
}

function displayQuestions(questions) {
    const container = document.getElementById('questionsContainer');
    container.innerHTML = questions.map((q, idx) => `
        <div class="question-card">
            <h6><strong>Question ${idx + 1}:</strong> ${q.question_text}</h6>
            <div class="mt-3">
                ${['A', 'B', 'C', 'D'].map(opt => `
                    <label class="option-label">
                        <input type="radio" name="q${q.id}" value="${opt}" onchange="quizAnswers[${q.id}] = '${opt}'">
                        <span>${opt}. ${q['option_' + opt.toLowerCase()]}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `).join('');

    document.getElementById('submitBtn').onclick = submitQuiz;
    document.getElementById('backBtn').onclick = backToQuizzes;
}

async function submitQuiz() {
    try {
        const response = await fetch(`${API_URL}/submit-quiz`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: currentUser,
                quizId: currentQuizId,
                answers: quizAnswers
            })
        });

        const result = await response.json();
        showResults(result);
    } catch (error) {
        alert('Error submitting quiz: ' + error.message);
    }
}

function showResults(result) {
    const percentage = result.percentage;
    const passing = percentage >= 50;

    document.getElementById('questionsContainer').innerHTML = `
        <div class="alert alert-info">
            <h4>Quiz Completed! 🎉</h4>
            <p>Your Score: <strong>${result.score}/${result.total}</strong></p>
            <div class="progress mt-3">
                <div class="progress-bar ${passing ? 'bg-success' : 'bg-danger'}" 
                     style="width: ${percentage}%">
                    ${percentage.toFixed(2)}%
                </div>
            </div>
            <div class="result-badge ${passing ? 'pass' : 'fail'} mt-3">
                ${passing ? '✓ PASSED' : '✗ FAILED'}
            </div>
        </div>
    `;
}

function backToQuizzes() {
    document.getElementById('quizList').style.display = 'block';
    document.getElementById('quizContainer').style.display = 'none';
    document.getElementById('questionsContainer').innerHTML = '';
    quizAnswers = {};
}

async function loadUserResults() {
    try {
        const response = await fetch(`${API_URL}/results/${currentUser}`);
        const results = await response.json();
        displayUserResults(results);
    } catch (error) {
        console.error('Error loading results:', error);
    }
}

function displayUserResults(results) {
    const container = document.getElementById('userResults');
    
    if (results.length === 0) {
        container.innerHTML = '<p class="text-muted">No quiz attempts yet.</p>';
        return;
    }

    container.innerHTML = `
        <h3 class="mt-4">Your Quiz History</h3>
        <table class="table table-striped">
            <thead>
                <tr>
                    <th>Quiz</th>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
                ${results.map(r => `
                    <tr>
                        <td>${r.title}</td>
                        <td>${r.score}/${r.total_questions}</td>
                        <td>
                            <span class="badge ${r.percentage >= 50 ? 'bg-success' : 'bg-danger'}">
                                ${r.percentage.toFixed(2)}%
                            </span>
                        </td>
                        <td>${new Date(r.completed_at).toLocaleDateString()}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}