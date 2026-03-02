const BASE_URL = 'http://localhost:5000';

// Utility to get token from localStorage
function getToken() {
  return localStorage.getItem('token');
}

// Check if user is logged in
function isLoggedIn() {
  return !!getToken();
}

// Fetch with auth
async function fetchWithAuth(url, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Only set Content-Type if body is not FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  
  const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`;
  
  const response = await fetch(fullUrl, { ...options, headers });
  return response;
}

// Redirect if not logged in
function checkAuth() {
  const token = getToken();
  // allow public pages: login (index.html), register.html, search.html
  if (!token && !window.location.href.includes('index.html') && !window.location.href.includes('register.html') && !window.location.href.includes('search.html')) {
    window.location.href = 'index.html';
  }
}

// Set up logout
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('token');
      window.location.href = 'index.html';
    });
  }

  // Set user greeting
  const userGreeting = document.getElementById('userGreeting');
  if (userGreeting) {
    const token = getToken();
    if (token) {
      try {
        // Decode token to get user info (basic JWT decode)
        const payload = JSON.parse(atob(token.split('.')[1]));
        userGreeting.textContent = `Welcome, User ${payload.userId.slice(-4)}!`;
      } catch (e) {
        userGreeting.textContent = 'Welcome!';
      }
    }
  }
});

// Check auth on page load
checkAuth();