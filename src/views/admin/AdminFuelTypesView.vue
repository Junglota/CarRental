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

type FuelType = BaseCatalog

const resourcePath = '/api/fuel-types'
const fuelTypes = ref<FuelType[]>([])

const isFormOpen = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const isLoading = ref(false)
const errorMessage = ref('')
const filters = reactive({
  description: '',
  status: '',
})
const form = reactive<FuelType>({
  id: 0,
  description: '',
  status: 'Active',
})

const totals = computed(() => [
  { label: 'Total Combustibles', value: String(fuelTypes.value.length), icon: 'local_gas_station' },
  { label: 'Activos', value: String(fuelTypes.value.filter((item) => item.status === 'Active').length), icon: 'check_circle' },
  { label: 'Inactivos', value: String(fuelTypes.value.filter((item) => item.status === 'Inactive').length), icon: 'pause_circle' },
])

async function loadFuelTypes() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    fuelTypes.value = await listResource<FuelType>(resourcePath)
  } catch {
    errorMessage.value = 'No se pudieron cargar los combustibles.'
  } finally {
    isLoading.value = false
  }
}

function openCreateForm() {
  formMode.value = 'create'
  form.id = 0
  form.description = ''
  form.status = 'Active'
  isFormOpen.value = true
}

function openEditarForm(fuelType: FuelType) {
  formMode.value = 'edit'
  form.id = fuelType.id
  form.description = fuelType.description
  form.status = fuelType.status
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

const filteredFuelTypes = computed(() =>
  fuelTypes.value.filter((fuelType) => {
    const descriptionMatches = fuelType.description.toLowerCase().includes(filters.description.toLowerCase().trim())
    const statusMatches = !filters.status || fuelType.status === filters.status

    return descriptionMatches && statusMatches
  }),
)

function clearFilters() {
  filters.description = ''
  filters.status = ''
}

async function saveForm() {
  const payload = { ...form }
  if (formMode.value === 'create') {
    delete (payload as Partial<FuelType>).id
    await createResource(resourcePath, payload)
  } else {
    await updateResource(resourcePath, payload)
  }
  closeForm()
  await loadFuelTypes()
}

async function removeFuelType(fuelType: FuelType) {
  await deleteResource(resourcePath, fuelType.id)
  await loadFuelTypes()
}

onMounted(loadFuelTypes)
</script>

<template>
  <AdminShell active-section="fuel-types" search-placeholder="Buscar combustibles..." title="Combustibles">
    <div class="fuel-types-page">
      <section class="catalog-hero">
        <div>
          <p>Gestion de Tipos de Combustible</p>
          <h1>Configura y administra las categorias de combustible de la flota.</h1>
        </div>
        <button type="button" @click="openCreateForm">
          <span class="material-symbols-outlined">add</span>
          Agregar combustible
        </button>
      </section>
      <p v-if="errorMessage" class="catalog-message">{{ errorMessage }}</p>
      <p v-else-if="isLoading" class="catalog-message">Cargando combustibles...</p>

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
          <span>Descripcion</span>
          <input v-model="filters.description" type="search" placeholder="Buscar combustible..." />
        </label>

        <label>
          <span>Estado</span>
          <select v-model="filters.status">
            <option value="">Todos los estados</option>
            <option value="Active">Activo</option>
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

      <section class="catalog-card">
        <div class="catalog-table">
          <div class="catalog-row catalog-head">
            <span>Identificador</span>
            <span>Descripcion</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>

          <div v-for="fuelType in filteredFuelTypes" :key="fuelType.id" class="catalog-row">
            <strong>{{ catalogCode('F', fuelType.id) }}</strong>
            <span class="fuel-cell">
              <span class="material-symbols-outlined">local_gas_station</span>
              {{ fuelType.description }}
            </span>
            <span class="status-pill" :class="{ inactive: fuelType.status === 'Inactive' }">{{ fuelType.status === 'Active' ? 'Activo' : 'Inactivo' }}</span>
            <span class="action-buttons">
              <button type="button" aria-label="Editar" @click="openEditarForm(fuelType)">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" aria-label="Eliminar" @click="removeFuelType(fuelType)">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </span>
          </div>
        </div>

        <footer class="catalog-footer">
          <span>Mostrando {{ filteredFuelTypes.length }} de {{ fuelTypes.length }} tipos de combustible</span>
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
              <h2>{{ formMode === 'create' ? 'Nuevo Tipo de Combustible' : 'Editar Tipo de Combustible' }}</h2>
              <button type="button" aria-label="Cerrar" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>

            <label>
              <span>Identificador</span>
              <input :value="form.id ? catalogCode('F', form.id) : 'Nuevo'" disabled type="text" />
            </label>

            <label>
              <span>Descripcion</span>
              <input v-model="form.description" type="text" />
            </label>

            <label>
              <span>Estado</span>
              <select v-model="form.status">
                <option value="Active">Activo</option>
                <option value="Inactive">Inactivo</option>
              </select>
            </label>

            <div class="info-box">
              <span class="material-symbols-outlined">info</span>
              <p>Los tipos de combustible se usaran para clasificar los vehiculos registrados.</p>
            </div>

            <footer>
              <button type="button" @click="closeForm">Cancelarar</button>
              <button type="button" @click="saveForm">Guardar</button>
            </footer>
          </aside>
        </div>
      </Teleport>
    </div>
  </AdminShell>
</template>

<style scoped>
.fuel-types-page {
  padding: 34px 28px 54px;
}

.catalog-hero {
  align-items: end;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  margin-bottom: 24px;
}

.catalog-hero p {
  color: #f1b94b;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.12em;
  margin: 0 0 10px;
  text-transform: uppercase;
}

.catalog-hero h1 {
  font-size: clamp(2rem, 4vw, 3.25rem);
  letter-spacing: 0;
  line-height: 1;
  margin: 0;
  max-width: 760px;
}

.catalog-hero button,
.catalog-footer button,
.form-card button {
  align-items: center;
  border: 0;
  border-radius: 8px;
  display: inline-flex;
  font-weight: 900;
  gap: 8px;
  justify-content: center;
}

.catalog-hero button {
  background: #f1b94b;
  color: #15110a;
  min-height: 46px;
  padding: 0 18px;
}

.summary-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 22px;
}

.summary-grid article,
.catalog-card,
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

.catalog-message {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #aec6ff;
  font-weight: 800;
  margin: 0 0 18px;
  padding: 12px 14px;
}

.catalog-card {
  overflow: hidden;
}

.catalog-table {
  overflow-x: auto;
}

.catalog-row {
  align-items: center;
  border-bottom: 1px solid #252c39;
  color: #c7cfdd;
  display: grid;
  gap: 16px;
  grid-template-columns: 150px minmax(220px, 1fr) 120px 120px;
  min-height: 70px;
  padding: 0 20px;
}

.catalog-head {
  color: #7f8a9e;
  font-size: 0.74rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  min-height: 48px;
  text-transform: uppercase;
}

.fuel-cell {
  align-items: center;
  display: flex;
  gap: 10px;
}

.fuel-cell .material-symbols-outlined {
  color: #f1b94b;
  font-size: 1.2rem;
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

.catalog-footer {
  align-items: center;
  color: #8f9aad;
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
}

.catalog-footer div {
  display: flex;
  gap: 10px;
}

.catalog-footer button,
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
  max-width: min(420px, 100vw);
  overflow-y: auto;
  padding: 28px;
  width: 420px;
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

.info-box p {
  color: #8f9aad;
  line-height: 1.45;
}

.info-box {
  align-items: start;
  background: rgba(241, 185, 75, 0.08);
  border: 1px solid rgba(241, 185, 75, 0.18);
  border-radius: 8px;
  display: flex;
  gap: 10px;
  padding: 14px;
}

.info-box .material-symbols-outlined {
  color: #f1b94b;
}

.info-box p {
  margin: 0;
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

@media (max-width: 1040px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .fuel-types-page {
    padding: 24px 16px 44px;
  }

  .catalog-hero {
    align-items: stretch;
    flex-direction: column;
  }

  .catalog-row {
    min-width: 680px;
  }

  .catalog-footer {
    align-items: stretch;
    flex-direction: column;
    gap: 12px;
  }
}
</style>






