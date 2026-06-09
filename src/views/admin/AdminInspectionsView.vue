<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'
import { getCurrentStaff, type AuthUser } from '../../services/api'
import { catalogCode, createResource, deleteResource, listResource, updateResource } from '../../services/adminCrud'

type RecordStatus = 'Pending' | 'Completed' | 'Cancelled'
type FuelLevel = 'Quarter' | 'Half' | 'ThreeQuarters' | 'Full'

type Vehicle = { id: number; description: string; brand?: { description: string }; vehicleModel?: { description: string } }
type Client = { id: number; name: string; identificationNumber: string }
type Empleado = { id: number; name: string; position: string }
type Rental = {
  id: number
  rentalNumber: string
  vehicleId: number
  clientId: number
  status: 'Reserved' | 'Active' | 'Returned' | 'Cancelled'
  vehicle?: Vehicle
  client?: Client
}

type Inspection = {
  id: number
  transactionNumber: string
  vehicleId: number
  clientId: number
  employeeId: number
  rentalId: number | null
  hasScratches: boolean
  fuelLevel: FuelLevel
  hasSpareTire: boolean
  hasJack: boolean
  hasGlassBreaks: boolean
  frontLeftTireOk: boolean
  frontRightTireOk: boolean
  rearLeftTireOk: boolean
  rearRightTireOk: boolean
  inspectionDate: string
  status: RecordStatus
  vehicle?: Vehicle
  client?: Client
  employee?: Empleado
  rental?: Rental
}

const inspections = ref<Inspection[]>([])
const vehicles = ref<Vehicle[]>([])
const clients = ref<Client[]>([])
const employees = ref<Empleado[]>([])
const rentals = ref<Rental[]>([])
const user = ref<AuthUser | null>(null)
const isFormOpen = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const message = ref('')

const filters = reactive({
  vehicleId: '',
  client: '',
  dateFrom: '',
  dateTo: '',
  employeeId: '',
  status: '',
})

const form = reactive<Inspection>({
  id: 0,
  transactionNumber: '',
  vehicleId: 0,
  clientId: 0,
  employeeId: 0,
  rentalId: null,
  hasScratches: false,
  fuelLevel: 'Full',
  hasSpareTire: true,
  hasJack: true,
  hasGlassBreaks: false,
  frontLeftTireOk: true,
  frontRightTireOk: true,
  rearLeftTireOk: true,
  rearRightTireOk: true,
  inspectionDate: new Date().toISOString().slice(0, 10),
  status: 'Pending',
})

const fuelLevels: Array<{ value: FuelLevel; label: string }> = [
  { value: 'Quarter', label: '1/4' },
  { value: 'Half', label: '1/2' },
  { value: 'ThreeQuarters', label: '3/4' },
  { value: 'Full', label: 'Lleno' },
]

const isEmpleadoUser = computed(() => user.value?.role === 'Employee')

const availableDevueltaRentals = computed(() =>
  rentals.value.filter((rental) => {
    const belongsToCurrentInspection = formMode.value === 'edit' && rental.id === form.rentalId
    const hasInspection = inspections.value.some((inspection) => inspection.rentalId === rental.id && inspection.id !== form.id)

    return rental.status === 'Returned' && (belongsToCurrentInspection || !hasInspection)
  }),
)

const selectedRental = computed(() => rentals.value.find((rental) => rental.id === Number(form.rentalId)) ?? null)
const selectedVehicleName = computed(() => vehicleName(selectedRental.value?.vehicle ?? vehicles.value.find((item) => item.id === form.vehicleId)))
const selectedClientName = computed(() => selectedRental.value?.client?.name ?? clients.value.find((item) => item.id === form.clientId)?.name ?? 'Cliente no asignado')
const selectedEmpleadoName = computed(() => employees.value.find((item) => item.id === form.employeeId)?.name ?? user.value?.fullName ?? 'Empleado no asignado')

const totals = computed(() => [
  { label: 'Total Inspecciones', value: String(inspections.value.length), icon: 'fact_check' },
  { label: 'Pendientes', value: String(inspections.value.filter((item) => item.status === 'Pending').length), icon: 'pending_actions' },
  { label: 'Completadas', value: String(inspections.value.filter((item) => item.status === 'Completed').length), icon: 'check_circle' },
  { label: 'Canceladas', value: String(inspections.value.filter((item) => item.status === 'Cancelled').length), icon: 'cancel' },
])

const filteredInspecciones = computed(() =>
  inspections.value.filter((inspection) => {
    const client = filters.client.toLowerCase().trim()
    const inspectionDate = inspection.inspectionDate.slice(0, 10)
    const clientMatches =
      !client ||
      inspection.client?.name.toLowerCase().includes(client) ||
      inspection.client?.identificationNumber.toLowerCase().includes(client) ||
      catalogCode('CLI', inspection.clientId).toLowerCase().includes(client)

    return (
      (!filters.vehicleId || inspection.vehicleId === Number(filters.vehicleId)) &&
      clientMatches &&
      (!filters.employeeId || inspection.employeeId === Number(filters.employeeId)) &&
      (!filters.status || inspection.status === filters.status) &&
      (!filters.dateFrom || inspectionDate >= filters.dateFrom) &&
      (!filters.dateTo || inspectionDate <= filters.dateTo)
    )
  }),
)

function vehicleName(vehicle?: Vehicle) {
  if (!vehicle) return 'Vehiculo no asignado'
  return [vehicle.brand?.description, vehicle.vehicleModel?.description, vehicle.description].filter(Boolean).join(' ')
}

function dateOnly(value: string) {
  return value.slice(0, 10)
}

async function loadData() {
  const currentUser = await getCurrentStaff()
  user.value = currentUser

  const employeeDataPromise = currentUser.role === 'Admin'
    ? listResource<Empleado>('/api/employees')
    : Promise.resolve([
        {
          id: currentUser.employeeId ?? 0,
          name: currentUser.fullName,
          position: 'Employee',
        },
      ])

  const [inspectionData, vehicleData, clientData, employeeData, rentalData] = await Promise.all([
    listResource<Inspection>('/api/inspections'),
    listResource<Vehicle>('/api/vehicles'),
    listResource<Client>('/api/clients'),
    employeeDataPromise,
    listResource<Rental>('/api/rentals'),
  ])

  inspections.value = inspectionData
  vehicles.value = vehicleData
  clients.value = clientData
  employees.value = employeeData
  rentals.value = rentalData
}

function resetForm() {
  form.id = 0
  form.transactionNumber = ''
  form.vehicleId = 0
  form.clientId = 0
  form.employeeId = isEmpleadoUser.value ? user.value?.employeeId ?? 0 : employees.value[0]?.id ?? 0
  form.rentalId = availableDevueltaRentals.value[0]?.id ?? null
  form.hasScratches = false
  form.fuelLevel = 'Full'
  form.hasSpareTire = true
  form.hasJack = true
  form.hasGlassBreaks = false
  form.frontLeftTireOk = true
  form.frontRightTireOk = true
  form.rearLeftTireOk = true
  form.rearRightTireOk = true
  form.inspectionDate = new Date().toISOString().slice(0, 10)
  form.status = 'Pending'
  applyRentalToForm()
}

function openCreateForm() {
  formMode.value = 'create'
  resetForm()
  isFormOpen.value = true
}

function openEditarForm(inspection: Inspection) {
  formMode.value = 'edit'
  Object.assign(form, {
    ...inspection,
    inspectionDate: dateOnly(inspection.inspectionDate),
    rentalId: inspection.rentalId ?? null,
  })
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

function applyRentalToForm() {
  const rental = selectedRental.value
  if (!rental) {
    form.vehicleId = 0
    form.clientId = 0
    return
  }

  form.vehicleId = rental.vehicleId
  form.clientId = rental.clientId
}

function payload() {
  return {
    id: form.id,
    transactionNumber: form.transactionNumber,
    vehicleId: Number(form.vehicleId),
    clientId: Number(form.clientId),
    employeeId: Number(form.employeeId),
    rentalId: form.rentalId ? Number(form.rentalId) : null,
    hasScratches: form.hasScratches,
    fuelLevel: form.fuelLevel,
    hasSpareTire: form.hasSpareTire,
    hasJack: form.hasJack,
    hasGlassBreaks: form.hasGlassBreaks,
    frontLeftTireOk: form.frontLeftTireOk,
    frontRightTireOk: form.frontRightTireOk,
    rearLeftTireOk: form.rearLeftTireOk,
    rearRightTireOk: form.rearRightTireOk,
    inspectionDate: form.inspectionDate,
    status: form.status,
  }
}

async function saveForm(status?: RecordStatus) {
  if (status) form.status = status
  applyRentalToForm()

  if (formMode.value === 'create') {
    await createResource('/api/inspections', payload())
    message.value = 'Inspeccion creada correctamente.'
  } else {
    await updateResource('/api/inspections', payload())
    message.value = 'Inspeccion actualizada correctamente.'
  }

  await loadData()
  closeForm()
}

async function removeInspection(inspection: Inspection) {
  await deleteResource('/api/inspections', inspection.id)
  message.value = 'Inspeccion eliminada correctamente.'
  await loadData()
}

function clearFilters() {
  filters.vehicleId = ''
  filters.client = ''
  filters.dateFrom = ''
  filters.dateTo = ''
  filters.employeeId = ''
  filters.status = ''
}

onMounted(loadData)
</script>

<template>
  <AdminShell active-section="inspections" search-placeholder="Buscar inspecciones..." title="Inspecciones">
    <div class="inspections-page">
      <section class="inspections-hero">
        <div>
          <p>Proceso de Inspeccion</p>
          <h1>Gestion y registro del estado del vehiculo previo a renta.</h1>
        </div>
        <div class="hero-actions">
          <button type="button">
            <span class="material-symbols-outlined">download</span>
            Exportar CSV
          </button>
          <button type="button" @click="openCreateForm">
            <span class="material-symbols-outlined">add</span>
            Nueva Inspeccion
          </button>
        </div>
      </section>

      <p v-if="message" class="inspections-message">{{ message }}</p>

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
          <span>Vehiculo</span>
          <select v-model="filters.vehicleId">
            <option value="">Todos los vehiculos</option>
            <option v-for="vehicle in vehicles" :key="vehicle.id" :value="vehicle.id">{{ vehicleName(vehicle) }}</option>
          </select>
        </label>

        <label>
          <span>Cliente</span>
          <input v-model="filters.client" type="search" placeholder="Buscar cliente..." />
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
          <span>Empleado</span>
          <select v-model="filters.employeeId">
            <option value="">Todos los empleados</option>
            <option v-for="employee in employees" :key="employee.id" :value="employee.id">{{ employee.name }}</option>
          </select>
        </label>

        <label>
          <span>Estado</span>
          <select v-model="filters.status">
            <option value="">Todos los estados</option>
            <option value="Pending">Pendiente</option>
            <option value="Completed">Completada</option>
            <option value="Cancelled">Cancelada</option>
          </select>
        </label>

        <template #actions>
          <button class="filter-primary" type="button">
            <span class="material-symbols-outlined">filter_list</span>
            Filtrar
          </button>
          <button class="filter-secondary" type="button" @click="clearFilters">Limpiar</button>
        </template>
      </AdminFilterPanel>

      <section class="inspection-card">
        <header>
          <h2>Inspecciones Recientes</h2>
        </header>

        <div class="inspection-table">
          <div class="inspection-row inspection-head">
            <span>Identificador</span>
            <span>Vehiculo</span>
            <span>Cliente</span>
            <span>Fecha</span>
            <span>Empleado</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>

          <div v-for="inspection in filteredInspecciones" :key="inspection.id" class="inspection-row">
            <strong>#{{ inspection.transactionNumber }}</strong>
            <span>{{ vehicleName(inspection.vehicle) }}</span>
            <span>
              {{ inspection.client?.name }}
              <small>{{ catalogCode('CLI', inspection.clientId) }}</small>
            </span>
            <span>{{ dateOnly(inspection.inspectionDate) }}</span>
            <span>{{ inspection.employee?.name }}</span>
            <span
              class="status-pill"
              :class="{ pending: inspection.status === 'Pending', cancelled: inspection.status === 'Cancelled' }"
            >
              {{ inspection.status === 'Pending' ? 'Pendiente' : inspection.status === 'Completed' ? 'Completada' : 'Cancelada' }}
            </span>
            <span class="action-buttons">
              <button type="button" aria-label="Editar" @click="openEditarForm(inspection)">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" aria-label="Eliminar" @click="removeInspection(inspection)">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </span>
          </div>
        </div>

        <footer class="inspection-footer">
          <span>Mostrando {{ filteredInspecciones.length }} de {{ inspections.length }} inspecciones</span>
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
              <h2>{{ formMode === 'create' ? 'Nueva Inspeccion' : 'Editar Inspeccion' }}</h2>
              <button type="button" aria-label="Cerrar" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>

            <section class="form-section">
              <h3>Datos Generales</h3>
              <label>
                <span>Renta Asociada</span>
                <select v-model.number="form.rentalId" @change="applyRentalToForm">
                  <option :value="null" disabled>Seleccione una renta retornada</option>
                  <option v-for="rental in availableDevueltaRentals" :key="rental.id" :value="rental.id">
                    {{ rental.rentalNumber }} - {{ vehicleName(rental.vehicle) }}
                  </option>
                </select>
              </label>

              <label>
                <span>Fecha</span>
                <input v-model="form.inspectionDate" type="date" />
              </label>

              <label>
                <span>Vehiculo</span>
                <input :value="selectedVehicleName" disabled type="text" />
              </label>

              <label>
                <span>Cliente</span>
                <input :value="selectedClientName" disabled type="text" />
              </label>
            </section>

            <section class="form-section">
              <h3>Verificacion Tecnica</h3>
              <div class="check-grid">
                <label><input v-model="form.hasScratches" type="checkbox" /> Tiene Ralladuras</label>
                <label><input v-model="form.hasSpareTire" type="checkbox" /> Tiene Goma Repuesta</label>
                <label><input v-model="form.hasJack" type="checkbox" /> Tiene Gato</label>
                <label><input v-model="form.hasGlassBreaks" type="checkbox" /> Tiene Roturas Cristal</label>
              </div>

              <label>
                <span>Cantidad Combustible</span>
                <select v-model="form.fuelLevel">
                  <option v-for="fuel in fuelLevels" :key="fuel.value" :value="fuel.value">{{ fuel.label }}</option>
                </select>
              </label>

              <div class="tires-box">
                <span>Estado de Gomas</span>
                <label><input v-model="form.frontLeftTireOk" type="checkbox" /> Frontal Izquierda</label>
                <label><input v-model="form.frontRightTireOk" type="checkbox" /> Frontal Derecha</label>
                <label><input v-model="form.rearLeftTireOk" type="checkbox" /> Trasera Izquierda</label>
                <label><input v-model="form.rearRightTireOk" type="checkbox" /> Trasera Derecha</label>
              </div>
            </section>

            <section class="form-section">
              <h3>Gestion Administrativa</h3>
              <label>
                <span>Empleado Inspeccion</span>
                <input v-if="isEmpleadoUser" :value="selectedEmpleadoName" disabled type="text" />
                <select v-else v-model.number="form.employeeId">
                  <option v-for="employee in employees" :key="employee.id" :value="employee.id">{{ employee.name }}</option>
                </select>
              </label>

              <label>
                <span>Estado</span>
                <select v-model="form.status">
                  <option value="Pending">Pendiente</option>
                  <option value="Completed">Completada</option>
                  <option value="Cancelled">Cancelada</option>
                </select>
              </label>
            </section>

            <footer>
              <button type="button" @click="saveForm('Pending')">Borrador</button>
              <button type="button" @click="saveForm('Completed')">Finalizar Inspeccion</button>
            </footer>
          </aside>
        </div>
      </Teleport>
    </div>
  </AdminShell>
</template>

<style scoped>
.inspections-page {
  padding: 34px 28px 54px;
}

.inspections-hero {
  align-items: end;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  margin-bottom: 24px;
}

.inspections-hero p {
  color: #f1b94b;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.12em;
  margin: 0 0 10px;
  text-transform: uppercase;
}

.inspections-hero h1 {
  font-size: clamp(2rem, 4vw, 3.25rem);
  letter-spacing: 0;
  line-height: 1;
  margin: 0;
  max-width: 760px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: flex-end;
}

.hero-actions button,
.inspection-footer button,
.form-card button {
  align-items: center;
  border: 0;
  border-radius: 8px;
  display: inline-flex;
  font-weight: 900;
  gap: 8px;
  justify-content: center;
}

.hero-actions button {
  background: transparent;
  border: 1px solid #2b3240;
  color: #dfe5ef;
  min-height: 46px;
  padding: 0 16px;
}

.hero-actions button:last-child {
  background: #f1b94b;
  color: #15110a;
}

.inspections-message {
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
.inspection-card,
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

.inspection-card {
  overflow: hidden;
}

.inspection-card > header {
  border-bottom: 1px solid #252c39;
  padding: 20px;
}

.inspection-card h2 {
  margin: 0;
}

.inspection-table {
  overflow-x: auto;
}

.inspection-row {
  align-items: center;
  border-bottom: 1px solid #252c39;
  color: #c7cfdd;
  display: grid;
  gap: 16px;
  grid-template-columns: 150px 180px minmax(180px, 1fr) 120px 150px 120px 110px;
  min-height: 76px;
  padding: 0 20px;
}

.inspection-head {
  color: #7f8a9e;
  font-size: 0.74rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  min-height: 48px;
  text-transform: uppercase;
}

.inspection-row small {
  color: #8f9aad;
  display: block;
  margin-top: 3px;
}

.status-pill {
  background: rgba(74, 222, 128, 0.12);
  border-radius: 999px;
  color: #74f0a0;
  font-size: 0.75rem;
  font-weight: 900;
  padding: 6px 10px;
  text-align: center;
}

.status-pill.pending {
  background: rgba(251, 191, 36, 0.12);
  color: #fbbf24;
}

.status-pill.cancelled {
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

.inspection-footer {
  align-items: center;
  color: #8f9aad;
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
}

.inspection-footer div {
  display: flex;
  gap: 10px;
}

.inspection-footer button,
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

.form-card h2,
.form-section h3 {
  margin: 0;
}

.form-section {
  border-top: 1px solid #252c39;
  display: grid;
  gap: 14px;
  padding-top: 18px;
}

.form-section label,
.tires-box {
  display: grid;
  gap: 8px;
}

.form-section label > span,
.tires-box > span {
  color: #f1b94b;
  font-size: 0.74rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.form-section input[type='text'],
.form-section input[type='date'],
.form-section select {
  background: #0f1117;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #f4f6fb;
  min-height: 44px;
  outline: 0;
  padding: 0 12px;
}

.form-grid {
  display: grid;
  gap: 14px;
  grid-template-columns: 1fr 1fr;
}

.check-grid,
.tires-box {
  background: #0f1117;
  border: 1px solid #2b3240;
  border-radius: 8px;
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
  padding: 14px;
}

.check-grid label,
.tires-box label {
  align-items: center;
  color: #c7cfdd;
  display: flex;
  gap: 8px;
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
  .inspections-page {
    padding: 24px 16px 44px;
  }

  .inspections-hero,
  .hero-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .summary-grid,
  .form-grid,
  .check-grid,
  .tires-box {
    grid-template-columns: 1fr;
  }

  .inspection-row {
    min-width: 980px;
  }
}
</style>






