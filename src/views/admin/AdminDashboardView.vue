<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import { apiFetch } from '../../services/api'

type RentalEstado = 'Completed' | 'Activa' | 'Reserved'

type PanelRental = {
  id: string
  vehicle: string
  vehicleDetail: string
  client: string
  clientCategory: 'Corporativo' | 'Individual'
  period: string
  days: string
  revenue: string
  status: RentalEstado
  vehicleType: string
}

type AdminSummary = {
  totalRevenue: number
  totalRentals: number
  averageRentalDays: number
  fleetUtilizationPercent: number
  pendingWebApprovals: number
}

type VehicleTypeMetric = {
  vehicleType: string
  total: number
}

type MonthlyRevenue = {
  month: number
  revenue: number
}

type ApiRental = {
  id: number
  rentalNumber: string
  rentDate: string
  returnDate: string
  dailyAmount: number
  days: number
  status: 'Reserved' | 'Active' | 'Returned' | 'Cancelled'
  client?: {
    name: string
    personType: 'Fisica' | 'Juridica'
  }
  vehicle?: {
    description: string
    fuelType?: { description: string }
    vehicleType?: { description: string }
  }
}

const filters = reactive({
  dateRange: 'Ultimos 30 dias',
  vehicleType: 'Todos los tipos',
  clientCategory: 'Todos los clientes',
  rentalEstado: 'Activas y completadas',
})

const isLoading = ref(true)
const errorMessage = ref('')
const summary = ref<AdminSummary | null>(null)
const monthlyRevenue = ref<MonthlyRevenue[]>([])
const vehicleTypeMetrics = ref<VehicleTypeMetric[]>([])
const rentals = ref<PanelRental[]>([])

const currencyFormatter = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  style: 'currency',
})

const monthLabels = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
const chartColors = ['#aec6ff', '#ffb596', '#0070f3', '#34d399', '#f59e0b']

const metrics = computed(() => [
  {
    label: 'Ingresos Totales',
    value: currencyFormatter.format(summary.value?.totalRevenue ?? 0),
    detail: `${summary.value?.totalRentals ?? 0} rentas en el periodo`,
    icon: 'payments',
    tone: 'success',
  },
  {
    label: 'Duracion Promedio',
    value: `${summary.value?.averageRentalDays ?? 0} Dias`,
    detail: 'Promedio de contratos',
    icon: 'timer',
    tone: 'neutral',
  },
  {
    label: 'Utilizacion Flota',
    value: `${summary.value?.fleetUtilizationPercent ?? 0}%`,
    detail: `${summary.value?.pendingWebApprovals ?? 0} aprobaciones web pendientes`,
    icon: 'ev_station',
    tone: 'warning',
  },
])

const monthlyGrowth = computed(() => {
  const maxRevenue = Math.max(...monthlyRevenue.value.map((item) => item.revenue), 1)

  return monthlyRevenue.value.map((item) => ({
    month: monthLabels[item.month - 1] ?? String(item.month),
    value: `${Math.max((item.revenue / maxRevenue) * 100, 8)}%`,
  }))
})

const vehicleTypes = computed(() => {
  const total = vehicleTypeMetrics.value.reduce((sum, item) => sum + item.total, 0)

  return vehicleTypeMetrics.value.map((item, index) => ({
    label: item.vehicleType,
    rawTotal: item.total,
    value: total === 0 ? '0%' : `${Math.round((item.total / total) * 100)}%`,
    color: chartColors[index % chartColors.length],
  }))
})

const totalVehicleTypeRentals = computed(() => vehicleTypeMetrics.value.reduce((sum, item) => sum + item.total, 0))
const vehicleTypeOptions = computed(() => vehicleTypes.value.map((type) => type.label))

const filteredRentals = computed(() =>
  rentals.value.filter((rental) => {
    const clientMatches =
      filters.clientCategory === 'Todos los clientes' || rental.clientCategory === filters.clientCategory
    const statusMatches =
      filters.rentalEstado === 'Activas y completadas' ||
      rental.status.toLowerCase() === filters.rentalEstado.toLowerCase()

    const vehicleTypeMatches = filters.vehicleType === 'Todos los tipos' || rental.vehicleType === filters.vehicleType

    return clientMatches && statusMatches && vehicleTypeMatches
  }),
)

function getDateRange() {
  const to = new Date()
  const from = new Date(to)

  if (filters.dateRange === 'Ultimo trimestre') {
    from.setMonth(from.getMonth() - 3)
  } else if (filters.dateRange === 'Ultimos 12 meses') {
    from.setFullYear(from.getFullYear() - 1)
  } else {
    from.setDate(from.getDate() - 30)
  }

  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}

function mapRentalEstado(status: ApiRental['status']): RentalEstado {
  if (status === 'Returned') {
    return 'Completed'
  }

  if (status === 'Active') {
    return 'Activa'
  }

  return 'Reserved'
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-DO', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(value))
}

function mapRental(rental: ApiRental): PanelRental {
  return {
    id: rental.rentalNumber,
    vehicle: rental.vehicle?.description ?? 'Vehiculo no disponible',
    vehicleDetail: rental.vehicle?.fuelType?.description ?? 'Sin combustible',
    client: rental.client?.name ?? 'Cliente no disponible',
    clientCategory: rental.client?.personType === 'Juridica' ? 'Corporativo' : 'Individual',
    period: `${formatDate(rental.rentDate)} - ${formatDate(rental.returnDate)}`,
    days: `${rental.days} dias`,
    revenue: currencyFormatter.format(rental.dailyAmount * rental.days),
    status: mapRentalEstado(rental.status),
    vehicleType: rental.vehicle?.vehicleType?.description ?? 'Sin tipo',
  }
}

async function loadPanel() {
  isLoading.value = true
  errorMessage.value = ''
  const { from, to } = getDateRange()

  try {
    const [summaryData, monthlyData, vehicleTypeData, rentalsData] = await Promise.all([
      apiFetch<AdminSummary>(`/api/dashboard/admin-summary?from=${from}&to=${to}`),
      apiFetch<MonthlyRevenue[]>(`/api/dashboard/monthly-revenue?year=${new Date().getFullYear()}`),
      apiFetch<VehicleTypeMetric[]>('/api/dashboard/rentals-by-vehicle-type'),
      apiFetch<ApiRental[]>(`/api/rentals/search?from=${from}&to=${to}`),
    ])

    summary.value = summaryData
    monthlyRevenue.value = monthlyData
    vehicleTypeMetrics.value = vehicleTypeData
    rentals.value = rentalsData.map(mapRental)
  } catch {
    errorMessage.value = 'No se pudo cargar el dashboard. Verifica que CarRentalAPI este ejecutandose.'
  } finally {
    isLoading.value = false
  }
}

function exportPdf() {
  window.print()
}

function exportExcel() {
  const rows = [
    ['Renta', 'Vehiculo', 'Cliente', 'Periodo', 'Ingreso', 'Estado'],
    ...filteredRentals.value.map((rental) => [
      rental.id,
      rental.vehicle,
      rental.client,
      rental.period,
      rental.revenue,
      rental.status,
    ]),
  ]
  const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'rentcar-dashboard.csv'
  link.click()
  URL.revokeObjectURL(url)
}

watch(() => filters.dateRange, loadPanel)
onMounted(loadPanel)
</script>

<template>
  <AdminShell active-section="dashboard" search-placeholder="Buscar analiticas..." title="Panel">
    <div class="dashboard-page">
      <section class="dashboard-hero">
        <div>
          <p>Panel Administrativo</p>
          <h1>Analiticas de Flota</h1>
          <span>Rendimiento, ingresos y actividad de rentas en tiempo real.</span>
        </div>

        <div class="hero-actions">
          <button type="button" @click="exportPdf">
            <span class="material-symbols-outlined">picture_as_pdf</span>
            Exportar PDF
          </button>
          <button type="button" @click="exportExcel">
            <span class="material-symbols-outlined">description</span>
            Exportar Excel
          </button>
        </div>
      </section>

      <section class="filter-panel">
        <label>
          <span>Rango Fecha</span>
          <select v-model="filters.dateRange">
            <option>Ultimos 30 dias</option>
            <option>Ultimo trimestre</option>
            <option>Ultimos 12 meses</option>
          </select>
        </label>

        <label>
          <span>Tipo Vehiculo</span>
          <select v-model="filters.vehicleType">
            <option>Todos los tipos</option>
            <option v-for="type in vehicleTypeOptions" :key="type">{{ type }}</option>
          </select>
        </label>

        <label>
          <span>Categoria Cliente</span>
          <select v-model="filters.clientCategory">
            <option>Todos los clientes</option>
            <option>Corporativo</option>
            <option>Individual</option>
          </select>
        </label>

        <label>
          <span>Estado Renta</span>
          <select v-model="filters.rentalEstado">
            <option>Activas y completadas</option>
            <option>Activa</option>
            <option value="Completed">Completada</option>
            <option>Reservada</option>
          </select>
        </label>
      </section>

      <p v-if="errorMessage" class="dashboard-error">{{ errorMessage }}</p>
      <p v-else-if="isLoading" class="dashboard-loading">Cargando informacion del dashboard...</p>

      <section class="metric-grid">
        <article v-for="metric in metrics" :key="metric.label">
          <span class="metric-icon material-symbols-outlined">{{ metric.icon }}</span>
          <p>{{ metric.label }}</p>
          <strong>{{ metric.value }}</strong>
          <small :class="metric.tone">
            <span class="material-symbols-outlined">
              {{ metric.tone === 'success' ? 'trending_up' : metric.tone === 'warning' ? 'trending_down' : 'remove' }}
            </span>
            {{ metric.detail }}
          </small>
        </article>
      </section>

      <section class="analytics-grid">
        <article class="chart-card growth-card">
          <header>
            <h2>Crecimiento Mensual</h2>
            <button type="button" aria-label="Mas opciones">
              <span class="material-symbols-outlined">more_horiz</span>
            </button>
          </header>

          <div class="bar-chart" aria-label="Crecimiento mensual">
            <div class="axis">
              <span>150k</span>
              <span>100k</span>
              <span>50k</span>
              <span>0</span>
            </div>
            <div class="bars">
              <i v-for="bar in monthlyGrowth" :key="bar.month" :style="{ height: bar.value }"></i>
            </div>
          </div>

          <footer class="chart-months">
            <span v-for="bar in monthlyGrowth" :key="bar.month">{{ bar.month }}</span>
          </footer>
        </article>

        <article class="chart-card donut-card">
          <h2>Rentas por Tipo de Vehiculo</h2>

          <div class="donut-wrap">
            <svg viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" fill="none" r="16" stroke="#2a2f3a" stroke-width="4"></circle>
              <circle cx="18" cy="18" fill="none" r="16" stroke="#aec6ff" stroke-dasharray="40 100" stroke-linecap="round" stroke-width="4"></circle>
              <circle cx="18" cy="18" fill="none" r="16" stroke="#ffb596" stroke-dasharray="25 100" stroke-dashoffset="-40" stroke-linecap="round" stroke-width="4"></circle>
              <circle cx="18" cy="18" fill="none" r="16" stroke="#0070f3" stroke-dasharray="15 100" stroke-dashoffset="-65" stroke-linecap="round" stroke-width="4"></circle>
            </svg>
            <div>
              <strong>{{ totalVehicleTypeRentals }}</strong>
              <span>Total</span>
            </div>
          </div>

          <ul>
            <li v-for="type in vehicleTypes" :key="type.label">
              <span><i :style="{ backgroundColor: type.color }"></i>{{ type.label }}</span>
              <strong>{{ type.value }}</strong>
            </li>
          </ul>
        </article>
      </section>

      <section class="data-card">
        <header>
          <h2>Detalle de Rentas</h2>
          <button type="button" aria-label="Agregar elemento al panel">
            <span class="material-symbols-outlined">add</span>
          </button>
        </header>

        <div class="data-table">
          <div class="data-row data-head">
            <span>Renta</span>
            <span>Vehiculo</span>
            <span>Cliente</span>
            <span>Periodo</span>
            <span>Ingreso</span>
            <span>Estado</span>
            <span></span>
          </div>

          <div v-for="rental in filteredRentals" :key="rental.id" class="data-row">
            <strong class="mono">{{ rental.id }}</strong>
            <span class="vehicle-cell">
              <i class="material-symbols-outlined">directions_car</i>
              <span>
                <strong>{{ rental.vehicle }}</strong>
                <small>{{ rental.vehicleDetail }}</small>
              </span>
            </span>
            <span>
              {{ rental.client }}
              <small>{{ rental.clientCategory }}</small>
            </span>
            <span>
              {{ rental.period }}
              <small>{{ rental.days }}</small>
            </span>
            <strong class="mono revenue">{{ rental.revenue }}</strong>
            <span class="status-pill" :class="rental.status.toLowerCase()">{{ rental.status }}</span>
            <button type="button" aria-label="Open rental">
              <span class="material-symbols-outlined">chevron_right</span>
            </button>
          </div>

          <div v-if="!isLoading && filteredRentals.length === 0" class="empty-row">
            No hay rentas disponibles para los filtros seleccionados.
          </div>
        </div>

        <footer>
          <span>Mostrando {{ filteredRentals.length }} de {{ rentals.length }} resultados</span>
          <div>
            <button type="button">Anterior</button>
            <button type="button">Siguiente</button>
          </div>
        </footer>
      </section>
    </div>
  </AdminShell>
</template>

<style scoped>
.dashboard-page {
  padding: 34px 28px 54px;
}

.dashboard-hero {
  align-items: center;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  margin-bottom: 28px;
}

.dashboard-hero p {
  color: #aec6ff;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  margin: 0 0 8px;
  text-transform: uppercase;
}

.dashboard-hero h1 {
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: 0;
  line-height: 1;
  margin: 0 0 8px;
}

.dashboard-hero span,
.data-row small,
.data-card footer,
.filter-panel label > span {
  color: #a8b1c2;
}

.hero-actions {
  display: flex;
  gap: 12px;
}

.hero-actions button,
.data-card button,
.chart-card button {
  align-items: center;
  background: transparent;
  border: 1px solid #3a4353;
  border-radius: 8px;
  color: #f4f6fb;
  display: inline-flex;
  font-weight: 850;
  gap: 8px;
  justify-content: center;
  min-height: 44px;
  padding: 0 16px;
}

.filter-panel,
.metric-grid article,
.chart-card,
.data-card {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 10px;
}

.filter-panel {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 28px;
  padding: 18px;
}

.filter-panel label {
  display: grid;
  gap: 8px;
}

.filter-panel label > span {
  font-size: 0.72rem;
  font-weight: 950;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.filter-panel select {
  background: #0f1117;
  border: 1px solid #3a4353;
  border-radius: 8px;
  color: #f4f6fb;
  min-height: 42px;
  outline: 0;
  padding: 0 12px;
}

.dashboard-error,
.dashboard-loading {
  border-radius: 8px;
  font-weight: 800;
  margin: 0 0 22px;
  padding: 14px 16px;
}

.dashboard-error {
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.28);
  color: #fca5a5;
}

.dashboard-loading {
  background: rgba(174, 198, 255, 0.1);
  border: 1px solid rgba(174, 198, 255, 0.2);
  color: #aec6ff;
}

.metric-grid {
  display: grid;
  gap: 22px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 28px;
}

.metric-grid article {
  min-height: 150px;
  overflow: hidden;
  padding: 24px;
  position: relative;
}

.metric-icon {
  color: #ffffff;
  font-size: 4.2rem;
  opacity: 0.08;
  position: absolute;
  right: 18px;
  top: 18px;
}

.metric-grid p {
  color: #a8b1c2;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  margin: 0 0 12px;
  text-transform: uppercase;
}

.metric-grid strong {
  display: block;
  font-size: clamp(2rem, 3vw, 2.5rem);
  letter-spacing: 0;
  line-height: 1;
}

.metric-grid small {
  align-items: center;
  display: flex;
  font-size: 0.95rem;
  gap: 8px;
  margin-top: 22px;
}

.metric-grid small.success {
  color: #34d399;
}

.metric-grid small.neutral {
  color: #cbd5e1;
}

.metric-grid small.warning {
  color: #ffb596;
}

.analytics-grid {
  display: grid;
  gap: 28px;
  grid-template-columns: minmax(0, 3fr) minmax(320px, 2fr);
  margin-bottom: 28px;
}

.chart-card {
  padding: 24px;
}

.chart-card header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
}

.chart-card h2,
.data-card h2 {
  font-size: 1.25rem;
  letter-spacing: 0;
  margin: 0;
}

.chart-card button {
  border: 0;
  color: #a8b1c2;
  min-height: 34px;
  padding: 0;
  width: 34px;
}

.bar-chart {
  display: grid;
  gap: 18px;
  grid-template-columns: 42px minmax(0, 1fr);
  height: 280px;
}

.axis {
  color: #6f7a8e;
  display: flex;
  flex-direction: column;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.68rem;
  justify-content: space-between;
}

.bars {
  align-items: end;
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(6, minmax(0, 1fr));
}

.bars i {
  background: rgba(174, 198, 255, 0.22);
  border-top: 2px solid #aec6ff;
  border-radius: 4px 4px 0 0;
  display: block;
  min-height: 22px;
}

.chart-months {
  color: #cbd5e1;
  display: grid;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.68rem;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  margin-left: 60px;
  margin-top: 14px;
  text-align: center;
}

.donut-card {
  display: flex;
  flex-direction: column;
}

.donut-wrap {
  display: grid;
  flex: 1;
  min-height: 220px;
  place-items: center;
  position: relative;
}

.donut-wrap svg {
  max-width: 180px;
  transform: rotate(-90deg);
  width: 58%;
}

.donut-wrap div {
  display: grid;
  inset: 0;
  place-content: center;
  position: absolute;
  text-align: center;
}

.donut-wrap strong {
  font-size: 2.2rem;
  line-height: 1;
}

.donut-wrap span {
  color: #a8b1c2;
  font-size: 0.72rem;
  font-weight: 900;
  text-transform: uppercase;
}

.donut-card ul {
  display: grid;
  gap: 12px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.donut-card li,
.donut-card li span {
  align-items: center;
  display: flex;
  gap: 10px;
}

.donut-card li {
  justify-content: space-between;
}

.donut-card i {
  border-radius: 999px;
  height: 9px;
  width: 9px;
}

.donut-card li strong {
  color: #a8b1c2;
  font-family: 'JetBrains Mono', monospace;
}

.data-card {
  overflow: hidden;
}

.data-card > header {
  align-items: center;
  border-bottom: 1px solid #2b3240;
  display: flex;
  justify-content: space-between;
  padding: 24px;
}

.data-card > header button {
  background: #aec6ff;
  border: 0;
  color: #002e6b;
  height: 54px;
  padding: 0;
  width: 54px;
}

.data-table {
  overflow-x: auto;
}

.data-row {
  align-items: center;
  border-bottom: 1px solid #2b3240;
  color: #dfe5ef;
  display: grid;
  gap: 18px;
  grid-template-columns: 110px minmax(220px, 1.2fr) minmax(210px, 1fr) 150px 130px 120px 44px;
  min-height: 92px;
  padding: 0 24px;
}

.data-head {
  background: #202633;
  color: #a8b1c2;
  font-size: 0.72rem;
  font-weight: 950;
  letter-spacing: 0.08em;
  min-height: 58px;
  text-transform: uppercase;
}

.empty-row {
  color: #a8b1c2;
  padding: 24px;
  text-align: center;
}

.mono {
  color: #aec6ff;
  font-family: 'JetBrains Mono', monospace;
}

.revenue {
  color: #f4f6fb;
  text-align: right;
}

.vehicle-cell {
  align-items: center;
  display: flex;
  gap: 12px;
}

.vehicle-cell > i {
  align-items: center;
  background: #2a2f3a;
  border: 1px solid #3a4353;
  border-radius: 6px;
  color: #cbd5e1;
  display: inline-flex;
  height: 42px;
  justify-content: center;
  width: 42px;
}

.vehicle-cell span,
.data-row > span:not(.status-pill) {
  display: grid;
  gap: 4px;
}

.status-pill {
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 950;
  padding: 6px 8px;
  text-align: center;
  text-transform: uppercase;
}

.status-pill.completada {
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.24);
  color: #34d399;
}

.status-pill.activa {
  background: rgba(174, 198, 255, 0.12);
  border: 1px solid rgba(174, 198, 255, 0.24);
  color: #aec6ff;
}

.status-pill.reservada {
  background: rgba(148, 163, 184, 0.14);
  border: 1px solid rgba(148, 163, 184, 0.22);
  color: #cbd5e1;
}

.data-card footer {
  align-items: center;
  background: #151821;
  display: flex;
  justify-content: space-between;
  padding: 18px 24px;
}

.data-card footer div {
  display: flex;
  gap: 10px;
}

.data-card footer button {
  min-height: 38px;
}

.data-card footer button:last-child {
  background: #aec6ff;
  border-color: #aec6ff;
  color: #002e6b;
}

@media (max-width: 1180px) {
  .filter-panel,
  .metric-grid,
  .analytics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .growth-card {
    grid-column: 1 / -1;
  }
}

@media (max-width: 760px) {
  .dashboard-page {
    padding: 24px 16px 44px;
  }

  .dashboard-hero,
  .hero-actions,
  .data-card footer {
    align-items: stretch;
    flex-direction: column;
  }

  .filter-panel,
  .metric-grid,
  .analytics-grid {
    grid-template-columns: 1fr;
  }

  .data-row {
    min-width: 980px;
  }
}
</style>





