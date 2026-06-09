<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import LandingTopbar from '../../components/LandingTopbar.vue'
import { apiFetch } from '../../services/api'

type Vehicle = {
  id: number
  name: string
  category: string
  price: number
  transmission: string
  pasajeros: number
  fuel: string
  location: string
  status: string
  image: string
  tags: string[]
}

type ApiVehicle = {
  id: number
  description: string
  plateNumber: string
  dailyRate: number
  status: string
  photoUrl: string | null
  vehicleType?: { description: string }
  brand?: { description: string }
  vehicleModel?: { description: string }
  fuelType?: { description: string }
}

const route = useRoute()

function dateInputValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const today = new Date()
const tomorrow = new Date(today)
tomorrow.setDate(today.getDate() + 1)

const filters = reactive({
  pickupDate: String(route.query.pickupDate ?? dateInputValue(today)),
  pickupTime: String(route.query.pickupTime ?? '09:00'),
  dropoffDate: String(route.query.dropoffDate ?? dateInputValue(tomorrow)),
  dropoffTime: String(route.query.dropoffTime ?? '17:00'),
  category: 'Todos',
  sort: 'Recomendados',
})

const fallbackImages = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBTJSfpZrkUnbjDhf25B_olvvSqyPZd964ucxx1NA4ssJqjp0PWAQld7KlP0b55wY-EThbGw5qE2tG8dCCSeVvQPAZFl1o85gSDby8Gi7-fH_IZVYeL3favoa7IMyaD5Wd2yr1Dig7pwdBjFa7h6xJDNX9umAyD_-Hzd8gMJdC9dRM1QWY6UrCQGo7yOWonPh2vl_DYwJKDI8D0pyq_59U3vK0tQLtQpNpY5nsIR-9jw6VtwLi7pW2KvoV5RiLazG6z6L5lE0Vc45M',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB3e0hUrVcs3DBuY7Pm7zlTAqHTwH0YslLoJs2MamIcq51cJSuWFjMPoeinBMA6rcvfRlzmokk5FlQhZH2QcebkFQsY3fduntJFLHjkg-HuQCkEhH7TaDUJRiEAETkBrpuktfeA3BJ2gJsufoipgh9KkSNRsZhAp-GC79yXsu0wysMSejI9c1z4dYaCTvhfErLMvn6lt7yInl9A9gs6HSglpw7TW0pzYEf4dx7MduJxp-pM0KsFr3d_rRuXP1qCbPL8o4EE',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDqZBwQrWagJJTbq7lgWPXV_VdpDvbpRanuvfwGgBSugdOcxViWQ__cgC4zvO0fEX1VNCglMoelq-1yLNPz0bSKuse2BZjBGOaAvin13NDV-8aZMxU4Lt2rk83I9KNp2abg0cY2ZSl5iffAQwdyy-u01INtB-lJdJQkmJA2RZ2YwjTjqMyw_3SMsWZ00OT7S_hpS47WPapyh_JffrLvBOAYDA33nZxGSBHF2LDa5oB7TnxhODaZ4HStiVvBGoEbPZQwiWFRuHm2fnQ',
  'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=85',
]

function fallbackImage(index: number) {
  return fallbackImages[index % fallbackImages.length] ?? fallbackImages[0] ?? ''
}

const fallbackVehicles: Vehicle[] = [
  {
    id: 1,
    name: 'Porsche 911 Carrera',
    category: 'Deportivo',
    price: 450,
    transmission: 'Automatico',
    pasajeros: 2,
    fuel: 'Gasolina',
    location: 'Sucursal Centro',
    status: 'Confirmacion inmediata',
    image: fallbackImage(0),
    tags: ['Seguro premium', 'Alto desempeno', 'Bajo kilometraje'],
  },
  {
    id: 2,
    name: 'BMW X5 xDrive',
    category: 'SUV',
    price: 180,
    transmission: 'Automatico',
    pasajeros: 7,
    fuel: 'Hibrido',
    location: 'Terminal del aeropuerto',
    status: 'Disponible ahora',
    image: fallbackImage(1),
    tags: ['Confort familiar', 'Recogida en aeropuerto', 'Equipaje adicional'],
  },
  {
    id: 3,
    name: 'Tesla Model 3 Long Range',
    category: 'Electrico',
    price: 120,
    transmission: 'Automatico',
    pasajeros: 5,
    fuel: 'Electrico',
    location: 'Centro de la ciudad',
    status: 'Carga incluida',
    image: fallbackImage(2),
    tags: ['Prioridad electrica', 'Autopilot', 'Cero emisiones'],
  },
]

const vehicles = ref<Vehicle[]>(fallbackVehicles)
const isLoading = ref(false)
const errorMessage = ref('')

const categories = computed(() => [
  'Todos',
  ...Array.from(new Set(vehicles.value.map((vehicle) => vehicle.category))).filter(Boolean),
])

const filteredVehicles = computed(() => {
  const listed =
    filters.category === 'Todos'
      ? vehicles.value
      : vehicles.value.filter((vehicle) => vehicle.category === filters.category)

  return [...listed].sort((first, second) => {
    if (filters.sort === 'Menor precio') return first.price - second.price
    if (filters.sort === 'Mayor precio') return second.price - first.price
    return first.id - second.id
  })
})

function vehicleName(vehicle: ApiVehicle) {
  const description = vehicle.description?.trim()
  const brand = vehicle.brand?.description?.trim()
  const model = vehicle.vehicleModel?.description?.trim()
  const lowerDescription = description?.toLowerCase() ?? ''

  if (description && ((brand && lowerDescription.includes(brand.toLowerCase())) || (model && lowerDescription.includes(model.toLowerCase())))) {
    return description
  }

  return [brand, model, description].filter(Boolean).join(' ') || 'Vehiculo'
}

function availabilityQuery() {
  const from = new Date(`${filters.pickupDate}T${filters.pickupTime}`).toISOString()
  const to = new Date(`${filters.dropoffDate}T${filters.dropoffTime}`).toISOString()

  return `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
}

function mapVehicle(vehicle: ApiVehicle, index: number): Vehicle {
  const category = vehicle.vehicleType?.description ?? 'General'
  const lowerCategory = category.toLowerCase()

  return {
    id: vehicle.id,
    name: vehicleName(vehicle),
    category,
    price: Number(vehicle.dailyRate ?? 0),
    transmission: 'Automatico',
    pasajeros: lowerCategory.includes('camioneta') || lowerCategory.includes('furgoneta') ? 7 : 5,
    fuel: vehicle.fuelType?.description ?? 'Combustible',
    location: 'Sucursal Principal',
    status: vehicle.status === 'Available' ? 'Disponible ahora' : vehicle.status,
    image: vehicle.photoUrl || fallbackImage(index),
    tags: [vehicle.plateNumber, vehicle.fuelType?.description ?? '', category].filter(Boolean),
  }
}

async function loadVehicles() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const availableVehicles = await apiFetch<ApiVehicle[]>(`/api/vehicles/available?${availabilityQuery()}`)
    vehicles.value = availableVehicles.map(mapVehicle)
  } catch (error) {
    errorMessage.value = error instanceof Error
      ? error.message
      : 'No se pudo cargar la flota desde el API. Mostrando datos de referencia.'
    vehicles.value = fallbackVehicles
  } finally {
    isLoading.value = false
  }
}

onMounted(loadVehicles)
</script>

<template>
  <main class="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased">
    <LandingTopbar active-section="fleet" />

    <section class="border-b border-outline-variant/20 bg-surface-container-lowest">
      <div class="max-w-7xl mx-auto px-container-padding py-stack-lg">
        <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
          Vehiculos disponibles
        </p>
        <div class="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-stack-lg items-end">
          <div>
            <h1 class="font-headline-h1 text-headline-h1 max-w-4xl">
              Elige tu vehiculo.
            </h1>
            <p class="text-on-surface-variant max-w-2xl mt-stack-md">
              Explora los vehiculos disponibles de la flota y continua con tu reserva.
            </p>
          </div>
          <div class="text-primary font-data-mono text-data-mono">
            {{ filteredVehicles.length }} resultados
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-container-padding py-stack-lg">
      <p v-if="errorMessage" class="fleet-message">{{ errorMessage }}</p>
      <p v-else-if="isLoading" class="fleet-message">Cargando vehiculos disponibles...</p>

      <div class="glass-panel rounded-xl p-stack-md mb-stack-lg">
        <div class="grid grid-cols-1 md:grid-cols-7 gap-stack-sm">
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Recogida</span>
            <input v-model="filters.pickupDate" class="filter-control" type="date" />
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Hora</span>
            <input v-model="filters.pickupTime" class="filter-control" type="time" />
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Devolucion</span>
            <input v-model="filters.dropoffDate" class="filter-control" type="date" />
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Hora</span>
            <input v-model="filters.dropoffTime" class="filter-control" type="time" />
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Categoria</span>
            <select v-model="filters.category" class="filter-control">
              <option v-for="category in categories" :key="category">{{ category }}</option>
            </select>
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Ordenar</span>
            <select v-model="filters.sort" class="filter-control">
              <option>Recomendados</option>
              <option>Menor precio</option>
              <option>Mayor precio</option>
            </select>
          </label>
          <div class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Disponibilidad</span>
            <button class="filter-button" type="button" :disabled="isLoading" @click="loadVehicles">
              <span class="material-symbols-outlined text-sm">refresh</span>
              {{ isLoading ? 'Actualizando' : 'Actualizar' }}
            </button>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-stack-md">
        <article
          v-for="vehicle in filteredVehicles"
          :key="vehicle.id"
          class="bg-surface-container border border-outline-variant/30 rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-[320px_1fr_auto] group"
        >
          <div class="h-64 md:h-full overflow-hidden">
            <img
              :alt="vehicle.name"
              :src="vehicle.image"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div class="p-stack-md">
            <div class="flex flex-wrap items-center gap-2 mb-stack-sm">
              <span class="font-label-caps text-label-caps uppercase text-primary">{{ vehicle.category }}</span>
              <span class="text-on-surface-variant">•</span>
              <span class="text-on-surface-variant">{{ vehicle.status }}</span>
            </div>
            <h2 class="font-headline-h2 text-[1.65rem] leading-tight font-bold mb-stack-sm">
              {{ vehicle.name }}
            </h2>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-stack-sm text-on-surface-variant mb-stack-md">
              <span class="flex items-center gap-2">
                <span class="material-symbols-outlined text-primary text-sm">settings</span>
                {{ vehicle.transmission }}
              </span>
              <span class="flex items-center gap-2">
                <span class="material-symbols-outlined text-primary text-sm">person</span>
                {{ vehicle.pasajeros }} pasajeros
              </span>
              <span class="flex items-center gap-2">
                <span class="material-symbols-outlined text-primary text-sm">local_gas_station</span>
                {{ vehicle.fuel }}
              </span>
              <span class="flex items-center gap-2">
                <span class="material-symbols-outlined text-primary text-sm">location_on</span>
                {{ vehicle.location }}
              </span>
            </div>

            <div class="flex flex-wrap gap-2">
              <span
                v-for="tag in vehicle.tags"
                :key="tag"
                class="bg-primary-container/10 text-primary-container px-3 py-1 rounded font-body-sm text-body-sm"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <aside class="p-stack-md border-t md:border-t-0 md:border-l border-outline-variant/20 flex md:flex-col justify-between gap-stack-md">
            <div>
              <p class="text-on-surface-variant font-body-sm text-body-sm">Desde</p>
              <p class="font-headline-h2 text-[2rem] leading-none text-primary">
                USD {{ vehicle.price.toLocaleString('en-US') }}
              </p>
              <p class="text-on-surface-variant font-body-sm text-body-sm">por dia</p>
            </div>
            <RouterLink
              :to="{
                name: 'reservation-details',
                query: {
                  vehicleId: String(vehicle.id),
                  pickupDate: filters.pickupDate,
                  pickupTime: filters.pickupTime,
                  dropoffDate: filters.dropoffDate,
                  dropoffTime: filters.dropoffTime,
                },
              }"
              class="bg-primary-container text-on-primary-container px-6 py-3 rounded-lg font-bold hover:brightness-110 active:scale-95 transition-all"
            >
              Continuar
            </RouterLink>
          </aside>
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
.filter-control {
  width: 100%;
  min-height: 44px;
  border: 1px solid rgba(65, 71, 84, 0.8);
  border-radius: 0.5rem;
  background: rgba(37, 39, 43, 0.92);
  color: #f7f7f8;
  padding: 0 0.75rem;
}

.filter-button {
  align-items: center;
  background: #f1b94b;
  border: 0;
  border-radius: 0.5rem;
  color: #17120a;
  display: inline-flex;
  font-weight: 900;
  gap: 0.45rem;
  justify-content: center;
  min-height: 44px;
  padding: 0 0.9rem;
  width: 100%;
}

.filter-button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.fleet-message {
  background: rgba(234, 179, 8, 0.12);
  border: 1px solid rgba(234, 179, 8, 0.24);
  border-radius: 0.5rem;
  color: #fde68a;
  font-weight: 800;
  margin: 0 0 1rem;
  padding: 0.85rem 1rem;
}
</style>




