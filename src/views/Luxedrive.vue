<script setup>
import { onMounted, onBeforeUnmount, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

const heroImage = ref(null)
const router = useRouter()

const reservation = reactive({
  pickupDate: '2024-11-20',
  pickupTime: '09:00',
  dropoffDate: '2024-11-22',
  dropoffTime: '17:00',
})

const navLinks = ['Fleet', 'Services', 'Locations', 'Contact']

const vehicles = [
  {
    name: 'Tesla Model 3',
    price: '$120/day',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDqZBwQrWagJJTbq7lgWPXV_VdpDvbpRanuvfwGgBSugdOcxViWQ__cgC4zvO0fEX1VNCglMoelq-1yLNPz0bSKuse2BZjBGOaAvin13NDV-8aZMxU4Lt2rk83I9KNp2abg0cY2ZSl5iffAQwdyy-u01INtB-lJdJQkmJA2RZ2YwjTjqMyw_3SMsWZ00OT7S_hpS47WPapyh_JffrLvBOAYDA33nZxGSBHF2LDa5oB7TnxhODaZ4HStiVvBGoEbPZQwiWFRuHm2fnQ',
    specs: [
      { icon: 'battery_charging_full', label: 'EV' },
      { icon: 'person', label: '5' },
    ],
  },
  {
    name: 'BMW X5',
    price: '$180/day',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3e0hUrVcs3DBuY7Pm7zlTAqHTwH0YslLoJs2MamIcq51cJSuWFjMPoeinBMA6rcvfRlzmokk5FlQhZH2QcebkFQsY3fduntJFLHjkg-HuQCkEhH7TaDUJRiEAETkBrpuktfeA3BJ2gJsufoipgh9KkSNRsZhAp-GC79yXsu0wysMSejI9c1z4dYaCTvhfErLMvn6lt7yInl9A9gs6HSglpw7TW0pzYEf4dx7ijwaLc7MduJxp-pM0KsFr3d_rRuXP1qCbPL8o4EE',
    specs: [
      { icon: 'settings', label: 'Auto' },
      { icon: 'person', label: '7' },
    ],
  },
  {
    name: 'Porsche 911',
    price: '$450/day',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBTJSfpZrkUnbjDhf25B_olvvSqyPZd964ucxx1NA4ssJqjp0PWAQld7KlP0b55wY-EThbGw5qE2tG8dCCSeVvQPAZFl1o85gSDby8Gi7-fH_IZVYeL3favoa7IMyaD5Wd2yr1Dig7pwdBjFa7h6xJDNX9umAyD_-Hzd8gMJdC9dRM1QWY6UrCQGo7yOWonPh2vl_DYwJKDI8D0pyq_59U3vK0tQLtQpNpY5nsIR-9jw6VtwLi7pW2KvoV5RiLazG6z6L5lE0Vc45M',
    specs: [
      { icon: 'speed', label: 'Sport' },
      { icon: 'person', label: '2' },
    ],
  },
]

const services = [
  {
    icon: 'support_agent',
    title: '24/7 Support',
    description: 'Our dedicated concierge team is available around the clock to assist with any request, ensuring a seamless journey from start to finish.',
  },
  {
    icon: 'verified_user',
    title: 'Comprehensive Insurance',
    description: 'Drive with total peace of mind. Every rental includes premium multi-point coverage and zero-deductible options for ultimate security.',
  },
  {
    icon: 'digital_out_of_home',
    title: 'Seamless Digital Inspection',
    description: 'Skip the paperwork. Our AI-driven digital inspection app records vehicle condition in seconds via your smartphone for instant pick-up.',
  },
]

const footerLinks = ['Privacy Policy', 'Terms of Service', 'Rental Agreement', 'Contact Support']

function openAvailableVehicles() {
  router.push({
    name: 'available-vehicles',
    query: {
      pickupDate: reservation.pickupDate,
      pickupTime: reservation.pickupTime,
      dropoffDate: reservation.dropoffDate,
      dropoffTime: reservation.dropoffTime,
    },
  })
}

function handleScroll() {
  if (!heroImage.value) return
  heroImage.value.style.transform = `scale(1.05) translateY(${window.scrollY * 0.2}px)`
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <main class="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased overflow-x-hidden">
    <nav class="sticky top-0 z-50 bg-surface border-b border-outline-variant/20">
      <div class="flex justify-between items-center w-full px-container-padding h-20 max-w-7xl mx-auto">
        <div class="font-headline-h2 text-headline-h2 font-bold tracking-tighter text-primary">LUXEDRIVE</div>

        <div class="hidden md:flex gap-stack-lg items-center">
          <a
            v-for="link in navLinks"
            :key="link"
            href="#"
            class="font-body-md text-body-md transition-colors duration-200"
            :class="link === 'Fleet' ? 'text-primary font-semibold border-b-2 border-primary pb-1' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest/50'"
          >
            {{ link }}
          </a>
        </div>

        <div class="flex items-center gap-stack-md">
          <button class="active:scale-95 transition-transform duration-150 p-2 text-on-surface-variant" type="button">
            <RouterLink :to="{ name: 'client-login', query: { redirect: '/' } }">
              <span class="material-symbols-outlined">account_circle</span>
            </RouterLink>
          </button>
          <button
            @click="openAvailableVehicles"
            class="bg-primary-container text-on-primary-container px-6 py-2 font-bold hover:opacity-90 transition-all active:scale-95 rounded-lg"
            type="button"
          >
            Book Now
          </button>
        </div>
      </div>
    </nav>

    <section class="relative min-h-[921px] flex items-center overflow-hidden">
      <div class="absolute inset-0 z-0">
        <img
          ref="heroImage"
          alt="Porsche 911"
          class="w-full h-full object-cover object-center scale-105"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBqIz_go6LOZT0xD061wHlgS9kCBgK0S1mAfcrG3xcc7wSGmJ4KD7POqpVimT6AOf1nzhTmqmBfyY-WBs4FmitE2ZE_btm9n6ycPLS2diTm3NPE_1QBy6yeBvoalstZLw5FAw29kEhxtib0ISRFoQDrqkRWZnRjNJt5vpCSzqGy7wi9jV6UWZU4NVFEHJLzatHXPVR8urAMHOIneLUz8q9IvIJcVv-q28GfDVBiyjl6HUUHwXQYRWnxhdzkHJMvntlc6gFLB6H5_bQ"
        />
        <div class="absolute inset-0 hero-gradient"></div>
      </div>

      <div class="relative z-10 w-full max-w-7xl mx-auto px-container-padding flex flex-col md:flex-row items-center gap-stack-lg">
        <div class="w-full md:w-1/2">
          <h1 class="font-headline-h1 text-headline-h1 text-on-background mb-stack-md">
            Engineered for <span class="text-primary-container">Precision</span>. Built for the Driven.
          </h1>
          <p class="text-on-surface-variant max-w-md mb-stack-lg">
            Experience the pinnacle of automotive engineering with our curated fleet of luxury and performance vehicles.
          </p>
        </div>

        <div class="w-full md:w-1/2 flex justify-end">
          <div class="glass-panel p-stack-lg rounded-xl w-full max-w-md shadow-2xl">
            <h3 class="font-headline-h2 text-headline-h2 mb-stack-lg">Quick Reservation</h3>

            <div class="space-y-stack-md">
              <div class="space-y-stack-sm">
                <label class="font-label-caps text-label-caps text-on-surface-variant uppercase">Pick-up</label>
                <div class="grid grid-cols-2 gap-stack-sm">
                  <div class="bg-surface-container border border-outline-variant p-stack-sm rounded flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">calendar_today</span>
                    <input v-model="reservation.pickupDate" class="bg-transparent border-none text-on-surface focus:ring-0 p-0 w-full text-body-sm" type="date" />
                  </div>
                  <div class="bg-surface-container border border-outline-variant p-stack-sm rounded flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">schedule</span>
                    <input v-model="reservation.pickupTime" class="bg-transparent border-none text-on-surface focus:ring-0 p-0 w-full text-body-sm" type="time" />
                  </div>
                </div>
              </div>

              <div class="space-y-stack-sm">
                <label class="font-label-caps text-label-caps text-on-surface-variant uppercase">Drop-off</label>
                <div class="grid grid-cols-2 gap-stack-sm">
                  <div class="bg-surface-container border border-outline-variant p-stack-sm rounded flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">calendar_today</span>
                    <input v-model="reservation.dropoffDate" class="bg-transparent border-none text-on-surface focus:ring-0 p-0 w-full text-body-sm" type="date" />
                  </div>
                  <div class="bg-surface-container border border-outline-variant p-stack-sm rounded flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-sm">schedule</span>
                    <input v-model="reservation.dropoffTime" class="bg-transparent border-none text-on-surface focus:ring-0 p-0 w-full text-body-sm" type="time" />
                  </div>
                </div>
              </div>
            </div>

            <button
              @click="openAvailableVehicles"
              class="w-full mt-stack-lg bg-primary-container text-on-primary-container py-4 font-bold text-headline-h2 rounded shadow-lg shadow-primary-container/20 hover:brightness-110 active:scale-[0.98] transition-all"
              type="button"
            >
              Search Fleet
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="py-stack-lg bg-surface">
      <div class="max-w-7xl mx-auto px-container-padding">
        <div class="flex justify-between items-end mb-stack-lg">
          <div>
            <h2 class="font-label-caps text-label-caps text-primary mb-stack-sm uppercase">Curated Selection</h2>
            <h3 class="font-headline-h1 text-headline-h1">Our Fleet</h3>
          </div>
          <RouterLink
            class="text-primary font-semibold flex items-center gap-2 group"
            :to="{ name: 'available-vehicles' }"
          >
            View All Vehicles
            <span class="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
          </RouterLink>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-stack-lg">
          <article v-for="vehicle in vehicles" :key="vehicle.name" class="bg-surface-container border border-outline-variant/30 rounded overflow-hidden group">
            <div class="h-48 overflow-hidden relative">
              <img :alt="vehicle.name" :src="vehicle.image" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            </div>
            <div class="p-stack-md">
              <div class="flex justify-between items-start mb-stack-sm">
                <h4 class="font-headline-h2 text-headline-h2">{{ vehicle.name }}</h4>
                <span class="font-data-mono text-data-mono text-primary">{{ vehicle.price }}</span>
              </div>

              <div class="flex gap-4 mb-stack-md text-on-surface-variant">
                <div v-for="spec in vehicle.specs" :key="spec.label" class="flex items-center gap-1">
                  <span class="material-symbols-outlined text-sm">{{ spec.icon }}</span>
                  {{ spec.label }}
                </div>
              </div>

              <button
                @click="openAvailableVehicles"
                class="w-full border border-primary-container text-primary-container font-bold py-2 hover:bg-primary-container/10 transition-colors active:scale-95"
                type="button"
              >
                Book Now
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="py-stack-lg bg-surface-container-lowest">
      <div class="max-w-7xl mx-auto px-container-padding">
        <div class="text-center mb-stack-lg">
          <h2 class="font-label-caps text-label-caps text-primary mb-stack-sm uppercase tracking-widest">Excellence Guaranteed</h2>
          <h3 class="font-headline-h1 text-headline-h1">Premium Service</h3>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-stack-lg">
          <article v-for="service in services" :key="service.title" class="p-stack-lg border border-outline-variant/10 bg-surface rounded hover:border-primary/40 transition-colors">
            <div class="w-12 h-12 bg-primary-container/10 flex items-center justify-center mb-stack-md">
              <span class="material-symbols-outlined text-primary-container filled-icon">{{ service.icon }}</span>
            </div>
            <h4 class="font-headline-h2 text-headline-h2 mb-stack-sm">{{ service.title }}</h4>
            <p class="text-on-surface-variant font-body-sm text-body-sm">{{ service.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <footer class="bg-surface-container-lowest border-t border-outline-variant/10">
      <div class="flex flex-col md:flex-row justify-between items-center w-full px-container-padding py-stack-lg max-w-7xl mx-auto gap-stack-md">
        <div class="flex flex-col gap-stack-sm">
          <div class="font-headline-h2 text-headline-h2 font-bold text-primary">LUXEDRIVE</div>
          <p class="font-body-sm text-body-sm text-on-surface-variant max-w-xs">Engineered for those who demand precision and exclusivity in every mile.</p>
        </div>

        <div class="flex flex-wrap justify-center gap-stack-md">
          <a v-for="link in footerLinks" :key="link" class="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors" href="#">
            {{ link }}
          </a>
        </div>

        <div class="text-center md:text-right">
          <div class="flex justify-center md:justify-end gap-4 mb-2">
            <span class="material-symbols-outlined text-on-surface-variant hover:text-primary cursor-pointer">social_leaderboard</span>
            <span class="material-symbols-outlined text-on-surface-variant hover:text-primary cursor-pointer">mail</span>
          </div>
          <div class="font-body-sm text-body-sm text-on-surface-variant">
            © 2024 LUXEDRIVE PREMIUM CAR RENTALS. ENGINEERED FOR PRECISION.
          </div>
        </div>
      </div>
    </footer>
  </main>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');

html {
  scroll-behavior: smooth;
}

.glass-panel {
  background: rgba(32, 31, 31, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(65, 71, 84, 0.3);
}

.hero-gradient {
  background: linear-gradient(180deg, rgba(19, 19, 19, 0) 0%, rgba(19, 19, 19, 1) 100%);
}

.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}

.filled-icon {
  font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
</style>
