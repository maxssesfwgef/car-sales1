// ============================================================
// auth.js — Shared authentication utilities
// Loaded on every page. Handles session restore + nav render.
// ============================================================

async function getCurrentUser() {
  try {
    const res = await fetch('/api/auth/me');
    if (!res.ok) return null;
    const data = await res.json();
    return data.user;
  } catch {
    return null;
  }
}

async function renderAuthNav() {
  const nav = document.getElementById('auth-nav');
  if (!nav) return null;

  const user = await getCurrentUser();

  if (user) {
    nav.innerHTML = `
      <button class="btn-ghost" id="btn-open-dialogs" style="margin-right: 15px; border-color: #ff7b00; color: #ff7b00;">Мої діалоги</button>
      <span class="nav-user">
        <span class="role-tag tag-${user.role}">${user.role}</span>
        ${user.name}
      </span>
      <button class="btn-ghost" id="logout-btn">Logout</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.reload();
    });
  } else {
    nav.innerHTML = `
      <a href="/login"    class="btn-ghost">Login</a>
      <a href="/register" class="btn-accent">Register</a>
    `;
  }

  return user;
}

// ── Login form ──────────────────────────────────────────────
const loginBtn = document.getElementById('login-btn');
if (loginBtn) {
  loginBtn.addEventListener('click', async () => {
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const status   = document.getElementById('status');

    if (!email || !password) {
      status.textContent = 'Please fill in all fields.';
      status.className   = 'status error';
      return;
    }

    try {
      loginBtn.disabled = true;
      const res  = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      window.location.href = '/';
    } catch (err) {
      status.textContent = err.message;
      status.className   = 'status error';
    } finally {
      loginBtn.disabled = false;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loginBtn.click();
  });
}

// ── Register form ────────────────────────────────────────────
const registerBtn = document.getElementById('register-btn');
if (registerBtn) {
  registerBtn.addEventListener('click', async () => {
    const name     = document.getElementById('name').value.trim();
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const status   = document.getElementById('status');

    if (!name || !email || !password) {
      status.textContent = 'Please fill in all fields.';
      status.className   = 'status error';
      return;
    }

    if (password.length < 6) {
      status.textContent = 'Password must be at least 6 characters.';
      status.className   = 'status error';
      return;
    }

    try {
      registerBtn.disabled = true;
      const res  = await fetch('/api/auth/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      window.location.href = '/';
    } catch (err) {
      status.textContent = err.message;
      status.className   = 'status error';
    } finally {
      registerBtn.disabled = false;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') registerBtn.click();
  });
}