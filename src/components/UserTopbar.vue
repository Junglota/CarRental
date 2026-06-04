<script setup lang="ts">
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
</script>

<template>
  <header class="user-topbar">
    <label v-if="searchPlaceholder" class="user-topbar-search">
      <span class="material-symbols-outlined">search</span>
      <input type="search" :placeholder="searchPlaceholder" />
    </label>
    <div v-else></div>

    <div class="user-topbar-user">
      <button class="user-topbar-icon-button" type="button" aria-label="Notifications">
        <span class="material-symbols-outlined">notifications</span>
      </button>
      <button class="user-topbar-icon-button" type="button" aria-label="Help">
        <span class="material-symbols-outlined">help</span>
      </button>

      <span v-if="accountStatus" class="user-topbar-separator"></span>
      <strong v-if="accountStatus" class="user-topbar-status">{{ accountStatus }}</strong>
      <i v-if="accountStatus" class="user-topbar-status-dot"></i>

      <span v-if="!accountStatus" class="user-topbar-separator"></span>
      <div v-if="!accountStatus" class="user-topbar-copy">
        <strong>{{ userName }}</strong>
        <span>{{ userRole }}</span>
      </div>
      <img v-if="!accountStatus && avatarSrc" class="user-topbar-avatar" :alt="avatarAlt" :src="avatarSrc" />
      <div v-else-if="!accountStatus" class="user-topbar-avatar">
        <span class="material-symbols-outlined">{{ avatarIcon || 'account_circle' }}</span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.user-topbar {
  align-items: center;
  background: #111;
  border-bottom: 1px solid var(--user-topbar-border, #414754);
  display: flex;
  justify-content: space-between;
  min-height: 76px;
  padding: 0 32px;
}

.user-topbar-search {
  align-items: center;
  background: #282828;
  border-radius: 4px;
  color: var(--user-topbar-muted, #c1c6d7);
  display: flex;
  gap: 12px;
  max-width: 460px;
  min-height: 44px;
  padding: 0 14px;
  width: 42vw;
}

.user-topbar-search input {
  background: transparent;
  border: 0;
  color: var(--user-topbar-text, #e5e2e1);
  flex: 1;
  min-width: 0;
  outline: 0;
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

.user-topbar-copy {
  display: grid;
  justify-items: end;
}

.user-topbar-copy strong,
.user-topbar-status {
  color: var(--user-topbar-text, #e5e2e1);
  font-size: 0.85rem;
}

.user-topbar-copy span {
  color: var(--user-topbar-accent, #f1b94b);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.08em;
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

.user-topbar-status-dot {
  background: #4ade80;
  border-radius: 999px;
  box-shadow: 0 0 14px rgba(74, 222, 128, 0.55);
  height: 10px;
  width: 10px;
}

@media (max-width: 760px) {
  .user-topbar {
    align-items: stretch;
    flex-direction: column;
    gap: 16px;
    height: auto;
    padding: 16px;
  }

  .user-topbar-search {
    max-width: none;
    width: 100%;
  }

  .user-topbar-user {
    justify-content: flex-end;
  }
}
</style>
