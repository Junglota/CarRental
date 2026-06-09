<script setup lang="ts">
import { useRouter } from 'vue-router'
import { getCurrentCustomer } from '../services/api'

withDefaults(
  defineProps<{
    activeSection?: 'fleet' | 'services' | 'location' | 'contact'
  }>(),
  {
    activeSection: 'fleet',
  },
)

const router = useRouter()

const navItems = [
  { section: 'fleet', label: 'Flota', to: '/#fleet' },
  { section: 'services', label: 'Servicios', to: '/Services' },
  { section: 'location', label: 'Sucursales', to: '/Location' },
  { section: 'contact', label: 'Contacto', to: '/Contact' },
] as const

async function openClientPortal() {
  try {
    await getCurrentCustomer()
    await router.push({ name: 'user-dashboard' })
  } catch {
    await router.push({ name: 'client-login', query: { redirect: '/dashboard' } })
  }
}
</script>

<template>
  <nav class="sticky top-0 z-50 bg-surface border-b border-outline-variant/20">
    <div class="flex justify-between items-center w-full px-container-padding h-20 max-w-7xl mx-auto">
      <RouterLink class="font-headline-h2 text-headline-h2 font-bold tracking-tighter text-primary" to="/">
        LUXEDRIVE
      </RouterLink>

      <div class="hidden md:flex gap-stack-lg items-center">
        <RouterLink
          v-for="item in navItems"
          :key="item.section"
          :to="item.to"
          class="font-body-md text-body-md transition-colors duration-200"
          :class="item.section === activeSection ? 'text-primary font-semibold border-b-2 border-primary pb-1' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest/50'"
        >
          {{ item.label }}
        </RouterLink>
      </div>

      <div class="flex items-center gap-stack-md">
        <button
          class="active:scale-95 transition-transform duration-150 p-2 text-on-surface-variant"
          type="button"
          aria-label="Cuenta de cliente"
          @click="openClientPortal"
        >
          <span class="material-symbols-outlined">account_circle</span>
        </button>
        <RouterLink
          class="bg-primary-container text-on-primary-container px-6 py-2 font-bold hover:opacity-90 transition-all active:scale-95 rounded-lg"
          to="/vehicles"
        >
          Reservar
        </RouterLink>
      </div>
    </div>
  </nav>
</template>
