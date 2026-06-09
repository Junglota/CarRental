<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'
import { createResource, deleteResource, listResource, updateResource, type RecordStatus } from '../../services/adminCrud'

type Empleado = {
  id: number
  name: string
  identificationNumber: string
  position: string
  shift: 'Morning' | 'Evening' | 'Night'
  commissionPercent: number
  status: RecordStatus
}

const employees = ref<Empleado[]>([])
const isFormOpen = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const formMode = ref<'create' | 'edit'>('create')

const filters = reactive({
  search: '',
  shift: '',
  status: '',
})

const form = reactive<Empleado>({
  id: 0,
  name: '',
  identificationNumber: '',
  position: '',
  shift: 'Morning',
  commissionPercent: 0,
  status: 'Active',
})

const metrics = computed(() => [
  { label: 'Total empleados', value: String(employees.value.length), icon: 'group' },
  { label: 'Activos', value: String(employees.value.filter((item) => item.status === 'Active').length), icon: 'verified' },
  { label: 'Tandas', value: String(new Set(employees.value.map((item) => item.shift)).size), icon: 'schedule' },
  { label: 'Comision Prom.', value: `${averageCommission.value}%`, icon: 'percent' },
])

const averageCommission = computed(() => {
  if (!employees.value.length) return '0.0'
  return (employees.value.reduce((sum, item) => sum + item.commissionPercent, 0) / employees.value.length).toFixed(1)
})

const shifts = computed(() => Array.from(new Set(employees.value.map((employee) => employee.shift))))
const statuses = computed(() => Array.from(new Set(employees.value.map((employee) => employee.status))))

const filteredEmpleados = computed(() =>
  employees.value.filter((employee) => {
    const search = filters.search.toLowerCase().trim()
    const searchMatches =
      !search ||
      employee.name.toLowerCase().includes(search) ||
      employee.identificationNumber.toLowerCase().includes(search) ||
      employee.position.toLowerCase().includes(search)
    const shiftMatches = !filters.shift || employee.shift === filters.shift
    const statusMatches = !filters.status || employee.status === filters.status

    return searchMatches && shiftMatches && statusMatches
  }),
)

async function loadEmpleados() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    employees.value = await listResource<Empleado>('/api/employees')
  } catch {
    errorMessage.value = 'No se pudieron cargar los empleados.'
  } finally {
    isLoading.value = false
  }
}

function openCreateForm() {
  formMode.value = 'create'
  Object.assign(form, {
    id: 0,
    name: '',
    identificationNumber: '',
    position: '',
    shift: 'Morning',
    commissionPercent: 0,
    status: 'Active',
  })
  isFormOpen.value = true
}

function openEditarForm(employee: Empleado) {
  formMode.value = 'edit'
  Object.assign(form, employee)
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

function clearFilters() {
  filters.search = ''
  filters.shift = ''
  filters.status = ''
}

async function saveForm() {
  const payload = { ...form }
  if (formMode.value === 'create') {
    delete (payload as Partial<Empleado>).id
    await createResource('/api/employees', payload)
  } else {
    await updateResource('/api/employees', payload)
  }
  closeForm()
  await loadEmpleados()
}

async function removeEmpleado(employee: Empleado) {
  await deleteResource('/api/employees', employee.id)
  closeForm()
  await loadEmpleados()
}

onMounted(loadEmpleados)
</script>

<template>
  <AdminShell active-section="employees" search-placeholder="Buscar empleados..." title="Empleados">
    <div class="employees-page">
      <section class="employees-hero">
        <div>
          <p>Gestion de Empleados</p>
          <h1>Administra el equipo operativo de rentas.</h1>
        </div>
        <button type="button" @click="openCreateForm">
          <span class="material-symbols-outlined">add</span>
          Agregar empleado
        </button>
      </section>

      <section class="metric-grid">
        <article v-for="metric in metrics" :key="metric.label">
          <span class="material-symbols-outlined">{{ metric.icon }}</span>
          <div>
            <p>{{ metric.label }}</p>
            <strong>{{ metric.value }}</strong>
          </div>
        </article>
      </section>

      <AdminFilterPanel>
        <label>
          <span>Empleado / Cedula</span>
          <input v-model="filters.search" type="search" placeholder="Buscar empleado..." />
        </label>
        <label>
          <span>Tanda Laboral</span>
          <select v-model="filters.shift">
            <option value="">Todas las tandas</option>
            <option v-for="shift in shifts" :key="shift">{{ shift }}</option>
          </select>
        </label>
        <label>
          <span>Estado</span>
          <select v-model="filters.status">
            <option value="">Todos los estados</option>
            <option v-for="status in statuses" :key="status">{{ status }}</option>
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

      <p v-if="errorMessage" class="employees-message">{{ errorMessage }}</p>
      <p v-else-if="isLoading" class="employees-message">Cargando empleados...</p>

      <section class="directory-card">
        <header>
          <h2>Empleado Directory</h2>
        </header>
        <div class="employee-table">
          <div class="employee-row employee-head">
            <span>Empleado</span>
            <span>Cedula / ID</span>
            <span>Shift</span>
            <span>Comm %</span>
            <span>Estado</span>
            <span></span>
          </div>

          <div v-for="employee in filteredEmpleados" :key="employee.id" class="employee-row">
            <span class="employee-cell">
              <i>{{ employee.name.slice(0, 1) }}</i>
              <span>
                <strong>{{ employee.name }}</strong>
                <small>{{ employee.position }}</small>
              </span>
            </span>
            <span>{{ employee.identificationNumber }}</span>
            <span>{{ employee.shift }}</span>
            <strong>{{ employee.commissionPercent }}%</strong>
            <span class="status-pill" :class="{ leave: employee.status !== 'Active' }">{{ employee.status === 'Active' ? 'Activo' : 'Inactivo' }}</span>
            <button type="button" @click="openEditarForm(employee)">
              <span class="material-symbols-outlined">edit</span>
            </button>
          </div>
        </div>
      </section>

      <Teleport to="body">
        <div v-if="isFormOpen" class="drawer-overlay" @click.self="closeForm">
          <aside class="form-card" aria-modal="true" role="dialog">
            <header>
              <h2>{{ formMode === 'create' ? 'Nuevo Empleado' : 'Editar Empleado' }}</h2>
              <button type="button" aria-label="Cerrar" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>
            <label><span>Nombre</span><input v-model="form.name" type="text" /></label>
            <label><span>Cedula</span><input v-model="form.identificationNumber" type="text" /></label>
            <label><span>Puesto</span><input v-model="form.position" type="text" /></label>
            <label><span>Tanda</span><select v-model="form.shift"><option>Morning</option><option>Evening</option><option>Night</option></select></label>
            <label><span>Comision %</span><input v-model.number="form.commissionPercent" min="0" type="number" /></label>
            <label><span>Estado</span><select v-model="form.status"><option value="Active">Activo</option><option value="Inactive">Inactivo</option></select></label>
            <footer>
              <button type="button" @click="form.id ? removeEmpleado(form) : closeForm()">Eliminar</button>
              <button type="button" @click="saveForm">Guardar</button>
            </footer>
          </aside>
        </div>
      </Teleport>
    </div>
  </AdminShell>
</template>

<style scoped>
.employees-page {
  padding: 34px 28px 54px;
}

.employees-hero {
  align-items: end;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  margin-bottom: 26px;
}

.employees-hero p {
  color: #f1b94b;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.12em;
  margin: 0 0 10px;
  text-transform: uppercase;
}

.employees-hero h1 {
  font-size: clamp(2rem, 4vw, 3.4rem);
  letter-spacing: 0;
  line-height: 1;
  margin: 0;
  max-width: 780px;
}

.employees-hero button,
.directory-card button,
.form-card button {
  align-items: center;
  border: 0;
  border-radius: 8px;
  display: inline-flex;
  font-weight: 900;
  gap: 8px;
  justify-content: center;
}

.employees-hero button {
  background: #f1b94b;
  color: #15110a;
  min-height: 46px;
  padding: 0 18px;
}

.metric-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 24px;
}

.metric-grid article,
.directory-card,
.form-card {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 10px;
}

.metric-grid article {
  align-items: center;
  display: flex;
  gap: 14px;
  min-height: 104px;
  padding: 20px;
}

.metric-grid > article > .material-symbols-outlined {
  align-items: center;
  background: rgba(241, 185, 75, 0.12);
  border-radius: 10px;
  color: #f1b94b;
  display: inline-flex;
  height: 46px;
  justify-content: center;
  width: 46px;
}

.metric-grid p,
.employee-cell small {
  color: #8f9aad;
}

.metric-grid p {
  margin: 0;
}

.metric-grid strong {
  display: block;
  font-size: 1.7rem;
  line-height: 1.1;
}

.employees-message {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #aec6ff;
  font-weight: 800;
  margin: 0 0 18px;
  padding: 12px 14px;
}

.directory-card {
  overflow: hidden;
}

.directory-card > header {
  border-bottom: 1px solid #2b3240;
  padding: 20px;
}

.directory-card h2 {
  margin: 0;
}

.employee-table {
  overflow-x: auto;
}

.employee-row {
  align-items: center;
  border-bottom: 1px solid #252c39;
  color: #c7cfdd;
  display: grid;
  gap: 16px;
  grid-template-columns: minmax(230px, 1.4fr) 150px 150px 90px 100px 42px;
  min-height: 74px;
  padding: 0 20px;
}

.employee-head {
  color: #7f8a9e;
  font-size: 0.74rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  min-height: 48px;
  text-transform: uppercase;
}

.employee-cell {
  align-items: center;
  display: flex;
  gap: 12px;
}

.employee-cell i {
  align-items: center;
  background: #242a36;
  border-radius: 999px;
  color: #ffe2a3;
  display: inline-flex;
  font-style: normal;
  font-weight: 900;
  height: 42px;
  justify-content: center;
  width: 42px;
}

.employee-cell span {
  display: grid;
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

.status-pill.leave {
  background: rgba(251, 191, 36, 0.12);
  color: #fbbf24;
}

.directory-card button,
.form-card header button {
  background: #202633;
  color: #dfe5ef;
  height: 36px;
  width: 36px;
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
  max-width: min(460px, 100vw);
  overflow-y: auto;
  padding: 28px;
  width: 460px;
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
.form-card select {
  background: #0f1117;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #f4f6fb;
  min-height: 44px;
  outline: 0;
  padding: 0 12px;
}

.form-card footer {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
}

.form-card footer button:first-child {
  background: transparent;
  border: 1px solid #2b3240;
  color: #dfe5ef;
  min-height: 40px;
}

.form-card footer button:last-child {
  background: #f1b94b;
  color: #15110a;
  min-height: 40px;
}

@media (max-width: 760px) {
  .employees-page {
    padding: 24px 16px 44px;
  }

  .employees-hero {
    align-items: stretch;
    flex-direction: column;
  }

  .metric-grid {
    grid-template-columns: 1fr;
  }

  .employee-row {
    min-width: 820px;
  }
}
</style>






