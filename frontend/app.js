const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let currentToken = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    setupEventListeners();
});

function checkAuthStatus() {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    
    if (token) {
        currentToken = token;
        currentUser = userId;
        showQuizSection();
    } else {
        showAuthSection();
    }
}

function setupEventListeners() {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userId', data.userId);
            currentToken = data.token;
            currentUser = data.userId;
            alert('Login successful!');
            showQuizSection();
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        alert('Connection error: ' + error.message);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userId', data.userId);
            currentToken = data.token;
            currentUser = data.userId;
            alert('Registration successful!');
            showQuizSection();
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        alert('Connection error: ' + error.message);
    }
}

function handleLogout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    currentUser = null;
    currentToken = null;
    showAuthSection();
    alert('Logged out successfully!');
}

function showAuthSection() {
    document.getElementById('authSection').style.display = 'block';
    document.getElementById('quizSection').style.display = 'none';
    document.getElementById('userDisplay').textContent = 'Guest';
    document.getElementById('logoutBtn').style.display = 'none';
}

function showQuizSection() {
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('quizSection').style.display = 'block';
    document.getElementById('userDisplay').textContent = `User #${currentUser}`;
    document.getElementById('logoutBtn').style.display = 'inline-block';
    loadQuizzes();
    loadUserResults();
}