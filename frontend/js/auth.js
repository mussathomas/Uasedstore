const BASE_URL = 'http://localhost:5000';

// show a temporary toast message
function showToast(message, duration = 2000) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('registerForm');
  const loginForm = document.getElementById('loginForm');

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {
        username: e.target.username.value,
        email: e.target.email.value,
        password: e.target.password.value,
      };
      try {
        const res = await fetch(`${BASE_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        
        if (!res.ok) {
          let msg = 'Unknown error';
          try {
            const error = await res.json();
            msg = error.message || JSON.stringify(error);
          } catch (e) {
            msg = await res.text();
          }
          alert('Registration failed: ' + msg);
          return;
        }
        
        const { token } = await res.json();
        localStorage.setItem('token', token);
        showToast('Registration successful! Redirecting to login...', 1500);
        setTimeout(() => window.location.href = 'index.html', 1500);
      } catch (err) {
        console.error('Registration error:', err);
        alert('Registration failed: ' + err.message);
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {
        email: e.target.email.value,
        password: e.target.password.value,
      };
      try {
        const res = await fetch(`${BASE_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        
        if (!res.ok) {
          let msg = 'Invalid credentials';
          try {
            const error = await res.json();
            msg = error.message || JSON.stringify(error);
          } catch (e) {
            msg = await res.text();
          }
          alert('Login failed: ' + msg);
          return;
        }
        
        const { token } = await res.json();
        localStorage.setItem('token', token);
        showToast('Login successful! Redirecting to home...', 1500);
        setTimeout(() => window.location.href = 'home.html', 1500);
      } catch (err) {
        console.error('Login error:', err);
        alert('Login failed: ' + err.message);
      }
    });
  }
});