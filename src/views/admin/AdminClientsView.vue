<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AdminShell from '../../components/admin/AdminShell.vue'
import AdminFilterPanel from '../../components/admin/AdminFilterPanel.vue'
import { catalogCode, createResource, deleteResource, listResource, updateResource, type RecordStatus } from '../../services/adminCrud'

type Client = {
  id: number
  name: string
  identificationNumber: string
  creditCardNumber: string
  creditLimit: number
  personType: 'Fisica' | 'Juridica'
  status: RecordStatus
}

const clients = ref<Client[]>([])
const currencyFormatter = new Intl.NumberFormat('en-US', { currency: 'USD', style: 'currency' })

const isFormOpen = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const isLoading = ref(false)
const errorMessage = ref('')
const filters = reactive({
  search: '',
  personType: '',
  status: '',
})
const form = reactive<Client>({
  id: 0,
  name: '',
  identificationNumber: '',
  creditCardNumber: '',
  creditLimit: 0,
  personType: 'Fisica',
  status: 'Active',
})

const totals = computed(() => [
  { label: 'Total Clientes', value: String(clients.value.length), icon: 'group' },
  { label: 'Fisicas', value: String(clients.value.filter((item) => item.personType === 'Fisica').length), icon: 'person' },
  { label: 'Juridicas', value: String(clients.value.filter((item) => item.personType === 'Juridica').length), icon: 'domain' },
  { label: 'Activos', value: String(clients.value.filter((item) => item.status === 'Active').length), icon: 'check_circle' },
])

async function loadClients() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    clients.value = await listResource<Client>('/api/clients')
  } catch {
    errorMessage.value = 'No se pudieron cargar los clientes.'
  } finally {
    isLoading.value = false
  }
}

function openCreateForm() {
  formMode.value = 'create'
  form.id = 0
  form.name = ''
  form.identificationNumber = ''
  form.creditCardNumber = ''
  form.creditLimit = 0
  form.personType = 'Fisica'
  form.status = 'Active'
  isFormOpen.value = true
}

function openEditarForm(client: Client) {
  formMode.value = 'edit'
  Object.assign(form, client)
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
}

const filteredClients = computed(() =>
  clients.value.filter((client) => {
    const search = filters.search.toLowerCase().trim()
    const searchMatches =
      !search || client.name.toLowerCase().includes(search) || client.identificationNumber.toLowerCase().includes(search)
    const typeMatches = !filters.personType || client.personType === filters.personType
    const statusMatches = !filters.status || client.status === filters.status

    return searchMatches && typeMatches && statusMatches
  }),
)

function clearFilters() {
  filters.search = ''
  filters.personType = ''
  filters.status = ''
}

async function saveForm() {
  const payload = { ...form }
  if (formMode.value === 'create') {
    delete (payload as Partial<Client>).id
    await createResource('/api/clients', payload)
  } else {
    await updateResource('/api/clients', payload)
  }
  closeForm()
  await loadClients()
}

async function removeClient(client: Client) {
  await deleteResource('/api/clients', client.id)
  await loadClients()
}

onMounted(loadClients)
</script>

<template>
  <AdminShell active-section="clients" search-placeholder="Buscar clientes..." title="Clientes">
    <div class="clients-page">
      <section class="clients-hero">
        <div>
          <p>Gestion de Clientes</p>
          <h1>Administra los arrendatarios registrados.</h1>
        </div>
        <div class="hero-actions">
          <button type="button">
            <span class="material-symbols-outlined">download</span>
            Exportar
          </button>
          <button type="button" @click="openCreateForm">
            <span class="material-symbols-outlined">person_add</span>
            Nuevo Cliente
          </button>
        </div>
      </section>
      <p v-if="errorMessage" class="clients-message">{{ errorMessage }}</p>
      <p v-else-if="isLoading" class="clients-message">Cargando clientes...</p>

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
          <span>Cliente / Cedula</span>
          <input v-model="filters.search" type="search" placeholder="Buscar cliente..." />
        </label>

        <label>
          <span>Tipo Persona</span>
          <select v-model="filters.personType">
            <option value="">Todos los tipos</option>
            <option>Fisica</option>
            <option>Juridica</option>
          </select>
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

      <section class="clients-card">
        <div class="clients-table">
          <div class="client-row client-head">
            <span>Identificador</span>
            <span>Nombre</span>
            <span>Cedula</span>
            <span>Tarjeta CR</span>
            <span>Tipo Persona</span>
            <span>Limite Credito</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>

          <div v-for="client in filteredClients" :key="client.id" class="client-row">
            <strong>{{ catalogCode('CLI', client.id) }}</strong>
            <span>{{ client.name }}</span>
            <span>{{ client.identificationNumber }}</span>
            <span>{{ client.creditCardNumber }}</span>
            <span>{{ client.personType }}</span>
            <span>{{ currencyFormatter.format(client.creditLimit) }}</span>
            <span class="status-pill" :class="{ inactive: client.status === 'Inactive' }">{{ client.status === 'Active' ? 'Activo' : 'Inactivo' }}</span>
            <span class="action-buttons">
              <button type="button" aria-label="Editar" @click="openEditarForm(client)">
                <span class="material-symbols-outlined">edit</span>
              </button>
              <button type="button" aria-label="Eliminar" @click="removeClient(client)">
                <span class="material-symbols-outlined">delete</span>
              </button>
            </span>
          </div>
        </div>

        <footer class="clients-footer">
          <span>Mostrando {{ filteredClients.length }} de {{ clients.length }} clientes</span>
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
              <h2>{{ formMode === 'create' ? 'Nuevo Cliente' : 'Editar Cliente' }}</h2>
              <button type="button" aria-label="Cerrar" @click="closeForm">
                <span class="material-symbols-outlined">close</span>
              </button>
            </header>

            <label>
              <span>Identificador</span>
              <input :value="form.id ? catalogCode('CLI', form.id) : 'Nuevo'" disabled type="text" />
            </label>

            <label>
              <span>Nombre</span>
              <input v-model="form.name" type="text" />
            </label>

            <label>
              <span>Cedula / RNC</span>
              <input v-model="form.identificationNumber" type="text" />
            </label>

            <label>
              <span>No. Tarjeta CR</span>
              <input v-model="form.creditCardNumber" type="text" />
            </label>

            <label>
              <span>Limite de Credito</span>
              <input v-model.number="form.creditLimit" min="0" type="number" />
            </label>

            <div class="form-grid">
              <label>
                <span>Tipo Persona</span>
                <select v-model="form.personType">
                  <option>Fisica</option>
                  <option>Juridica</option>
                </select>
              </label>

              <label>
                <span>Estado</span>
                <select v-model="form.status">
                  <option value="Active">Activo</option>
                  <option value="Inactive">Inactivo</option>
                </select>
              </label>
            </div>

            <footer>
              <button type="button" @click="closeForm">Cancelarar</button>
              <button type="button" @click="saveForm">Guardar Cliente</button>
            </footer>
          </aside>
        </div>
      </Teleport>
    </div>
  </AdminShell>
</template>

<style scoped>
.clients-page {
  padding: 34px 28px 54px;
}

.clients-hero {
  align-items: end;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  margin-bottom: 24px;
}

.clients-hero p {
  color: #f1b94b;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.12em;
  margin: 0 0 10px;
  text-transform: uppercase;
}

.clients-hero h1 {
  font-size: clamp(2rem, 4vw, 3.25rem);
  letter-spacing: 0;
  line-height: 1;
  margin: 0;
  max-width: 760px;
}

.hero-actions {
  display: flex;
  gap: 12px;
}

.hero-actions button,
.clients-footer button,
.form-card button {
  align-items: center;
  border: 0;
  border-radius: 8px;
  display: inline-flex;
  font-weight: 900;
  gap: 8px;
  justify-content: center;
}

.hero-actions button:first-child,
.clients-footer button,
.form-card footer button:first-child {
  background: transparent;
  border: 1px solid #2b3240;
  color: #dfe5ef;
}

.hero-actions button {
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
.clients-card,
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

.clients-message {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #aec6ff;
  font-weight: 800;
  margin: 0 0 18px;
  padding: 12px 14px;
}

.clients-card {
  overflow: hidden;
}

.clients-table {
  overflow-x: auto;
}

.client-row {
  align-items: center;
  border-bottom: 1px solid #252c39;
  color: #c7cfdd;
  display: grid;
  gap: 16px;
  grid-template-columns: 130px minmax(230px, 1fr) 150px 130px 130px 150px 110px 110px;
  min-height: 72px;
  padding: 0 20px;
}

.client-head {
  color: #7f8a9e;
  font-size: 0.74rem;
  font-weight: 950;
  letter-spacing: 0.1em;
  min-height: 48px;
  text-transform: uppercase;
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

.clients-footer {
  align-items: center;
  color: #8f9aad;
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
}

.clients-footer div {
  display: flex;
  gap: 10px;
}

.clients-footer button,
.form-card footer button:first-child {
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
  .clients-page {
    padding: 24px 16px 44px;
  }

  .clients-hero,
  .hero-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .summary-grid,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .client-row {
    min-width: 1160px;
  }

  .clients-footer {
    align-items: stretch;
    flex-direction: column;
    gap: 12px;
  }
}
</style>






