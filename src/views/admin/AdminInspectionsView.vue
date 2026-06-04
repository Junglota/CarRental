<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'

type InspectionStatus = 'Pending' | 'Completed' | 'Cancelled'

type Inspection = {
  id: string
  vehicle: string
  clientId: string
  client: string
  scratches: boolean
  fuel: '1/4' | '1/2' | '3/4' | 'Lleno'
  spareTire: boolean
  jack: boolean
  glassBreaks: boolean
  tires: {
    frontLeft: boolean
    frontRight: boolean
    rearLeft: boolean
    rearRight: boolean
  }
  date: string
  employee: string
  status: InspectionStatus
}

const inspections: Inspection[] = [
  {
    id: 'TRX-8829',
    vehicle: 'Tesla Model 3',
    clientId: 'CL-0042',
    client: 'Carlos Guerrero',
    scratches: false,
    fuel: 'Lleno',
    spareTire: true,
    jack: true,
    glassBreaks: false,
    tires: { frontLeft: true, frontRight: true, rearLeft: true, rearRight: true },
    date: '2023-10-12',
    employee: 'Sofia Gomez',
    status: 'Completed',
  },
  {
    id: 'TRX-8830',
    vehicle: 'Audi A4',
    clientId: 'CL-0056',
    client: 'Maria Sanchez',
    scratches: true,
    fuel: '3/4',
    spareTire: true,
    jack: true,
    glassBreaks: false,
    tires: { frontLeft: true, frontRight: true, rearLeft: true, rearRight: false },
    date: '2023-10-14',
    employee: 'Roberto Diaz',
    status: 'Pending',
  },
  {
    id: 'TRX-8831',
    vehicle: 'BMW X5',
    clientId: 'CL-0061',
    client: 'Pedro Sanchez',
    scratches: false,
    fuel: '1/2',
    spareTire: false,
    jack: true,
    glassBreaks: true,
    tires: { frontLeft: true, frontRight: false, rearLeft: true, rearRight: true },
    date: '2023-10-14',
    employee: 'Sofia Gomez',
    status: 'Cancelled',
  },
]

const totals = [
  { label: 'Total Inspecciones', value: '3', icon: 'fact_check' },
  { label: 'Pendientes', value: '1', icon: 'pending_actions' },
  { label: 'Completadas', value: '1', icon: 'check_circle' },
  { label: 'Canceladas', value: '1', icon: 'cancel' },
]

const isFormOpen = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const filters = reactive({
  vehicle: '',
  client: '',
  dateFrom: '',
  dateTo: '',
  employee: '',
  status: '',
})
const form = reactive<Inspection>({
  id: 'TRX-8832',
  vehicle: 'Honda Civic',
  clientId: 'CL-0070',
  client: 'Ana Martinez',
  scratches: false,
  fuel: 'Lleno',
  spareTire: true,
  jack: true,
  glassBreaks: false,
  tires: { frontLeft: true, frontRight: true, rearLeft: true, rearRight: true },
  date: '2023-10-15',
  employee: 'Roberto Diaz',
  status: 'Pending',
})

const vehicles = ['Tesla Model 3', 'Audi A4', 'BMW X5', 'Honda Civic']
const clients = [
  { id: 'CL-0042', name: 'Carlos Guerrero' },
  { id: 'CL-0056', name: 'Maria Sanchez' },
  { id: 'CL-0061', name: 'Pedro Sanchez' },
  { id: 'CL-0070', name: 'Ana Martinez' },
]
const employees = ['Sofia Gomez', 'Roberto Diaz', 'Admin User']

function resetForm() {
  form.id = 'TRX-8832'
  form.vehicle = 'Honda Civic'
  form.clientId = 'CL-0070'
  form.client = 'Ana Martinez'
  form.scratches = false
  form.fuel = 'Lleno'
  form.spareTire = true
  form.jack = true
  form.glassBreaks = false
  form.tires = { frontLeft: true, frontRight: true, rearLeft: true, rearRight: true }
  form.date = '2023-10-15'
  form.employee = 'Roberto Diaz'
  form.status = 'Pending'
}

function openCreateForm() {
  formMode.value = 'create'
  resetForm()
  isFormOpen.value = true
}

function openEditForm(inspection: Inspection) {
  formMode.value = 'edit'
  form.id = inspection.id
  form.vehicle = inspection.vehicle
  form.clientId = inspection.clientId
  form.client = inspection.client
  form.scratches = inspection.scratches
  form.fuel = inspection.fuel
  form.spareTire = inspection.spareTire
  form.jack = inspection.jack
  form.glassBreaks = inspection.glassBreaks
  form.tires = { ...inspection.tires }
  form.date = inspection.date
  form.employee = inspection.employee
  form.status = inspection.status
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

const filteredInspections = computed(() =>
  inspections.filter((inspection) => {
    const client = filters.client.toLowerCase().trim()
    const vehicleMatches = !filters.vehicle || inspection.vehicle === filters.vehicle
    const clientMatches =
      !client || inspection.client.toLowerCase().includes(client) || inspection.clientId.toLowerCase().includes(client)
    const employeeMatches = !filters.employee || inspection.employee === filters.employee
    const statusMatches = !filters.status || inspection.status === filters.status
    const fromMatches = !filters.dateFrom || inspection.date >= filters.dateFrom
    const toMatches = !filters.dateTo || inspection.date <= filters.dateTo

    return vehicleMatches && clientMatches && employeeMatches && statusMatches && fromMatches && toMatches
  }),
)

function clearFilters() {
  filters.vehicle = ''
  filters.client = ''
  filters.dateFrom = ''
  filters.dateTo = ''
  filters.employee = ''
  filters.status = ''
}
</script>

<template>
  <AdminShell active-section="inspections" search-placeholder="Search inspections..." title="Inspections">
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
          <select v-model="filters.vehicle">
            <option value="">Todos los vehiculos</option>
            <option v-for="vehicle in vehicles" :key="vehicle">{{ vehicle }}</option>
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
          <select v-model="filters.employee">
            <option value="">Todos los empleados</option>
            <option v-for="employee in employees" :key="employee">{{ employee }}</option>
          </select>
        </label>

        <label>
          <span>Estado</span>
          <select v-model="filters.status">
            <option value="">Todos los estados</option>
            <option>Pending</option>
            <option>Completed</option>
            <option>Cancelled</option>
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

          <div v-for="inspection in filteredInspections" :key="inspection.id" class="inspection-row">
            <strong>#{{ inspection.id }}</strong>
            <span>{{ inspection.vehicle }}</span>
            <span>
              {{ inspection.client }}
              <small>{{ inspection.clientId }}</small>
            </span>
            <span>{{ inspection.date }}</span>
            <span>{{ inspection.employee }}</span>
            <span
              class="status-pill"
              :class="{ pending: inspection.status === 'Pending', cancelled: inspection.status === 'Cancelled' }"
            >
              {{ inspection.status }}
            </span>
            <span class="action-buttons">
              <button type="button" aria-label="Edit" @click="openEditForm(inspection)">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" aria-label="More">
                <span class="material-symbols-outlined">more_vert</span>
              </button>
            </span>
          </div>
        </div>

        <footer class="inspection-footer">
          <span>Mostrando {{ filteredInspections.length }} de {{ inspections.length }} inspecciones</span>
          <div>
            <button type="button">Previous</button>
            <button type="button">Next</button>
          </div>
        </footer>
      </section>

      <Teleport to="body">
        <div v-if="isFormOpen" class="drawer-overlay" @click.self="closeForm">
          <aside class="form-card" aria-modal="true" role="dialog">
            <header>
              <h2>{{ formMode === 'create' ? 'Nueva Inspeccion' : 'Editar Inspeccion' }}</h2>
              <button type="button" aria-label="Close" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>

            <section class="form-section">
              <h3>Datos Generales</h3>
              <label>
                <span>Identificador Transaccion</span>
                <input v-model="form.id" type="text" />
              </label>

              <label>
                <span>Fecha</span>
                <input v-model="form.date" type="date" />
              </label>

              <label>
                <span>Vehiculo</span>
                <select v-model="form.vehicle">
                  <option v-for="vehicle in vehicles" :key="vehicle">{{ vehicle }}</option>
                </select>
              </label>

              <div class="form-grid">
                <label>
                  <span>Identificador Cliente</span>
                  <select v-model="form.clientId">
                    <option v-for="client in clients" :key="client.id" :value="client.id">
                      {{ client.id }}
                    </option>
                  </select>
                </label>

                <label>
                  <span>Cliente</span>
                  <select v-model="form.client">
                    <option v-for="client in clients" :key="client.name">{{ client.name }}</option>
                  </select>
                </label>
              </div>
            </section>

            <section class="form-section">
              <h3>Verificacion Tecnica</h3>
              <div class="check-grid">
                <label><input v-model="form.scratches" type="checkbox" /> Tiene Ralladuras</label>
                <label><input v-model="form.spareTire" type="checkbox" /> Tiene Goma Repuesta</label>
                <label><input v-model="form.jack" type="checkbox" /> Tiene Gato</label>
                <label><input v-model="form.glassBreaks" type="checkbox" /> Tiene Roturas Cristal</label>
              </div>

              <label>
                <span>Cantidad Combustible</span>
                <select v-model="form.fuel">
                  <option>1/4</option>
                  <option>1/2</option>
                  <option>3/4</option>
                  <option>Lleno</option>
                </select>
              </label>

              <div class="tires-box">
                <span>Estado de Gomas</span>
                <label><input v-model="form.tires.frontLeft" type="checkbox" /> Frontal Izquierda</label>
                <label><input v-model="form.tires.frontRight" type="checkbox" /> Frontal Derecha</label>
                <label><input v-model="form.tires.rearLeft" type="checkbox" /> Trasera Izquierda</label>
                <label><input v-model="form.tires.rearRight" type="checkbox" /> Trasera Derecha</label>
              </div>
            </section>

            <section class="form-section">
              <h3>Gestion Administrativa</h3>
              <label>
                <span>Empleado Inspeccion</span>
                <select v-model="form.employee">
                  <option v-for="employee in employees" :key="employee">{{ employee }}</option>
                </select>
              </label>

              <label>
                <span>Estado</span>
                <select v-model="form.status">
                  <option>Pending</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
              </label>
            </section>

            <footer>
              <button type="button" @click="closeForm">Borrador</button>
              <button type="button" @click="closeForm">Finalizar Inspeccion</button>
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
