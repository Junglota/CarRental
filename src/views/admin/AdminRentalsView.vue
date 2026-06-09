<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'
import { createResource, deleteResource, listResource, updateResource } from '../../services/adminCrud'

type RentalEstado = 'Reserved' | 'Active' | 'Returned' | 'Cancelled'
type ApprovalEstado = 'NoAplica' | 'Pendiente' | 'Aprobada' | 'Rechazada'
type RentalOrigin = 'Administracion' | 'AppWeb'
type PaymentEstado = 'Pending' | 'Paid' | 'Failed' | 'Refunded'
type VisualRentalEstado = RentalEstado | 'PaymentPending'

type Empleado = { id: number; name: string }
type Client = { id: number; name: string; identificationNumber: string }
type Vehicle = { id: number; description: string; dailyRate: number; brand?: { description: string }; vehicleModel?: { description: string } }
type Payment = { id: number; amount: number; status: PaymentEstado }

type Rental = {
  id: number
  rentalNumber: string
  employeeId: number
  vehicleId: number
  clientId: number
  rentDate: string
  returnDate: string
  dailyAmount: number
  days: number
  comment: string
  status: RentalEstado
  origin: RentalOrigin
  approval: ApprovalEstado
  payments?: Payment[]
  employee?: Empleado
  vehicle?: Vehicle
  client?: Client
}

const rentals = ref<Rental[]>([])
const employees = ref<Empleado[]>([])
const vehicles = ref<Vehicle[]>([])
const clients = ref<Client[]>([])
const isFormOpen = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const message = ref('')

const filters = reactive({
  client: '',
  dateFrom: '',
  dateTo: '',
  vehicleId: '',
  status: '',
})

const form = reactive<Rental>({
  id: 0,
  rentalNumber: '',
  employeeId: 0,
  vehicleId: 0,
  clientId: 0,
  rentDate: new Date().toISOString().slice(0, 10),
  returnDate: new Date().toISOString().slice(0, 10),
  dailyAmount: 0,
  days: 1,
  comment: '',
  status: 'Reserved',
  origin: 'Administracion',
  approval: 'NoAplica',
})

const totals = computed(() => [
  { label: 'Total Rentas', value: String(rentals.value.length), icon: 'receipt_long' },
  { label: 'Activas', value: String(rentals.value.filter((item) => item.status === 'Active').length), icon: 'key' },
  { label: 'Pendientes Web', value: String(rentals.value.filter((item) => item.origin === 'AppWeb' && item.approval === 'Pendiente').length), icon: 'approval' },
  { label: 'Devueltas', value: String(rentals.value.filter((item) => item.status === 'Returned').length), icon: 'assignment_return' },
])

const filteredRentals = computed(() =>
  rentals.value.filter((rental) => {
    const client = filters.client.toLowerCase().trim()
    const rentDate = rental.rentDate.slice(0, 10)
    const clientMatches =
      !client ||
      rental.client?.name.toLowerCase().includes(client) ||
      rental.client?.identificationNumber.toLowerCase().includes(client) ||
      rental.rentalNumber.toLowerCase().includes(client)

    return (
      clientMatches &&
      (!filters.vehicleId || rental.vehicleId === Number(filters.vehicleId)) &&
      (!filters.status || visualEstadoKey(rental) === filters.status) &&
      (!filters.dateFrom || rentDate >= filters.dateFrom) &&
      (!filters.dateTo || rentDate <= filters.dateTo)
    )
  }),
)

function isRentalPaid(rental: Rental) {
  return rental.payments?.some((payment) => payment.status === 'Paid') ?? false
}

function visualEstadoKey(rental: Rental): VisualRentalEstado {
  if (rental.status === 'Reserved' && rental.approval === 'Aprobada' && !isRentalPaid(rental)) {
    return 'PaymentPending'
  }

  return rental.status
}

function visualEstadoLabel(rental: Rental) {
  const status = visualEstadoKey(rental)
  const labels: Record<VisualRentalEstado, string> = {
    Reserved: 'Reservada',
    Active: 'Activa',
    Returned: 'Devuelta',
    Cancelled: 'Cancelada',
    PaymentPending: 'Pendiente de pago',
  }

  return labels[status]
}

function visualEstadoClass(rental: Rental) {
  const status = visualEstadoKey(rental)

  return {
    returned: status === 'Returned',
    reserved: status === 'Reserved',
    cancelled: status === 'Cancelled',
    paymentPending: status === 'PaymentPending',
  }
}

function vehicleName(vehicle?: Vehicle) {
  if (!vehicle) return 'Vehiculo no asignado'
  const description = vehicle.description?.trim()
  const brand = vehicle.brand?.description?.trim()
  const model = vehicle.vehicleModel?.description?.trim()
  const lowerDescription = description?.toLowerCase() ?? ''

  if (description && ((brand && lowerDescription.includes(brand.toLowerCase())) || (model && lowerDescription.includes(model.toLowerCase())))) {
    return description
  }

  return [brand, model, description].filter(Boolean).join(' ')
}

function dateOnly(value: string) {
  return value.slice(0, 10)
}

function currency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

function originLabel(origin: RentalOrigin) {
  return origin === 'AppWeb' ? 'App Web' : 'Administracion'
}

function approvalLabel(approval: ApprovalEstado) {
  return approval === 'NoAplica' ? 'No aplica' : approval
}

async function loadData() {
  const [rentalData, employeeData, vehicleData, clientData] = await Promise.all([
    listResource<Rental>('/api/rentals'),
    listResource<Empleado>('/api/employees'),
    listResource<Vehicle>('/api/vehicles'),
    listResource<Client>('/api/clients'),
  ])

  rentals.value = rentalData
  employees.value = employeeData
  vehicles.value = vehicleData
  clients.value = clientData
}

function resetForm() {
  const firstVehicle = vehicles.value[0]
  form.id = 0
  form.rentalNumber = `RN-${Date.now().toString().slice(-5)}`
  form.employeeId = employees.value[0]?.id ?? 0
  form.vehicleId = firstVehicle?.id ?? 0
  form.clientId = clients.value[0]?.id ?? 0
  form.rentDate = new Date().toISOString().slice(0, 10)
  form.returnDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  form.dailyAmount = firstVehicle?.dailyRate ?? 0
  form.days = 1
  form.comment = ''
  form.status = 'Reserved'
  form.origin = 'Administracion'
  form.approval = 'NoAplica'
}

function openCreateForm() {
  formMode.value = 'create'
  resetForm()
  isFormOpen.value = true
}

function openEditForm(rental: Rental) {
  formMode.value = 'edit'
  Object.assign(form, {
    ...rental,
    rentDate: dateOnly(rental.rentDate),
    returnDate: dateOnly(rental.returnDate),
    comment: rental.comment ?? '',
  })
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

function updateAmountFromVehicle() {
  const vehicle = vehicles.value.find((item) => item.id === Number(form.vehicleId))
  if (vehicle) form.dailyAmount = vehicle.dailyRate
}

function payload() {
  return {
    id: form.id,
    rentalNumber: form.rentalNumber,
    employeeId: Number(form.employeeId),
    vehicleId: Number(form.vehicleId),
    clientId: Number(form.clientId),
    rentDate: form.rentDate,
    returnDate: form.returnDate,
    dailyAmount: Number(form.dailyAmount),
    days: Number(form.days),
    comment: form.comment,
    status: form.status,
    origin: form.origin,
    approval: form.approval,
  }
}

async function saveForm() {
  if (formMode.value === 'create') {
    await createResource('/api/rentals', payload())
    message.value = 'Renta creada correctamente.'
  } else {
    await updateResource('/api/rentals', payload())
    message.value = 'Renta actualizada correctamente.'
  }

  await loadData()
  closeForm()
}

async function approveRental() {
  form.approval = 'Aprobada'
  form.status = 'Reserved'
  if (formMode.value === 'edit' && form.id) {
    await createResource(`/api/rentals/${form.id}/approve`, {})
    message.value = 'Renta aprobada correctamente.'
    await loadData()
    closeForm()
  }
}

async function rejectRental() {
  form.approval = 'Rechazada'
  form.status = 'Cancelled'
  if (formMode.value === 'edit' && form.id) {
    await createResource(`/api/rentals/${form.id}/reject`, {})
    message.value = 'Renta rechazada correctamente.'
    await loadData()
    closeForm()
  }
}

async function removeRental(rental: Rental) {
  await deleteResource('/api/rentals', rental.id)
  message.value = 'Renta eliminada correctamente.'
  await loadData()
}

function clearFilters() {
  filters.client = ''
  filters.dateFrom = ''
  filters.dateTo = ''
  filters.vehicleId = ''
  filters.status = ''
}

function exportRentalsPdf() {
  window.print()
}

onMounted(loadData)
</script>

<template>
  <AdminShell active-section="rentals" search-placeholder="Buscar flota o contrato..." title="Rentas y devoluciones">
    <div class="rentals-page">
      <section class="rentals-hero">
        <div>
          <p>Rentas y Devoluciones</p>
          <h1>Gestion de contratos de alquiler y retornos de vehiculos.</h1>
        </div>
        <button type="button" @click="openCreateForm">
          <span class="material-symbols-outlined">add</span>
          Nueva Renta
        </button>
      </section>

      <p v-if="message" class="rentals-message">{{ message }}</p>

      <section class="summary-grid">
        <article v-for="total in totals" :key="total.label">
          <span class="material-symbols-outlined">{{ total.icon }}</span>
          <div>
            <p>{{ total.label }}</p>
            <strong>{{ total.value }}</strong>
          </div>
        </article>
      </section>

      <AdminFilterPanel>
        <label>
          <span>Cliente</span>
          <input v-model="filters.client" type="search" placeholder="Buscar cliente, documento o renta..." />
        </label>

        <label>
          <span>Fecha Desde</span>
          <input v-model="filters.dateFrom" type="date" />
        </label>

        <label>
          <span>Fecha Hasta</span>
          <input v-model="filters.dateTo" type="date" />
        </label>

        <label>
          <span>Vehiculo</span>
          <select v-model="filters.vehicleId">
            <option value="">Todos los vehiculos</option>
            <option v-for="vehicle in vehicles" :key="vehicle.id" :value="vehicle.id">{{ vehicleName(vehicle) }}</option>
          </select>
        </label>

        <label>
          <span>Estado</span>
          <select v-model="filters.status">
            <option value="">Todos los estados</option>
            <option value="Reserved">Reservada</option>
            <option value="PaymentPending">Pendiente de pago</option>
            <option value="Active">Activa</option>
            <option value="Returned">Devuelta</option>
            <option value="Cancelled">Cancelada</option>
          </select>
        </label>

        <template #actions>
          <button class="filter-primary" type="button">
            <span class="material-symbols-outlined">filter_list</span>
            Filtrar
          </button>
          <button class="filter-secondary" type="button" @click="clearFilters">Limpiar</button>
          <button class="filter-export" type="button" @click="exportRentalsPdf">
            <span class="material-symbols-outlined">picture_as_pdf</span>
            Exportar PDF
          </button>
        </template>
      </AdminFilterPanel>

      <section class="rentals-card">
        <div class="rentals-table">
          <div class="rental-row rental-head">
            <span>No. Renta</span>
            <span>Cliente</span>
            <span>Vehiculo</span>
            <span>Renta / Devolucion</span>
            <span>Monto / Dias</span>
            <span>Aprobacion</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>

          <div v-for="rental in filteredRentals" :key="rental.id" class="rental-row">
            <strong>{{ rental.rentalNumber }}</strong>
            <span>
              {{ rental.client?.name }}
              <small>{{ originLabel(rental.origin) }}</small>
            </span>
            <span>{{ vehicleName(rental.vehicle) }}</span>
            <span>
              {{ dateOnly(rental.rentDate) }}
              <small>{{ dateOnly(rental.returnDate) }}</small>
            </span>
            <span>
              {{ currency(rental.dailyAmount) }}
              <small>{{ rental.days }} dias</small>
            </span>
            <span
              class="approval-pill"
              :class="{ pending: rental.approval === 'Pendiente', rejected: rental.approval === 'Rechazada' }"
            >
              {{ approvalLabel(rental.approval) }}
            </span>
            <span
              class="status-pill"
              :class="visualEstadoClass(rental)"
            >
              {{ visualEstadoLabel(rental) }}
            </span>
            <span class="action-buttons">
              <button type="button" aria-label="Editar" @click="openEditForm(rental)">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" aria-label="Eliminar" @click="removeRental(rental)">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </span>
          </div>
        </div>

        <footer class="rentals-footer">
          <span>Mostrando {{ filteredRentals.length }} de {{ rentals.length }} rentas</span>
          <div>
            <button type="button">Anterior</button>
            <button type="button">Siguiente</button>
          </div>
        </footer>
      </section>

      <Teleport to="body">
        <div v-if="isFormOpen" class="drawer-overlay" @click.self="closeForm">
          <aside class="form-card" aria-modal="true" role="dialog">
            <header>
              <h2>{{ formMode === 'create' ? 'Nueva Renta' : 'Editar Renta' }}</h2>
              <button type="button" aria-label="Cerrar" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>

            <label>
              <span>No. Renta</span>
              <input v-model="form.rentalNumber" type="text" />
            </label>

            <label>
              <span>Empleado</span>
              <select v-model.number="form.employeeId">
                <option v-for="employee in employees" :key="employee.id" :value="employee.id">{{ employee.name }}</option>
              </select>
            </label>

            <label>
              <span>Vehiculo</span>
              <select v-model.number="form.vehicleId" @change="updateAmountFromVehicle">
                <option v-for="vehicle in vehicles" :key="vehicle.id" :value="vehicle.id">{{ vehicleName(vehicle) }}</option>
              </select>
            </label>

            <label>
              <span>Cliente</span>
              <select v-model.number="form.clientId">
                <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
              </select>
            </label>

            <div class="form-grid">
              <label>
                <span>Fecha Renta</span>
                <input v-model="form.rentDate" type="date" />
              </label>

              <label>
                <span>Fecha Devolucion</span>
                <input v-model="form.returnDate" type="date" />
              </label>
            </div>

            <div class="form-grid">
              <label>
                <span>Monto x Dia</span>
                <input v-model.number="form.dailyAmount" min="0" step="0.01" type="number" />
              </label>

              <label>
                <span>Cantidad de dias</span>
                <input v-model.number="form.days" min="1" type="number" />
              </label>
            </div>

            <label>
              <span>Comentario</span>
              <textarea v-model="form.comment"></textarea>
            </label>

            <div class="form-grid">
              <label>
                <span>Origen</span>
                <select v-model="form.origin">
                  <option value="Administracion">Administracion</option>
                  <option value="AppWeb">App Web</option>
                </select>
              </label>

              <label>
                <span>Aprobacion</span>
                <select v-model="form.approval">
                  <option value="NoAplica">No aplica</option>
                  <option>Pendiente</option>
                  <option>Aprobada</option>
                  <option>Rechazada</option>
                </select>
              </label>
            </div>

            <label>
              <span>Estado</span>
              <select v-model="form.status">
                <option value="Reserved">Reservada</option>
                <option value="Active">Activa</option>
                <option value="Returned">Devuelta</option>
                <option value="Cancelled">Cancelada</option>
              </select>
            </label>

            <div class="approval-actions">
              <button type="button" @click="approveRental">
                <span class="material-symbols-outlined">check_circle</span>
                Aprobar
              </button>
              <button type="button" @click="rejectRental">
                <span class="material-symbols-outlined">cancel</span>
                Rechazar
              </button>
            </div>

            <footer>
              <button type="button" @click="closeForm">Cancelarar</button>
              <button type="button" @click="saveForm">Guardar Renta</button>
            </footer>
          </aside>
        </div>
      </Teleport>
    </div>
  </AdminShell>
</template>

<style scoped>
.rentals-page {
  padding: 34px 28px 54px;
}

.rentals-hero {
  align-items: end;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  margin-bottom: 24px;
}

.rentals-hero p {
  color: #f1b94b;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.12em;
  margin: 0 0 10px;
  text-transform: uppercase;
}

.rentals-hero h1 {
  font-size: clamp(2rem, 4vw, 3.25rem);
  letter-spacing: 0;
  line-height: 1;
  margin: 0;
  max-width: 780px;
}

.rentals-hero button,
.rentals-footer button,
.form-card button {
  align-items: center;
  border: 0;
  border-radius: 8px;
  display: inline-flex;
  font-weight: 900;
  gap: 8px;
  justify-content: center;
}

.rentals-hero button {
  background: #f1b94b;
  color: #15110a;
  min-height: 46px;
  padding: 0 18px;
}

.rentals-message {
  background: rgba(74, 222, 128, 0.12);
  border: 1px solid rgba(74, 222, 128, 0.25);
  border-radius: 8px;
  color: #74f0a0;
  font-weight: 800;
  margin: 0 0 18px;
  padding: 12px 14px;
}

.summary-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 22px;
}

.summary-grid article,
.rentals-card,
.form-card {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 10px;
}

.summary-grid article {
  align-items: center;
  display: flex;
  gap: 14px;
  min-height: 104px;
  padding: 20px;
}

.summary-grid article > .material-symbols-outlined {
  align-items: center;
  background: rgba(241, 185, 75, 0.12);
  border-radius: 10px;
  color: #f1b94b;
  display: inline-flex;
  height: 44px;
  justify-content: center;
  width: 44px;
}

.summary-grid p {
  color: #8f9aad;
  margin: 0 0 4px;
}

.summary-grid strong {
  font-size: 1.85rem;
  line-height: 1;
}

.rentals-card {
  overflow: hidden;
}

.rentals-table {
  overflow-x: auto;
}

.rental-row {
  align-items: center;
  border-bottom: 1px solid #252c39;
  color: #c7cfdd;
  display: grid;
  gap: 16px;
  grid-template-columns: 130px minmax(190px, 1fr) minmax(170px, 1fr) 150px 120px 130px 110px 100px;
  min-height: 82px;
  padding: 0 20px;
}

.rental-head {
  color: #7f8a9e;
  font-size: 0.74rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  min-height: 48px;
  text-transform: uppercase;
}

.rental-row small {
  color: #8f9aad;
  display: block;
  margin-top: 4px;
}

.status-pill,
.approval-pill {
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 900;
  padding: 6px 10px;
  text-align: center;
}

.status-pill {
  background: rgba(74, 222, 128, 0.12);
  color: #74f0a0;
}

.status-pill.reserved,
.approval-pill.pending {
  background: rgba(251, 191, 36, 0.12);
  color: #fbbf24;
}

.status-pill.paymentPending {
  background: rgba(241, 185, 75, 0.16);
  color: #ffe2a3;
}

.status-pill.returned,
.approval-pill {
  background: rgba(96, 165, 250, 0.14);
  color: #bfdbfe;
}

.status-pill.cancelled,
.approval-pill.rejected {
  background: rgba(248, 113, 113, 0.12);
  color: #fca5a5;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-buttons button,
.form-card header button {
  background: #202633;
  border: 0;
  border-radius: 8px;
  color: #dfe5ef;
  height: 36px;
  width: 36px;
}

.rentals-footer {
  align-items: center;
  color: #8f9aad;
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
}

.rentals-footer div {
  display: flex;
  gap: 10px;
}

.rentals-footer button,
.form-card footer button:first-child {
  background: transparent;
  border: 1px solid #2b3240;
  color: #dfe5ef;
  min-height: 38px;
  padding: 0 14px;
}

.drawer-overlay {
  background: rgba(5, 8, 13, 0.72);
  display: flex;
  inset: 0;
  justify-content: flex-end;
  position: fixed;
  z-index: 50;
}

.form-card {
  border-radius: 0;
  box-shadow: -28px 0 70px rgba(0, 0, 0, 0.38);
  display: grid;
  gap: 18px;
  max-width: min(560px, 100vw);
  overflow-y: auto;
  padding: 28px;
  width: 560px;
}

.form-card header {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.form-card h2 {
  margin: 0;
}

.form-card label {
  display: grid;
  gap: 8px;
}

.form-card label > span {
  color: #f1b94b;
  font-size: 0.74rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.form-card input,
.form-card select,
.form-card textarea {
  background: #0f1117;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #f4f6fb;
  min-height: 44px;
  outline: 0;
  padding: 0 12px;
}

.form-card textarea {
  min-height: 94px;
  padding-block: 12px;
  resize: vertical;
}

.form-grid {
  display: grid;
  gap: 14px;
  grid-template-columns: 1fr 1fr;
}

.approval-actions {
  display: grid;
  gap: 10px;
  grid-template-columns: 1fr 1fr;
}

.approval-actions button:first-child {
  background: rgba(22, 163, 74, 0.2);
  border: 1px solid rgba(74, 222, 128, 0.35);
  color: #74f0a0;
  min-height: 42px;
}

.approval-actions button:last-child {
  background: rgba(239, 68, 68, 0.16);
  border: 1px solid rgba(248, 113, 113, 0.32);
  color: #fca5a5;
  min-height: 42px;
}

.form-card footer {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
}

.form-card footer button:last-child {
  background: #f1b94b;
  color: #15110a;
  min-height: 40px;
}

@media (max-width: 1180px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .rentals-page {
    padding: 24px 16px 44px;
  }

  .rentals-hero,
  .form-grid {
    align-items: stretch;
    flex-direction: column;
    grid-template-columns: 1fr;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .rental-row {
    min-width: 1160px;
  }
}
</style>




