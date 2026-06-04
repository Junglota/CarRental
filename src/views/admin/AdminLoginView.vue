<template>
  <main class="admin-login">
    <section class="login-panel">
      <RouterLink class="login-brand" to="/">
        <span class="material-symbols-outlined">directions_car</span>
        <span>
          <strong>RentCar Admin</strong>
          <small>Fleet Management Portal</small>
        </span>
      </RouterLink>

      <div class="login-heading">
        <p>Administrator Access</p>
        <h1>Sign in to command operations.</h1>
      </div>

      <form class="login-form">
        <label>
          <span>Business Email</span>
          <div>
            <span class="material-symbols-outlined">mail</span>
            <input type="email" value="admin@rentcar.local" />
          </div>
        </label>

        <label>
          <span>Password</span>
          <div>
            <span class="material-symbols-outlined">lock</span>
            <input type="password" value="rentcar-admin" />
            <span class="material-symbols-outlined">visibility</span>
          </div>
        </label>

        <div class="login-options">
          <label>
            <input type="checkbox" checked />
            Remember this device
          </label>
          <a href="#">Forgot password?</a>
        </div>

        <RouterLink class="login-button" to="/admin/employees">Sign In</RouterLink>
      </form>

      <div class="login-divider"><span>or continue with</span></div>

      <div class="provider-grid">
        <button type="button">Google</button>
        <button type="button">Microsoft</button>
      </div>

      <footer>
        <span>Don't have an administrator account?</span>
        <a href="#">Contact System Admin</a>
      </footer>
    </section>

    <aside class="login-visual">
      <div>
        <p>Operations Overview</p>
        <strong>87.5%</strong>
        <span>fleet utilization</span>
      </div>
    </aside>
  </main>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<style scoped>
.admin-login {
  background:
    linear-gradient(120deg, rgba(15, 17, 23, 0.96), rgba(15, 17, 23, 0.8)),
    url('https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1800&q=85') center/cover;
  color: #f4f6fb;
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: minmax(420px, 520px) minmax(0, 1fr);
  min-height: 100vh;
}

.login-panel {
  background: rgba(15, 17, 23, 0.94);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 48px;
}

.login-brand {
  align-items: center;
  color: #f4f6fb;
  display: flex;
  gap: 14px;
  margin-bottom: 56px;
}

.login-brand .material-symbols-outlined {
  align-items: center;
  background: #f1b94b;
  border-radius: 12px;
  color: #15110a;
  display: inline-flex;
  height: 46px;
  justify-content: center;
  width: 46px;
}

.login-brand span:last-child,
.login-heading,
.login-form,
.login-form label {
  display: grid;
}

.login-brand strong {
  display: block;
  font-size: 1.2rem;
}

.login-brand small,
.login-heading p,
.login-form > label > span {
  color: #f1b94b;
  font-size: 0.74rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.login-heading {
  gap: 12px;
  margin-bottom: 34px;
}

.login-heading h1 {
  font-size: clamp(2.2rem, 5vw, 4.4rem);
  letter-spacing: 0;
  line-height: 0.95;
  margin: 0;
}

.login-form {
  gap: 20px;
}

.login-form label {
  gap: 8px;
}

.login-form label div {
  align-items: center;
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #8f9aad;
  display: flex;
  gap: 12px;
  min-height: 52px;
  padding: 0 14px;
}

.login-form input {
  background: transparent;
  border: 0;
  color: #f4f6fb;
  flex: 1;
  min-width: 0;
  outline: 0;
}

.login-options {
  align-items: center;
  color: #a8b1c2;
  display: flex;
  font-size: 0.88rem;
  justify-content: space-between;
}

.login-options label {
  align-items: center;
  display: flex;
  gap: 8px;
}

.login-options a,
footer a {
  color: #f1b94b;
  font-weight: 800;
}

.login-button {
  background: #f1b94b;
  border-radius: 8px;
  color: #15110a;
  font-weight: 950;
  margin-top: 6px;
  padding: 16px;
  text-align: center;
}

.login-divider {
  color: #758095;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  margin: 30px 0 18px;
  text-align: center;
  text-transform: uppercase;
}

.provider-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
}

.provider-grid button {
  background: transparent;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #f4f6fb;
  font-weight: 850;
  min-height: 46px;
}

footer {
  color: #8f9aad;
  display: grid;
  gap: 6px;
  justify-items: center;
  margin-top: 34px;
}

.login-visual {
  align-items: end;
  display: flex;
  justify-content: end;
  padding: 54px;
}

.login-visual div {
  background: rgba(15, 17, 23, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  padding: 28px;
  width: 280px;
}

.login-visual p,
.login-visual span {
  color: #a8b1c2;
  margin: 0;
}

.login-visual strong {
  color: #f1b94b;
  display: block;
  font-size: 3.5rem;
  letter-spacing: 0;
  line-height: 1;
}

@media (max-width: 860px) {
  .admin-login {
    display: block;
  }

  .login-panel {
    min-height: 100vh;
    padding: 32px 20px;
  }

  .login-visual {
    display: none;
  }
}
</style>
