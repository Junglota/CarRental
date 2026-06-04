<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'

type RentalStatus = 'Reserved' | 'Active' | 'Returned' | 'Cancelled'
type ApprovalStatus = 'No aplica' | 'Pendiente' | 'Aprobada' | 'Rechazada'
type RentalOrigin = 'Administracion' | 'App Web'

type Rental = {
  id: string
  employee: string
  vehicle: string
  client: string
  rentDate: string
  returnDate: string
  dailyAmount: string
  days: number
  comment: string
  status: RentalStatus
  origin: RentalOrigin
  approval: ApprovalStatus
}

const rentals: Rental[] = [
  {
    id: 'RN-88021',
    employee: 'Juan Perez',
    vehicle: 'BMW X5 2024',
    client: 'Marcos Valenzuela',
    rentDate: '2023-10-12',
    returnDate: '2023-10-19',
    dailyAmount: '$120.00',
    days: 7,
    comment: 'Entrega en sucursal principal.',
    status: 'Active',
    origin: 'Administracion',
    approval: 'No aplica',
  },
  {
    id: 'RN-88022',
    employee: 'Sofia Gomez',
    vehicle: 'Tesla Model Y',
    client: 'Elena Rodriguez',
    rentDate: '2023-10-15',
    returnDate: '2023-10-20',
    dailyAmount: '$150.00',
    days: 5,
    comment: 'Solicitud realizada desde portal web.',
    status: 'Reserved',
    origin: 'App Web',
    approval: 'Pendiente',
  },
  {
    id: 'RN-87910',
    employee: 'Roberto Diaz',
    vehicle: 'Toyota Land Cruiser',
    client: 'Carlos Mendez',
    rentDate: '2023-10-05',
    returnDate: '2023-10-10',
    dailyAmount: '$180.00',
    days: 5,
    comment: 'Cliente corporativo.',
    status: 'Returned',
    origin: 'App Web',
    approval: 'Aprobada',
  },
]

const totals = [
  { label: 'Total Rentas', value: '3', icon: 'receipt_long' },
  { label: 'Activas', value: '1', icon: 'key' },
  { label: 'Pendientes Web', value: '1', icon: 'approval' },
  { label: 'Devueltas', value: '1', icon: 'assignment_return' },
]

const employees = ['Juan Perez', 'Sofia Gomez', 'Roberto Diaz']
const vehicles = ['BMW X5 2024', 'Tesla Model Y', 'Toyota Land Cruiser', 'Audi A6 2023']
const clients = ['Marcos Valenzuela', 'Elena Rodriguez', 'Carlos Mendez', 'Sofia Lopez']

const isFormOpen = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const filters = reactive({
  client: '',
  dateFrom: '',
  dateTo: '',
  vehicle: '',
  status: '',
})
const form = reactive<Rental>({
  id: 'RN-88023',
  employee: 'Juan Perez',
  vehicle: 'BMW X5 2024',
  client: 'Marcos Valenzuela',
  rentDate: '2023-10-21',
  returnDate: '2023-10-24',
  dailyAmount: '$120.00',
  days: 3,
  comment: 'Notas adicionales sobre la renta.',
  status: 'Reserved',
  origin: 'App Web',
  approval: 'Pendiente',
})

function resetForm() {
  form.id = 'RN-88023'
  form.employee = 'Juan Perez'
  form.vehicle = 'BMW X5 2024'
  form.client = 'Marcos Valenzuela'
  form.rentDate = '2023-10-21'
  form.returnDate = '2023-10-24'
  form.dailyAmount = '$120.00'
  form.days = 3
  form.comment = 'Notas adicionales sobre la renta.'
  form.status = 'Reserved'
  form.origin = 'App Web'
  form.approval = 'Pendiente'
}

function openCreateForm() {
  formMode.value = 'create'
  resetForm()
  isFormOpen.value = true
}

function openEditForm(rental: Rental) {
  formMode.value = 'edit'
  Object.assign(form, rental)
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

const filteredRentals = computed(() =>
  rentals.filter((rental) => {
    const client = filters.client.toLowerCase().trim()
    const clientMatches = !client || rental.client.toLowerCase().includes(client)
    const vehicleMatches = !filters.vehicle || rental.vehicle === filters.vehicle
    const statusMatches = !filters.status || rental.status === filters.status
    const fromMatches = !filters.dateFrom || rental.rentDate >= filters.dateFrom
    const toMatches = !filters.dateTo || rental.rentDate <= filters.dateTo

    return clientMatches && vehicleMatches && statusMatches && fromMatches && toMatches
  }),
)

function clearFilters() {
  filters.client = ''
  filters.dateFrom = ''
  filters.dateTo = ''
  filters.vehicle = ''
  filters.status = ''
}

function exportRentalsPdf() {
  window.print()
}
</script>

<template>
  <AdminShell active-section="rentals" search-placeholder="Buscar flota o contrato..." title="Rentals & Returns">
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
          <span>Vehiculo</span>
          <select v-model="filters.vehicle">
            <option value="">Todos los vehiculos</option>
            <option v-for="vehicle in vehicles" :key="vehicle">{{ vehicle }}</option>
          </select>
        </label>

        <label>
          <span>Estado</span>
          <select v-model="filters.status">
            <option value="">Todos los estados</option>
            <option>Reserved</option>
            <option>Active</option>
            <option>Returned</option>
            <option>Cancelled</option>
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
            <strong>{{ rental.id }}</strong>
            <span>
              {{ rental.client }}
              <small>{{ rental.origin }}</small>
            </span>
            <span>{{ rental.vehicle }}</span>
            <span>
              {{ rental.rentDate }}
              <small>{{ rental.returnDate }}</small>
            </span>
            <span>
              {{ rental.dailyAmount }}
              <small>{{ rental.days }} dias</small>
            </span>
            <span
              class="approval-pill"
              :class="{ pending: rental.approval === 'Pendiente', rejected: rental.approval === 'Rechazada' }"
            >
              {{ rental.approval }}
            </span>
            <span
              class="status-pill"
              :class="{ returned: rental.status === 'Returned', reserved: rental.status === 'Reserved', cancelled: rental.status === 'Cancelled' }"
            >
              {{ rental.status }}
            </span>
            <span class="action-buttons">
              <button type="button" aria-label="Edit" @click="openEditForm(rental)">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" aria-label="More">
                <span class="material-symbols-outlined">more_vert</span>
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
              <button type="button" aria-label="Close" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>

            <label>
              <span>No. Renta</span>
              <input v-model="form.id" type="text" />
            </label>

            <label>
              <span>Empleado</span>
              <select v-model="form.employee">
                <option v-for="employee in employees" :key="employee">{{ employee }}</option>
              </select>
            </label>

            <label>
              <span>Vehiculo</span>
              <select v-model="form.vehicle">
                <option v-for="vehicle in vehicles" :key="vehicle">{{ vehicle }}</option>
              </select>
            </label>

            <label>
              <span>Cliente</span>
              <select v-model="form.client">
                <option v-for="client in clients" :key="client">{{ client }}</option>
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
                <input v-model="form.dailyAmount" type="text" />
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
                  <option>Administracion</option>
                  <option>App Web</option>
                </select>
              </label>

              <label>
                <span>Aprobacion</span>
                <select v-model="form.approval">
                  <option>No aplica</option>
                  <option>Pendiente</option>
                  <option>Aprobada</option>
                  <option>Rechazada</option>
                </select>
              </label>
            </div>

            <label>
              <span>Estado</span>
              <select v-model="form.status">
                <option>Reserved</option>
                <option>Active</option>
                <option>Returned</option>
                <option>Cancelled</option>
              </select>
            </label>

            <div class="approval-actions">
              <button type="button" @click="form.approval = 'Aprobada'">
                <span class="material-symbols-outlined">check_circle</span>
                Aprobar
              </button>
              <button type="button" @click="form.approval = 'Rechazada'">
                <span class="material-symbols-outlined">cancel</span>
                Rechazar
              </button>
            </div>

            <footer>
              <button type="button" @click="closeForm">Cancelar</button>
              <button type="button" @click="closeForm">Guardar Renta</button>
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
