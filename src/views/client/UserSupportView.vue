<script setup lang="ts">
import UserSidebar from '../../components/UserSidebar.vue'
import UserTopbar from '../../components/UserTopbar.vue'
</script>

<template>
  <main class="support-shell">
    <UserSidebar active-section="support" />

    <section class="support-main">
      <UserTopbar
        avatar-alt="Alex Carter"
        avatar-src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=96&q=80"
        search-placeholder="Search support resources..."
        user-name="Alex Carter"
        user-role="PREMIUM MEMBER"
      />

      <div class="support-layout">
        <section class="support-chat">
          <header class="chat-header">
            <div>
              <h1>Technical Support</h1>
              <p><span></span> 24/7 PRIORITY CHANNEL</p>
            </div>
            <div class="chat-actions">
              <button type="button">History</button>
              <button type="button">Export Log</button>
            </div>
          </header>

          <div class="chat-window">
            <span class="timestamp">TODAY 14:22 EST</span>

            <article class="operator-message">
              <span class="operator-mark"></span>
              <div>
                <p>Hello Alexander, how can we assist you with your Porsche 911 today?</p>
                <small>OPERATOR: TECH_DISPATCH_04</small>
              </div>
            </article>

            <article class="user-message">
              <div>
                <p>
                  I'm having trouble syncing the digital key for vehicle #LUXE-911-S. The app shows
                  an 'Authentication Timeout' error.
                </p>
                <small>SENT 14:35</small>
              </div>
              <span class="material-symbols-outlined">person</span>
            </article>
          </div>

          <footer class="message-panel">
            <div class="message-box">
              <textarea placeholder="Type your technical inquiry here..."></textarea>
              <span class="material-symbols-outlined">attach_file</span>
              <button type="button">
                Send Message
                <span class="material-symbols-outlined">send</span>
              </button>
            </div>
            <p>YOUR MESSAGE WILL BE ROUTED DIRECTLY TO OUR TECHNICAL FLEET TEAM VIA SECURE EMAIL DISPATCH.</p>
          </footer>
        </section>

        <aside class="support-context">
          <section class="context-card">
            <h2>EMERGENCY CONTACTS</h2>
            <article>
              <span>GLOBAL DISPATCH</span>
              <strong>+1 800 LUXE-911</strong>
            </article>
            <article>
              <span>ROADSIDE ASSISTANCE</span>
              <strong>+1 888 LUXE-ROAD</strong>
            </article>
          </section>

          <section class="rental-context-card">
            <div>
              <p>ACTIVE RENTAL CONTEXT</p>
              <span class="material-symbols-outlined">directions_car</span>
            </div>
            <h2>Porsche 911 GT3</h2>
            <p>VIN: WP0AA2A9XLS20****</p>
            <div class="context-metrics">
              <span>
                ODOMETER
                <strong>2,412 MI</strong>
              </span>
              <span>
                FUEL / SOC
                <strong>88%</strong>
              </span>
            </div>
          </section>
        </aside>
      </div>

      <footer class="support-footer">
        <span>© 2024 LUXE DRIVE SYSTEM. OPERATIONAL EXCELLENCE.</span>
        <nav>
          <a href="#">SYSTEM STATUS</a>
          <a href="#">TERMS OF SERVICE</a>
          <a href="#">PRIVACY POLICY</a>
        </nav>
      </footer>
    </section>
  </main>
</template>

<style scoped>
.support-shell {
  --sup-bg: #101010;
  --sup-surface: #181818;
  --sup-card: #1d1c1c;
  --sup-field: #191919;
  --sup-border: #414754;
  --sup-text: #e5e2e1;
  --sup-muted: #c1c6d7;
  --sup-accent: #f1b94b;
  --sup-accent-soft: #ffe2a3;
  --user-sidebar-accent: var(--sup-accent);
  --user-sidebar-accent-soft: var(--sup-accent-soft);
  --user-sidebar-border: var(--sup-border);
  --user-sidebar-muted: var(--sup-muted);
  --user-topbar-accent: var(--sup-accent);
  --user-topbar-border: var(--sup-border);
  --user-topbar-muted: var(--sup-muted);
  --user-topbar-text: var(--sup-text);
  background: var(--sup-bg);
  color: var(--sup-text);
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.support-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.support-layout {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) 360px;
  min-height: 0;
}

.support-chat {
  display: grid;
  grid-template-rows: auto minmax(520px, 1fr) auto;
}

.chat-header {
  align-items: center;
  border-bottom: 1px solid var(--sup-border);
  display: flex;
  justify-content: space-between;
  padding: 36px 32px 28px;
}

.chat-header h1 {
  font-size: 2.35rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  margin: 0;
}

.chat-header p {
  align-items: center;
  color: var(--sup-accent);
  display: flex;
  font-size: 0.8rem;
  font-weight: 900;
  gap: 10px;
  letter-spacing: 0.14em;
}

.chat-header p span {
  background: var(--sup-accent);
  border-radius: 999px;
  height: 9px;
  width: 9px;
}

.chat-actions {
  display: flex;
  gap: 10px;
}

.chat-actions button {
  background: transparent;
  border: 1px solid var(--sup-border);
  border-radius: 4px;
  color: var(--sup-text);
  padding: 12px 24px;
}

.chat-window {
  padding: 32px;
}

.timestamp {
  background: #1b1b1b;
  border-radius: 999px;
  color: #9da4b5;
  display: block;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 900;
  margin: 0 auto 42px;
  padding: 8px 16px;
  width: max-content;
}

.operator-message,
.user-message {
  align-items: flex-start;
  display: flex;
  gap: 20px;
}

.operator-mark {
  background: var(--sup-accent);
  display: block;
  height: 40px;
  margin-top: 4px;
  width: 40px;
}

.operator-message div {
  max-width: 600px;
}

.operator-message p,
.user-message p {
  background: #1f1f1f;
  border: 1px solid rgba(65, 71, 84, 0.58);
  border-radius: 8px;
  font-size: 1.2rem;
  line-height: 1.55;
  margin: 0;
  padding: 24px;
}

.operator-message small,
.user-message small,
.message-panel p {
  color: #9da4b5;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.72rem;
  font-weight: 900;
}

.user-message {
  justify-content: flex-end;
  margin-top: 64px;
}

.user-message div {
  max-width: 660px;
  text-align: right;
}

.user-message p {
  background: var(--sup-accent);
  color: #14100a;
  font-weight: 700;
}

.user-message > .material-symbols-outlined {
  align-items: center;
  background: #2a2a2a;
  border: 1px solid var(--sup-border);
  border-radius: 4px;
  color: var(--sup-muted);
  display: flex;
  height: 42px;
  justify-content: center;
  width: 42px;
}

.message-panel {
  border-top: 1px solid var(--sup-border);
  padding: 30px 32px;
}

.message-box {
  align-items: center;
  border: 1px solid var(--sup-border);
  border-radius: 8px;
  display: grid;
  gap: 18px;
  grid-template-columns: minmax(0, 1fr) auto auto;
  padding: 14px 16px;
}

.message-box textarea {
  background: transparent;
  border: 0;
  color: var(--sup-text);
  font: inherit;
  min-height: 62px;
  outline: 0;
  resize: none;
}

.message-box button {
  align-items: center;
  background: var(--sup-accent);
  border: 0;
  border-radius: 4px;
  color: #14100a;
  display: flex;
  font-weight: 900;
  gap: 8px;
  padding: 16px 26px;
}

.message-panel p {
  margin: 24px 0 0;
  text-align: center;
}

.support-context {
  background: #181818;
  border-left: 1px solid var(--sup-border);
  display: grid;
  align-content: start;
  gap: 38px;
  padding: 44px 32px;
}

.context-card h2 {
  color: var(--sup-muted);
  font-size: 0.82rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  margin-bottom: 24px;
}

.context-card article,
.rental-context-card {
  background: #1f1f1f;
  border: 1px solid var(--sup-border);
  border-radius: 6px;
  padding: 24px;
}

.context-card article + article {
  margin-top: 12px;
}

.context-card span,
.rental-context-card p,
.context-metrics span {
  color: #9da4b5;
  display: block;
  font-size: 0.78rem;
  font-weight: 800;
}

.context-card strong {
  display: block;
  font-size: 1.3rem;
  margin-top: 8px;
}

.rental-context-card > div:first-child {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.rental-context-card > div:first-child p,
.rental-context-card > div:first-child span {
  color: var(--sup-accent);
}

.rental-context-card h2 {
  font-size: 1.55rem;
  margin: 20px 0 8px;
}

.context-metrics {
  border-top: 1px solid rgba(65, 71, 84, 0.4);
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
  padding-top: 20px;
}

.context-metrics strong {
  color: var(--sup-text);
  display: block;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.05rem;
  margin-top: 6px;
}

.context-metrics span:last-child strong {
  color: var(--sup-accent);
}

.support-footer {
  align-items: center;
  border-top: 1px solid var(--sup-border);
  color: var(--sup-muted);
  display: flex;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.85rem;
  justify-content: space-between;
  padding: 18px 32px;
}

.support-footer nav {
  display: flex;
  gap: 30px;
}

@media (max-width: 1100px) {
  .support-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }

  .support-layout {
    grid-template-columns: 1fr;
  }

  .support-context {
    border-left: 0;
    border-top: 1px solid var(--sup-border);
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .support-shell {
    display: block;
  }

  .chat-header,
  .support-footer {
    align-items: stretch;
    flex-direction: column;
    gap: 16px;
  }

  .support-context {
    grid-template-columns: 1fr;
  }

  .message-box {
    grid-template-columns: 1fr;
  }
}
</style>
