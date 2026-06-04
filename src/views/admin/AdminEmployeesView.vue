<script setup lang="ts">
import { computed, reactive } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'

const metrics = [
  { label: 'Total Staff', value: '42', detail: '+4 this month', icon: 'group' },
  { label: 'Active Shifts', value: '18', detail: 'Morning Shift', icon: 'schedule' },
  { label: 'Avg Commission', value: '7.8%', detail: 'Optimized', icon: 'percent' },
  { label: 'Reliability Rate', value: '96%', detail: 'High', icon: 'verified' },
]

const employees = [
  {
    name: 'Marco Velasquez',
    role: 'Senior Fleet Agent',
    id: '001-1846729-5',
    shift: 'Morning (6A-2P)',
    commission: '8.5%',
    status: 'Active',
    score: '98%',
  },
  {
    name: 'Lucia Mendez',
    role: 'Dispatch Coordinator',
    id: '402-2204718-1',
    shift: 'Evening (2P-10P)',
    commission: '7.0%',
    status: 'Active',
    score: '94%',
  },
  {
    name: 'Daniel Castillo',
    role: 'Logistics Junior',
    id: '031-7621880-2',
    shift: 'Night (10P-6A)',
    commission: '5.5%',
    status: 'On Leave',
    score: '87%',
  },
]

const filters = reactive({
  search: '',
  shift: '',
  status: '',
})

const shifts = Array.from(new Set(employees.map((employee) => employee.shift)))
const statuses = Array.from(new Set(employees.map((employee) => employee.status)))

const filteredEmployees = computed(() =>
  employees.filter((employee) => {
    const search = filters.search.toLowerCase().trim()
    const searchMatches =
      !search ||
      employee.name.toLowerCase().includes(search) ||
      employee.id.toLowerCase().includes(search) ||
      employee.role.toLowerCase().includes(search)
    const shiftMatches = !filters.shift || employee.shift === filters.shift
    const statusMatches = !filters.status || employee.status === filters.status

    return searchMatches && shiftMatches && statusMatches
  }),
)

function clearFilters() {
  filters.search = ''
  filters.shift = ''
  filters.status = ''
}
</script>

<template>
  <AdminShell active-section="employees" search-placeholder="Search employees..." title="Employees">
    <div class="employees-page">
      <section class="employees-hero">
        <div>
          <p>Personnel Logistics</p>
          <h1>Manage your operational team, shifts, and commission structures.</h1>
        </div>
        <button type="button">
          <span class="material-symbols-outlined">add</span>
          Add New Employee
        </button>
      </section>

      <section class="metric-grid">
        <article v-for="metric in metrics" :key="metric.label">
          <span class="material-symbols-outlined">{{ metric.icon }}</span>
          <div>
            <p>{{ metric.label }}</p>
            <strong>{{ metric.value }}</strong>
            <small>{{ metric.detail }}</small>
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

      <div class="employees-layout">
        <section class="directory-card">
          <header>
            <h2>Employee Directory</h2>
            <div>
              <button type="button">
                <span class="material-symbols-outlined">download</span>
                Export
              </button>
            </div>
          </header>

          <div class="employee-table">
            <div class="employee-row employee-head">
              <span>Employee</span>
              <span>Cedula / ID</span>
              <span>Shift</span>
              <span>Comm %</span>
              <span>Status</span>
              <span></span>
            </div>

            <div v-for="employee in filteredEmployees" :key="employee.id" class="employee-row">
              <span class="employee-cell">
                <i>{{ employee.name.slice(0, 1) }}</i>
                <span>
                  <strong>{{ employee.name }}</strong>
                  <small>{{ employee.role }}</small>
                </span>
              </span>
              <span>{{ employee.id }}</span>
              <span>{{ employee.shift }}</span>
              <strong>{{ employee.commission }}</strong>
              <span class="status-pill" :class="{ leave: employee.status !== 'Active' }">{{ employee.status }}</span>
              <button type="button">
                <span class="material-symbols-outlined">more_vert</span>
              </button>
            </div>
          </div>
        </section>

        <aside class="employee-detail">
          <div class="detail-badge">
            <span class="material-symbols-outlined">verified</span>
          </div>
          <h2>Marco Velasquez</h2>
          <p>Senior Fleet Agent • Hired Jun 2021</p>

          <div class="score-card">
            <span>Efficiency</span>
            <strong>98%</strong>
            <small>Target exceeded this month</small>
          </div>

          <section>
            <h3>Performance Badges</h3>
            <div class="badge-list">
              <span><i class="material-symbols-outlined">military_tech</i>Top Seller</span>
              <span><i class="material-symbols-outlined">schedule</i>On Time</span>
              <span><i class="material-symbols-outlined">trending_up</i>Growth</span>
            </div>
          </section>

          <dl>
            <div>
              <dt>Total Sales</dt>
              <dd>$42,800</dd>
            </div>
            <div>
              <dt>Contract Type</dt>
              <dd>Indefinite</dd>
            </div>
          </dl>

          <button class="detail-link" type="button">
            View Full Performance File
            <span class="material-symbols-outlined">open_in_new</span>
          </button>

          <section class="activity-card">
            <h3>Live Activity</h3>
            <p><span class="material-symbols-outlined">check</span> Completed Rental #RT-9012</p>
            <small>14 minutes ago</small>
            <p><span class="material-symbols-outlined">login</span> Clocked-in for Morning Shift</p>
            <small>06:02 AM</small>
          </section>
        </aside>
      </div>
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
.detail-link {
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
.employee-detail {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 10px;
}

.metric-grid article {
  align-items: center;
  display: flex;
  gap: 14px;
  min-height: 118px;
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
.metric-grid small,
.employee-cell small,
.employee-detail p,
.employee-detail dt,
.activity-card small {
  color: #8f9aad;
}

.metric-grid p,
.metric-grid small {
  margin: 0;
}

.metric-grid strong {
  display: block;
  font-size: 1.7rem;
  line-height: 1.1;
}

.employees-layout {
  display: grid;
  gap: 22px;
  grid-template-columns: minmax(0, 1fr) 360px;
}

.directory-card {
  overflow: hidden;
}

.directory-card > header {
  align-items: center;
  border-bottom: 1px solid #2b3240;
  display: flex;
  justify-content: space-between;
  padding: 20px;
}

.directory-card h2,
.employee-detail h2,
.employee-detail h3 {
  margin: 0;
}

.directory-card header div {
  display: flex;
  gap: 10px;
}

.directory-card button {
  background: #202633;
  color: #dfe5ef;
  min-height: 36px;
  padding: 0 12px;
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

.employee-detail {
  padding: 24px;
}

.detail-badge {
  align-items: center;
  background: #f1b94b;
  border-radius: 14px;
  color: #15110a;
  display: flex;
  height: 56px;
  justify-content: center;
  margin-bottom: 18px;
  width: 56px;
}

.score-card {
  background: #0f1117;
  border: 1px solid #2b3240;
  border-radius: 10px;
  display: grid;
  gap: 4px;
  margin: 22px 0;
  padding: 18px;
}

.score-card strong {
  color: #f1b94b;
  font-size: 2.6rem;
  line-height: 1;
}

.badge-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.badge-list span {
  align-items: center;
  background: rgba(241, 185, 75, 0.1);
  border-radius: 999px;
  color: #ffe2a3;
  display: inline-flex;
  font-size: 0.82rem;
  font-weight: 850;
  gap: 6px;
  padding: 8px 10px;
}

.badge-list i {
  font-size: 1rem;
}

dl {
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 1fr;
  margin: 22px 0;
}

dt,
dd {
  margin: 0;
}

dd {
  color: #f4f6fb;
  font-weight: 900;
}

.detail-link {
  background: transparent;
  border: 1px solid #2b3240;
  color: #f1b94b;
  min-height: 44px;
  width: 100%;
}

.activity-card {
  border-top: 1px solid #2b3240;
  margin-top: 24px;
  padding-top: 20px;
}

.activity-card p {
  align-items: center;
  color: #dfe5ef;
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
}

@media (max-width: 1120px) {
  .metric-grid,
  .employees-layout {
    grid-template-columns: 1fr 1fr;
  }

  .employee-detail {
    grid-column: 1 / -1;
  }
}

@media (max-width: 760px) {
  .employees-page {
    padding: 24px 16px 44px;
  }

  .employees-hero {
    align-items: stretch;
    flex-direction: column;
  }

  .metric-grid,
  .employees-layout {
    grid-template-columns: 1fr;
  }

  .employee-row {
    min-width: 820px;
  }
}
</style>
