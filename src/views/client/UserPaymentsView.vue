<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import UserSidebar from '../../components/UserSidebar.vue'
import UserTopbar from '../../components/UserTopbar.vue'
import { getCurrentCustomer, type AuthUser } from '../../services/api'
import {
  getClientCard,
  getClientPaymentHistory,
  hasCard,
  maskedCardNumber,
  deleteClientCard,
  saveClientCard,
  type ClientPaymentCard,
  type RentalPayment,
} from '../../services/clientPayments'

const user = ref<AuthUser | null>(null)
const card = ref<ClientPaymentCard | null>(null)
const transactions = ref<RentalPayment[]>([])
const isLoading = ref(false)
const isCardDrawerOpen = ref(false)
const isDeleteModalOpen = ref(false)
const isSavingCard = ref(false)
const isDeletingCard = ref(false)
const errorMessage = ref('')
const cardMessage = ref('')

const cardForm = reactive({
  cardNumber: '',
  cardHolder: '',
  expiration: '',
})

const latestTransactions = computed(() => transactions.value.slice(0, 8))

function vehicleName(payment: RentalPayment) {
  const vehicle = payment.rental?.vehicle
  return [vehicle?.brand?.description, vehicle?.vehicleModel?.description, vehicle?.description].filter(Boolean).join(' ') || 'Renta de vehiculo'
}

function currency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-DO', { month: 'short', day: '2-digit', year: 'numeric' }).format(new Date(value))
}

function paymentStatusLabel(status: string) {
  const labels: Record<string, string> = {
    Paid: 'Pagado',
    Pending: 'Pendiente',
    Failed: 'Fallido',
    Refunded: 'Reembolsado',
  }

  return labels[status] ?? status
}

function openCardDrawer() {
  cardForm.cardNumber = card.value?.cardNumber ?? ''
  cardForm.cardHolder = card.value?.cardHolder ?? user.value?.fullName?.toUpperCase() ?? ''
  cardForm.expiration = card.value?.expiration ?? ''
  cardMessage.value = ''
  isCardDrawerOpen.value = true
}

function closeCardDrawer() {
  isCardDrawerOpen.value = false
}

function openDeleteModal() {
  cardMessage.value = ''
  isDeleteModalOpen.value = true
}

function closeDeleteModal() {
  isDeleteModalOpen.value = false
}

async function loadPagos() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const [currentUser, cardData, historyData] = await Promise.all([
      getCurrentCustomer(),
      getClientCard(),
      getClientPaymentHistory(),
    ])

    user.value = currentUser
    card.value = cardData
    transactions.value = historyData
  } catch {
    errorMessage.value = 'No se pudo cargar la informacion de pagos.'
  } finally {
    isLoading.value = false
  }
}

async function submitCard() {
  isSavingCard.value = true
  cardMessage.value = ''

  try {
    await saveClientCard({
      cardNumber: cardForm.cardNumber,
      cardHolder: cardForm.cardHolder,
      expiration: cardForm.expiration,
    })
    await loadPagos()
    closeCardDrawer()
  } catch {
    cardMessage.value = 'No se pudo guardar la tarjeta.'
  } finally {
    isSavingCard.value = false
  }
}

async function confirmDeleteCard() {
  isDeletingCard.value = true
  cardMessage.value = ''

  try {
    await deleteClientCard()
    await loadPagos()
    closeDeleteModal()
  } catch {
    cardMessage.value = 'No se pudo eliminar la tarjeta.'
  } finally {
    isDeletingCard.value = false
  }
}

onMounted(loadPagos)
</script>

<template>
  <main class="payments-shell">
    <UserSidebar active-section="payments" />

    <section class="payments-main">
      <UserTopbar
        avatar-icon="account_circle"
        :user-name="user?.fullName ?? 'Cliente'"
        user-role="CUENTA CLIENTE"
      />

      <div class="payments-content">
        <section class="overview-block">
          <h1>Pagos</h1>
          <p>Consulta tu historial de pagos y administra la tarjeta registrada para tus rentas.</p>
        </section>

        <p v-if="errorMessage" class="payments-message error">{{ errorMessage }}</p>
        <p v-else-if="isLoading" class="payments-message">Cargando pagos...</p>

        <section class="transactions-card">
          <header class="transactions-header">
            <h2>Historial de Pagos</h2>
          </header>

          <div class="transactions-table">
            <div class="transaction-row transaction-head">
              <span>FECHA</span>
              <span>DESCRIPCION</span>
              <span>MONTO</span>
              <span>ESTADO</span>
              <span>REFERENCIA</span>
            </div>

            <div v-for="transaction in latestTransactions" :key="transaction.id" class="transaction-row">
              <span class="date-cell">{{ formatDate(transaction.paymentDate) }}</span>
              <strong>{{ transaction.rental?.rentalNumber }} · {{ vehicleName(transaction) }}</strong>
              <span class="amount-cell">{{ currency(transaction.amount) }}</span>
              <span class="paid-cell" :class="{ pending: transaction.status !== 'Paid' }">
                <i></i>
                {{ paymentStatusLabel(transaction.status) }}
              </span>
              <span class="reference-cell">{{ transaction.reference ?? 'N/A' }}</span>
            </div>

            <div v-if="!latestTransactions.length" class="empty-row">
              No tienes pagos registrados todavia.
            </div>
          </div>
        </section>

        <section class="payment-management">
          <h2>Metodo de pago</h2>

          <div class="payment-method-grid">
            <article v-if="hasCard(card)" class="payment-card">
              <div class="card-top">
                <span>TARJETA</span>
                <button type="button" aria-label="Eliminar tarjeta" @click="openDeleteModal">
                  <span class="material-symbols-outlined">delete</span>
                </button>
              </div>
              <div>
                <p>NUMERO DE TARJETA</p>
                <strong>•••• •••• •••• {{ maskedCardNumber(card?.cardNumber) }}</strong>
              </div>
              <div class="card-footer">
                <div>
                  <p>TITULAR</p>
                  <strong>{{ card?.cardHolder }}</strong>
                </div>
                <div>
                  <p>EXPIRA</p>
                  <strong>{{ card?.expiration }}</strong>
                </div>
              </div>
            </article>

            <button v-else class="add-card" type="button" @click="openCardDrawer">
              <span class="material-symbols-outlined">add_card</span>
              Agregar metodo de pago
            </button>
          </div>
        </section>
      </div>
    </section>

    <Teleport to="body">
      <div v-if="isDeleteModalOpen" class="modal-overlay" @click.self="closeDeleteModal">
        <section class="confirm-modal" aria-modal="true" role="dialog">
          <span class="material-symbols-outlined">credit_card_off</span>
          <h2>Eliminar tarjeta</h2>
          <p>
            Esta accion eliminara la tarjeta registrada de tu perfil. Podras agregar una nueva cuando lo necesites.
          </p>
          <p v-if="cardMessage" class="drawer-message">{{ cardMessage }}</p>
          <footer>
            <button type="button" @click="closeDeleteModal">Cancelar</button>
            <button type="button" :disabled="isDeletingCard" @click="confirmDeleteCard">
              {{ isDeletingCard ? 'Eliminando...' : 'Eliminar Tarjeta' }}
            </button>
          </footer>
        </section>
      </div>

      <div v-if="isCardDrawerOpen" class="drawer-overlay" @click.self="closeCardDrawer">
        <aside class="payment-drawer" aria-modal="true" role="dialog">
          <header>
            <div>
              <p>Metodo de pago</p>
              <h2>{{ hasCard(card) ? 'Editar Tarjeta' : 'Nueva Tarjeta' }}</h2>
            </div>
            <button type="button" aria-label="Cerrar" @click="closeCardDrawer">
              <span class="material-symbols-outlined">close</span>
            </button>
          </header>

          <form class="drawer-form" @submit.prevent="submitCard">
            <label>
              <span>Tarjeta de credito</span>
              <input v-model="cardForm.cardNumber" maxlength="30" placeholder="4111111111111111" required type="text" />
            </label>

            <label>
              <span>Titular de la tarjeta</span>
              <input v-model="cardForm.cardHolder" maxlength="140" placeholder="CLIENTE DEMO" required type="text" />
            </label>

            <label>
              <span>Fecha de expiracion</span>
              <input v-model="cardForm.expiration" maxlength="7" placeholder="12/28" required type="text" />
            </label>

            <p v-if="cardMessage" class="drawer-message">{{ cardMessage }}</p>

            <footer>
              <button type="button" @click="closeCardDrawer">Cancelar</button>
              <button type="submit" :disabled="isSavingCard">
                {{ isSavingCard ? 'Guardando...' : 'Guardar Tarjeta' }}
              </button>
            </footer>
          </form>
        </aside>
      </div>
    </Teleport>
  </main>
</template>

<style scoped>
.payments-shell {
  --pay-bg: #101010;
  --pay-surface: #181818;
  --pay-card: #1d1c1c;
  --pay-card-high: #282828;
  --pay-border: #414754;
  --pay-text: #e5e2e1;
  --pay-muted: #c1c6d7;
  --pay-accent: #f1b94b;
  --pay-accent-soft: #ffe2a3;
  --user-sidebar-accent: var(--pay-accent);
  --user-sidebar-accent-soft: var(--pay-accent-soft);
  --user-sidebar-border: var(--pay-border);
  --user-sidebar-muted: var(--pay-muted);
  --user-topbar-accent: var(--pay-accent);
  --user-topbar-border: var(--pay-border);
  --user-topbar-muted: var(--pay-muted);
  --user-topbar-text: var(--pay-text);
  background: var(--pay-bg);
  color: var(--pay-text);
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.payments-main {
  min-width: 0;
}

.payments-content {
  padding: 40px 32px 64px;
}

.overview-block {
  margin: 0 0 44px;
}

.overview-block h1 {
  font-size: 2.55rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1.05;
  margin: 0 0 12px;
}

.overview-block p {
  color: var(--pay-muted);
  font-size: 1.2rem;
  line-height: 1.4;
  max-width: 780px;
}

.payments-message {
  background: rgba(234, 179, 8, 0.12);
  border: 1px solid rgba(234, 179, 8, 0.24);
  border-radius: 8px;
  color: #fde68a;
  font-weight: 800;
  margin: 0 0 18px;
  padding: 12px 14px;
}

.payments-message.error,
.drawer-message {
  background: rgba(248, 113, 113, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.28);
  color: #fca5a5;
}

.transactions-card {
  border: 1px solid var(--pay-border);
  border-radius: 8px;
  overflow: hidden;
}

.transactions-header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding: 24px 30px;
}

.transactions-header h2,
.payment-management h2 {
  font-size: 1.65rem;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.transactions-table {
  border-top: 1px solid var(--pay-border);
}

.transaction-row {
  align-items: center;
  border-bottom: 1px solid rgba(65, 71, 84, 0.72);
  display: grid;
  gap: 24px;
  grid-template-columns: 150px minmax(300px, 1fr) 150px 140px 150px;
  min-height: 82px;
  padding: 0 30px;
}

.transaction-head {
  background: #242323;
  color: #9da4b5;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  min-height: 46px;
}

.date-cell,
.amount-cell,
.reference-cell {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-weight: 800;
}

.paid-cell {
  align-items: center;
  color: var(--pay-accent-soft);
  display: flex;
  font-weight: 900;
  gap: 10px;
}

.paid-cell.pending {
  color: #fca5a5;
}

.paid-cell i {
  background: var(--pay-accent);
  border-radius: 999px;
  height: 8px;
  width: 8px;
}

.paid-cell.pending i {
  background: #f87171;
}

.empty-row {
  color: var(--pay-muted);
  padding: 24px 30px;
}

.payment-management {
  margin-top: 64px;
}

.payment-method-grid {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 20px;
}

.payment-card,
.add-card {
  border: 1px solid var(--pay-border);
  border-radius: 8px;
  min-height: 276px;
  padding: 32px;
}

.payment-card {
  background: var(--pay-card);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-top,
.card-footer {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.card-top > span {
  background: #3a3939;
  border-radius: 2px;
  color: var(--pay-text);
  font-size: 1.25rem;
  font-style: italic;
  font-weight: 900;
  padding: 4px 8px;
}

.card-top button {
  background: transparent;
  border: 0;
  color: #9da4b5;
}

.payment-card p {
  color: #9da4b5;
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  margin-bottom: 8px;
}

.payment-card > div:nth-child(2) strong {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.55rem;
  letter-spacing: 0.08em;
}

.card-footer > div:last-child {
  text-align: right;
}

.add-card {
  align-items: center;
  background: transparent;
  border: 2px dashed var(--pay-border);
  color: #9da4b5;
  display: flex;
  flex-direction: column;
  font-weight: 900;
  gap: 16px;
  justify-content: center;
}

.add-card .material-symbols-outlined {
  font-size: 3rem;
}

.drawer-overlay {
  --pay-border: #414754;
  --pay-text: #e5e2e1;
  --pay-muted: #c1c6d7;
  --pay-accent: #f1b94b;
  --pay-accent-soft: #ffe2a3;
  background: rgba(5, 8, 13, 0.72);
  display: flex;
  inset: 0;
  justify-content: flex-end;
  position: fixed;
  z-index: 50;
}

.modal-overlay {
  --pay-border: #414754;
  --pay-text: #e5e2e1;
  --pay-muted: #c1c6d7;
  --pay-accent: #f1b94b;
  --pay-accent-soft: #ffe2a3;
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
  border: 1px solid var(--pay-border, #414754);
  border-radius: 10px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.42);
  color: var(--pay-text, #e5e2e1);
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
  color: var(--pay-muted, #c1c6d7);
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
  color: var(--pay-text, #e5e2e1);
  font-weight: 900;
  min-height: 42px;
}

.confirm-modal footer button:first-child {
  background: transparent;
  border: 1px solid var(--pay-border, #414754);
}

.confirm-modal footer button:last-child {
  background: rgba(248, 113, 113, 0.16);
  border: 1px solid rgba(248, 113, 113, 0.32);
  color: #fca5a5;
}

.payment-drawer {
  background: #1f1e1e;
  border-left: 1px solid var(--pay-border, #414754);
  box-shadow: -28px 0 70px rgba(0, 0, 0, 0.38);
  color: var(--pay-text, #e5e2e1);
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
.drawer-form label > span {
  color: var(--pay-accent-soft, #ffe2a3);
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
  color: var(--pay-text, #e5e2e1);
  display: inline-flex;
  height: 38px;
  justify-content: center;
  width: 38px;
}

.drawer-form {
  display: grid;
  gap: 16px;
}

.drawer-form label {
  display: grid;
  gap: 8px;
}

.drawer-form input {
  background: #101010;
  border: 1px solid var(--pay-border, #414754);
  border-radius: 8px;
  color: var(--pay-text, #e5e2e1);
  min-height: 44px;
  outline: 0;
  padding: 0 12px;
}

.drawer-message {
  border-radius: 8px;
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
  color: var(--pay-text, #e5e2e1);
  font-weight: 900;
  min-height: 44px;
}

.payment-drawer footer button:first-child {
  background: transparent;
  border: 1px solid var(--pay-border, #414754);
}

.payment-drawer footer button:last-child {
  background: var(--pay-accent, #f1b94b);
  color: #14100a;
}

.payment-drawer footer button:disabled {
  opacity: 0.55;
}

@media (max-width: 1100px) {
  .payments-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }

  .payment-method-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .payments-shell {
    display: block;
  }

  .payments-content {
    padding: 24px 16px 48px;
  }

  .transactions-table {
    overflow-x: auto;
  }

  .transaction-row {
    min-width: 930px;
  }
}
</style>




