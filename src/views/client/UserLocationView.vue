<script setup lang="ts">
import LandingTopbar from '../../components/LandingTopbar.vue'

const schedule = [
  { label: 'Lunes a viernes', value: '8:00 AM - 6:00 PM' },
  { label: 'Sabados', value: '9:00 AM - 2:00 PM' },
  { label: 'Domingos', value: 'Cerrado' },
]
</script>

<template>
  <main class="landing-page">
    <LandingTopbar active-section="location" />

    <section class="public-content">
      <header class="public-heading">
        <p>Sucursales</p>
        <h1>Ubicacion principal</h1>
        <span>Visitanos para entregas, devoluciones y asistencia presencial.</span>
      </header>

      <section class="location-layout">
        <aside class="location-panel">
          <article>
            <span class="material-symbols-outlined">location_on</span>
            <div>
              <h2>Direccion</h2>
              <p>Universidad APEC, Santo Domingo, Republica Dominicana</p>
            </div>
          </article>

          <article>
            <span class="material-symbols-outlined">schedule</span>
            <div>
              <h2>Horario</h2>
              <dl>
                <template v-for="item in schedule" :key="item.label">
                  <dt>{{ item.label }}</dt>
                  <dd>{{ item.value }}</dd>
                </template>
              </dl>
            </div>
          </article>

          <article>
            <span class="material-symbols-outlined">call</span>
            <div>
              <h2>Contacto rapido</h2>
              <p>809-555-0199</p>
              <p>soporte@luxedrive.local</p>
            </div>
          </article>
        </aside>

        <div class="map-card">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3784.2242105155724!2d-69.91627772333626!3d18.47350058261097!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8eaf89ce05faf2b1%3A0xae99a2a7a7a843fb!2sUniversidad%20APEC!5e0!3m2!1ses!2sdo!4v1781020183098!5m2!1ses!2sdo"
            width="600"
            height="450"
            style="border:0;"
            allowfullscreen
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            title="Ubicacion Universidad APEC"
          ></iframe>
        </div>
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
.location-panel p {
  color: #c7c1b7;
  line-height: 1.6;
}

.location-layout {
  display: grid;
  gap: 24px;
  grid-template-columns: minmax(280px, 360px) minmax(0, 1fr);
}

.location-panel {
  display: grid;
  gap: 16px;
}

.location-panel article,
.map-card {
  background: #1b1b1b;
  border: 1px solid #3b404c;
  border-radius: 6px;
}

.location-panel article {
  align-items: flex-start;
  display: flex;
  gap: 16px;
  padding: 22px;
}

.location-panel .material-symbols-outlined {
  color: #f1b94b;
  font-size: 1.8rem;
}

.location-panel h2 {
  color: #f7f3ea;
  font-size: 1rem;
  font-weight: 950;
  margin-bottom: 8px;
}

.location-panel dl {
  display: grid;
  gap: 8px;
}

.location-panel dt {
  color: #f7f3ea;
  font-weight: 850;
}

.location-panel dd {
  color: #c7c1b7;
  margin: -6px 0 6px;
}

.map-card {
  min-height: 560px;
  overflow: hidden;
}

.map-card iframe {
  filter: grayscale(35%) contrast(105%);
  height: 100%;
  width: 100%;
}

@media (max-width: 900px) {
  .location-layout {
    grid-template-columns: 1fr;
  }

  .map-card {
    min-height: 420px;
  }
}
</style>
