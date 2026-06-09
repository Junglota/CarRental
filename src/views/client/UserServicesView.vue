<script setup lang="ts">
import LandingTopbar from '../../components/LandingTopbar.vue'

const services = [
  {
    icon: 'directions_car',
    title: 'Renta de vehiculos',
    description: 'Consulta la flota disponible y reserva segun fecha, categoria y tarifa diaria.',
  },
  {
    icon: 'verified',
    title: 'Aprobacion de reservas',
    description: 'Las solicitudes realizadas desde la web pasan por una revision antes de confirmar la entrega.',
  },
  {
    icon: 'payments',
    title: 'Pago desde el portal',
    description: 'Cuando tu renta sea aprobada, puedes completar el pago desde tu cuenta de cliente.',
  },
  {
    icon: 'assignment_turned_in',
    title: 'Inspeccion de devolucion',
    description: 'Al cerrar la renta, registramos la inspeccion del vehiculo para documentar su estado final.',
  },
]
</script>

<template>
  <main class="landing-page">
    <LandingTopbar active-section="services" />

    <section class="public-content">
      <header class="public-heading">
        <p>Servicios</p>
        <h1>Movilidad clara, simple y controlada</h1>
        <span>Estos son los procesos principales disponibles para clientes de LUXEDRIVE.</span>
      </header>

      <div class="services-grid">
        <article v-for="service in services" :key="service.title" class="service-card">
          <span class="material-symbols-outlined">{{ service.icon }}</span>
          <h2>{{ service.title }}</h2>
          <p>{{ service.description }}</p>
        </article>
      </div>

      <section class="action-band">
        <div>
          <h2>Listo para reservar?</h2>
          <p>Elige el vehiculo disponible que mejor se ajuste a tu ruta.</p>
        </div>
        <RouterLink to="/vehicles">
          <span class="material-symbols-outlined">arrow_forward</span>
          Ver flota
        </RouterLink>
      </section>
    </section>
  </main>
</template>

<style scoped>
.landing-page {
  background: #131313;
  color: #f4f1ec;
  min-height: 100vh;
}

.public-content {
  display: grid;
  gap: 32px;
  margin: 0 auto;
  max-width: 1180px;
  padding: 64px 24px;
}

.public-heading {
  border-bottom: 1px solid rgba(193, 198, 215, 0.18);
  display: grid;
  gap: 12px;
  padding-bottom: 30px;
}

.public-heading p {
  color: #f1b94b;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.public-heading h1 {
  font-size: clamp(2.2rem, 5vw, 4.2rem);
  font-weight: 950;
  line-height: 1;
}

.public-heading span,
.service-card p,
.action-band p {
  color: #c7c1b7;
  line-height: 1.6;
}

.services-grid {
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.service-card,
.action-band {
  background: #1b1b1b;
  border: 1px solid #3b404c;
  border-radius: 6px;
}

.service-card {
  display: grid;
  gap: 14px;
  min-height: 210px;
  padding: 26px;
}

.service-card .material-symbols-outlined {
  color: #f1b94b;
  font-size: 2rem;
}

.service-card h2,
.action-band h2 {
  color: #f7f3ea;
  font-size: 1.25rem;
  font-weight: 900;
}

.action-band {
  align-items: center;
  display: flex;
  gap: 24px;
  justify-content: space-between;
  padding: 26px;
}

.action-band a {
  align-items: center;
  background: #f1b94b;
  border-radius: 4px;
  color: #16110a;
  display: inline-flex;
  flex: 0 0 auto;
  font-weight: 950;
  gap: 8px;
  padding: 13px 18px;
}

@media (max-width: 760px) {
  .services-grid {
    grid-template-columns: 1fr;
  }

  .action-band {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
