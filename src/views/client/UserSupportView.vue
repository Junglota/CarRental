<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import UserSidebar from '../../components/UserSidebar.vue'
import UserTopbar from '../../components/UserTopbar.vue'
import { apiFetch, getCurrentCustomer, type AuthUser } from '../../services/api'

type Rental = {
  id: number
  rentalNumber: string
  rentDate: string
  returnDate: string
  status: 'Reserved' | 'Active' | 'Returned' | 'Cancelled'
  vehicle?: {
    description: string
    plateNumber?: string
    brand?: { description: string }
    vehicleModel?: { description: string }
    vehicleType?: { description: string }
  }
}

const user = ref<AuthUser | null>(null)
const rentas = ref<Rental[]>([])
const isSubmitting = ref(false)
const message = ref('')
const isSuccess = ref(false)

const form = reactive({
  subject: '',
  body: '',
})

const activeRental = computed(() =>
  rentas.value.find((rental) => rental.status === 'Active') ??
  rentas.value.find((rental) => rental.status === 'Reserved') ??
  null,
)

function vehicleName(rental: Rental) {
  const description = rental.vehicle?.description?.trim()
  const brand = rental.vehicle?.brand?.description?.trim()
  const model = rental.vehicle?.vehicleModel?.description?.trim()
  const lowerDescription = description?.toLowerCase() ?? ''

  if (description && ((brand && lowerDescription.includes(brand.toLowerCase())) || (model && lowerDescription.includes(model.toLowerCase())))) {
    return description
  }

  return [brand, model, description].filter(Boolean).join(' ') || 'Vehiculo asignado'
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-DO', { month: 'short', day: '2-digit', year: 'numeric' }).format(new Date(value))
}

async function loadSupportContext() {
  try {
    const currentUser = await getCurrentCustomer()
    user.value = currentUser
    rentas.value = await apiFetch<Rental[]>(`/api/rentals/search?clientId=${currentUser.clientId}`)
  } catch {
    user.value = null
    rentas.value = []
  }
}

async function submitSupportRequest() {
  isSubmitting.value = true
  message.value = ''
  isSuccess.value = false

  try {
    await apiFetch('/api/support-tickets/customer', {
      method: 'POST',
      body: JSON.stringify({
        subject: form.subject,
        message: form.body,
      }),
    })

    form.subject = ''
    form.body = ''
    isSuccess.value = true
    message.value = 'Tu solicitud fue enviada a soporte correctamente.'
  } catch {
    message.value = 'No se pudo enviar la solicitud. Intenta nuevamente.'
  } finally {
    isSubmitting.value = false
  }
}

onMounted(loadSupportContext)
</script>

<template>
  <main class="support-shell">
    <UserSidebar active-section="support" />

    <section class="support-main">
      <UserTopbar
        avatar-icon="support_agent"
        :user-name="user?.fullName ?? 'Cliente'"
        user-role="SOPORTE CLIENTE"
      />

      <div class="support-content">
        <section class="support-heading">
          <div>
            <h1>Soporte por correo</h1>
            <p><span></span> CANAL DE SOPORTE 24/7</p>
          </div>
        </section>

        <section class="support-layout">
          <form class="support-form" @submit.prevent="submitSupportRequest">
            <label>
              <span>Asunto</span>
              <input v-model="form.subject" maxlength="140" placeholder="Resume brevemente tu solicitud" required type="text" />
            </label>

            <label>
              <span>Mensaje</span>
              <textarea
                v-model="form.body"
                placeholder="Describe tu solicitud con el detalle necesario para que el equipo pueda ayudarte."
                required
              ></textarea>
            </label>

            <p v-if="message" class="support-message" :class="{ success: isSuccess }">{{ message }}</p>

            <footer class="support-submit">
              <span class="material-symbols-outlined">attach_file</span>
              <button type="submit" :disabled="isSubmitting">
                {{ isSubmitting ? 'Enviando...' : 'Enviar solicitud' }}
                <span class="material-symbols-outlined">send</span>
              </button>
            </footer>
          </form>

          <aside class="support-info">
            <section v-if="activeRental" class="rental-context-card">
              <div>
                <p>RENTA ACTIVA</p>
                <span class="material-symbols-outlined">directions_car</span>
              </div>
              <h2>{{ vehicleName(activeRental) }}</h2>
              <p>{{ activeRental.rentalNumber }} · {{ activeRental.vehicle?.plateNumber ?? 'Sin placa' }}</p>
              <div class="context-metrics">
                <span>
                  PICK-UP
                  <strong>{{ formatDate(activeRental.rentDate) }}</strong>
                </span>
                <span>
                  DROP-OFF
                  <strong>{{ formatDate(activeRental.returnDate) }}</strong>
                </span>
              </div>
            </section>

            <section v-else class="rental-context-card empty-context">
              <span class="material-symbols-outlined">directions_car</span>
              <h2>No hay renta activa</h2>
              <p>Cuando tengas una renta activa o reservada, el contexto aparecera aqui para soporte.</p>
            </section>
          </aside>
        </section>
      </div>
    </section>
  </main>
</template>

<style scoped>
.support-shell {
  --sup-bg: #101010;
  --sup-surface: #181818;
  --sup-card: #1d1c1c;
  --sup-field: #191919;
  --sup-border: #414754;
  --sup-text: #e5e2e1;
  --sup-muted: #c1c6d7;
  --sup-accent: #f1b94b;
  --sup-accent-soft: #ffe2a3;
  --user-sidebar-accent: var(--sup-accent);
  --user-sidebar-accent-soft: var(--sup-accent-soft);
  --user-sidebar-border: var(--sup-border);
  --user-sidebar-muted: var(--sup-muted);
  --user-topbar-accent: var(--sup-accent);
  --user-topbar-border: var(--sup-border);
  --user-topbar-muted: var(--sup-muted);
  --user-topbar-text: var(--sup-text);
  background: var(--sup-bg);
  color: var(--sup-text);
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.support-main {
  min-width: 0;
}

.support-content {
  padding: 0;
}

.support-heading {
  align-items: center;
  border-bottom: 1px solid var(--sup-border);
  display: flex;
  justify-content: space-between;
  padding: 32px;
}

.support-heading h1 {
  font-size: 2.35rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1.05;
  margin: 0;
}

.support-heading p {
  align-items: center;
  color: var(--sup-accent);
  display: flex;
  font-size: 0.78rem;
  font-weight: 950;
  gap: 10px;
  letter-spacing: 0.12em;
  margin: 8px 0 0;
  text-transform: uppercase;
}

.support-heading p span {
  background: var(--sup-accent);
  border-radius: 999px;
  height: 8px;
  width: 8px;
}

.support-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  min-height: calc(100vh - 153px);
}

.support-form {
  display: grid;
  gap: 26px;
  padding: 48px 32px 0;
}

.support-form label {
  display: grid;
  gap: 8px;
}

.support-form label > span {
  color: var(--sup-muted);
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.support-form input,
.support-form textarea {
  background: var(--sup-field);
  border: 1px solid var(--sup-border);
  border-radius: 8px;
  color: var(--sup-text);
  font: inherit;
  outline: 0;
  padding: 0 14px;
}

.support-form input {
  min-height: 48px;
}

.support-form textarea {
  min-height: 300px;
  padding-block: 14px;
  resize: vertical;
}

.support-submit {
  align-items: center;
  border-top: 1px solid var(--sup-border);
  display: flex;
  gap: 20px;
  justify-content: flex-end;
  margin: 12px -32px 0;
  padding: 24px 32px;
}

.support-submit > .material-symbols-outlined {
  color: var(--sup-muted);
}

.support-submit button {
  align-items: center;
  background: #0b7cff;
  border: 0;
  border-radius: 4px;
  color: #f4f8ff;
  display: inline-flex;
  font-weight: 900;
  gap: 10px;
  justify-content: center;
  min-height: 48px;
  padding: 0 24px;
}

.support-submit button:disabled {
  opacity: 0.6;
}

.support-message {
  background: rgba(248, 113, 113, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.28);
  border-radius: 8px;
  color: #fca5a5;
  font-weight: 800;
  margin: 0;
  padding: 12px 14px;
}

.support-message.success {
  background: rgba(74, 222, 128, 0.12);
  border-color: rgba(74, 222, 128, 0.28);
  color: #74f0a0;
}

.support-info {
  background: var(--sup-surface);
  border-left: 1px solid var(--sup-border);
  display: grid;
  align-content: start;
  gap: 28px;
  padding: 44px 32px;
}

.context-card h2 {
  color: var(--sup-muted);
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  margin: 0 0 20px;
}

.context-card article,
.rental-context-card {
  background: #1f1f1f;
  border: 1px solid rgba(65, 71, 84, 0.58);
  border-radius: 6px;
  padding: 18px;
}

.context-card article + article {
  margin-top: 12px;
}

.context-card span,
.rental-context-card p,
.context-metrics span {
  color: #9da4b5;
  display: block;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.context-card strong {
  color: var(--sup-text);
  display: block;
  font-size: 1.15rem;
  margin-top: 8px;
}

.rental-context-card > div:first-child {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.rental-context-card > div:first-child p,
.rental-context-card > div:first-child span {
  color: var(--sup-accent);
}

.rental-context-card h2 {
  font-size: 1.55rem;
  margin: 18px 0 8px;
}

.context-metrics {
  border-top: 1px solid rgba(65, 71, 84, 0.4);
  display: grid;
  gap: 16px;
  grid-template-columns: 1fr 1fr;
  margin-top: 22px;
  padding-top: 18px;
}

.context-metrics strong {
  color: var(--sup-text);
  display: block;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.92rem;
  margin-top: 6px;
}

.empty-context {
  text-align: center;
}

.empty-context > .material-symbols-outlined {
  color: var(--sup-accent);
  font-size: 2.2rem;
}

.empty-context h2 {
  margin-top: 12px;
}

@media (max-width: 1100px) {
  .support-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }

  .support-layout {
    grid-template-columns: 1fr;
  }

  .support-info {
    border-left: 0;
    border-top: 1px solid var(--sup-border);
  }
}

@media (max-width: 760px) {
  .support-shell {
    display: block;
  }

  .support-content {
    padding: 0;
  }

  .support-heading {
    align-items: stretch;
    flex-direction: column;
    gap: 16px;
    padding: 24px 16px;
  }

  .support-form {
    padding: 28px 16px 0;
  }

  .support-submit {
    margin-inline: -16px;
    padding-inline: 16px;
  }
}
</style>




