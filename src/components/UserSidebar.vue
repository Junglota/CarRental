<script setup lang="ts">
import { RouterLink } from 'vue-router'

type UserSidebarSection = 'dashboard' | 'payments' | 'support' | 'settings'

defineProps<{
  activeSection: UserSidebarSection
}>()

const navItems: Array<{
  section: UserSidebarSection
  label: string
  icon: string
  to: string
}> = [
  { section: 'dashboard', label: 'Panel', icon: 'dashboard', to: '/Dashboard' },
  { section: 'payments', label: 'Pagos', icon: 'payments', to: '/Payments' },
  { section: 'support', label: 'Soporte', icon: 'support_agent', to: '/Support' },
  { section: 'settings', label: 'Ajustes', icon: 'settings', to: '/Settings' },
]
</script>

<template>
  <aside class="user-sidebar">
    <RouterLink class="user-sidebar-logo" to="/">LUXE DRIVE</RouterLink>

    <div class="user-sidebar-member">
      <span>Bienvenido de nuevo</span>
      <strong>Cliente Premium</strong>
    </div>

    <nav class="user-sidebar-nav" aria-label="Portal de cliente">
      <RouterLink
        v-for="item in navItems"
        :key="item.section"
        class="user-sidebar-nav-item"
        :class="{ active: item.section === activeSection }"
        :to="item.to"
      >
        <span class="material-symbols-outlined">{{ item.icon }}</span>
        {{ item.label }}
      </RouterLink>
    </nav>

    <RouterLink class="user-sidebar-ride-button" to="/vehicles">Nueva reserva</RouterLink>
  </aside>
</template>

<style scoped>
.user-sidebar {
  background: #1b1b1b;
  border-right: 1px solid var(--user-sidebar-border, #414754);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 36px 24px;
}

.user-sidebar-logo {
  color: var(--user-sidebar-accent, #f1b94b);
  font-size: 1.45rem;
  font-weight: 900;
  letter-spacing: 0;
  margin-bottom: 30px;
}

.user-sidebar-member {
  display: grid;
  gap: 2px;
  margin-bottom: 44px;
}

.user-sidebar-member span {
  color: var(--user-sidebar-muted, #c1c6d7);
  font-weight: 700;
}

.user-sidebar-member strong {
  color: var(--user-sidebar-accent-soft, #ffe2a3);
  letter-spacing: 0.04em;
}

.user-sidebar-nav {
  display: grid;
  gap: 12px;
  margin-inline: -24px;
}

.user-sidebar-nav-item {
  align-items: center;
  color: var(--user-sidebar-muted, #c1c6d7);
  display: flex;
  gap: 18px;
  min-height: 48px;
  padding: 0 28px;
  position: relative;
}

.user-sidebar-nav-item.active {
  background: rgba(241, 185, 75, 0.12);
  color: var(--user-sidebar-accent-soft, #ffe2a3);
  font-weight: 800;
}

.user-sidebar-nav-item.active::before {
  background: var(--user-sidebar-accent, #f1b94b);
  content: '';
  inset: 0 auto 0 0;
  position: absolute;
  width: 3px;
}

.user-sidebar-nav-item .material-symbols-outlined {
  font-size: 1.45rem;
}

.user-sidebar-ride-button {
  background: var(--user-sidebar-accent, #f1b94b);
  border-radius: 4px;
  color: #14100a;
  font-weight: 900;
  margin-top: auto;
  padding: 14px 18px;
  text-align: center;
}

@media (max-width: 1100px) {
  .user-sidebar {
    padding-inline: 10px;
  }

  .user-sidebar-logo,
  .user-sidebar-member,
  .user-sidebar-nav-item,
  .user-sidebar-ride-button {
    font-size: 0;
  }

  .user-sidebar-nav {
    margin-inline: 0;
  }

  .user-sidebar-nav-item {
    justify-content: center;
    padding: 0;
  }

  .user-sidebar-nav-item .material-symbols-outlined {
    font-size: 1.4rem;
  }
}

@media (max-width: 760px) {
  .user-sidebar {
    display: none;
  }
}
</style>


