<script setup lang="ts">
import UserSidebar from '../../components/UserSidebar.vue'
import UserTopbar from '../../components/UserTopbar.vue'

const historyRows = [
  {
    id: '#LX-99402',
    vehicle: 'Audi e-tron GT RS',
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=120&q=80',
    window: 'Sept 12 - Sept 15, 2023',
    location: 'Milan Malpensa',
    total: '$1,245.50',
  },
  {
    id: '#LX-99118',
    vehicle: 'Range Rover Autobiography',
    image: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=120&q=80',
    window: 'Aug 20 - Aug 24, 2023',
    location: 'Geneva Cointrin',
    total: '$2,100.00',
  },
  {
    id: '#LX-98872',
    vehicle: 'Tesla Model S Plaid',
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=120&q=80',
    window: 'July 05 - July 07, 2023',
    location: 'Paris Charles de Gaulle',
    total: '$920.00',
  },
  {
    id: '#LX-98654',
    vehicle: 'Ferrari F8 Tributo',
    image: 'https://images.unsplash.com/photo-1592198084033-aade902d1aae?auto=format&fit=crop&w=120&q=80',
    window: 'June 14 - June 15, 2023',
    location: 'Monaco Helipad',
    total: '$1,850.00',
  },
]
</script>

<template>
  <main class="dashboard-shell">
    <UserSidebar active-section="dashboard" />

    <section class="dashboard-main">
      <UserTopbar
        avatar-icon="directions_car"
        search-placeholder="Search reservations..."
        user-name="ALEX MORGAN"
        user-role="PREMIUM MEMBER"
      />

      <div class="dashboard-content">
        <section class="intro-block">
          <h1>Reservations Portal</h1>
          <p>Manage your current active rental and review historical performance data across your account.</p>
        </section>

        <section class="active-rental-card">
          <div class="active-rental-media">
            <img
              alt="Porsche 911 Carrera in a dark studio"
              src="https://images.unsplash.com/photo-1555353540-64580b51c258?auto=format&fit=crop&w=1200&q=85"
            />
            <span class="status-pill">
              <span></span>
              ALQUILER ACTIVO
            </span>
          </div>

          <aside class="deployment-panel">
            <div class="deployment-heading">
              <div>
                <p>CURRENT DEPLOYMENT</p>
                <h2>Porsche 911<br />Carrera</h2>
              </div>
              <strong>#LX-<br />10294</strong>
            </div>

            <div class="time-card">
              <div class="time-row">
                <span>TIME REMAINING</span>
                <strong>02D : 14H : 35M</strong>
              </div>
              <div class="progress-track">
                <span></span>
              </div>
            </div>

            <div class="schedule-grid">
              <div>
                <span>PICK-UP</span>
                <strong>Oct 24, 10:00</strong>
                <p>London Heathrow T5</p>
              </div>
              <div>
                <span>DROP-OFF</span>
                <strong>Oct 28, 18:00</strong>
                <p>London Heathrow T5</p>
              </div>
            </div>

            <button class="digital-key-button" type="button">
              <span class="material-symbols-outlined">vpn_key</span>
              DIGITAL KEY
            </button>

            <div class="deployment-actions">
              <button type="button">
                <span class="material-symbols-outlined">timer</span>
                Extend Rental
              </button>
              <button type="button">
                <span class="material-symbols-outlined">wifi_tethering</span>
                Roadside
              </button>
            </div>
          </aside>
        </section>

        <section class="history-card">
          <div class="history-header">
            <h2>Historial</h2>
            <div class="history-actions">
              <button type="button">
                <span class="material-symbols-outlined">filter_list</span>
                Filter
              </button>
              <button type="button">
                <span class="material-symbols-outlined">download</span>
                Export CSV
              </button>
            </div>
          </div>

          <div class="history-table">
            <div class="history-row history-head">
              <span>REFERENCE ID</span>
              <span>VEHICLE</span>
              <span>RENTAL WINDOW</span>
              <span>LOCATION</span>
              <span>TOTAL SPENT</span>
              <span>STATUS</span>
            </div>

            <div v-for="row in historyRows" :key="row.id" class="history-row">
              <span class="mono-link">{{ row.id }}</span>
              <span class="vehicle-cell">
                <img :alt="row.vehicle" :src="row.image" />
                {{ row.vehicle }}
              </span>
              <span>{{ row.window }}</span>
              <span>{{ row.location }}</span>
              <strong class="money">{{ row.total }}</strong>
              <span class="completed">COMPLETED</span>
            </div>
          </div>

          <footer class="history-footer">
            <span>Showing 1-4 of 28 past rentals</span>
            <div>
              <button type="button">
                <span class="material-symbols-outlined">chevron_left</span>
              </button>
              <button type="button">
                <span class="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </footer>
        </section>
      </div>
    </section>
  </main>
</template>

<style scoped>
.dashboard-shell {
  --dash-bg: #101010;
  --dash-surface: #181818;
  --dash-card: #1d1c1c;
  --dash-card-high: #28282c;
  --dash-border: #414754;
  --dash-text: #e5e2e1;
  --dash-muted: #c1c6d7;
  --dash-accent: #f1b94b;
  --dash-accent-soft: #ffd98a;
  --dash-accent-muted: rgba(241, 185, 75, 0.16);
  --user-sidebar-accent: var(--dash-accent);
  --user-sidebar-accent-soft: var(--dash-accent-soft);
  --user-sidebar-border: var(--dash-border);
  --user-sidebar-muted: var(--dash-muted);
  --user-topbar-accent: var(--dash-accent);
  --user-topbar-border: var(--dash-border);
  --user-topbar-muted: var(--dash-muted);
  --user-topbar-text: var(--dash-text);
  background: var(--dash-bg);
  color: var(--dash-text);
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.dashboard-main {
  min-width: 0;
}

.dashboard-content {
  padding: 40px 28px 48px;
}

.intro-block {
  margin-bottom: 48px;
}

.intro-block h1 {
  font-size: 2.45rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.05;
  margin: 0 0 12px;
}

.intro-block p {
  color: var(--dash-muted);
  font-size: 1.15rem;
  line-height: 1.45;
  max-width: 760px;
}

.active-rental-card {
  border: 1px solid var(--dash-border);
  border-radius: 8px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 480px;
  overflow: hidden;
}

.active-rental-media {
  min-height: 520px;
  position: relative;
}

.active-rental-media img {
  height: 100%;
  inset: 0;
  object-fit: cover;
  position: absolute;
  width: 100%;
}

.active-rental-media::after {
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.18), rgba(0, 0, 0, 0.46));
  content: '';
  inset: 0;
  position: absolute;
}

.status-pill {
  align-items: center;
  background: rgba(80, 60, 26, 0.78);
  border: 1px solid rgba(241, 185, 75, 0.58);
  border-radius: 12px;
  color: #ffe2a3;
  display: inline-flex;
  font-size: 0.78rem;
  font-weight: 800;
  gap: 10px;
  left: 30px;
  padding: 10px 18px;
  position: absolute;
  top: 30px;
  z-index: 2;
}

.status-pill span {
  background: var(--dash-accent);
  border-radius: 999px;
  height: 9px;
  width: 9px;
}

.deployment-panel {
  background: #1f1e1e;
  display: grid;
  gap: 32px;
  padding: 38px;
}

.deployment-heading {
  display: flex;
  justify-content: space-between;
  gap: 24px;
}

.deployment-heading p,
.schedule-grid span,
.time-row span {
  color: #ffe2a3;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.deployment-heading h2 {
  font-size: 2.45rem;
  font-weight: 300;
  letter-spacing: -0.04em;
  line-height: 1.25;
  margin: 10px 0 0;
}

.deployment-heading > strong {
  color: var(--dash-accent);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.45rem;
  font-weight: 400;
  line-height: 1.35;
  text-align: right;
}

.time-card {
  background: #242323;
  border: 1px solid #33363e;
  border-radius: 4px;
  padding: 22px 18px;
}

.time-row {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.time-row strong {
  color: var(--dash-accent);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.15rem;
}

.progress-track {
  background: #3a3939;
  border-radius: 999px;
  height: 10px;
  overflow: hidden;
}

.progress-track span {
  background: var(--dash-accent);
  display: block;
  height: 100%;
  width: 66%;
}

.schedule-grid {
  display: grid;
  gap: 32px;
  grid-template-columns: 1fr 1fr;
}

.schedule-grid strong {
  display: block;
  font-size: 1.25rem;
  font-weight: 600;
  margin-top: 8px;
}

.schedule-grid p {
  color: var(--dash-muted);
}

.digital-key-button {
  align-items: center;
  background: var(--dash-accent);
  border: 0;
  border-radius: 4px;
  color: #14100a;
  display: flex;
  font-weight: 800;
  gap: 12px;
  justify-content: center;
  letter-spacing: 0.14em;
  padding: 18px;
}

.deployment-actions {
  display: grid;
  gap: 14px;
  grid-template-columns: 1fr 1fr;
}

.deployment-actions button,
.history-actions button,
.history-footer button {
  align-items: center;
  background: transparent;
  border: 1px solid var(--dash-border);
  border-radius: 4px;
  color: var(--dash-text);
  display: flex;
  gap: 10px;
  justify-content: center;
  padding: 13px 16px;
}

.history-card {
  border: 1px solid var(--dash-border);
  border-radius: 8px;
  margin-top: 48px;
  overflow: hidden;
}

.history-header,
.history-footer {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding: 28px;
}

.history-header h2 {
  font-size: 1.45rem;
  font-weight: 800;
}

.history-actions,
.history-footer div {
  display: flex;
  gap: 14px;
}

.history-actions button {
  background: #282828;
  border: 0;
}

.history-table {
  border-top: 1px solid var(--dash-border);
}

.history-row {
  align-items: center;
  border-bottom: 1px solid rgba(65, 71, 84, 0.44);
  display: grid;
  gap: 24px;
  grid-template-columns: 130px minmax(240px, 1.4fr) minmax(160px, 1fr) minmax(150px, 1fr) 140px 110px;
  min-height: 88px;
  padding: 0 28px;
}

.history-head {
  background: #211f1f;
  color: var(--dash-muted);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  min-height: 68px;
}

.mono-link,
.money {
  color: var(--dash-accent);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}

.vehicle-cell {
  align-items: center;
  display: flex;
  font-size: 1.05rem;
  font-weight: 700;
  gap: 16px;
}

.vehicle-cell img {
  border: 1px solid var(--dash-border);
  border-radius: 2px;
  height: 38px;
  object-fit: cover;
  width: 58px;
}

.money {
  color: var(--dash-text);
  font-size: 1.1rem;
}

.completed {
  color: #9da4b5;
  font-size: 0.75rem;
}

.history-footer {
  color: var(--dash-muted);
}

.history-footer button {
  height: 40px;
  padding: 0;
  width: 40px;
}

@media (max-width: 1100px) {
  .dashboard-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }

  .active-rental-card {
    grid-template-columns: 1fr;
  }

  .history-row {
    grid-template-columns: 110px minmax(220px, 1.4fr) minmax(150px, 1fr) 130px 120px 100px;
    overflow-x: auto;
  }
}

@media (max-width: 760px) {
  .dashboard-shell {
    display: block;
  }

  .dashboard-content {
    padding: 28px 16px;
  }

  .active-rental-media {
    min-height: 320px;
  }

  .deployment-panel {
    padding: 24px;
  }

  .history-table {
    overflow-x: auto;
  }

  .history-row {
    min-width: 980px;
  }
}
</style>
