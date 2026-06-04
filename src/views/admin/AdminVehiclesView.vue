<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'

type Vehicle = {
  id: string
  description: string
  chassis: string
  engine: string
  plate: string
  vehicleType: string
  brand: string
  model: string
  fuelType: string
  status: 'Available' | 'Rented' | 'Inactive'
  photo: string
}

const vehicles: Vehicle[] = [
  {
    id: 'V-001',
    description: 'Toyota Corolla Sedan',
    chassis: 'CH-90124',
    engine: 'EN-55210',
    plate: 'ABC-1234',
    vehicleType: 'Automovil',
    brand: 'Toyota',
    model: 'Corolla',
    fuelType: 'Gasolina',
    status: 'Available',
    photo: 'https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'V-002',
    description: 'Honda CR-V Luxury',
    chassis: 'CH-77118',
    engine: 'EN-88341',
    plate: 'XYZ-5678',
    vehicleType: 'Camioneta',
    brand: 'Honda',
    model: 'CR-V',
    fuelType: 'Gasolina',
    status: 'Rented',
    photo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'V-003',
    description: 'Tesla Model 3 Performance',
    chassis: 'CH-34001',
    engine: 'EV-9012',
    plate: 'EV-9012',
    vehicleType: 'Automovil',
    brand: 'Tesla',
    model: 'Model 3',
    fuelType: 'Electrico',
    status: 'Inactive',
    photo: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'V-004',
    description: 'Kia Sportage X-Line',
    chassis: 'CH-45670',
    engine: 'EN-78120',
    plate: 'KIA-3456',
    vehicleType: 'Camioneta',
    brand: 'Kia',
    model: 'Sportage',
    fuelType: 'Gasoil',
    status: 'Available',
    photo: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=85',
  },
]

const totals = [
  { label: 'Total Flota', value: '4', icon: 'directions_car' },
  { label: 'Disponibles', value: '2', icon: 'check_circle' },
  { label: 'Rentados', value: '1', icon: 'key' },
  { label: 'Inactivos', value: '1', icon: 'pause_circle' },
]

const vehicleTypes = ['Automovil', 'Camioneta', 'Furgoneta']
const brands = ['Toyota', 'Honda', 'Kia', 'Tesla']
const models = ['Corolla', 'CR-V', 'Sportage', 'Model 3']
const fuelTypes = ['Gasolina', 'Gasoil', 'Gas Natural', 'Electrico']

const isFormOpen = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const filters = reactive({
  search: '',
  vehicleType: '',
  brand: '',
  fuelType: '',
  status: '',
})
const form = reactive<Vehicle>({
  id: 'V-005',
  description: 'Nissan Sentra',
  chassis: 'CH-00000',
  engine: 'EN-00000',
  plate: 'NEW-0000',
  vehicleType: 'Automovil',
  brand: 'Toyota',
  model: 'Corolla',
  fuelType: 'Gasolina',
  status: 'Available',
  photo: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=85',
})

function openCreateForm() {
  formMode.value = 'create'
  form.id = 'V-005'
  form.description = 'Nissan Sentra'
  form.chassis = 'CH-00000'
  form.engine = 'EN-00000'
  form.plate = 'NEW-0000'
  form.vehicleType = 'Automovil'
  form.brand = 'Toyota'
  form.model = 'Corolla'
  form.fuelType = 'Gasolina'
  form.status = 'Available'
  form.photo = 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=85'
  isFormOpen.value = true
}

function openEditForm(vehicle: Vehicle) {
  formMode.value = 'edit'
  Object.assign(form, vehicle)
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

const filteredVehicles = computed(() =>
  vehicles.filter((vehicle) => {
    const search = filters.search.toLowerCase().trim()
    const searchMatches =
      !search ||
      vehicle.description.toLowerCase().includes(search) ||
      vehicle.plate.toLowerCase().includes(search) ||
      vehicle.chassis.toLowerCase().includes(search)
    const typeMatches = !filters.vehicleType || vehicle.vehicleType === filters.vehicleType
    const brandMatches = !filters.brand || vehicle.brand === filters.brand
    const fuelMatches = !filters.fuelType || vehicle.fuelType === filters.fuelType
    const statusMatches = !filters.status || vehicle.status === filters.status

    return searchMatches && typeMatches && brandMatches && fuelMatches && statusMatches
  }),
)

function clearFilters() {
  filters.search = ''
  filters.vehicleType = ''
  filters.brand = ''
  filters.fuelType = ''
  filters.status = ''
}
</script>

<template>
  <AdminShell active-section="vehicles" search-placeholder="Search fleet..." title="Vehicles">
    <div class="vehicles-page">
      <section class="fleet-hero">
        <div>
          <p>Gestion de Vehiculos</p>
          <h1>Administra el inventario completo de la flota.</h1>
        </div>
        <button type="button" @click="openCreateForm">
          <span class="material-symbols-outlined">add</span>
          Add Vehicle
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
          <span>Vehiculo / Placa</span>
          <input v-model="filters.search" type="search" placeholder="Buscar vehiculo..." />
        </label>

        <label>
          <span>Tipo Vehiculo</span>
          <select v-model="filters.vehicleType">
            <option value="">Todos los tipos</option>
            <option v-for="type in vehicleTypes" :key="type">{{ type }}</option>
          </select>
        </label>

        <label>
          <span>Marca</span>
          <select v-model="filters.brand">
            <option value="">Todas las marcas</option>
            <option v-for="brand in brands" :key="brand">{{ brand }}</option>
          </select>
        </label>

        <label>
          <span>Combustible</span>
          <select v-model="filters.fuelType">
            <option value="">Todos</option>
            <option v-for="fuel in fuelTypes" :key="fuel">{{ fuel }}</option>
          </select>
        </label>

        <label>
          <span>Estado</span>
          <select v-model="filters.status">
            <option value="">Todos los estados</option>
            <option>Available</option>
            <option>Rented</option>
            <option>Inactive</option>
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

      <section class="fleet-card">
        <div class="fleet-table">
          <div class="fleet-row fleet-head">
            <span>Vehiculo</span>
            <span>No. Placa</span>
            <span>Tipo</span>
            <span>Marca</span>
            <span>Modelo</span>
            <span>Combustible</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>

          <div v-for="vehicle in filteredVehicles" :key="vehicle.id" class="fleet-row">
            <span class="vehicle-cell">
              <img :alt="vehicle.description" :src="vehicle.photo" />
              <span>
                <strong>{{ vehicle.id }}</strong>
                <small>{{ vehicle.description }}</small>
              </span>
            </span>
            <span>{{ vehicle.plate }}</span>
            <span>{{ vehicle.vehicleType }}</span>
            <span>{{ vehicle.brand }}</span>
            <span>{{ vehicle.model }}</span>
            <span>{{ vehicle.fuelType }}</span>
            <span class="status-pill" :class="{ rented: vehicle.status === 'Rented', inactive: vehicle.status === 'Inactive' }">
              {{ vehicle.status }}
            </span>
            <span class="action-buttons">
              <button type="button" aria-label="Edit" @click="openEditForm(vehicle)">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" aria-label="Delete">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </span>
          </div>
        </div>

        <footer class="fleet-footer">
          <span>Mostrando {{ filteredVehicles.length }} de {{ vehicles.length }} vehiculos</span>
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
              <h2>{{ formMode === 'create' ? 'Nuevo Vehiculo' : 'Editar Vehiculo' }}</h2>
              <button type="button" aria-label="Close" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>

            <label class="photo-field">
              <span>Foto Principal</span>
              <img :alt="form.description" :src="form.photo" />
              <input v-model="form.photo" type="url" />
              <small>Una sola imagen para landing y listado de vehiculos disponibles.</small>
            </label>

            <label>
              <span>Identificador</span>
              <input v-model="form.id" type="text" />
            </label>

            <label>
              <span>Descripcion</span>
              <input v-model="form.description" type="text" />
            </label>

            <div class="form-grid">
              <label>
                <span>No. Chasis</span>
                <input v-model="form.chassis" type="text" />
              </label>

              <label>
                <span>No. Motor</span>
                <input v-model="form.engine" type="text" />
              </label>
            </div>

            <label>
              <span>No. Placa</span>
              <input v-model="form.plate" type="text" />
            </label>

            <div class="form-grid">
              <label>
                <span>Tipo Vehiculo</span>
                <select v-model="form.vehicleType">
                  <option v-for="type in vehicleTypes" :key="type">{{ type }}</option>
                </select>
              </label>

              <label>
                <span>Marca</span>
                <select v-model="form.brand">
                  <option v-for="brand in brands" :key="brand">{{ brand }}</option>
                </select>
              </label>
            </div>

            <div class="form-grid">
              <label>
                <span>Modelo</span>
                <select v-model="form.model">
                  <option v-for="model in models" :key="model">{{ model }}</option>
                </select>
              </label>

              <label>
                <span>Combustible</span>
                <select v-model="form.fuelType">
                  <option v-for="fuel in fuelTypes" :key="fuel">{{ fuel }}</option>
                </select>
              </label>
            </div>

            <label>
              <span>Estado</span>
              <select v-model="form.status">
                <option>Available</option>
                <option>Rented</option>
                <option>Inactive</option>
              </select>
            </label>

            <footer>
              <button type="button" @click="closeForm">Cancelar</button>
              <button type="button" @click="closeForm">Guardar Vehiculo</button>
            </footer>
          </aside>
        </div>
      </Teleport>
    </div>
  </AdminShell>
</template>

<style scoped>
.vehicles-page {
  padding: 34px 28px 54px;
}

.fleet-hero {
  align-items: end;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  margin-bottom: 24px;
}

.fleet-hero p {
  color: #f1b94b;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.12em;
  margin: 0 0 10px;
  text-transform: uppercase;
}

.fleet-hero h1 {
  font-size: clamp(2rem, 4vw, 3.25rem);
  letter-spacing: 0;
  line-height: 1;
  margin: 0;
  max-width: 760px;
}

.fleet-hero button,
.fleet-footer button,
.form-card button {
  align-items: center;
  border: 0;
  border-radius: 8px;
  display: inline-flex;
  font-weight: 900;
  gap: 8px;
  justify-content: center;
}

.fleet-hero button {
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
.fleet-card,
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

.fleet-card {
  overflow: hidden;
}

.fleet-table {
  overflow-x: auto;
}

.fleet-row {
  align-items: center;
  border-bottom: 1px solid #252c39;
  color: #c7cfdd;
  display: grid;
  gap: 16px;
  grid-template-columns: minmax(250px, 1.5fr) 110px 130px 110px 130px 130px 110px 110px;
  min-height: 78px;
  padding: 0 20px;
}

.fleet-head {
  color: #7f8a9e;
  font-size: 0.74rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  min-height: 48px;
  text-transform: uppercase;
}

.vehicle-cell {
  align-items: center;
  display: flex;
  gap: 12px;
}

.vehicle-cell img {
  border-radius: 8px;
  height: 48px;
  object-fit: cover;
  width: 70px;
}

.vehicle-cell span {
  display: grid;
}

.vehicle-cell small {
  color: #8f9aad;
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

.status-pill.rented {
  background: rgba(251, 146, 60, 0.14);
  color: #fdba74;
}

.status-pill.inactive {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-buttons button,
.form-card header button {
  background: #202633;
  color: #dfe5ef;
  height: 36px;
  width: 36px;
}

.fleet-footer {
  align-items: center;
  color: #8f9aad;
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
}

.fleet-footer div {
  display: flex;
  gap: 10px;
}

.fleet-footer button,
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
  max-width: min(520px, 100vw);
  overflow-y: auto;
  padding: 28px;
  width: 520px;
}

.form-card header {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.form-card h2 {
  font-size: 1.2rem;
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

.form-card small {
  color: #8f9aad;
  line-height: 1.45;
}

.photo-field img {
  aspect-ratio: 16 / 9;
  border: 1px solid #2b3240;
  border-radius: 8px;
  object-fit: cover;
  width: 100%;
}

.form-grid {
  display: grid;
  gap: 14px;
  grid-template-columns: 1fr 1fr;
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
  .vehicles-page {
    padding: 24px 16px 44px;
  }

  .fleet-hero {
    align-items: stretch;
    flex-direction: column;
  }

  .summary-grid,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .fleet-row {
    min-width: 1180px;
  }
}
</style>
