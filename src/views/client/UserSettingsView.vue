<script setup lang="ts">
import UserSidebar from '../../components/UserSidebar.vue'
import UserTopbar from '../../components/UserTopbar.vue'

const accountStats = [
  { label: 'TOTAL TRIPS', value: '142' },
  { label: 'MEMBER SINCE', value: '2021-08' },
  { label: 'LOGIN ACTIVITY', value: 'Active Now' },
]
</script>

<template>
  <main class="settings-shell">
    <UserSidebar active-section="settings" />

    <section class="settings-main">
      <UserTopbar account-status="Account: Active" />

      <div class="settings-content">
        <section class="settings-intro">
          <h1>Account Settings</h1>
          <p>Manage your personal information, security protocols, and privacy preferences.</p>
        </section>

        <div class="settings-grid">
          <div class="settings-left">
            <section class="settings-card">
              <header class="card-title">
                <span class="material-symbols-outlined">badge</span>
                PERSONAL INFORMATION
              </header>

              <div class="profile-form">
                <label>
                  <span>Full Name</span>
                  <input value="Alexander Vance" type="text" />
                </label>
                <label>
                  <span>Email Address</span>
                  <input value="alexander.vance@luxedrive.vip" type="email" />
                </label>
                <label class="wide">
                  <span>Phone Number</span>
                  <input value="+1 (555) 902-4821" type="tel" />
                </label>
              </div>

              <div class="button-row">
                <button class="primary-button" type="button">Update Profile</button>
              </div>
            </section>

            <section class="settings-card">
              <header class="card-title">
                <span class="material-symbols-outlined">shield</span>
                ACCOUNT PRIVACY
              </header>

              <div class="preference-list">
                <article class="preference-row">
                  <div>
                    <h3>Email Notifications</h3>
                    <p>Receive booking confirmations and invoices via email.</p>
                  </div>
                  <button class="toggle on" type="button"><span></span></button>
                </article>

                <article class="preference-row">
                  <div>
                    <h3>Marketing & Research</h3>
                    <p>Allow us to contact you for product feedback and offers.</p>
                  </div>
                  <button class="toggle" type="button"><span></span></button>
                </article>

                <article class="data-card">
                  <h3>Data Management</h3>
                  <p>Export all your trip history and personal data as a JSON file.</p>
                  <button type="button">
                    <span class="material-symbols-outlined">download</span>
                    Request Archive
                  </button>
                </article>
              </div>
            </section>
          </div>

          <aside class="settings-right">
            <section class="settings-card">
              <header class="card-title">
                <span class="material-symbols-outlined">lock</span>
                SECURITY
              </header>

              <div class="security-form">
                <label>
                  <span>Current Password</span>
                  <input value="••••••••" type="password" />
                </label>
                <label>
                  <span>New Password</span>
                  <input value="••••••••" type="password" />
                </label>
                <label>
                  <span>Confirm New Password</span>
                  <input value="••••••••" type="password" />
                </label>
              </div>

              <button class="secondary-button" type="button">Update Password</button>
            </section>

            <section class="accent-panel" aria-label="Membership highlight"></section>

            <section class="danger-card">
              <header>
                <span class="material-symbols-outlined">report</span>
                DANGER ZONE
              </header>
              <p>Once you delete your account, there is no going back. Please be certain.</p>
              <button type="button">Close Account</button>
            </section>
          </aside>
        </div>

        <section class="stats-grid">
          <article v-for="stat in accountStats" :key="stat.label">
            <span>{{ stat.label }}</span>
            <strong>{{ stat.value }}</strong>
          </article>
        </section>
      </div>
    </section>
  </main>
</template>

<style scoped>
.settings-shell {
  --set-bg: #101010;
  --set-surface: #181818;
  --set-card: #1d1c1c;
  --set-field: #191919;
  --set-border: #414754;
  --set-text: #e5e2e1;
  --set-muted: #c1c6d7;
  --set-accent: #f1b94b;
  --set-accent-soft: #ffe2a3;
  --set-danger: #f2a19b;
  --user-sidebar-accent: var(--set-accent);
  --user-sidebar-accent-soft: var(--set-accent-soft);
  --user-sidebar-border: var(--set-border);
  --user-sidebar-muted: var(--set-muted);
  --user-topbar-accent: var(--set-accent);
  --user-topbar-border: var(--set-border);
  --user-topbar-muted: var(--set-muted);
  --user-topbar-text: var(--set-text);
  background: var(--set-bg);
  color: var(--set-text);
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.settings-main {
  min-width: 0;
}

.settings-content {
  padding: 0 32px 72px;
}

.settings-intro {
  padding-top: 2px;
  margin-bottom: 44px;
}

.settings-intro h1 {
  font-size: 2.55rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1.05;
  margin: 0 0 14px;
}

.settings-intro p {
  color: var(--set-muted);
  font-size: 1.2rem;
}

.settings-grid {
  display: grid;
  gap: 30px;
  grid-template-columns: minmax(0, 1fr) 360px;
}

.settings-left,
.settings-right {
  display: grid;
  gap: 28px;
}

.settings-card,
.danger-card {
  background: var(--set-card);
  border: 1px solid var(--set-border);
  border-radius: 8px;
  padding: 30px;
}

.card-title,
.danger-card header {
  align-items: center;
  color: var(--set-accent-soft);
  display: flex;
  font-size: 0.85rem;
  font-weight: 900;
  gap: 14px;
  letter-spacing: 0.12em;
  margin-bottom: 28px;
}

.card-title .material-symbols-outlined,
.danger-card .material-symbols-outlined {
  color: var(--set-accent);
}

.profile-form {
  display: grid;
  gap: 16px 20px;
  grid-template-columns: 1fr 1fr;
}

.profile-form .wide {
  grid-column: 1 / -1;
}

label {
  display: grid;
  gap: 8px;
}

label span {
  color: var(--set-muted);
  font-weight: 800;
}

input {
  background: var(--set-field);
  border: 1px solid var(--set-border);
  border-radius: 0;
  color: var(--set-text);
  min-height: 58px;
  padding: 0 16px;
}

.button-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 40px;
}

.primary-button,
.secondary-button,
.danger-card button {
  border-radius: 3px;
  font-weight: 900;
  min-height: 42px;
  padding: 0 28px;
}

.primary-button {
  background: var(--set-accent);
  border: 0;
  color: #14100a;
}

.secondary-button {
  background: transparent;
  border: 1px solid var(--set-accent);
  color: var(--set-accent-soft);
  width: 100%;
}

.preference-list {
  display: grid;
  gap: 32px;
}

.preference-row,
.data-card {
  background: rgba(16, 16, 18, 0.32);
  border: 1px solid rgba(65, 71, 84, 0.36);
  padding: 24px;
}

.preference-row {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 24px;
}

.preference-row h3,
.data-card h3 {
  font-size: 1.15rem;
  font-weight: 900;
}

.preference-row p,
.data-card p,
.danger-card p {
  color: var(--set-muted);
}

.toggle {
  align-items: center;
  background: #3a3939;
  border: 0;
  border-radius: 999px;
  display: flex;
  height: 30px;
  justify-content: flex-start;
  padding: 3px;
  width: 56px;
}

.toggle span {
  background: #fff;
  border-radius: 999px;
  height: 24px;
  width: 24px;
}

.toggle.on {
  background: var(--set-accent);
  justify-content: flex-end;
}

.data-card {
  border-style: dashed;
}

.data-card button {
  align-items: center;
  background: transparent;
  border: 0;
  color: var(--set-accent-soft);
  display: flex;
  font-weight: 900;
  gap: 10px;
  margin-top: 16px;
}

.security-form {
  display: grid;
  gap: 18px;
  margin-bottom: 30px;
}

.accent-panel {
  background: var(--set-accent);
  border-radius: 8px;
  min-height: 240px;
}

.danger-card {
  border-color: rgba(242, 161, 155, 0.38);
}

.danger-card header {
  color: var(--set-danger);
}

.danger-card .material-symbols-outlined {
  color: var(--set-danger);
}

.danger-card button {
  background: transparent;
  border: 1px solid var(--set-danger);
  color: var(--set-danger);
  width: 100%;
}

.stats-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 42px;
  max-width: 840px;
}

.stats-grid article {
  border: 1px solid var(--set-border);
  padding: 20px;
}

.stats-grid span {
  color: var(--set-muted);
  display: block;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  margin-bottom: 10px;
}

.stats-grid strong {
  color: var(--set-accent-soft);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.45rem;
  font-weight: 500;
}

@media (max-width: 1100px) {
  .settings-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }

  .settings-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .settings-shell {
    display: block;
  }

  .settings-content {
    padding: 24px 16px 48px;
  }

  .profile-form,
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
