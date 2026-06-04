<script setup lang="ts">
import { RouterLink } from 'vue-router'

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
}>()

const navItems: Array<{
  section: AdminSection
  label: string
  icon: string
  to: string
}> = [
  { section: 'dashboard', label: 'Dashboard', icon: 'dashboard', to: '/admin/dashboard' },
  { section: 'vehicle-types', label: 'Vehicle Types', icon: 'category', to: '/admin/vehicle-types' },
  { section: 'brands', label: 'Brands', icon: 'sell', to: '/admin/brands' },
  { section: 'models', label: 'Models', icon: 'view_in_ar', to: '/admin/models' },
  { section: 'fuel-types', label: 'Fuel Types', icon: 'local_gas_station', to: '/admin/fuel-types' },
  { section: 'vehicles', label: 'Vehicles', icon: 'directions_car', to: '/admin/vehicles' },
  { section: 'clients', label: 'Clients', icon: 'group', to: '/admin/clients' },
  { section: 'employees', label: 'Employees', icon: 'badge', to: '/admin/employees' },
  { section: 'inspections', label: 'Inspections', icon: 'fact_check', to: '/admin/inspections' },
  { section: 'rentals', label: 'Rentals', icon: 'key', to: '/admin/rentals' },
  { section: 'reports', label: 'Reports', icon: 'analytics', to: '/admin/reports' },
  { section: 'settings', label: 'Settings', icon: 'settings', to: '/admin/settings' },
  { section: 'support', label: 'Support', icon: 'help', to: '/admin/support' },
]
</script>

<template>
  <aside class="admin-sidebar">
    <RouterLink class="admin-brand" to="/admin/dashboard">
      <span class="material-symbols-outlined">directions_car</span>
      <span>
        <strong>RentCar Admin</strong>
        <small>Fleet Management</small>
      </span>
    </RouterLink>

    <nav class="admin-nav" aria-label="Admin navigation">
      <RouterLink
        v-for="item in navItems"
        :key="item.section"
        class="admin-nav-item"
        :class="{ active: item.section === activeSection }"
        :to="item.to"
      >
        <span class="material-symbols-outlined">{{ item.icon }}</span>
        {{ item.label }}
      </RouterLink>
    </nav>
  </aside>
</template>

<style scoped>
.admin-sidebar {
  background: #0f1117;
  border-right: 1px solid #2b3240;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 28px 18px;
}

.admin-brand {
  align-items: center;
  color: #f4f6fb;
  display: flex;
  gap: 12px;
  margin-bottom: 34px;
  min-height: 48px;
}

.admin-brand > .material-symbols-outlined {
  align-items: center;
  background: #f1b94b;
  border-radius: 10px;
  color: #15110a;
  display: inline-flex;
  height: 42px;
  justify-content: center;
  width: 42px;
}

.admin-brand span:last-child {
  display: grid;
  gap: 2px;
}

.admin-brand strong {
  font-size: 1rem;
  letter-spacing: 0;
}

.admin-brand small {
  color: #8f9aad;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.admin-nav {
  display: grid;
  gap: 6px;
}

.admin-nav-item {
  align-items: center;
  border-radius: 8px;
  color: #a8b1c2;
  display: flex;
  font-weight: 750;
  gap: 12px;
  min-height: 42px;
  padding: 0 12px;
}

.admin-nav-item:hover,
.admin-nav-item.active {
  background: rgba(241, 185, 75, 0.12);
  color: #ffe2a3;
}

.admin-nav-item.active {
  box-shadow: inset 3px 0 0 #f1b94b;
}

.admin-nav-item .material-symbols-outlined {
  font-size: 1.25rem;
}

@media (max-width: 1180px) {
  .admin-sidebar {
    padding-inline: 10px;
  }

  .admin-brand span:last-child,
  .admin-nav-item {
    font-size: 0;
  }

  .admin-brand {
    justify-content: center;
  }

  .admin-nav-item {
    justify-content: center;
    padding: 0;
  }

  .admin-nav-item .material-symbols-outlined {
    font-size: 1.35rem;
  }
}

@media (max-width: 760px) {
  .admin-sidebar {
    display: none;
  }
}
</style>
