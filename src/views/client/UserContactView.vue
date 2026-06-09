<script setup lang="ts">
import { reactive, ref } from 'vue'
import LandingTopbar from '../../components/LandingTopbar.vue'

const form = reactive({
  name: '',
  email: '',
  subject: '',
  message: '',
})

const isSent = ref(false)

function submitContact() {
  isSent.value = true
  form.name = ''
  form.email = ''
  form.subject = ''
  form.message = ''
}
</script>

<template>
  <main class="landing-page">
    <LandingTopbar active-section="contact" />

    <section class="public-content">
      <header class="public-heading">
        <p>Contacto</p>
        <h1>Hablemos de tu proxima renta</h1>
        <span>Envianos tus dudas generales sobre reservas, disponibilidad o procesos de entrega.</span>
      </header>

      <section class="contact-layout">
        <form class="contact-form" @submit.prevent="submitContact">
          <div class="field-grid">
            <label>
              <span>Nombre</span>
              <input v-model="form.name" autocomplete="name" placeholder="Tu nombre" required type="text" />
            </label>

            <label>
              <span>Correo</span>
              <input v-model="form.email" autocomplete="email" placeholder="correo@ejemplo.com" required type="email" />
            </label>
          </div>

          <label>
            <span>Asunto</span>
            <input v-model="form.subject" maxlength="140" placeholder="Motivo del contacto" required type="text" />
          </label>

          <label>
            <span>Mensaje</span>
            <textarea v-model="form.message" placeholder="Escribe tu mensaje" required rows="8"></textarea>
          </label>

          <p v-if="isSent" class="success-message">Mensaje preparado correctamente. Nuestro equipo dara seguimiento a tu solicitud.</p>

          <button type="submit">
            <span class="material-symbols-outlined">send</span>
            Enviar mensaje
          </button>
        </form>

        <aside class="contact-panel">
          <article>
            <span class="material-symbols-outlined">mail</span>
            <div>
              <h2>Correo</h2>
              <p>soporte@luxedrive.local</p>
            </div>
          </article>

          <article>
            <span class="material-symbols-outlined">call</span>
            <div>
              <h2>Telefono</h2>
              <p>809-555-0199</p>
            </div>
          </article>

          <article>
            <span class="material-symbols-outlined">support_agent</span>
            <div>
              <h2>Soporte de rentas</h2>
              <p>Si tu solicitud pertenece a una renta activa, entra al portal para incluir ese contexto automaticamente.</p>
              <RouterLink to="/Support">Abrir soporte</RouterLink>
            </div>
          </article>
        </aside>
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
.contact-panel p {
  color: #c7c1b7;
  line-height: 1.6;
}

.contact-layout {
  display: grid;
  gap: 24px;
  grid-template-columns: minmax(0, 1fr) 340px;
}

.contact-form,
.contact-panel article {
  background: #1b1b1b;
  border: 1px solid #3b404c;
  border-radius: 6px;
}

.contact-form {
  display: grid;
  gap: 18px;
  padding: 26px;
}

.field-grid {
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

label {
  display: grid;
  gap: 8px;
}

label span {
  color: #d7d1c8;
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

input,
textarea {
  background: #111;
  border: 1px solid #3b404c;
  border-radius: 4px;
  color: #f7f3ea;
  font: inherit;
  padding: 13px 14px;
}

textarea {
  resize: vertical;
}

input:focus,
textarea:focus {
  border-color: #f1b94b;
  outline: none;
}

.contact-form button {
  align-items: center;
  background: #f1b94b;
  border: 0;
  border-radius: 4px;
  color: #16110a;
  display: inline-flex;
  font-weight: 950;
  gap: 8px;
  justify-content: center;
  justify-self: start;
  padding: 13px 18px;
}

.success-message {
  background: rgba(55, 183, 139, 0.12);
  border: 1px solid rgba(55, 183, 139, 0.35);
  border-radius: 4px;
  color: #9ee6ca;
  padding: 12px 14px;
}

.contact-panel {
  display: grid;
  gap: 16px;
}

.contact-panel article {
  align-items: flex-start;
  display: flex;
  gap: 16px;
  padding: 22px;
}

.contact-panel .material-symbols-outlined {
  color: #f1b94b;
  font-size: 1.8rem;
}

.contact-panel h2 {
  color: #f7f3ea;
  font-size: 1rem;
  font-weight: 950;
  margin-bottom: 8px;
}

.contact-panel a {
  color: #f1b94b;
  display: inline-block;
  font-weight: 900;
  margin-top: 10px;
}

@media (max-width: 900px) {
  .contact-layout,
  .field-grid {
    grid-template-columns: 1fr;
  }
}
</style>
