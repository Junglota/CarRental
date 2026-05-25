<script setup lang="ts">
import { computed, reactive } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

type Vehicle = {
  id: number
  name: string
  category: string
  price: number
  seats: number
  fuel: string
  transmission: string
  image: string
}

const route = useRoute()

const vehicles: Vehicle[] = [
  {
    id: 1,
    name: 'Porsche 911 Carrera',
    category: 'Sports',
    price: 450,
    seats: 2,
    fuel: 'Gasoline',
    transmission: 'Automatic',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBTJSfpZrkUnbjDhf25B_olvvSqyPZd964ucxx1NA4ssJqjp0PWAQld7KlP0b55wY-EThbGw5qE2tG8dCCSeVvQPAZFl1o85gSDby8Gi7-fH_IZVYeL3favoa7IMyaD5Wd2yr1Dig7pwdBjFa7h6xJDNX9umAyD_-Hzd8gMJdC9dRM1QWY6UrCQGo7yOWonPh2vl_DYwJKDI8D0pyq_59U3vK0tQLtQpNpY5nsIR-9jw6VtwLi7pW2KvoV5RiLazG6z6L5lE0Vc45M',
  },
  {
    id: 2,
    name: 'BMW X5 xDrive',
    category: 'SUV',
    price: 180,
    seats: 7,
    fuel: 'Hybrid',
    transmission: 'Automatic',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB3e0hUrVcs3DBuY7Pm7zlTAqHTwH0YslLoJs2MamIcq51cJSuWFjMPoeinBMA6rcvfRlzmokk5FlQhZH2QcebkFQsY3fduntJFLHjkg-HuQCkEhH7TaDUJRiEAETkBrpuktfeA3BJ2gJsufoipgh9KkSNRsZhAp-GC79yXsu0wysMSejI9c1z4dYaCTvhfErLMvn6lt7yInl9A9gs6HSglpw7TW0pzYEf4dx7MduJxp-pM0KsFr3d_rRuXP1qCbPL8o4EE',
  },
  {
    id: 3,
    name: 'Tesla Model 3 Long Range',
    category: 'Electric',
    price: 120,
    seats: 5,
    fuel: 'Electric',
    transmission: 'Automatic',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDqZBwQrWagJJTbq7lgWPXV_VdpDvbpRanuvfwGgBSugdOcxViWQ__cgC4zvO0fEX1VNCglMoelq-1yLNPz0bSKuse2BZjBGOaAvin13NDV-8aZMxU4Lt2rk83I9KNp2abg0cY2ZSl5iffAQwdyy-u01INtB-lJdJQkmJA2RZ2YwjTjqMyw_3SMsWZ00OT7S_hpS47WPapyh_JffrLvBOAYDA33nZxGSBHF2LDa5oB7TnxhODaZ4HStiVvBGoEbPZQwiWFRuHm2fnQ',
  },
  {
    id: 4,
    name: 'Mercedes-Benz S-Class',
    category: 'Executive',
    price: 310,
    seats: 5,
    fuel: 'Gasoline',
    transmission: 'Automatic',
    image:
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=85',
  },
]

const defaultVehicle = vehicles[0] as Vehicle

const reservation = reactive({
  pickupDate: String(route.query.pickupDate ?? '2024-11-20'),
  pickupTime: String(route.query.pickupTime ?? '09:00'),
  dropoffDate: String(route.query.dropoffDate ?? '2024-11-22'),
  dropoffTime: String(route.query.dropoffTime ?? '17:00'),
  protection: 'Premium coverage',
  extras: {
    delivery: true,
    additionalDriver: false,
    childSeat: false,
  },
})

const selectedVehicle = computed<Vehicle>(() => {
  const id = Number(route.query.vehicleId ?? 1)
  return vehicles.find((vehicle) => vehicle.id === id) ?? defaultVehicle
})

const rentalDays = computed(() => {
  const start = new Date(`${reservation.pickupDate}T${reservation.pickupTime}`)
  const end = new Date(`${reservation.dropoffDate}T${reservation.dropoffTime}`)
  const diff = end.getTime() - start.getTime()

  if (Number.isNaN(diff) || diff <= 0) return 1
  return Math.max(1, Math.ceil(diff / 86_400_000))
})

const extrasTotal = computed(() => {
  return (
    (reservation.extras.delivery ? 35 : 0) +
    (reservation.extras.additionalDriver ? 24 : 0) +
    (reservation.extras.childSeat ? 12 : 0)
  )
})

const subtotal = computed(() => selectedVehicle.value.price * rentalDays.value)
const protectionTotal = computed(() => (reservation.protection === 'Premium coverage' ? 45 : 0))
const taxes = computed(() => Math.round((subtotal.value + extrasTotal.value + protectionTotal.value) * 0.18))
const total = computed(() => subtotal.value + extrasTotal.value + protectionTotal.value + taxes.value)

const backToVehiclesQuery = computed(() => ({
  pickupDate: reservation.pickupDate,
  pickupTime: reservation.pickupTime,
  dropoffDate: reservation.dropoffDate,
  dropoffTime: reservation.dropoffTime,
}))

const loginRedirect = computed(() => {
  const query = new URLSearchParams({
    vehicleId: String(selectedVehicle.value.id),
    pickupDate: reservation.pickupDate,
    pickupTime: reservation.pickupTime,
    dropoffDate: reservation.dropoffDate,
    dropoffTime: reservation.dropoffTime,
  })

  return `/reservation?${query.toString()}`
})
</script>

<template>
  <main class="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased">
    <header class="bg-surface border-b border-outline-variant/20">
      <div class="max-w-7xl mx-auto px-container-padding h-20 flex items-center justify-between gap-stack-md">
        <RouterLink class="font-headline-h2 text-headline-h2 font-bold tracking-tighter text-primary" to="/">
          LUXEDRIVE
        </RouterLink>
        <RouterLink
          class="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2"
          :to="{ name: 'available-vehicles', query: backToVehiclesQuery }"
        >
          <span class="material-symbols-outlined text-sm">arrow_back</span>
          Back to fleet
        </RouterLink>
      </div>
    </header>

    <section class="max-w-7xl mx-auto px-container-padding py-stack-lg">
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-stack-lg items-start">
        <div class="space-y-stack-lg">
          <div>
            <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
              Reservation details
            </p>
            <h1 class="font-headline-h1 text-headline-h1 max-w-4xl">Review and confirm.</h1>
            <p class="text-on-surface-variant max-w-2xl mt-stack-md">
              This checkout view is wired with local state only. It is ready for reservation,
              customer and payment endpoints once those contracts are defined.
            </p>
          </div>

          <section class="glass-panel rounded-xl overflow-hidden">
            <div class="grid grid-cols-1 md:grid-cols-[300px_1fr]">
              <img
                :alt="selectedVehicle.name"
                :src="selectedVehicle.image"
                class="w-full h-72 md:h-full object-cover"
              />
              <div class="p-stack-md">
                <p class="font-label-caps text-label-caps text-primary uppercase mb-stack-sm">
                  {{ selectedVehicle.category }}
                </p>
                <h2 class="font-headline-h2 text-[2rem] leading-tight font-bold mb-stack-md">
                  {{ selectedVehicle.name }}
                </h2>
                <div class="grid grid-cols-2 gap-stack-sm text-on-surface-variant">
                  <span class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">settings</span>
                    {{ selectedVehicle.transmission }}
                  </span>
                  <span class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">person</span>
                    {{ selectedVehicle.seats }} seats
                  </span>
                  <span class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">local_gas_station</span>
                    {{ selectedVehicle.fuel }}
                  </span>
                  <span class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">verified_user</span>
                    Inspected
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section class="bg-surface-container border border-outline-variant/30 rounded-xl p-stack-md">
            <h2 class="font-headline-h2 text-headline-h2 font-bold mb-stack-md">Trip schedule</h2>
            <div class="grid grid-cols-1 md:grid-cols-4 gap-stack-sm">
              <label class="space-y-stack-sm">
                <span class="form-label">Pick-up date</span>
                <input v-model="reservation.pickupDate" class="form-control" type="date" />
              </label>
              <label class="space-y-stack-sm">
                <span class="form-label">Pick-up time</span>
                <input v-model="reservation.pickupTime" class="form-control" type="time" />
              </label>
              <label class="space-y-stack-sm">
                <span class="form-label">Drop-off date</span>
                <input v-model="reservation.dropoffDate" class="form-control" type="date" />
              </label>
              <label class="space-y-stack-sm">
                <span class="form-label">Drop-off time</span>
                <input v-model="reservation.dropoffTime" class="form-control" type="time" />
              </label>
            </div>
          </section>

          <section class="bg-surface-container border border-outline-variant/30 rounded-xl p-stack-md">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-stack-md">
              <div>
                <p class="font-label-caps text-label-caps text-primary uppercase mb-stack-sm">
                  Customer
                </p>
                <h2 class="font-headline-h2 text-headline-h2 font-bold">Verified session customer</h2>
                <p class="text-on-surface-variant mt-stack-sm">
                  Customer identity and license profile will be supplied by the active session.
                </p>
              </div>
              <span class="bg-primary-container/10 text-primary-container px-4 py-2 rounded-lg font-bold">
                Ready
              </span>
            </div>
          </section>

          <section class="bg-surface-container border border-outline-variant/30 rounded-xl p-stack-md">
            <h2 class="font-headline-h2 text-headline-h2 font-bold mb-stack-md">Protection and extras</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-stack-sm">
              <label class="option-card">
                <input v-model="reservation.protection" type="radio" value="Premium coverage" />
                <span>
                  <strong>Premium coverage</strong>
                  <small>Zero-deductible protection and roadside support.</small>
                </span>
              </label>
              <label class="option-card">
                <input v-model="reservation.protection" type="radio" value="Standard coverage" />
                <span>
                  <strong>Standard coverage</strong>
                  <small>Basic protection for qualified drivers.</small>
                </span>
              </label>
              <label class="option-card">
                <input v-model="reservation.extras.delivery" type="checkbox" />
                <span>
                  <strong>Concierge delivery</strong>
                  <small>Vehicle delivered to your preferred location.</small>
                </span>
              </label>
              <label class="option-card">
                <input v-model="reservation.extras.additionalDriver" type="checkbox" />
                <span>
                  <strong>Additional driver</strong>
                  <small>Add a second verified driver to the reservation.</small>
                </span>
              </label>
            </div>
          </section>
        </div>

        <aside class="bg-surface border border-outline-variant/30 rounded-xl p-stack-md sticky top-24">
          <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
            Confirmation summary
          </p>
          <h2 class="font-headline-h2 text-[1.8rem] leading-tight font-bold mb-stack-md">
            {{ selectedVehicle.name }}
          </h2>

          <div class="space-y-stack-sm border-y border-outline-variant/20 py-stack-md mb-stack-md">
            <div class="summary-row">
              <span>Rental days</span>
              <strong>{{ rentalDays }}</strong>
            </div>
            <div class="summary-row">
              <span>Daily rate</span>
              <strong>${{ selectedVehicle.price }}</strong>
            </div>
            <div class="summary-row">
              <span>Vehicle subtotal</span>
              <strong>${{ subtotal }}</strong>
            </div>
            <div class="summary-row">
              <span>Protection</span>
              <strong>${{ protectionTotal }}</strong>
            </div>
            <div class="summary-row">
              <span>Extras</span>
              <strong>${{ extrasTotal }}</strong>
            </div>
            <div class="summary-row">
              <span>Taxes</span>
              <strong>${{ taxes }}</strong>
            </div>
          </div>

          <div class="summary-row text-primary mb-stack-md">
            <span class="font-bold">Total due</span>
            <strong class="text-[2.25rem] leading-none">${{ total }}</strong>
          </div>

          <RouterLink
            :to="{ name: 'client-login', query: { redirect: loginRedirect } }"
            class="w-full bg-primary-container text-on-primary-container py-4 rounded-lg font-bold hover:brightness-110 active:scale-[0.98] transition-all"
          >
            Confirm reservation
          </RouterLink>
          <p class="text-on-surface-variant font-body-sm text-body-sm mt-stack-sm">
            Confirmation remains local until the reservation endpoint is implemented.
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

.option-card {
  display: flex;
  gap: 0.75rem;
  min-height: 92px;
  border: 1px solid rgba(65, 71, 84, 0.58);
  border-radius: 0.75rem;
  padding: 1rem;
  background: rgba(16, 16, 18, 0.46);
}

.option-card input {
  margin-top: 0.25rem;
  accent-color: #f1b94b;
}

.option-card strong,
.option-card small {
  display: block;
}

.option-card small {
  color: #aeb4bf;
  margin-top: 0.25rem;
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
