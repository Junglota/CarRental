<script setup lang="ts">
import UserSidebar from '../../components/UserSidebar.vue'
import UserTopbar from '../../components/UserTopbar.vue'

const transactions = [
  { date: '2023-11-24', description: 'Monthly Fleet Lease - Unit 092', amount: '$3,200.00' },
  { date: '2023-11-20', description: 'Maintenance & Detailing Package', amount: '$450.00' },
  { date: '2023-11-15', description: 'Express Insurance Renewal', amount: '$1,890.00' },
  { date: '2023-11-10', description: 'Vehicle Detailing', amount: '$120.00' },
  { date: '2023-11-05', description: 'Late Return Fee', amount: '$85.00' },
  { date: '2023-11-01', description: 'Premium Fuel Service', amount: '$45.00' },
]

const cards = [
  { brand: 'VISA', number: '4242', holder: 'ALEX CARTER', expires: '12/25' },
  { brand: 'MC', number: '8812', holder: 'ALEX CARTER', expires: '08/24' },
]
</script>

<template>
  <main class="payments-shell">
    <UserSidebar active-section="payments" />

    <section class="payments-main">
      <UserTopbar
        avatar-alt="Alex Carter"
        avatar-src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=96&q=80"
        search-placeholder="Search resources..."
        user-name="Alex Carter"
        user-role="CORPORATE ACCOUNT"
      />

      <div class="payments-content">
        <section class="overview-block">
          <h1>Portal Overview</h1>
          <p>Manage your administrative profile, review secure documents, and contact our priority 24/7 technical support team.</p>
        </section>

        <section class="transactions-card">
          <header class="transactions-header">
            <h2>Recent Transactions</h2>
            <button type="button">View All</button>
          </header>

          <div class="transactions-table">
            <div class="transaction-row transaction-head">
              <span>DATE</span>
              <span>DESCRIPTION</span>
              <span>AMOUNT</span>
              <span>STATUS</span>
              <span>ACTION</span>
            </div>

            <div v-for="transaction in transactions" :key="transaction.date + transaction.description" class="transaction-row">
              <span class="date-cell">{{ transaction.date }}</span>
              <strong>{{ transaction.description }}</strong>
              <span class="amount-cell">{{ transaction.amount }}</span>
              <span class="paid-cell">
                <i></i>
                PAID
              </span>
              <button class="invoice-button" type="button">
                <span class="material-symbols-outlined">download</span>
                INVOICE
              </button>
            </div>
          </div>
        </section>

        <section class="payment-management">
          <h2>Payment Management</h2>

          <div class="payment-method-grid">
            <article v-for="card in cards" :key="card.number" class="payment-card">
              <div class="card-top">
                <span>{{ card.brand }}</span>
                <button type="button">
                  <span class="material-symbols-outlined">delete</span>
                </button>
              </div>
              <div>
                <p>CARD NUMBER</p>
                <strong>•••• •••• •••• {{ card.number }}</strong>
              </div>
              <div class="card-footer">
                <div>
                  <p>CARD HOLDER</p>
                  <strong>{{ card.holder }}</strong>
                </div>
                <div>
                  <p>EXPIRES</p>
                  <strong>{{ card.expires }}</strong>
                </div>
              </div>
            </article>

            <button class="add-card" type="button">
              <span class="material-symbols-outlined">add_card</span>
              Add New Payment Method
            </button>
          </div>
        </section>
      </div>
    </section>
  </main>
</template>

<style scoped>
.payments-shell {
  --pay-bg: #101010;
  --pay-surface: #181818;
  --pay-card: #1d1c1c;
  --pay-card-high: #282828;
  --pay-border: #414754;
  --pay-text: #e5e2e1;
  --pay-muted: #c1c6d7;
  --pay-accent: #f1b94b;
  --pay-accent-soft: #ffe2a3;
  --user-sidebar-accent: var(--pay-accent);
  --user-sidebar-accent-soft: var(--pay-accent-soft);
  --user-sidebar-border: var(--pay-border);
  --user-sidebar-muted: var(--pay-muted);
  --user-topbar-accent: var(--pay-accent);
  --user-topbar-border: var(--pay-border);
  --user-topbar-muted: var(--pay-muted);
  --user-topbar-text: var(--pay-text);
  background: var(--pay-bg);
  color: var(--pay-text);
  display: grid;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  grid-template-columns: 260px minmax(0, 1fr);
  min-height: 100vh;
}

.payments-main {
  min-width: 0;
}

.payments-content {
  padding: 0 32px 64px;
}

.overview-block {
  margin: 0 0 70px;
  padding-top: 8px;
}

.overview-block h1 {
  font-size: 2.55rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  line-height: 1.05;
  margin: 0 0 12px;
}

.overview-block p {
  color: var(--pay-muted);
  font-size: 1.2rem;
  line-height: 1.4;
  max-width: 780px;
}

.transactions-card {
  border: 1px solid var(--pay-border);
  border-radius: 8px;
  overflow: hidden;
}

.transactions-header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding: 24px 30px;
}

.transactions-header h2,
.payment-management h2 {
  font-size: 1.65rem;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.transactions-header button {
  background: transparent;
  border: 0;
  color: var(--pay-accent-soft);
  font-weight: 800;
}

.transactions-table {
  border-top: 1px solid var(--pay-border);
}

.transaction-row {
  align-items: center;
  border-bottom: 1px solid rgba(65, 71, 84, 0.72);
  display: grid;
  gap: 24px;
  grid-template-columns: 180px minmax(320px, 1fr) 160px 150px 120px;
  min-height: 91px;
  padding: 0 30px;
}

.transaction-row:last-child {
  border-bottom: 0;
}

.transaction-head {
  background: #242323;
  color: #9da4b5;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  min-height: 46px;
}

.date-cell,
.amount-cell {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-weight: 800;
}

.amount-cell {
  font-size: 1.05rem;
}

.paid-cell {
  align-items: center;
  color: var(--pay-accent-soft);
  display: flex;
  font-weight: 900;
  gap: 10px;
}

.paid-cell i {
  background: var(--pay-accent);
  border-radius: 999px;
  height: 8px;
  width: 8px;
}

.invoice-button {
  align-items: center;
  background: #28282c;
  border: 0;
  border-radius: 4px;
  color: var(--pay-text);
  display: flex;
  gap: 8px;
  justify-content: center;
  padding: 12px 14px;
}

.invoice-button .material-symbols-outlined {
  font-size: 1rem;
}

.payment-management {
  margin-top: 82px;
}

.payment-method-grid {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 20px;
}

.payment-card,
.add-card {
  border: 1px solid var(--pay-border);
  border-radius: 8px;
  min-height: 276px;
  padding: 32px;
}

.payment-card {
  background: var(--pay-card);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-top,
.card-footer {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.card-top > span {
  background: #3a3939;
  border-radius: 2px;
  color: var(--pay-text);
  font-size: 1.25rem;
  font-style: italic;
  font-weight: 900;
  padding: 4px 8px;
}

.card-top button {
  background: transparent;
  border: 0;
  color: #9da4b5;
}

.payment-card p {
  color: #9da4b5;
  font-size: 0.76rem;
  font-weight: 900;
  letter-spacing: 0.1em;
  margin-bottom: 8px;
}

.payment-card strong {
  font-size: 1.08rem;
}

.payment-card > div:nth-child(2) strong {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.55rem;
  letter-spacing: 0.08em;
}

.card-footer > div:last-child {
  text-align: right;
}

.add-card {
  align-items: center;
  background: transparent;
  border: 2px dashed var(--pay-border);
  color: #9da4b5;
  display: flex;
  flex-direction: column;
  font-weight: 900;
  gap: 16px;
  justify-content: center;
}

.add-card .material-symbols-outlined {
  font-size: 3rem;
}

@media (max-width: 1100px) {
  .payments-shell {
    grid-template-columns: 76px minmax(0, 1fr);
  }

  .payment-method-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .payments-shell {
    display: block;
  }

  .payments-content {
    padding: 24px 16px 48px;
  }

  .transactions-table {
    overflow-x: auto;
  }

  .transaction-row {
    min-width: 930px;
  }
}
</style>
