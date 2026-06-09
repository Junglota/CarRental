<template>
  <main class="admin-login">
    <section class="login-panel">
      <RouterLink class="login-brand" to="/">
        <span class="material-symbols-outlined">directions_car</span>
        <span>
          <strong>RentCar Admin</strong>
          <small>Portal de gestion de flota</small>
        </span>
      </RouterLink>

      <div class="login-heading">
        <p>Acceso operativo</p>
        <h1>Inicia sesion para gestionar la operacion.</h1>
      </div>

      <form class="login-form" @submit.prevent="login">
        <label>
          <span>Correo institucional</span>
          <div>
            <span class="material-symbols-outlined">mail</span>
            <input v-model="credentials.email" autocomplete="username" type="email" />
          </div>
        </label>

        <label>
          <span>Contrasena</span>
          <div>
            <span class="material-symbols-outlined">lock</span>
            <input v-model="credentials.password" autocomplete="current-password" type="password" />
            <span class="material-symbols-outlined">visibility</span>
          </div>
        </label>

        <div class="login-options">
          <label>
            <input type="checkbox" checked />
            Recordar este dispositivo
          </label>
          <a href="#">Olvide mi contrasena</a>
        </div>

        <p v-if="errorMessage" class="login-error">{{ errorMessage }}</p>

        <button class="login-button" :disabled="isSubmitting" type="submit">
          {{ isSubmitting ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>

      <div class="login-divider"><span>o continuar con</span></div>

      <div class="provider-grid">
        <button type="button">Google</button>
        <button type="button">Microsoft</button>
      </div>

      <footer>
        <span>No tienes una cuenta operativa?</span>
        <a href="#">Contacta al administrador</a>
      </footer>
    </section>

    <aside class="login-visual">
      <div>
        <p>Resumen operativo</p>
        <strong>87.5%</strong>
        <span>utilizacion de flota</span>
      </div>
    </aside>
  </main>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useRoute, useRouter } from 'vue-router'
import { apiFetch, type AuthUser } from '../../services/api'

const route = useRoute()
const router = useRouter()

const credentials = reactive({
  email: 'admin1@rentcar.local',
  password: 'admin',
  remember: true,
})

const isSubmitting = ref(false)
const errorMessage = ref('')
const redirect = computed(() => String(route.query.redirect ?? '/admin/dashboard'))

async function login() {
  errorMessage.value = ''
  isSubmitting.value = true

  try {
    const user = await apiFetch<AuthUser>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    })

    if (user.role !== 'Admin' && user.role !== 'Employee') {
      await apiFetch<void>('/api/auth/logout', { method: 'POST', skipJson: true })
      errorMessage.value = 'Esta cuenta no tiene permisos operativos.'
      return
    }

    await router.push(redirect.value || '/admin/dashboard')
  } catch {
    errorMessage.value = 'Credenciales invalidas o API no disponible.'
  } finally {
    isSubmitting.value = false
  }
}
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
  border: 0;
  border-radius: 8px;
  color: #15110a;
  font-weight: 950;
  margin-top: 6px;
  padding: 16px;
  text-align: center;
}

.login-button:disabled {
  cursor: not-allowed;
  opacity: 0.68;
}

.login-error {
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.26);
  border-radius: 8px;
  color: #fca5a5;
  font-weight: 800;
  margin: 0;
  padding: 12px 14px;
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




