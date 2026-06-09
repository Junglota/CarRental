<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import UserSidebar from '../../components/UserSidebar.vue'
import UserTopbar from '../../components/UserTopbar.vue'
import { apiFetch } from '../../services/api'

type PersonType = 'Fisica' | 'Juridica'

type AccountProfile = {
  id: number
  fullName: string
  email: string
  role: string
  client?: {
    id: number
    name: string
    identificationNumber: string
    creditLimit: number
    personType: PersonType
    status: string
  }
}

const profile = ref<AccountProfile | null>(null)
const isLoading = ref(false)
const isSavingProfile = ref(false)
const isSavingPassword = ref(false)
const profileMessage = ref('')
const passwordMessage = ref('')
const profileSuccess = ref(false)
const passwordSuccess = ref(false)

const profileForm = reactive({
  fullName: '',
  email: '',
  identificationNumber: '',
  personType: 'Fisica' as PersonType,
  creditLimit: 0,
})

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const accountStats = computed(() => [
  { label: 'ACCOUNT ESTADO', value: profile.value?.client?.status ?? 'Active' },
  { label: 'TIPO DE PERSONA', value: profile.value?.client?.personType ?? 'Fisica' },
  { label: 'LIMITE DE CREDITO', value: currency(profile.value?.client?.creditLimit ?? 0) },
])

function currency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

function fillForm(data: AccountProfile) {
  profileForm.fullName = data.fullName
  profileForm.email = data.email
  profileForm.identificationNumber = data.client?.identificationNumber ?? ''
  profileForm.personType = data.client?.personType ?? 'Fisica'
  profileForm.creditLimit = data.client?.creditLimit ?? 0
}

async function loadProfile() {
  isLoading.value = true
  profileMessage.value = ''

  try {
    const data = await apiFetch<AccountProfile>('/api/account/profile')
    profile.value = data
    fillForm(data)
  } catch {
    profileMessage.value = 'No se pudo cargar tu perfil.'
  } finally {
    isLoading.value = false
  }
}

async function saveProfile() {
  isSavingProfile.value = true
  profileMessage.value = ''
  profileSuccess.value = false

  try {
    await apiFetch<void>('/api/account/profile', {
      method: 'PUT',
      body: JSON.stringify(profileForm),
      skipJson: true,
    })
    await loadProfile()
    profileSuccess.value = true
    profileMessage.value = 'Perfil actualizado correctamente.'
  } catch {
    profileMessage.value = 'No se pudo actualizar el perfil.'
  } finally {
    isSavingProfile.value = false
  }
}

async function savePassword() {
  passwordMessage.value = ''
  passwordSuccess.value = false

  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordMessage.value = 'La nueva contrasena y la confirmacion no coinciden.'
    return
  }

  isSavingPassword.value = true

  try {
    await apiFetch<void>('/api/account/password', {
      method: 'PUT',
      body: JSON.stringify({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      }),
      skipJson: true,
    })
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    passwordSuccess.value = true
    passwordMessage.value = 'Contrasena actualizada correctamente.'
  } catch {
    passwordMessage.value = 'No se pudo actualizar la contrasena.'
  } finally {
    isSavingPassword.value = false
  }
}

onMounted(loadProfile)
</script>

<template>
  <main class="settings-shell">
    <UserSidebar active-section="settings" />

    <section class="settings-main">
      <UserTopbar
        account-status="Cuenta: Activa"
        :user-name="profile?.fullName ?? 'Cliente'"
        user-role="AJUSTES CLIENTE"
      />

      <div class="settings-content">
        <section class="settings-intro">
          <h1>Ajustes de cuenta</h1>
          <p>Administra tus datos personales y la seguridad de tu cuenta.</p>
        </section>

        <p v-if="isLoading" class="settings-message">Cargando perfil...</p>

        <div class="settings-grid">
          <div class="settings-left">
            <section class="settings-card">
              <header class="card-title">
                <span class="material-symbols-outlined">badge</span>
                INFORMACION PERSONAL
              </header>

              <form class="profile-form" @submit.prevent="saveProfile">
                <label>
                  <span>Nombre completo</span>
                  <input v-model="profileForm.fullName" required type="text" />
                </label>
                <label>
                  <span>Correo electronico</span>
                  <input v-model="profileForm.email" required type="email" />
                </label>
                <label>
                  <span>Cedula / RNC</span>
                  <input v-model="profileForm.identificationNumber" maxlength="20" required type="text" />
                </label>
                <label>
                  <span>Tipo Persona</span>
                  <select v-model="profileForm.personType" required>
                    <option value="Fisica">Fisica</option>
                    <option value="Juridica">Juridica</option>
                  </select>
                </label>
                <label class="wide">
                  <span>Limite Credito</span>
                  <input v-model.number="profileForm.creditLimit" min="0" required type="number" />
                </label>

                <p v-if="profileMessage" class="settings-message" :class="{ success: profileSuccess }">
                  {{ profileMessage }}
                </p>

                <div class="button-row wide">
                  <button class="primary-button" :disabled="isSavingProfile" type="submit">
                    {{ isSavingProfile ? 'Actualizando...' : 'Actualizar perfil' }}
                  </button>
                </div>
              </form>
            </section>
          </div>

          <aside class="settings-right">
            <section class="settings-card">
              <header class="card-title">
                <span class="material-symbols-outlined">lock</span>
                SEGURIDAD
              </header>

              <form class="security-form" @submit.prevent="savePassword">
                <label>
                  <span>Contrasena actual</span>
                  <input v-model="passwordForm.currentPassword" required type="password" />
                </label>
                <label>
                  <span>Nueva contrasena</span>
                  <input v-model="passwordForm.newPassword" minlength="4" required type="password" />
                </label>
                <label>
                  <span>Confirm Nueva contrasena</span>
                  <input v-model="passwordForm.confirmPassword" minlength="4" required type="password" />
                </label>

                <p v-if="passwordMessage" class="settings-message" :class="{ success: passwordSuccess }">
                  {{ passwordMessage }}
                </p>

                <button class="secondary-button" :disabled="isSavingPassword" type="submit">
                  {{ isSavingPassword ? 'Actualizando...' : 'Actualizar contrasena' }}
                </button>
              </form>
            </section>
          </aside>
        </div>

        <section class="stats-grid">
          <article v-for="stat in accountStats" :key="stat.label">
            <span>{{ stat.label }}</span>
            <strong>{{ stat.value }}</strong>
          </article>
        </section>
      </div>
    </section>
  </main>
</template>

<style scoped>
.settings-shell {
  --set-bg: #101010;
  --set-surface: #181818;
  --set-card: #1d1c1c;
  --set-field: #191919;
  --set-border: #414754;
  --set-text: #e5e2e1;
  --set-muted: #c1c6d7;
  --set-accent: #f1b94b;
  --set-accent-soft: #ffe2a3;
  --user-sidebar-accent: var(--set-accent);
  --user-sidebar-accent-soft: var(--set-accent-soft);
  --user-sidebar-border: var(--set-border);
  --user-sidebar-muted: var(--set-muted);
  --user-topbar-accent: var(--set-accent);
  --user-topbar-border: var(--set-border);
  --user-topbar-muted: var(--set-muted);
  --user-topbar-text: var(--set-text);
  background: var(--set-bg);
  color: var(--set-text);
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.settings-main {
  min-width: 0;
}

.settings-content {
  padding: 40px 32px 72px;
}

.settings-intro {
  margin-bottom: 44px;
}

.settings-intro h1 {
  font-size: 2.55rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1.05;
  margin: 0 0 14px;
}

.settings-intro p {
  color: var(--set-muted);
  font-size: 1.2rem;
}

.settings-grid {
  display: grid;
  gap: 30px;
  grid-template-columns: minmax(0, 1fr) 360px;
}

.settings-left,
.settings-right {
  display: grid;
  gap: 28px;
  align-content: start;
}

.settings-card {
  background: var(--set-card);
  border: 1px solid var(--set-border);
  border-radius: 8px;
  padding: 30px;
}

.card-title {
  align-items: center;
  color: var(--set-accent-soft);
  display: flex;
  font-size: 0.85rem;
  font-weight: 900;
  gap: 14px;
  letter-spacing: 0.12em;
  margin-bottom: 28px;
}

.card-title .material-symbols-outlined {
  color: var(--set-accent);
}

.profile-form {
  display: grid;
  gap: 16px 20px;
  grid-template-columns: 1fr 1fr;
}

.profile-form .wide {
  grid-column: 1 / -1;
}

label {
  display: grid;
  gap: 8px;
}

label span {
  color: var(--set-muted);
  font-weight: 800;
}

input,
select {
  background: var(--set-field);
  border: 1px solid var(--set-border);
  border-radius: 0;
  color: var(--set-text);
  min-height: 52px;
  padding: 0 16px;
}

.button-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
}

.primary-button,
.secondary-button {
  border-radius: 3px;
  font-weight: 900;
  min-height: 42px;
  padding: 0 28px;
}

.primary-button {
  background: var(--set-accent);
  border: 0;
  color: #14100a;
}

.secondary-button {
  background: transparent;
  border: 1px solid var(--set-accent);
  color: var(--set-accent-soft);
  width: 100%;
}

.security-form {
  display: grid;
  gap: 18px;
}

.settings-message {
  background: rgba(248, 113, 113, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.28);
  border-radius: 8px;
  color: #fca5a5;
  font-weight: 800;
  margin: 0;
  padding: 12px 14px;
}

.settings-message.success {
  background: rgba(74, 222, 128, 0.12);
  border-color: rgba(74, 222, 128, 0.28);
  color: #74f0a0;
}

.stats-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 42px;
  max-width: 840px;
}

.stats-grid article {
  border: 1px solid var(--set-border);
  padding: 20px;
}

.stats-grid span {
  color: var(--set-muted);
  display: block;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 10px;
}

.stats-grid strong {
  color: var(--set-accent-soft);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.45rem;
  font-weight: 500;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

@media (max-width: 1100px) {
  .settings-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }

  .settings-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .settings-shell {
    display: block;
  }

  .settings-content {
    padding: 24px 16px 48px;
  }

  .profile-form,
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>




