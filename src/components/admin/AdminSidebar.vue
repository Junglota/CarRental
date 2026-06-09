<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getCurrentStaff, type AuthUser } from '../../services/api'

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

const vehicleSections: AdminSection[] = ['vehicles', 'vehicle-types', 'brands', 'models', 'fuel-types']

const props = defineProps<{
  activeSection: AdminSection
}>()

const user = ref<AuthUser | null>(null)
const isVehicleGroupActivo = computed(() => vehicleSections.includes(props.activeSection))
const visibleMainNavItems = computed(() =>
  mainNavItems.filter((item) => item.section !== 'employees' || user.value?.role === 'Admin'),
)

const mainNavItems: Array<{
  section: AdminSection
  label: string
  icon: string
  to: string
}> = [
  { section: 'dashboard', label: 'Panel', icon: 'dashboard', to: '/admin/dashboard' },
  { section: 'inspections', label: 'Inspecciones', icon: 'fact_check', to: '/admin/inspections' },
  { section: 'rentals', label: 'Rentas', icon: 'key', to: '/admin/rentals' },
  { section: 'clients', label: 'Clientes', icon: 'group', to: '/admin/clients' },
  { section: 'employees', label: 'Empleados', icon: 'badge', to: '/admin/employees' },
]

const vehicleNavItems: Array<{
  section: AdminSection
  label: string
  icon: string
  to: string
}> = [
  { section: 'vehicles', label: 'Gestionar vehiculos', icon: 'directions_car', to: '/admin/vehicles' },
  { section: 'vehicle-types', label: 'Tipos de vehiculo', icon: 'category', to: '/admin/vehicle-types' },
  { section: 'brands', label: 'Marcas', icon: 'sell', to: '/admin/brands' },
  { section: 'models', label: 'Modelos', icon: 'view_in_ar', to: '/admin/models' },
  { section: 'fuel-types', label: 'Combustibles', icon: 'local_gas_station', to: '/admin/fuel-types' },
]

onMounted(async () => {
  try {
    user.value = await getCurrentStaff()
  } catch {
    user.value = null
  }
})
</script>

<template>
  <aside class="admin-sidebar">
    <RouterLink class="admin-brand" to="/admin/dashboard">
      <span class="material-symbols-outlined">directions_car</span>
      <span>
        <strong>RentCar Admin</strong>
        <small>Gestion de flota</small>
      </span>
    </RouterLink>

    <nav class="admin-nav" aria-label="Navegacion administrativa">
      <RouterLink
        v-for="item in mainNavItems.slice(0, 3)"
        :key="item.section"
        class="admin-nav-item"
        :class="{ active: item.section === props.activeSection }"
        :to="item.to"
      >
        <span class="material-symbols-outlined">{{ item.icon }}</span>
        {{ item.label }}
      </RouterLink>

      <details class="admin-nav-group" :open="isVehicleGroupActivo">
        <summary class="admin-nav-item" :class="{ active: isVehicleGroupActivo }">
          <span class="material-symbols-outlined">directions_car</span>
          Vehiculos
          <span class="material-symbols-outlined group-chevron">expand_more</span>
        </summary>

        <div class="admin-subnav">
          <RouterLink
            v-for="item in vehicleNavItems"
            :key="item.section"
            class="admin-subnav-item"
            :class="{ active: item.section === props.activeSection }"
            :to="item.to"
          >
            <span class="material-symbols-outlined">{{ item.icon }}</span>
            {{ item.label }}
          </RouterLink>
        </div>
      </details>

      <RouterLink
        v-for="item in visibleMainNavItems.slice(3)"
        :key="item.section"
        class="admin-nav-item"
        :class="{ active: item.section === props.activeSection }"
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

.admin-nav-group {
  display: grid;
  gap: 6px;
}

.admin-nav-group summary {
  cursor: pointer;
  list-style: none;
}

.admin-nav-group summary::-webkit-details-marker {
  display: none;
}

.admin-nav-item:hover,
.admin-nav-item.active,
.admin-subnav-item:hover,
.admin-subnav-item.active {
  background: rgba(241, 185, 75, 0.12);
  color: #ffe2a3;
}

.admin-nav-item.active,
.admin-subnav-item.active {
  box-shadow: inset 3px 0 0 #f1b94b;
}

.admin-nav-item .material-symbols-outlined {
  font-size: 1.25rem;
}

.group-chevron {
  margin-left: auto;
  transition: transform 160ms ease;
}

.admin-nav-group[open] .group-chevron {
  transform: rotate(180deg);
}

.admin-subnav {
  border-left: 1px solid #2b3240;
  display: grid;
  gap: 4px;
  margin: 4px 0 4px 20px;
  padding-left: 10px;
}

.admin-subnav-item {
  align-items: center;
  border-radius: 8px;
  color: #8f9aad;
  display: flex;
  font-size: 0.9rem;
  font-weight: 750;
  gap: 10px;
  min-height: 38px;
  padding: 0 10px;
}

.admin-subnav-item .material-symbols-outlined {
  font-size: 1.1rem;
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

  .group-chevron {
    display: none;
  }

  .admin-subnav {
    border-left: 1px solid #2b3240;
    margin: 4px 0 4px 8px;
    padding-left: 8px;
  }

  .admin-subnav-item {
    font-size: 0.78rem;
    gap: 8px;
    justify-content: flex-start;
    line-height: 1.1;
    min-height: 34px;
    padding: 0 8px;
  }

  .admin-subnav-item .material-symbols-outlined {
    font-size: 1rem;
    min-width: 18px;
  }
}

@media (max-width: 760px) {
  .admin-sidebar {
    display: none;
  }
}
</style>




