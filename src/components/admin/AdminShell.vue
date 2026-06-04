<script setup lang="ts">
import AdminSidebar from './AdminSidebar.vue'
import AdminTopbar from './AdminTopbar.vue'

type AdminSection =
  | 'dashboard'
  | 'vehicle-types'
  | 'brands'
  | 'models'
  | 'fuel-types'
  | 'vehicles'
  | 'clients'
  | 'employees'
  | 'inspections'
  | 'rentals'
  | 'reports'
  | 'settings'
  | 'support'

defineProps<{
  activeSection: AdminSection
  title: string
  eyebrow?: string
  searchPlaceholder?: string
}>()
</script>

<template>
  <main class="admin-shell">
    <AdminSidebar :active-section="activeSection" />
    <section class="admin-main">
      <AdminTopbar :eyebrow="eyebrow" :search-placeholder="searchPlaceholder" :title="title" />
      <slot />
    </section>
  </main>
</template>

<style scoped>
.admin-shell {
  background: #10131a;
  color: #f4f6fb;
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 280px minmax(0, 1fr);
  min-height: 100vh;
}

.admin-main {
  min-width: 0;
}

@media (max-width: 1180px) {
  .admin-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }
}

@media (max-width: 760px) {
  .admin-shell {
    display: block;
  }
}
</style>
