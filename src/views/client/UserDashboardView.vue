<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import UserSidebar from '../../components/UserSidebar.vue'
import UserTopbar from '../../components/UserTopbar.vue'
import { apiFetch, getCurrentCustomer, type AuthUser } from '../../services/api'
import {
  cancelRental,
  getClientCard,
  hasCard,
  isRentalPaid,
  maskedCardNumber,
  payRental,
  rentalTotal,
  type ClientPaymentCard,
  type PaymentStatus,
} from '../../services/clientPayments'

type RentalStatus = 'Reserved' | 'Active' | 'Returned' | 'Cancelled'
type ApprovalStatus = 'NoAplica' | 'Pendiente' | 'Aprobada' | 'Rechazada'

type Rental = {
  id: number
  rentalNumber: string
  rentDate: string
  returnDate: string
  dailyAmount: number
  days: number
  status: RentalStatus
  approval: ApprovalStatus
  payments: Array<{
    id: number
    amount: number
    status: PaymentStatus
  }>
  vehicle?: {
    description: string
    photoUrl?: string | null
    brand?: { description: string }
    vehicleModel?: { description: string }
    vehicleType?: { description: string }
  }
}

const fallbackImage = 'https://images.unsplash.com/photo-1555353540-64580b51c258?auto=format&fit=crop&w=1200&q=85'
const user = ref<AuthUser | null>(null)
const rentas = ref<Rental[]>([])
const card = ref<ClientPaymentCard | null>(null)
const isLoading = ref(false)
const isPaymentDrawerOpen = ref(false)
const isCancelModalOpen = ref(false)
const isPaying = ref(false)
const isCancelling = ref(false)
const errorMessage = ref('')
const paymentMessage = ref('')
const rentalActionMessage = ref('')
const now = ref(Date.now())
let clockInterval: number | undefined

const activeRental = computed(() =>
  rentas.value.find((rental) => rental.status === 'Active') ??
  rentas.value.find((rental) => rental.status === 'Reserved') ??
  null,
)

const historyRows = computed(() =>
  rentas.value
    .filter((rental) => rental.id !== activeRental.value?.id)
    .map((rental) => ({
      id: rental.rentalNumber,
      vehicle: vehicleName(rental),
      image: rental.vehicle?.photoUrl || fallbackImage,
      window: `${formatDate(rental.rentDate)} - ${formatDate(rental.returnDate)}`,
      location: 'Sucursal Principal',
      total: currency(rental.dailyAmount * rental.days),
      status: rental.status,
    })),
)

const timeRemaining = computed(() => {
  if (!activeRental.value) return 'SIN RENTA ACTIVA'

  const remainingMs = new Date(activeRental.value.returnDate).getTime() - now.value
  const remainingDays = Math.max(0, Math.ceil(remainingMs / 86400000))
  return `${String(remainingDays).padStart(2, '0')}D restantes`
})

const timeRemainingPercent = computed(() => {
  if (!activeRental.value) return 0

  const start = new Date(activeRental.value.rentDate).getTime()
  const end = new Date(activeRental.value.returnDate).getTime()
  const total = end - start

  if (!Number.isFinite(total) || total <= 0) return 0
  if (now.value <= start) return 100
  if (now.value >= end) return 0

  const remaining = end - now.value
  return Math.max(0, Math.min(100, Math.round((remaining / total) * 100)))
})

const activeRentalPaid = computed(() => (activeRental.value ? isRentalPaid(activeRental.value.payments) : false))
const canPayActiveRental = computed(() => Boolean(activeRental.value?.approval === 'Aprobada' && !activeRentalPaid.value))
const canCancelActiveRental = computed(() =>
  Boolean(activeRental.value && !activeRentalPaid.value && ['Active', 'Reserved'].includes(activeRental.value.status)),
)
const payButtonText = computed(() => {
  if (!activeRental.value) return 'Pagar'
  if (activeRental.value.approval === 'Pendiente') return 'Aprobacion Pendiente'
  if (activeRentalPaid.value) return 'Pagado'
  return 'Pagar'
})
const cancelButtonText = computed(() => {
  if (isCancelling.value) return 'Cancelando...'
  if (activeRentalPaid.value) return 'Cancelacion no disponible'
  return 'Cancelar renta'
})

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

function formatDateHora(value: string) {
  return new Intl.DateTimeFormat('es-DO', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}

function currency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

async function loadDashboard() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const currentUser = await getCurrentCustomer()
    user.value = currentUser
    const [rentalData, cardData] = await Promise.all([
      apiFetch<Rental[]>(`/api/rentals/search?clientId=${currentUser.clientId}`),
      getClientCard(),
    ])
    rentas.value = rentalData
    card.value = cardData
  } catch {
    errorMessage.value = 'No se pudo cargar la informacion del cliente.'
  } finally {
    isLoading.value = false
  }
}

function openPaymentDrawer() {
  paymentMessage.value = ''
  rentalActionMessage.value = ''
  isPaymentDrawerOpen.value = true
}

function closePaymentDrawer() {
  isPaymentDrawerOpen.value = false
}

function openCancelModal() {
  rentalActionMessage.value = ''
  isCancelModalOpen.value = true
}

function closeCancelModal() {
  isCancelModalOpen.value = false
}

async function confirmPayment() {
  if (!activeRental.value) return

  if (!hasCard(card.value)) {
    paymentMessage.value = 'Registra una tarjeta en Pagos antes de pagar.'
    return
  }

  isPaying.value = true
  paymentMessage.value = ''

  try {
    await payRental(activeRental.value.id)
    await loadDashboard()
    paymentMessage.value = 'Pago realizado correctamente.'
    closePaymentDrawer()
  } catch {
    paymentMessage.value = 'No se pudo procesar el pago.'
  } finally {
    isPaying.value = false
  }
}

async function cancelActiveRental() {
  if (!activeRental.value || !canCancelActiveRental.value) return

  isCancelling.value = true
  rentalActionMessage.value = ''

  try {
    await cancelRental(activeRental.value.id)
    rentalActionMessage.value = 'La renta fue cancelada correctamente.'
    await loadDashboard()
    closeCancelModal()
  } catch (error) {
    rentalActionMessage.value = error instanceof Error
      ? error.message
      : 'No se pudo cancelar la renta.'
  } finally {
    isCancelling.value = false
  }
}

onMounted(() => {
  loadDashboard()
  clockInterval = window.setInterval(() => {
    now.value = Date.now()
  }, 60_000)
})

onBeforeUnmount(() => {
  if (clockInterval) {
    window.clearInterval(clockInterval)
  }
})
</script>

<template>
  <main class="dashboard-shell">
    <UserSidebar active-section="dashboard" />

    <section class="dashboard-main">
      <UserTopbar
        avatar-icon="directions_car"
        :user-name="user?.fullName?.toUpperCase() ?? 'CLIENTE'"
        user-role="PREMIUM MEMBER"
      />

      <div class="dashboard-content">
        <section class="intro-block">
          <h1>Portal de reservas</h1>
          <p>Manage your current active rental and review historical performance data across your account.</p>
        </section>
        <p v-if="errorMessage" class="dashboard-message error">{{ errorMessage }}</p>
        <p v-else-if="isLoading" class="dashboard-message">Cargando informacion de tus rentas...</p>

        <section v-if="activeRental" class="active-rental-card">
          <div class="active-rental-media">
            <img
              :alt="vehicleName(activeRental)"
              :src="activeRental.vehicle?.photoUrl || fallbackImage"
            />
            <span class="status-pill">
              <span></span>
              {{ activeRental.status === 'Reserved' ? 'RENTA RESERVADA' : 'ALQUILER ACTIVO' }}
            </span>
          </div>

          <aside class="deployment-panel">
            <div class="deployment-heading">
              <div>
                <p>CURRENT DEPLOYMENT</p>
                <h2>{{ vehicleName(activeRental) }}</h2>
              </div>
              <strong>{{ activeRental.rentalNumber }}</strong>
            </div>

            <div class="time-card">
              <div class="time-row">
                <span>TIME REMAINING</span>
                <strong>{{ timeRemaining }}</strong>
              </div>
              <div
                class="progress-track"
                role="progressbar"
                :aria-valuenow="timeRemainingPercent"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <span :style="{ width: `${timeRemainingPercent}%` }"></span>
              </div>
            </div>

            <div class="schedule-grid">
              <div>
                <span>PICK-UP</span>
                <strong>{{ formatDateHora(activeRental.rentDate) }}</strong>
                <p>Sucursal Principal</p>
              </div>
              <div>
                <span>DROP-OFF</span>
                <strong>{{ formatDateHora(activeRental.returnDate) }}</strong>
                <p>Sucursal Principal</p>
              </div>
            </div>

            <div class="rental-actions">
              <button
                class="cancel-rental-button"
                :disabled="!canCancelActiveRental || isCancelling"
                type="button"
                @click="openCancelModal"
              >
                <span class="material-symbols-outlined">cancel</span>
                {{ cancelButtonText }}
              </button>
              <button
                class="pay-rental-button"
                :disabled="!canPayActiveRental"
                type="button"
                @click="openPaymentDrawer"
              >
                <span class="material-symbols-outlined">payments</span>
                {{ payButtonText }}
              </button>

            </div>
            <p v-if="rentalActionMessage" class="rental-action-message">{{ rentalActionMessage }}</p>
          </aside>
        </section>
        <section v-else class="empty-rental-card">
          <span class="material-symbols-outlined">directions_car</span>
          <div>
            <h2>No tienes una renta activa</h2>
            <p>Cuando reserves un vehiculo, veras aqui el detalle principal de tu contrato.</p>
          </div>
        </section>

        <section class="history-card">
          <div class="history-header">
            <h2>Historial</h2>
            <div class="history-actions">
              <button type="button">
                <span class="material-symbols-outlined">filter_list</span>
                Filtrar
              </button>
              <button type="button">
                <span class="material-symbols-outlined">download</span>
                Exportar CSV
              </button>
            </div>
          </div>

          <div class="history-table">
            <div class="history-row history-head">
              <span>REFERENCE ID</span>
              <span>VEHICLE</span>
              <span>RENTAL WINDOW</span>
              <span>LOCATION</span>
              <span>TOTAL SPENT</span>
              <span>STATUS</span>
            </div>

            <div v-for="row in historyRows" :key="row.id" class="history-row">
              <span class="mono-link">{{ row.id }}</span>
              <span class="vehicle-cell">
                <img :alt="row.vehicle" :src="row.image" />
                {{ row.vehicle }}
              </span>
              <span>{{ row.window }}</span>
              <span>{{ row.location }}</span>
              <strong class="money">{{ row.total }}</strong>
              <span class="completed">{{ row.status }}</span>
            </div>
          </div>

          <footer class="history-footer">
            <span>Mostrando {{ historyRows.length }} of {{ rentas.length }} rentas</span>
            <div>
              <button type="button">
                <span class="material-symbols-outlined">chevron_left</span>
              </button>
              <button type="button">
                <span class="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </footer>
        </section>
      </div>
    </section>

    <Teleport to="body">
      <div v-if="isPaymentDrawerOpen && activeRental" class="drawer-overlay" @click.self="closePaymentDrawer">
        <aside class="payment-drawer" aria-modal="true" role="dialog">
          <header>
            <div>
              <p>Pago de renta</p>
              <h2>{{ activeRental.rentalNumber }}</h2>
            </div>
            <button type="button" aria-label="Close" @click="closePaymentDrawer">
              <span class="material-symbols-outlined">close</span>
            </button>
          </header>

          <section class="drawer-section">
            <span>Monto pendiente</span>
            <strong>{{ currency(rentalTotal(activeRental)) }}</strong>
          </section>

          <section class="drawer-section">
            <span>Tarjeta</span>
            <strong v-if="hasCard(card)">**** **** **** {{ maskedCardNumber(card?.cardNumber) }}</strong>
            <p v-if="hasCard(card)">{{ card?.cardHolder }} · Expira {{ card?.expiration }}</p>
            <p v-else>No tienes una tarjeta registrada.</p>
          </section>

          <p v-if="paymentMessage" class="drawer-message">{{ paymentMessage }}</p>

          <footer>
            <button type="button" @click="closePaymentDrawer">Cancelar</button>
            <button type="button" :disabled="isPaying || !hasCard(card)" @click="confirmPayment">
              {{ isPaying ? 'Procesando...' : 'Confirmar Pago' }}
            </button>
          </footer>
        </aside>
      </div>

      <div v-if="isCancelModalOpen && activeRental" class="modal-overlay" @click.self="closeCancelModal">
        <section class="confirm-modal" aria-modal="true" role="dialog">
          <span class="material-symbols-outlined">event_busy</span>
          <h2>Cancelar renta</h2>
          <p>
            Esta accion cancelara la renta {{ activeRental.rentalNumber }} y liberara el vehiculo para nuevas reservas.
          </p>
          <p v-if="rentalActionMessage" class="drawer-message">{{ rentalActionMessage }}</p>
          <footer>
            <button type="button" @click="closeCancelModal">Volver</button>
            <button type="button" :disabled="isCancelling" @click="cancelActiveRental">
              {{ isCancelling ? 'Cancelando...' : 'Cancelar Renta' }}
            </button>
          </footer>
        </section>
      </div>
    </Teleport>
  </main>
</template>

<style scoped>
.dashboard-shell {
  --dash-bg: #101010;
  --dash-surface: #181818;
  --dash-card: #1d1c1c;
  --dash-card-high: #28282c;
  --dash-border: #414754;
  --dash-text: #e5e2e1;
  --dash-muted: #c1c6d7;
  --dash-accent: #f1b94b;
  --dash-accent-soft: #ffd98a;
  --dash-accent-muted: rgba(241, 185, 75, 0.16);
  --user-sidebar-accent: var(--dash-accent);
  --user-sidebar-accent-soft: var(--dash-accent-soft);
  --user-sidebar-border: var(--dash-border);
  --user-sidebar-muted: var(--dash-muted);
  --user-topbar-accent: var(--dash-accent);
  --user-topbar-border: var(--dash-border);
  --user-topbar-muted: var(--dash-muted);
  --user-topbar-text: var(--dash-text);
  background: var(--dash-bg);
  color: var(--dash-text);
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.dashboard-main {
  min-width: 0;
}

.dashboard-content {
  padding: 40px 28px 48px;
}

.intro-block {
  margin-bottom: 48px;
}

.intro-block h1 {
  font-size: 2.45rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.05;
  margin: 0 0 12px;
}

.intro-block p {
  color: var(--dash-muted);
  font-size: 1.15rem;
  line-height: 1.45;
  max-width: 760px;
}

.dashboard-message,
.empty-rental-card {
  background: var(--dash-card);
  border: 1px solid var(--dash-border);
  border-radius: 8px;
  color: var(--dash-muted);
  margin-bottom: 28px;
  padding: 18px 22px;
}

.dashboard-message.error {
  background: rgba(248, 113, 113, 0.12);
  border-color: rgba(248, 113, 113, 0.28);
  color: #fca5a5;
}

.empty-rental-card {
  align-items: center;
  display: flex;
  gap: 18px;
}

.empty-rental-card > .material-symbols-outlined {
  align-items: center;
  background: var(--dash-accent-muted);
  border-radius: 8px;
  color: var(--dash-accent);
  display: inline-flex;
  height: 48px;
  justify-content: center;
  width: 48px;
}

.empty-rental-card h2 {
  color: var(--dash-text);
  font-size: 1.3rem;
  margin: 0 0 4px;
}

.empty-rental-card p {
  margin: 0;
}

.active-rental-card {
  border: 1px solid var(--dash-border);
  border-radius: 8px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 480px;
  overflow: hidden;
}

.active-rental-media {
  min-height: 520px;
  position: relative;
}

.active-rental-media img {
  height: 100%;
  inset: 0;
  object-fit: cover;
  position: absolute;
  width: 100%;
}

.active-rental-media::after {
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.18), rgba(0, 0, 0, 0.46));
  content: '';
  inset: 0;
  position: absolute;
}

.status-pill {
  align-items: center;
  background: rgba(80, 60, 26, 0.78);
  border: 1px solid rgba(241, 185, 75, 0.58);
  border-radius: 12px;
  color: #ffe2a3;
  display: inline-flex;
  font-size: 0.78rem;
  font-weight: 800;
  gap: 10px;
  left: 30px;
  padding: 10px 18px;
  position: absolute;
  top: 30px;
  z-index: 2;
}

.status-pill span {
  background: var(--dash-accent);
  border-radius: 999px;
  height: 9px;
  width: 9px;
}

.deployment-panel {
  background: #1f1e1e;
  display: grid;
  gap: 32px;
  padding: 38px;
}

.deployment-heading {
  display: flex;
  justify-content: space-between;
  gap: 24px;
}

.deployment-heading p,
.schedule-grid span,
.time-row span {
  color: #ffe2a3;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.deployment-heading h2 {
  font-size: 2.45rem;
  font-weight: 300;
  letter-spacing: -0.04em;
  line-height: 1.25;
  margin: 10px 0 0;
}

.deployment-heading > strong {
  color: var(--dash-accent);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.45rem;
  font-weight: 400;
  line-height: 1.35;
  text-align: right;
}

.time-card {
  background: #242323;
  border: 1px solid #33363e;
  border-radius: 4px;
  padding: 22px 18px;
}

.time-row {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.time-row strong {
  color: var(--dash-accent);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.15rem;
}

.progress-track {
  background: #3a3939;
  border-radius: 999px;
  height: 10px;
  overflow: hidden;
}

.progress-track span {
  background: var(--dash-accent);
  display: block;
  height: 100%;
  transition: width 240ms ease;
}

.schedule-grid {
  display: grid;
  gap: 32px;
  grid-template-columns: 1fr 1fr;
}

.schedule-grid strong {
  display: block;
  font-size: 1.25rem;
  font-weight: 600;
  margin-top: 8px;
}

.schedule-grid p {
  color: var(--dash-muted);
}

.rental-actions {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
}

.pay-rental-button,
.cancel-rental-button {
  align-items: center;
  border: 0;
  border-radius: 4px;
  display: flex;
  font-weight: 800;
  gap: 12px;
  justify-content: center;
  letter-spacing: 0.14em;
  padding: 18px;
}

.pay-rental-button {
  background: var(--dash-accent);
  color: #14100a;
}

.cancel-rental-button {
  background: rgba(248, 113, 113, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.32);
  color: #fca5a5;
}

.pay-rental-button:disabled,
.cancel-rental-button:disabled {
  background: #3a3939;
  border-color: transparent;
  color: #9da4b5;
  cursor: not-allowed;
}

.rental-action-message {
  background: rgba(241, 185, 75, 0.1);
  border: 1px solid rgba(241, 185, 75, 0.28);
  border-radius: 8px;
  color: #ffe2a3;
  font-weight: 800;
  margin: -14px 0 0;
  padding: 12px;
}

.history-actions button,
.history-footer button {
  align-items: center;
  background: transparent;
  border: 1px solid var(--dash-border);
  border-radius: 4px;
  color: var(--dash-text);
  display: flex;
  gap: 10px;
  justify-content: center;
  padding: 13px 16px;
}

.history-card {
  border: 1px solid var(--dash-border);
  border-radius: 8px;
  margin-top: 48px;
  overflow: hidden;
}

.history-header,
.history-footer {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding: 28px;
}

.history-header h2 {
  font-size: 1.45rem;
  font-weight: 800;
}

.history-actions,
.history-footer div {
  display: flex;
  gap: 14px;
}

.history-actions button {
  background: #282828;
  border: 0;
}

.history-table {
  border-top: 1px solid var(--dash-border);
}

.history-row {
  align-items: center;
  border-bottom: 1px solid rgba(65, 71, 84, 0.44);
  display: grid;
  gap: 24px;
  grid-template-columns: 130px minmax(240px, 1.4fr) minmax(160px, 1fr) minmax(150px, 1fr) 140px 110px;
  min-height: 88px;
  padding: 0 28px;
}

.history-head {
  background: #211f1f;
  color: var(--dash-muted);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  min-height: 68px;
}

.mono-link,
.money {
  color: var(--dash-accent);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}

.vehicle-cell {
  align-items: center;
  display: flex;
  font-size: 1.05rem;
  font-weight: 700;
  gap: 16px;
}

.vehicle-cell img {
  border: 1px solid var(--dash-border);
  border-radius: 2px;
  height: 38px;
  object-fit: cover;
  width: 58px;
}

.money {
  color: var(--dash-text);
  font-size: 1.1rem;
}

.completed {
  color: #9da4b5;
  font-size: 0.75rem;
}

.history-footer {
  color: var(--dash-muted);
}

.history-footer button {
  height: 40px;
  padding: 0;
  width: 40px;
}

.drawer-overlay {
  --dash-border: #414754;
  --dash-text: #e5e2e1;
  --dash-muted: #c1c6d7;
  --dash-accent: #f1b94b;
  --dash-accent-soft: #ffe2a3;
  background: rgba(5, 8, 13, 0.72);
  display: flex;
  inset: 0;
  justify-content: flex-end;
  position: fixed;
  z-index: 50;
}

.modal-overlay {
  --dash-border: #414754;
  --dash-text: #e5e2e1;
  --dash-muted: #c1c6d7;
  --dash-accent: #f1b94b;
  --dash-accent-soft: #ffe2a3;
  align-items: center;
  background: rgba(5, 8, 13, 0.72);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 20px;
  position: fixed;
  z-index: 60;
}

.confirm-modal {
  background: #1f1e1e;
  border: 1px solid var(--dash-border, #414754);
  border-radius: 10px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.42);
  color: var(--dash-text, #e5e2e1);
  max-width: 420px;
  padding: 28px;
  width: 100%;
}

.confirm-modal > .material-symbols-outlined {
  align-items: center;
  background: rgba(248, 113, 113, 0.12);
  border-radius: 10px;
  color: #fca5a5;
  display: inline-flex;
  height: 46px;
  justify-content: center;
  margin-bottom: 18px;
  width: 46px;
}

.confirm-modal h2 {
  font-size: 1.65rem;
  margin: 0 0 10px;
}

.confirm-modal p {
  color: var(--dash-muted, #c1c6d7);
  line-height: 1.5;
  margin: 0 0 18px;
}

.confirm-modal footer {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
}

.confirm-modal footer button {
  border: 0;
  border-radius: 8px;
  color: var(--dash-text, #e5e2e1);
  font-weight: 900;
  min-height: 42px;
}

.confirm-modal footer button:first-child {
  background: transparent;
  border: 1px solid var(--dash-border, #414754);
}

.confirm-modal footer button:last-child {
  background: rgba(248, 113, 113, 0.16);
  border: 1px solid rgba(248, 113, 113, 0.32);
  color: #fca5a5;
}

.confirm-modal footer button:disabled {
  opacity: 0.55;
}

.payment-drawer {
  background: #1f1e1e;
  border-left: 1px solid var(--dash-border, #414754);
  box-shadow: -28px 0 70px rgba(0, 0, 0, 0.38);
  color: var(--dash-text, #e5e2e1);
  display: grid;
  gap: 22px;
  max-width: min(460px, 100vw);
  overflow-y: auto;
  padding: 28px;
  width: 460px;
}

.payment-drawer header {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.payment-drawer header p,
.drawer-section > span {
  color: var(--dash-accent-soft, #ffe2a3);
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  margin: 0 0 8px;
  text-transform: uppercase;
}

.payment-drawer h2 {
  font-size: 1.8rem;
  margin: 0;
}

.payment-drawer header button {
  align-items: center;
  background: #28282c;
  border: 0;
  border-radius: 8px;
  color: var(--dash-text, #e5e2e1);
  display: inline-flex;
  height: 38px;
  justify-content: center;
  width: 38px;
}

.drawer-section {
  background: #242323;
  border: 1px solid #33363e;
  border-radius: 8px;
  padding: 18px;
}

.drawer-section strong {
  color: var(--dash-text, #e5e2e1);
  display: block;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.55rem;
}

.drawer-section p {
  color: var(--dash-muted, #c1c6d7);
  margin: 8px 0 0;
}

.drawer-message {
  background: rgba(248, 113, 113, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.28);
  border-radius: 8px;
  color: #fca5a5;
  font-weight: 800;
  margin: 0;
  padding: 12px;
}

.payment-drawer footer {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
}

.payment-drawer footer button {
  border: 0;
  border-radius: 8px;
  color: var(--dash-text, #e5e2e1);
  font-weight: 900;
  min-height: 44px;
}

.payment-drawer footer button:first-child {
  background: transparent;
  border: 1px solid var(--dash-border, #414754);
}

.payment-drawer footer button:last-child {
  background: var(--dash-accent, #f1b94b);
  color: #14100a;
}

.payment-drawer footer button:disabled {
  opacity: 0.55;
}

@media (max-width: 1100px) {
  .dashboard-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }

  .active-rental-card {
    grid-template-columns: 1fr;
  }

  .history-row {
    grid-template-columns: 110px minmax(220px, 1.4fr) minmax(150px, 1fr) 130px 120px 100px;
    overflow-x: auto;
  }
}

@media (max-width: 760px) {
  .dashboard-shell {
    display: block;
  }

  .dashboard-content {
    padding: 28px 16px;
  }

  .active-rental-media {
    min-height: 320px;
  }

  .deployment-panel {
    padding: 24px;
  }

  .rental-actions {
    grid-template-columns: 1fr;
  }

  .history-table {
    overflow-x: auto;
  }

  .history-row {
    min-width: 980px;
  }
}
</style>



