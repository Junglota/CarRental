<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'
import {
  catalogCode,
  createResource,
  deleteResource,
  listResource,
  updateResource,
  type BaseCatalog,
} from '../../services/adminCrud'

type Vehicle = {
  id: number
  description: string
  chassisNumber: string
  engineNumber: string
  plateNumber: string
  vehicleTypeId: number
  brandId: number
  vehicleModelId: number
  fuelTypeId: number
  dailyRate: number
  status: 'Available' | 'Rented' | 'Inactive'
  photoUrl: string
  vehicleType?: BaseCatalog
  brand?: BaseCatalog
  vehicleModel?: BaseCatalog
  fuelType?: BaseCatalog
}

const vehicles = ref<Vehicle[]>([])
const vehicleTypes = ref<BaseCatalog[]>([])
const brands = ref<BaseCatalog[]>([])
const models = ref<(BaseCatalog & { brandId: number })[]>([])
const fuelTypes = ref<BaseCatalog[]>([])

const isFormOpen = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const isLoading = ref(false)
const errorMessage = ref('')
const filters = reactive({
  search: '',
  vehicleType: '',
  brand: '',
  fuelType: '',
  status: '',
})
const form = reactive<Vehicle>({
  id: 0,
  description: '',
  chassisNumber: '',
  engineNumber: '',
  plateNumber: '',
  vehicleTypeId: 0,
  brandId: 0,
  vehicleModelId: 0,
  fuelTypeId: 0,
  dailyRate: 0,
  status: 'Available',
  photoUrl: '',
})

const totals = computed(() => [
  { label: 'Total Flota', value: String(vehicles.value.length), icon: 'directions_car' },
  { label: 'Disponibles', value: String(vehicles.value.filter((item) => item.status === 'Available').length), icon: 'check_circle' },
  { label: 'Rentados', value: String(vehicles.value.filter((item) => item.status === 'Rented').length), icon: 'key' },
  { label: 'Inactivos', value: String(vehicles.value.filter((item) => item.status === 'Inactive').length), icon: 'pause_circle' },
])

const filteredModelOptions = computed(() =>
  models.value.filter((model) => !form.brandId || model.brandId === form.brandId),
)

async function loadVehiculos() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [vehicleData, typeData, brandData, modelData, fuelData] = await Promise.all([
      listResource<Vehicle>('/api/vehicles'),
      listResource<BaseCatalog>('/api/vehicle-types'),
      listResource<BaseCatalog>('/api/brands'),
      listResource<(BaseCatalog & { brandId: number })>('/api/models'),
      listResource<BaseCatalog>('/api/fuel-types'),
    ])
    vehicles.value = vehicleData
    vehicleTypes.value = typeData
    brands.value = brandData
    models.value = modelData
    fuelTypes.value = fuelData
  } catch {
    errorMessage.value = 'No se pudo cargar la flota.'
  } finally {
    isLoading.value = false
  }
}

function openCreateForm() {
  formMode.value = 'create'
  form.id = 0
  form.description = ''
  form.chassisNumber = ''
  form.engineNumber = ''
  form.plateNumber = ''
  form.vehicleTypeId = vehicleTypes.value[0]?.id ?? 0
  form.brandId = brands.value[0]?.id ?? 0
  form.vehicleModelId = models.value.find((model) => model.brandId === form.brandId)?.id ?? models.value[0]?.id ?? 0
  form.fuelTypeId = fuelTypes.value[0]?.id ?? 0
  form.dailyRate = 0
  form.status = 'Available'
  form.photoUrl = ''
  isFormOpen.value = true
}

function openEditarForm(vehicle: Vehicle) {
  formMode.value = 'edit'
  Object.assign(form, vehicle)
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

const filteredVehiculos = computed(() =>
  vehicles.value.filter((vehicle) => {
    const search = filters.search.toLowerCase().trim()
    const searchMatches =
      !search ||
      vehicle.description.toLowerCase().includes(search) ||
      vehicle.plateNumber.toLowerCase().includes(search) ||
      vehicle.chassisNumber.toLowerCase().includes(search)
    const typeMatches = !filters.vehicleType || vehicle.vehicleType?.description === filters.vehicleType
    const brandMatches = !filters.brand || vehicle.brand?.description === filters.brand
    const fuelMatches = !filters.fuelType || vehicle.fuelType?.description === filters.fuelType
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

async function saveForm() {
  const payload = { ...form }
  delete payload.vehicleType
  delete payload.brand
  delete payload.vehicleModel
  delete payload.fuelType
  if (formMode.value === 'create') {
    delete (payload as Partial<Vehicle>).id
    await createResource('/api/vehicles', payload)
  } else {
    await updateResource('/api/vehicles', payload)
  }
  closeForm()
  await loadVehiculos()
}

async function removeVehicle(vehicle: Vehicle) {
  await deleteResource('/api/vehicles', vehicle.id)
  await loadVehiculos()
}

onMounted(loadVehiculos)
</script>

<template>
  <AdminShell active-section="vehicles" search-placeholder="Buscar flota..." title="Vehiculos">
    <div class="vehicles-page">
      <section class="fleet-hero">
        <div>
          <p>Gestion de Vehiculos</p>
          <h1>Administra el inventario completo de la flota.</h1>
        </div>
        <button type="button" @click="openCreateForm">
          <span class="material-symbols-outlined">add</span>
          Agregar vehiculo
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
      <p v-if="errorMessage" class="fleet-message">{{ errorMessage }}</p>
      <p v-else-if="isLoading" class="fleet-message">Cargando flota...</p>

      <AdminFilterPanel>
        <label>
          <span>Vehiculo / Placa</span>
          <input v-model="filters.search" type="search" placeholder="Buscar vehiculo..." />
        </label>

        <label>
          <span>Tipo Vehiculo</span>
          <select v-model="filters.vehicleType">
            <option value="">Todos los tipos</option>
            <option v-for="type in vehicleTypes" :key="type.id">{{ type.description }}</option>
          </select>
        </label>

        <label>
          <span>Marca</span>
          <select v-model="filters.brand">
            <option value="">Todas las marcas</option>
            <option v-for="brand in brands" :key="brand.id">{{ brand.description }}</option>
          </select>
        </label>

        <label>
          <span>Combustible</span>
          <select v-model="filters.fuelType">
            <option value="">Todos</option>
            <option v-for="fuel in fuelTypes" :key="fuel.id">{{ fuel.description }}</option>
          </select>
        </label>

        <label>
          <span>Estado</span>
          <select v-model="filters.status">
            <option value="">Todos los estados</option>
            <option value="Available">Disponible</option>
            <option value="Rented">Rentado</option>
            <option value="Inactive">Inactivo</option>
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

          <div v-for="vehicle in filteredVehiculos" :key="vehicle.id" class="fleet-row">
            <span class="vehicle-cell">
              <img :alt="vehicle.description" :src="vehicle.photoUrl" />
              <span>
                <strong>{{ catalogCode('V', vehicle.id) }}</strong>
                <small>{{ vehicle.description }}</small>
              </span>
            </span>
            <span>{{ vehicle.plateNumber }}</span>
            <span>{{ vehicle.vehicleType?.description }}</span>
            <span>{{ vehicle.brand?.description }}</span>
            <span>{{ vehicle.vehicleModel?.description }}</span>
            <span>{{ vehicle.fuelType?.description }}</span>
            <span class="status-pill" :class="{ rented: vehicle.status === 'Rented', inactive: vehicle.status === 'Inactive' }">
              {{ vehicle.status === 'Available' ? 'Disponible' : vehicle.status === 'Rented' ? 'Rentado' : 'Inactivo' }}
            </span>
            <span class="action-buttons">
              <button type="button" aria-label="Editar" @click="openEditarForm(vehicle)">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" aria-label="Eliminar" @click="removeVehicle(vehicle)">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </span>
          </div>
        </div>

        <footer class="fleet-footer">
          <span>Mostrando {{ filteredVehiculos.length }} de {{ vehicles.length }} vehiculos</span>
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
              <h2>{{ formMode === 'create' ? 'Nuevo Vehiculo' : 'Editar Vehiculo' }}</h2>
              <button type="button" aria-label="Cerrar" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>

            <label class="photo-field">
              <span>Foto Principal</span>
              <img :alt="form.description" :src="form.photoUrl" />
              <input v-model="form.photoUrl" type="url" />
              <small>Una sola imagen para landing y listado de vehiculos disponibles.</small>
            </label>

            <label>
              <span>Identificador</span>
              <input :value="form.id ? catalogCode('V', form.id) : 'Nuevo'" disabled type="text" />
            </label>

            <label>
              <span>Descripcion</span>
              <input v-model="form.description" type="text" />
            </label>

            <div class="form-grid">
              <label>
                <span>No. Chasis</span>
                <input v-model="form.chassisNumber" type="text" />
              </label>

              <label>
                <span>No. Motor</span>
                <input v-model="form.engineNumber" type="text" />
              </label>
            </div>

            <label>
              <span>No. Placa</span>
              <input v-model="form.plateNumber" type="text" />
            </label>

            <label>
              <span>Tarifa Diaria</span>
              <input v-model.number="form.dailyRate" min="0" type="number" />
            </label>

            <div class="form-grid">
              <label>
                <span>Tipo Vehiculo</span>
                <select v-model="form.vehicleTypeId">
                  <option v-for="type in vehicleTypes" :key="type.id" :value="type.id">{{ type.description }}</option>
                </select>
              </label>

              <label>
                <span>Marca</span>
                <select v-model="form.brandId">
                  <option v-for="brand in brands" :key="brand.id" :value="brand.id">{{ brand.description }}</option>
                </select>
              </label>
            </div>

            <div class="form-grid">
              <label>
                <span>Modelo</span>
                <select v-model="form.vehicleModelId">
                  <option v-for="model in filteredModelOptions" :key="model.id" :value="model.id">{{ model.description }}</option>
                </select>
              </label>

              <label>
                <span>Combustible</span>
                <select v-model="form.fuelTypeId">
                  <option v-for="fuel in fuelTypes" :key="fuel.id" :value="fuel.id">{{ fuel.description }}</option>
                </select>
              </label>
            </div>

            <label>
              <span>Estado</span>
              <select v-model="form.status">
                <option value="Available">Disponible</option>
                <option value="Rented">Rentado</option>
                <option value="Inactive">Inactivo</option>
              </select>
            </label>

            <footer>
              <button type="button" @click="closeForm">Cancelarar</button>
              <button type="button" @click="saveForm">Guardar Vehiculo</button>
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

.fleet-message {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #aec6ff;
  font-weight: 800;
  margin: 0 0 18px;
  padding: 12px 14px;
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






