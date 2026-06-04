<script setup lang="ts">
withDefaults(
  defineProps<{
    eyebrow?: string
    title?: string
    searchPlaceholder?: string
  }>(),
  {
    eyebrow: 'Admin',
    title: '',
    searchPlaceholder: 'Search fleet records...',
  },
)
</script>

<template>
  <header class="admin-topbar">
    <div class="admin-crumb">
      <span>{{ eyebrow }}</span>
      <span class="material-symbols-outlined">chevron_right</span>
      <strong>{{ title }}</strong>
    </div>

    <label class="admin-search">
      <span class="material-symbols-outlined">search</span>
      <input type="search" :placeholder="searchPlaceholder" />
    </label>

    <div class="admin-userbar">
      <button type="button" aria-label="Notifications">
        <span class="material-symbols-outlined">notifications</span>
      </button>
      <button type="button" aria-label="Help">
        <span class="material-symbols-outlined">help_outline</span>
      </button>
      <div>
        <strong>Alex Rivera</strong>
        <span>Fleet Admin</span>
      </div>
      <i>AR</i>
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
  grid-template-columns: minmax(180px, 1fr) minmax(260px, 440px) auto;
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

.admin-search {
  align-items: center;
  background: #0f1117;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #7f8a9e;
  display: flex;
  gap: 12px;
  min-height: 42px;
  padding: 0 14px;
}

.admin-search input {
  background: transparent;
  border: 0;
  color: #f4f6fb;
  flex: 1;
  min-width: 0;
  outline: 0;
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

.admin-userbar div {
  display: grid;
  justify-items: end;
}

.admin-userbar strong {
  color: #f4f6fb;
  font-size: 0.88rem;
}

.admin-userbar span {
  color: #f1b94b;
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.admin-userbar i {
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
