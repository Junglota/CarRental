<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

type Vehicle = {
  id: number
  name: string
  category: string
  price: number
  image: string
}

const route = useRoute()
const showPaymentModal = ref(false)

const vehicles: Vehicle[] = [
  {
    id: 1,
    name: 'Porsche 911 Carrera',
    category: 'Sports',
    price: 450,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBTJSfpZrkUnbjDhf25B_olvvSqyPZd964ucxx1NA4ssJqjp0PWAQld7KlP0b55wY-EThbGw5qE2tG8dCCSeVvQPAZFl1o85gSDby8Gi7-fH_IZVYeL3favoa7IMyaD5Wd2yr1Dig7pwdBjFa7h6xJDNX9umAyD_-Hzd8gMJdC9dRM1QWY6UrCQGo7yOWonPh2vl_DYwJKDI8D0pyq_59U3vK0tQLtQpNpY5nsIR-9jw6VtwLi7pW2KvoV5RiLazG6z6L5lE0Vc45M',
  },
  {
    id: 2,
    name: 'BMW X5 xDrive',
    category: 'SUV',
    price: 180,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB3e0hUrVcs3DBuY7Pm7zlTAqHTwH0YslLoJs2MamIcq51cJSuWFjMPoeinBMA6rcvfRlzmokk5FlQhZH2QcebkFQsY3fduntJFLHjkg-HuQCkEhH7TaDUJRiEAETkBrpuktfeA3BJ2gJsufoipgh9KkSNRsZhAp-GC79yXsu0wysMSejI9c1z4dYaCTvhfErLMvn6lt7MduJxp-pM0KsFr3d_rRuXP1qCbPL8o4EE',
  },
  {
    id: 3,
    name: 'Tesla Model 3 Long Range',
    category: 'Electric',
    price: 120,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDqZBwQrWagJJTbq7lgWPXV_VdpDvbpRanuvfwGgBSugdOcxViWQ__cgC4zvO0fEX1VNCglMoelq-1yLNPz0bSKuse2BZjBGOaAvin13NDV-8aZMxU4Lt2rk83I9KNp2abg0cY2ZSl5iffAQwdyy-u01INtB-lJdJQkmJA2RZ2YwjTjqMyw_3SMsWZ00OT7S_hpS47WPapyh_JffrLvBOAYDA33nZxGSBHF2LDa5oB7TnxhODaZ4HStiVvBGoEbPZQwiWFRuHm2fnQ',
  },
  {
    id: 4,
    name: 'Mercedes-Benz S-Class',
    category: 'Executive',
    price: 310,
    image:
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=85',
  },
]

const defaultVehicle = vehicles[0] as Vehicle

const payment = reactive({
  method: 'Card',
  cardNumber: '',
  holder: '',
  expiry: '',
  cvv: '',
})

const selectedVehicle = computed<Vehicle>(() => {
  const id = Number(route.query.vehicleId ?? 1)
  return vehicles.find((vehicle) => vehicle.id === id) ?? defaultVehicle
})

const pickupDate = computed(() => String(route.query.pickupDate ?? '2024-11-20'))
const pickupTime = computed(() => String(route.query.pickupTime ?? '09:00'))
const dropoffDate = computed(() => String(route.query.dropoffDate ?? '2024-11-22'))
const dropoffTime = computed(() => String(route.query.dropoffTime ?? '17:00'))
const total = computed(() => Number(route.query.total ?? selectedVehicle.value.price))
const processingFee = computed(() => Math.max(8, Math.round(total.value * 0.025)))
const amountToPay = computed(() => total.value + processingFee.value)

const reservationQuery = computed(() => ({
  vehicleId: String(selectedVehicle.value.id),
  pickupDate: pickupDate.value,
  pickupTime: pickupTime.value,
  dropoffDate: dropoffDate.value,
  dropoffTime: dropoffTime.value,
}))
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
          :to="{ name: 'reservation-details', query: reservationQuery }"
        >
          <span class="material-symbols-outlined text-sm">arrow_back</span>
          Back to reservation
        </RouterLink>
      </div>
    </header>

    <section class="max-w-7xl mx-auto px-container-padding py-stack-lg">
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-stack-lg items-start">
        <div class="space-y-stack-lg">
          <div>
            <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
              Portal de Pagos y Confirmacion
            </p>
            <h1 class="font-headline-h1 text-headline-h1 max-w-4xl">Secure payment.</h1>
            <p class="text-on-surface-variant max-w-2xl mt-stack-md">
              This payment form is a front-end demo. Payment processing and booking settlement will
              be connected after the API and authenticated session are ready.
            </p>
          </div>

          <section class="glass-panel rounded-xl p-stack-lg">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-stack-md mb-stack-lg">
              <div>
                <p class="font-label-caps text-label-caps text-primary uppercase mb-stack-sm">Payment method</p>
                <h2 class="font-headline-h2 text-[2rem] leading-tight font-bold">Choose how to pay</h2>
              </div>
              <div class="flex gap-stack-sm">
                <button
                  v-for="method in ['Card', 'Transfer']"
                  :key="method"
                  @click="payment.method = method"
                  :class="payment.method === method ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface-variant'"
                  class="px-4 py-2 rounded-lg font-bold transition-all"
                  type="button"
                >
                  {{ method }}
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-stack-sm">
              <label class="space-y-stack-sm md:col-span-2">
                <span class="payment-label">Card number</span>
                <input v-model="payment.cardNumber" class="payment-control" placeholder="4242 4242 4242 4242" type="text" />
              </label>
              <label class="space-y-stack-sm md:col-span-2">
                <span class="payment-label">Cardholder</span>
                <input v-model="payment.holder" class="payment-control" placeholder="Alex Morgan" type="text" />
              </label>
              <label class="space-y-stack-sm">
                <span class="payment-label">Expiry</span>
                <input v-model="payment.expiry" class="payment-control" placeholder="08/28" type="text" />
              </label>
              <label class="space-y-stack-sm">
                <span class="payment-label">CVV</span>
                <input v-model="payment.cvv" class="payment-control" placeholder="123" type="password" />
              </label>
            </div>

            <div class="mt-stack-lg grid grid-cols-1 md:grid-cols-3 gap-stack-sm">
              <article class="payment-feature">
                <span class="material-symbols-outlined text-primary">lock</span>
                <strong>Encrypted checkout</strong>
              </article>
              <article class="payment-feature">
                <span class="material-symbols-outlined text-primary">receipt_long</span>
                <strong>Instant receipt</strong>
              </article>
              <article class="payment-feature">
                <span class="material-symbols-outlined text-primary">verified_user</span>
                <strong>Verified booking</strong>
              </article>
            </div>
          </section>
        </div>

        <aside class="bg-surface border border-outline-variant/30 rounded-xl overflow-hidden sticky top-24">
          <img :alt="selectedVehicle.name" :src="selectedVehicle.image" class="w-full h-52 object-cover" />
          <div class="p-stack-md">
            <p class="font-label-caps text-label-caps text-primary uppercase mb-stack-sm">
              {{ selectedVehicle.category }}
            </p>
            <h2 class="font-headline-h2 text-[1.8rem] leading-tight font-bold mb-stack-md">
              {{ selectedVehicle.name }}
            </h2>

            <div class="space-y-stack-sm border-y border-outline-variant/20 py-stack-md mb-stack-md">
              <div class="payment-row">
                <span>Pickup</span>
                <strong>{{ pickupDate }} · {{ pickupTime }}</strong>
              </div>
              <div class="payment-row">
                <span>Drop-off</span>
                <strong>{{ dropoffDate }} · {{ dropoffTime }}</strong>
              </div>
              <div class="payment-row">
                <span>Reservation total</span>
                <strong>${{ total }}</strong>
              </div>
              <div class="payment-row">
                <span>Processing fee</span>
                <strong>${{ processingFee }}</strong>
              </div>
            </div>

            <div class="payment-row text-primary mb-stack-md">
              <span class="font-bold">Amount to pay</span>
              <strong class="text-[2.25rem] leading-none">${{ amountToPay }}</strong>
            </div>

            <button
              @click="showPaymentModal = true"
              class="w-full bg-primary-container text-on-primary-container py-4 rounded-lg font-bold hover:brightness-110 active:scale-[0.98] transition-all"
              type="button"
            >
              Pay ${{ amountToPay }}
            </button>
          </div>
        </aside>
      </div>
    </section>

    <Teleport to="body">
      <div v-if="showPaymentModal" class="payment-modal-overlay">
        <section class="payment-modal-card bg-surface border border-outline-variant/30 rounded-xl p-stack-lg text-center shadow-2xl">
          <div class="mx-auto mb-stack-md grid h-16 w-16 place-items-center rounded-full bg-primary-container text-on-primary-container">
            <span class="material-symbols-outlined text-[2rem]">check</span>
          </div>
          <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
            Payment completed
          </p>
          <h2 class="font-headline-h2 text-[2rem] leading-tight font-bold mb-stack-sm">
            Your reservation is confirmed.
          </h2>
          <p class="text-on-surface-variant mb-stack-lg">
            Demo payment approved for {{ selectedVehicle.name }}. A receipt and pickup instructions
            will be available from the customer portal.
          </p>
          <div class="grid grid-cols-1 gap-stack-sm">
            <RouterLink
              class="bg-primary-container text-on-primary-container py-3 rounded-lg font-bold"
              to="/"
            >
              Return home
            </RouterLink>
            <button
              @click="showPaymentModal = false"
              class="text-on-surface-variant hover:text-primary transition-colors py-2"
              type="button"
            >
              Close
            </button>
          </div>
        </section>
      </div>
    </Teleport>
  </main>
</template>

<style scoped>
.payment-label {
  color: #aeb4bf;
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1rem;
  text-transform: uppercase;
}

.payment-control {
  width: 100%;
  min-height: 48px;
  border: 1px solid rgba(65, 71, 84, 0.8);
  border-radius: 0.5rem;
  background: rgba(16, 16, 18, 0.82);
  color: #f7f7f8;
  padding: 0 0.85rem;
}

.payment-feature {
  align-items: center;
  background: rgba(16, 16, 18, 0.46);
  border: 1px solid rgba(65, 71, 84, 0.58);
  border-radius: 0.75rem;
  display: flex;
  gap: 0.75rem;
  min-height: 76px;
  padding: 1rem;
}

.payment-row {
  align-items: center;
  display: flex;
  gap: 1rem;
  justify-content: space-between;
}

.payment-row span {
  color: #aeb4bf;
}

.payment-modal-overlay {
  align-items: center;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 1rem;
  position: fixed;
  z-index: 1000;
}

.payment-modal-card {
  max-width: 28rem;
  width: min(100%, 28rem);
}
</style>
