<script setup lang="ts">
import AdminShell from '../../components/admin/AdminShell.vue'

type AdminSection =
  | 'dashboard'
  | 'vehicle-types'
  | 'brands'
  | 'models'
  | 'fuel-types'
  | 'vehicles'
  | 'clients'
  | 'inspections'
  | 'rentals'
  | 'reports'
  | 'settings'
  | 'support'

defineProps<{
  activeSection: AdminSection
  title: string
  description: string
}>()
</script>

<template>
  <AdminShell :active-section="activeSection" :title="title">
    <section class="placeholder-page">
      <div>
        <span class="material-symbols-outlined">construction</span>
        <p>Administrative Module</p>
        <h1>{{ title }}</h1>
        <strong>{{ description }}</strong>
      </div>
    </section>
  </AdminShell>
</template>

<style scoped>
.placeholder-page {
  display: grid;
  min-height: calc(100vh - 76px);
  padding: 32px;
  place-items: center;
}

.placeholder-page div {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 12px;
  max-width: 720px;
  padding: 42px;
  text-align: center;
}

.placeholder-page .material-symbols-outlined {
  color: #f1b94b;
  font-size: 3rem;
}

.placeholder-page p {
  color: #f1b94b;
  font-size: 0.78rem;
  font-weight: 950;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.placeholder-page h1 {
  font-size: clamp(2rem, 5vw, 4rem);
  letter-spacing: 0;
  line-height: 1;
  margin: 10px 0 14px;
}

.placeholder-page strong {
  color: #a8b1c2;
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.5;
}
</style>
