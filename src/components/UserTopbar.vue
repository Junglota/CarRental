<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { apiFetch, getCurrentCustomer, type AuthUser } from '../services/api'

withDefaults(
  defineProps<{
    searchPlaceholder?: string
    userName?: string
    userRole?: string
    accountStatus?: string
    avatarSrc?: string
    avatarAlt?: string
    avatarIcon?: string
  }>(),
  {
    searchPlaceholder: '',
    userName: 'Alex Carter',
    userRole: 'PREMIUM MEMBER',
    accountStatus: '',
    avatarSrc: '',
    avatarAlt: 'User profile',
    avatarIcon: '',
  },
)

const router = useRouter()
const user = ref<AuthUser | null>(null)
const isMenuOpen = ref(false)

const displayName = computed(() => user.value?.fullName ?? 'Cliente')
const displayEmail = computed(() => user.value?.email ?? 'Cuenta cliente')

const initials = computed(() => {
  const name = displayName.value.trim()

  if (!name) return 'CL'

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
})

async function loadUser() {
  try {
    user.value = await getCurrentCustomer()
  } catch {
    user.value = null
  }
}

async function logout() {
  await apiFetch<void>('/api/auth/logout', { method: 'POST', skipJson: true })
  await router.push('/login')
}

onMounted(loadUser)
</script>

<template>
  <header class="user-topbar">
    <div class="user-topbar-brand">
      <span>RentCar</span>
      <strong>Cliente</strong>
    </div>

    <div class="user-topbar-user">
      <button class="user-topbar-icon-button" type="button" aria-label="Notifications">
        <span class="material-symbols-outlined">notifications</span>
      </button>
      <button class="user-topbar-icon-button" type="button" aria-label="Help">
        <span class="material-symbols-outlined">help</span>
      </button>

      <span class="user-topbar-separator"></span>

      <div class="user-topbar-profile">
        <button class="profile-trigger" type="button" @click="isMenuOpen = !isMenuOpen">
          <span>
            <strong>{{ displayName }}</strong>
            <small>{{ displayEmail }}</small>
          </span>
          <img v-if="avatarSrc" class="user-topbar-avatar" :alt="avatarAlt" :src="avatarSrc" />
          <i v-else class="user-topbar-avatar">{{ initials }}</i>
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
.user-topbar {
  align-items: center;
  background: #111;
  border-bottom: 1px solid var(--user-topbar-border, #414754);
  display: grid;
  gap: 18px;
  grid-template-columns: minmax(180px, 1fr) auto;
  min-height: 76px;
  padding: 0 32px;
}

.user-topbar-brand {
  align-items: center;
  display: flex;
  gap: 8px;
}

.user-topbar-brand span {
  color: var(--user-topbar-muted, #c1c6d7);
  font-size: 0.88rem;
  font-weight: 850;
}

.user-topbar-brand strong {
  color: var(--user-topbar-text, #e5e2e1);
  font-size: 0.9rem;
  font-weight: 950;
}

.user-topbar-user {
  align-items: center;
  display: flex;
  gap: 14px;
}

.user-topbar-icon-button {
  align-items: center;
  background: transparent;
  border: 0;
  color: var(--user-topbar-muted, #c1c6d7);
  display: inline-flex;
  justify-content: center;
  min-height: 38px;
  min-width: 38px;
}

.user-topbar-separator {
  background: var(--user-topbar-border, #414754);
  height: 28px;
  width: 1px;
}

.user-topbar-profile {
  position: relative;
}

.profile-trigger {
  align-items: center;
  background: transparent;
  border: 0;
  color: var(--user-topbar-text, #e5e2e1);
  display: flex;
  gap: 10px;
  min-height: 44px;
  padding: 0;
}

.profile-trigger > span:first-child {
  display: grid;
  justify-items: end;
}

.profile-trigger strong {
  color: var(--user-topbar-text, #e5e2e1);
  font-size: 0.85rem;
}

.profile-trigger small {
  color: var(--user-topbar-accent, #f1b94b);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.profile-trigger > .material-symbols-outlined {
  color: var(--user-topbar-muted, #c1c6d7);
  font-size: 1.2rem;
}

.user-topbar-avatar {
  align-items: center;
  background: rgba(241, 185, 75, 0.16);
  border-radius: 999px;
  color: var(--user-topbar-accent, #f1b94b);
  display: inline-flex;
  height: 42px;
  justify-content: center;
  object-fit: cover;
  width: 42px;
}

.user-topbar-avatar:is(i) {
  border: 1px solid rgba(241, 185, 75, 0.38);
  font-style: normal;
  font-weight: 950;
}

.profile-menu {
  background: #181818;
  border: 1px solid var(--user-topbar-border, #414754);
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
  color: var(--user-topbar-text, #e5e2e1);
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

@media (max-width: 760px) {
  .user-topbar {
    align-items: center;
    gap: 16px;
    grid-template-columns: 1fr;
    padding: 16px;
  }

  .user-topbar-user {
    justify-content: flex-end;
  }
}
</style>


