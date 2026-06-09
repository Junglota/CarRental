<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch, getCurrentStaff, type AuthUser } from '../../services/api'

withDefaults(
  defineProps<{
    eyebrow?: string
    title?: string
    searchPlaceholder?: string
  }>(),
  {
    eyebrow: 'Admin',
    title: '',
    searchPlaceholder: 'Buscar registros de flota...',
  },
)

const router = useRouter()
const user = ref<AuthUser | null>(null)
const isMenuOpen = ref(false)

const initials = computed(() => {
  const name = user.value?.fullName?.trim()

  if (!name) return 'AD'

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
})

async function loadUser() {
  try {
    user.value = await getCurrentStaff()
  } catch {
    user.value = null
  }
}

async function logout() {
  await apiFetch<void>('/api/auth/logout', { method: 'POST', skipJson: true })
  await router.push('/admin/login')
}

onMounted(loadUser)
</script>

<template>
  <header class="admin-topbar">
    <div class="admin-crumb">
      <span>{{ eyebrow }}</span>
      <span class="material-symbols-outlined">chevron_right</span>
      <strong>{{ title }}</strong>
    </div>

    <div class="admin-userbar">
      <button type="button" aria-label="Notifications">
        <span class="material-symbols-outlined">notifications</span>
      </button>
      <button type="button" aria-label="Help">
        <span class="material-symbols-outlined">help_outline</span>
      </button>
      <div class="admin-profile">
        <button class="profile-trigger" type="button" @click="isMenuOpen = !isMenuOpen">
          <span>
            <strong>{{ user?.fullName ?? 'RentCar Admin' }}</strong>
            <small>{{ user?.email ?? 'Administrador' }}</small>
          </span>
          <i>{{ initials }}</i>
          <span class="material-symbols-outlined">expand_more</span>
        </button>

        <div v-if="isMenuOpen" class="profile-menu">
          <button type="button" @click="logout">
            <span class="material-symbols-outlined">logout</span>
            Cerrar sesion
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.admin-topbar {
  align-items: center;
  background: #151821;
  border-bottom: 1px solid #2b3240;
  display: grid;
  gap: 18px;
  grid-template-columns: minmax(180px, 1fr) auto;
  min-height: 76px;
  padding: 0 28px;
}

.admin-crumb {
  align-items: center;
  color: #7f8a9e;
  display: flex;
  font-size: 0.88rem;
  font-weight: 800;
  gap: 6px;
}

.admin-crumb strong {
  color: #f4f6fb;
}

.admin-userbar {
  align-items: center;
  display: flex;
  gap: 12px;
}

.admin-userbar button {
  align-items: center;
  background: transparent;
  border: 0;
  color: #9aa4b6;
  display: inline-flex;
  height: 36px;
  justify-content: center;
  width: 36px;
}

.admin-profile {
  position: relative;
}

.profile-trigger {
  align-items: center;
  background: transparent;
  border: 0;
  color: #f4f6fb;
  display: flex;
  gap: 10px;
  height: auto;
  min-height: 44px;
  padding: 0;
  width: auto;
}

.profile-trigger > span:first-child {
  display: grid;
  justify-items: end;
}

.profile-trigger strong {
  color: #f4f6fb;
  font-size: 0.88rem;
}

.profile-trigger small {
  color: #f1b94b;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.profile-trigger i {
  align-items: center;
  background: #242a36;
  border: 1px solid #3b4352;
  border-radius: 999px;
  color: #ffe2a3;
  display: inline-flex;
  font-style: normal;
  font-weight: 900;
  height: 40px;
  justify-content: center;
  width: 40px;
}

.profile-trigger > .material-symbols-outlined {
  color: #8f9aad;
  font-size: 1.2rem;
}

.profile-menu {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 8px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.34);
  min-width: 190px;
  padding: 8px;
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  z-index: 20;
}

.profile-menu button {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: #f4f6fb;
  display: flex;
  font-weight: 850;
  gap: 10px;
  min-height: 40px;
  padding: 0 10px;
  width: 100%;
}

.profile-menu button:hover {
  background: rgba(248, 113, 113, 0.12);
  color: #fca5a5;
}

@media (max-width: 960px) {
  .admin-topbar {
    grid-template-columns: 1fr;
    padding-block: 16px;
  }

  .admin-userbar {
    justify-content: flex-end;
  }
}
</style>




