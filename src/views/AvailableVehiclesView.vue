<script setup lang="ts">
import { computed, reactive } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

type Vehicle = {
  id: number
  name: string
  category: string
  price: number
  transmission: string
  seats: number
  fuel: string
  location: string
  status: string
  image: string
  tags: string[]
}

const route = useRoute()

const filters = reactive({
  pickupDate: String(route.query.pickupDate ?? '2024-11-20'),
  pickupTime: String(route.query.pickupTime ?? '09:00'),
  dropoffDate: String(route.query.dropoffDate ?? '2024-11-22'),
  dropoffTime: String(route.query.dropoffTime ?? '17:00'),
  category: 'All',
  sort: 'Recommended',
})

const vehicles: Vehicle[] = [
  {
    id: 1,
    name: 'Porsche 911 Carrera',
    category: 'Sports',
    price: 450,
    transmission: 'Automatic',
    seats: 2,
    fuel: 'Gasoline',
    location: 'Downtown Hub',
    status: 'Instant confirmation',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBTJSfpZrkUnbjDhf25B_olvvSqyPZd964ucxx1NA4ssJqjp0PWAQld7KlP0b55wY-EThbGw5qE2tG8dCCSeVvQPAZFl1o85gSDby8Gi7-fH_IZVYeL3favoa7IMyaD5Wd2yr1Dig7pwdBjFa7h6xJDNX9umAyD_-Hzd8gMJdC9dRM1QWY6UrCQGo7yOWonPh2vl_DYwJKDI8D0pyq_59U3vK0tQLtQpNpY5nsIR-9jw6VtwLi7pW2KvoV5RiLazG6z6L5lE0Vc45M',
    tags: ['Premium insurance', 'Performance package', 'Low mileage'],
  },
  {
    id: 2,
    name: 'BMW X5 xDrive',
    category: 'SUV',
    price: 180,
    transmission: 'Automatic',
    seats: 7,
    fuel: 'Hybrid',
    location: 'Airport Terminal',
    status: 'Available now',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB3e0hUrVcs3DBuY7Pm7zlTAqHTwH0YslLoJs2MamIcq51cJSuWFjMPoeinBMA6rcvfRlzmokk5FlQhZH2QcebkFQsY3fduntJFLHjkg-HuQCkEhH7TaDUJRiEAETkBrpuktfeA3BJ2gJsufoipgh9KkSNRsZhAp-GC79yXsu0wysMSejI9c1z4dYaCTvhfErLMvn6lt7yInl9A9gs6HSglpw7TW0pzYEf4dx7MduJxp-pM0KsFr3d_rRuXP1qCbPL8o4EE',
    tags: ['Family comfort', 'Airport pickup', 'Extra luggage'],
  },
  {
    id: 3,
    name: 'Tesla Model 3 Long Range',
    category: 'Electric',
    price: 120,
    transmission: 'Automatic',
    seats: 5,
    fuel: 'Electric',
    location: 'City Center',
    status: 'Charging included',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDqZBwQrWagJJTbq7lgWPXV_VdpDvbpRanuvfwGgBSugdOcxViWQ__cgC4zvO0fEX1VNCglMoelq-1yLNPz0bSKuse2BZjBGOaAvin13NDV-8aZMxU4Lt2rk83I9KNp2abg0cY2ZSl5iffAQwdyy-u01INtB-lJdJQkmJA2RZ2YwjTjqMyw_3SMsWZ00OT7S_hpS47WPapyh_JffrLvBOAYDA33nZxGSBHF2LDa5oB7TnxhODaZ4HStiVvBGoEbPZQwiWFRuHm2fnQ',
    tags: ['EV priority', 'Autopilot', 'Zero emissions'],
  },
  {
    id: 4,
    name: 'Mercedes-Benz S-Class',
    category: 'Executive',
    price: 310,
    transmission: 'Automatic',
    seats: 5,
    fuel: 'Gasoline',
    location: 'Premium Lounge',
    status: 'Concierge delivery',
    image:
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=85',
    tags: ['Executive cabin', 'Driver option', 'Quiet ride'],
  },
]

const categories = ['All', 'Sports', 'SUV', 'Electric', 'Executive']

const filteredVehicles = computed(() => {
  const listed =
    filters.category === 'All'
      ? vehicles
      : vehicles.filter((vehicle) => vehicle.category === filters.category)

  return [...listed].sort((first, second) => {
    if (filters.sort === 'Price low') return first.price - second.price
    if (filters.sort === 'Price high') return second.price - first.price
    return first.id - second.id
  })
})
</script>

<template>
  <main class="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased">
    <header class="bg-surface border-b border-outline-variant/20">
      <div class="max-w-7xl mx-auto px-container-padding h-20 flex items-center justify-between gap-stack-md">
        <RouterLink class="font-headline-h2 text-headline-h2 font-bold tracking-tighter text-primary" to="/">
          LUXEDRIVE
        </RouterLink>
        <RouterLink class="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2" to="/">
          <span class="material-symbols-outlined text-sm">arrow_back</span>
          Back home
        </RouterLink>
      </div>
    </header>

    <section class="border-b border-outline-variant/20 bg-surface-container-lowest">
      <div class="max-w-7xl mx-auto px-container-padding py-stack-lg">
        <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
          Available vehicles
        </p>
        <div class="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-stack-lg items-end">
          <div>
            <h1 class="font-headline-h1 text-headline-h1 max-w-4xl">
              Select your drive.
            </h1>
            <p class="text-on-surface-variant max-w-2xl mt-stack-md">
              Vehicles shown here are local sample data for the UI flow. The same filter state can
              later be sent to view-specific availability endpoints.
            </p>
          </div>
          <div class="text-primary font-data-mono text-data-mono">
            {{ filteredVehicles.length }} matches
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-container-padding py-stack-lg">
      <div class="glass-panel rounded-xl p-stack-md mb-stack-lg">
        <div class="grid grid-cols-1 md:grid-cols-6 gap-stack-sm">
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Pick-up</span>
            <input v-model="filters.pickupDate" class="filter-control" type="date" />
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Time</span>
            <input v-model="filters.pickupTime" class="filter-control" type="time" />
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Drop-off</span>
            <input v-model="filters.dropoffDate" class="filter-control" type="date" />
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Time</span>
            <input v-model="filters.dropoffTime" class="filter-control" type="time" />
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Class</span>
            <select v-model="filters.category" class="filter-control">
              <option v-for="category in categories" :key="category">{{ category }}</option>
            </select>
          </label>
          <label class="space-y-stack-sm md:col-span-1">
            <span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Sort</span>
            <select v-model="filters.sort" class="filter-control">
              <option>Recommended</option>
              <option>Price low</option>
              <option>Price high</option>
            </select>
          </label>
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
                {{ vehicle.seats }} seats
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
              <p class="text-on-surface-variant font-body-sm text-body-sm">From</p>
              <p class="font-headline-h2 text-[2rem] leading-none text-primary">${{ vehicle.price }}</p>
              <p class="text-on-surface-variant font-body-sm text-body-sm">per day</p>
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
              Continue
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
</style>
