<template>
  <section class="admin-filter-panel" aria-label="Filtros">
    <div class="admin-filter-grid">
      <slot />
    </div>

    <div class="admin-filter-actions">
      <slot name="actions" />
    </div>
  </section>
</template>

<style scoped>
.admin-filter-panel {
  background: #151821;
  border: 1px solid #2b3240;
  border-radius: 10px;
  display: grid;
  gap: 16px;
  margin-bottom: 22px;
  padding: 18px;
}

.admin-filter-grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(4, minmax(150px, 1fr));
}

:deep(label) {
  display: grid;
  gap: 8px;
}

:deep(label span) {
  color: #f1b94b;
  font-size: 0.72rem;
  font-weight: 950;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

:deep(input),
:deep(select) {
  background: #0f1117;
  border: 1px solid #2b3240;
  border-radius: 8px;
  color: #f4f6fb;
  min-height: 42px;
  outline: 0;
  padding: 0 12px;
}

:deep(input::placeholder) {
  color: #657187;
}

.admin-filter-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

:deep(button) {
  align-items: center;
  border: 0;
  border-radius: 8px;
  display: inline-flex;
  font-weight: 900;
  gap: 8px;
  justify-content: center;
  min-height: 40px;
  padding: 0 14px;
}

:deep(.filter-primary) {
  background: #147df5;
  color: #ffffff;
}

:deep(.filter-secondary) {
  background: transparent;
  border: 1px solid #2b3240;
  color: #dfe5ef;
}

:deep(.filter-export) {
  background: #202633;
  border: 1px solid #3a4353;
  color: #f4f6fb;
}

@media (max-width: 1180px) {
  .admin-filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .admin-filter-grid {
    grid-template-columns: 1fr;
  }

  .admin-filter-actions {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>




