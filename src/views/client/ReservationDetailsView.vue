<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import LandingTopbar from '../../components/LandingTopbar.vue'
import { apiFetch, getCurrentCustomer, type AuthUser } from '../../services/api'

type ApiVehicle = {
  id: number
  description: string
  plateNumber: string
  dailyRate: number
  photoUrl: string | null
  vehicleType?: { description: string }
  brand?: { description: string }
  vehicleModel?: { description: string }
  fuelType?: { description: string }
}

const route = useRoute()
const router = useRouter()

function dateInputValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const today = new Date()
const tomorrow = new Date(today)
tomorrow.setDate(today.getDate() + 1)

const reservation = reactive({
  pickupDate: String(route.query.pickupDate ?? dateInputValue(today)),
  pickupTime: String(route.query.pickupTime ?? '09:00'),
  dropoffDate: String(route.query.dropoffDate ?? dateInputValue(tomorrow)),
  dropoffTime: String(route.query.dropoffTime ?? '17:00'),
})

const vehicle = ref<ApiVehicle | null>(null)
const user = ref<AuthUser | null>(null)
const isLoading = ref(false)
const isConfirming = ref(false)
const errorMessage = ref('')

const fallbackImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBTJSfpZrkUnbjDhf25B_olvvSqyPZd964ucxx1NA4ssJqjp0PWAQld7KlP0b55wY-EThbGw5qE2tG8dCCSeVvQPAZFl1o85gSDby8Gi7-fH_IZVYeL3favoa7IMyaD5Wd2yr1Dig7pwdBjFa7h6xJDNX9umAyD_-Hzd8gMJdC9dRM1QWY6UrCQGo7yOWonPh2vl_DYwJKDI8D0pyq_59U3vK0tQLtQpNpY5nsIR-9jw6VtwLi7pW2KvoV5RiLazG6z6L5lE0Vc45M'

const selectedVehicleName = computed(() =>
  vehicle.value ? vehicleName(vehicle.value) : 'Vehiculo seleccionado',
)

const rentalStart = computed(() => new Date(`${reservation.pickupDate}T${reservation.pickupTime}`))
const rentalEnd = computed(() => new Date(`${reservation.dropoffDate}T${reservation.dropoffTime}`))

const rentalDays = computed(() => {
  const diff = rentalEnd.value.getTime() - rentalStart.value.getTime()

  if (Number.isNaN(diff) || diff <= 0) return 1
  return Math.max(1, Math.ceil(diff / 86_400_000))
})

const dailyRate = computed(() => Number(vehicle.value?.dailyRate ?? 0))
const total = computed(() => dailyRate.value * rentalDays.value)

const backToVehiclesQuery = computed(() => ({
  pickupDate: reservation.pickupDate,
  pickupTime: reservation.pickupTime,
  dropoffDate: reservation.dropoffDate,
  dropoffTime: reservation.dropoffTime,
}))

function currency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

function vehicleName(item: ApiVehicle) {
  const description = item.description?.trim()
  const brand = item.brand?.description?.trim()
  const model = item.vehicleModel?.description?.trim()
  const lowerDescription = description?.toLowerCase() ?? ''

  if (description && ((brand && lowerDescription.includes(brand.toLowerCase())) || (model && lowerDescription.includes(model.toLowerCase())))) {
    return description
  }

  return [brand, model, description].filter(Boolean).join(' ') || 'Vehiculo seleccionado'
}

function availabilityQuery() {
  const from = new Date(`${reservation.pickupDate}T${reservation.pickupTime}`).toISOString()
  const to = new Date(`${reservation.dropoffDate}T${reservation.dropoffTime}`).toISOString()

  return `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
}

async function loadReservation() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const vehicles = await apiFetch<ApiVehicle[]>(`/api/vehicles/available?${availabilityQuery()}`)
    const vehicleId = Number(route.query.vehicleId ?? vehicles[0]?.id)
    const selectedVehicle = vehicles.find((item) => item.id === vehicleId) ?? null

    if (!selectedVehicle) {
      vehicle.value = null
      errorMessage.value = vehicleId
        ? 'Ese vehiculo ya esta rentado para el rango de fechas seleccionado.'
        : 'No hay vehiculos disponibles para el rango de fechas seleccionado.'
      return
    }

    vehicle.value = selectedVehicle

    try {
      user.value = await getCurrentCustomer()
    } catch {
      user.value = null
    }
  } catch {
    errorMessage.value = 'No se pudo cargar el vehiculo seleccionado.'
  } finally {
    isLoading.value = false
  }
}

async function confirmReservation() {
  errorMessage.value = ''

  if (!vehicle.value) {
    errorMessage.value = 'Selecciona un vehiculo disponible antes de confirmar.'
    return
  }

  if (!user.value) {
    await router.push({
      name: 'client-login',
      query: { redirect: route.fullPath },
    })
    return
  }

  isConfirming.value = true

  try {
    const availableVehicles = await apiFetch<ApiVehicle[]>(`/api/vehicles/available?${availabilityQuery()}`)
    const stillAvailable = availableVehicles.some((item) => item.id === vehicle.value?.id)

    if (!stillAvailable) {
      errorMessage.value = 'Ese vehiculo ya esta rentado para el rango de fechas seleccionado.'
      return
    }

    await apiFetch('/api/rentals/web-reservation', {
      method: 'POST',
      body: JSON.stringify({
        rentalNumber: `WEB-${Date.now().toString().slice(-8)}`,
        employeeId: 0,
        vehicleId: vehicle.value.id,
        clientId: user.value.clientId,
        rentDate: rentalStart.value.toISOString(),
        returnDate: rentalEnd.value.toISOString(),
        dailyAmount: dailyRate.value,
        days: rentalDays.value,
        comment: 'Reserva realizada desde la app web.',
      }),
    })

    await router.push({ name: 'user-dashboard' })
  } catch (error) {
    errorMessage.value = error instanceof Error
      ? error.message
      : 'No se pudo confirmar la reservacion. Intenta nuevamente.'
  } finally {
    isConfirming.value = false
  }
}

onMounted(loadReservation)
</script>

<template>
  <main class="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased">
    <LandingTopbar active-section="fleet" />

    <section class="max-w-7xl mx-auto px-container-padding py-stack-lg">
      <RouterLink
        class="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-stack-md"
        :to="{ name: 'available-vehicles', query: backToVehiclesQuery }"
      >
        <span class="material-symbols-outlined text-sm">arrow_back</span>
        Volver a la flota
      </RouterLink>

      <div class="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-stack-lg items-start">
        <div class="space-y-stack-lg">
          <div>
            <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
              Detalles de reservacion
            </p>
            <h1 class="font-headline-h1 text-headline-h1 max-w-4xl">Revisa y confirma.</h1>
            <p class="text-on-surface-variant max-w-2xl mt-stack-md">
              Confirma los datos de tu renta. Si no tienes sesion activa, te llevaremos al login y volveras a esta pantalla.
            </p>
          </div>

          <p v-if="errorMessage" class="reservation-message error">{{ errorMessage }}</p>
          <p v-else-if="isLoading" class="reservation-message">Cargando reservacion...</p>

          <section class="glass-panel rounded-xl overflow-hidden">
            <div class="grid grid-cols-1 md:grid-cols-[300px_1fr]">
              <img
                :alt="selectedVehicleName"
                :src="vehicle?.photoUrl || fallbackImage"
                class="w-full h-72 md:h-full object-cover"
              />
              <div class="p-stack-md">
                <p class="font-label-caps text-label-caps text-primary uppercase mb-stack-sm">
                  {{ vehicle?.vehicleType?.description ?? 'Vehiculo' }}
                </p>
                <h2 class="font-headline-h2 text-[2rem] leading-tight font-bold mb-stack-md">
                  {{ selectedVehicleName }}
                </h2>
                <div class="grid grid-cols-2 gap-stack-sm text-on-surface-variant">
                  <span class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">confirmation_number</span>
                    {{ vehicle?.plateNumber ?? 'Sin placa' }}
                  </span>
                  <span class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">local_gas_station</span>
                    {{ vehicle?.fuelType?.description ?? 'Combustible' }}
                  </span>
                  <span class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">paid</span>
                    {{ currency(dailyRate) }} / dia
                  </span>
                  <span class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">verified_user</span>
                    Disponible
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section class="bg-surface-container border border-outline-variant/30 rounded-xl p-stack-md">
            <h2 class="font-headline-h2 text-headline-h2 font-bold mb-stack-md">Horario de la renta</h2>
            <div class="grid grid-cols-1 md:grid-cols-4 gap-stack-sm">
              <label class="space-y-stack-sm">
                <span class="form-label">Recogida date</span>
                <input v-model="reservation.pickupDate" class="form-control" type="date" />
              </label>
              <label class="space-y-stack-sm">
                <span class="form-label">Recogida time</span>
                <input v-model="reservation.pickupTime" class="form-control" type="time" />
              </label>
              <label class="space-y-stack-sm">
                <span class="form-label">Devolucion date</span>
                <input v-model="reservation.dropoffDate" class="form-control" type="date" />
              </label>
              <label class="space-y-stack-sm">
                <span class="form-label">Devolucion time</span>
                <input v-model="reservation.dropoffTime" class="form-control" type="time" />
              </label>
            </div>
          </section>

          <section class="bg-surface-container border border-outline-variant/30 rounded-xl p-stack-md">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-stack-md">
              <div>
                <p class="font-label-caps text-label-caps text-primary uppercase mb-stack-sm">
                  Cliente
                </p>
                <h2 class="font-headline-h2 text-headline-h2 font-bold">
                  {{ user?.fullName ?? 'Sesion requerida' }}
                </h2>
                <p class="text-on-surface-variant mt-stack-sm">
                  {{ user ? user.email : 'Inicia sesion para confirmar esta reservacion.' }}
                </p>
              </div>
              <span class="bg-primary-container/10 text-primary-container px-4 py-2 rounded-lg font-bold">
                {{ user ? 'Listo' : 'Login requerido' }}
              </span>
            </div>
          </section>
        </div>

        <aside class="bg-surface border border-outline-variant/30 rounded-xl p-stack-md sticky top-24">
          <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
            Resumen de confirmacion
          </p>
          <h2 class="font-headline-h2 text-[1.8rem] leading-tight font-bold mb-stack-md">
            {{ selectedVehicleName }}
          </h2>

          <div class="space-y-stack-sm border-y border-outline-variant/20 py-stack-md mb-stack-md">
            <div class="summary-row">
              <span>Dias de renta</span>
              <strong>{{ rentalDays }}</strong>
            </div>
            <div class="summary-row">
              <span>Tarifa diaria</span>
              <strong>{{ currency(dailyRate) }}</strong>
            </div>
            <div class="summary-row">
              <span>Total a pagar</span>
              <strong>{{ rentalDays }} x {{ currency(dailyRate) }}</strong>
            </div>
          </div>

          <div class="summary-row text-primary mb-stack-md">
            <span class="font-bold">Total a pagar</span>
            <strong class="text-[2.25rem] leading-none">{{ currency(total) }}</strong>
          </div>

          <button
            class="w-full bg-primary-container text-on-primary-container py-4 rounded-lg font-bold hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-60"
            :disabled="isConfirming || !vehicle"
            type="button"
            @click="confirmReservation"
          >
            {{ isConfirming ? 'Confirmando...' : 'Confirmar reserva' }}
          </button>
          <p class="text-on-surface-variant font-body-sm text-body-sm mt-stack-sm">
            Las reservas web quedan pendientes de aprobacion administrativa.
          </p>
        </aside>
      </div>
    </section>
  </main>
</template>

<style scoped>
.form-label {
  color: #aeb4bf;
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1rem;
  text-transform: uppercase;
}

.form-control {
  width: 100%;
  min-height: 46px;
  border: 1px solid rgba(65, 71, 84, 0.8);
  border-radius: 0.5rem;
  background: rgba(16, 16, 18, 0.82);
  color: #f7f7f8;
  padding: 0 0.75rem;
}

.reservation-message {
  background: rgba(234, 179, 8, 0.12);
  border: 1px solid rgba(234, 179, 8, 0.24);
  border-radius: 0.5rem;
  color: #fde68a;
  font-weight: 800;
  padding: 0.85rem 1rem;
}

.reservation-message.error {
  background: rgba(248, 113, 113, 0.12);
  border-color: rgba(248, 113, 113, 0.28);
  color: #fca5a5;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.summary-row span {
  color: #aeb4bf;
}
</style>




