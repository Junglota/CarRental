<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { apiFetch, type AuthUser } from '../../services/api'

const route = useRoute()
const router = useRouter()

const profile = reactive({
  fullName: '',
  email: '',
  identificationNumber: '',
  creditLimit: 0,
  personType: 'Fisica',
  password: '',
  acceptedTerms: false,
})

const isSubmitting = ref(false)
const errorMessage = ref('')
const redirect = computed(() => String(route.query.redirect ?? '/dashboard'))

async function registerClient() {
  errorMessage.value = ''

  if (!profile.acceptedTerms) {
    errorMessage.value = 'Debes aceptar los terminos para crear la cuenta.'
    return
  }

  isSubmitting.value = true

  try {
    await apiFetch<AuthUser>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: profile.fullName,
        email: profile.email,
        password: profile.password,
        identificationNumber: profile.identificationNumber,
        creditLimit: profile.creditLimit,
        personType: profile.personType,
      }),
    })

    await router.push(redirect.value || '/dashboard')
  } catch (error) {
    errorMessage.value =
      error instanceof Error && error.message.includes('registered')
        ? 'El correo o la cedula/RNC ya estan registrados.'
        : 'No se pudo conectar con el API. Verifica que CarRentalAPI este ejecutandose.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased grid lg:grid-cols-[1fr_560px]">
    <section class="relative min-h-[360px] lg:min-h-screen overflow-hidden">
      <img
        alt="Vehiculo premium en una carretera costera"
        class="absolute inset-0 w-full h-full object-cover object-center scale-105 opacity-75"
        src="https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1800&q=85"
      />
      <div class="absolute inset-0 hero-gradient"></div>
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(19,19,19,0.08),rgba(19,19,19,0.78)_58%,rgba(19,19,19,1)_100%)]"></div>
      <div class="relative z-10 h-full px-container-padding py-stack-lg flex flex-col justify-between">
        <RouterLink class="font-headline-h2 text-headline-h2 font-bold tracking-tighter text-primary" to="/">
          LUXEDRIVE
        </RouterLink>
        <div class="max-w-2xl">
          <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
            Nuevo cliente
          </p>
          <h1 class="font-headline-h1 text-headline-h1">Crea tu perfil.</h1>
          <p class="text-on-surface-variant max-w-md mt-stack-md">
            Tu cuenta permitira gestionar reservas, validar tus datos y consultar tu historial como cliente.
          </p>
        </div>
      </div>
    </section>

    <section class="bg-surface min-h-screen flex items-center px-container-padding py-stack-lg">
      <div class="w-full max-w-lg mx-auto">
        <RouterLink
          class="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2 mb-stack-lg"
          :to="{ name: 'client-login', query: { redirect } }"
        >
          <span class="material-symbols-outlined text-sm">arrow_back</span>
          Volver al login
        </RouterLink>

        <div class="glass-panel rounded-xl p-stack-lg">
          <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
            Registro de Nuevo Cliente
          </p>
          <h2 class="font-headline-h2 text-[2rem] leading-tight font-bold mb-stack-md">
            Comienza tu cuenta
          </h2>

          <form class="space-y-stack-md" @submit.prevent="registerClient">
            <label class="space-y-stack-sm">
              <span class="auth-label">Nombre completo</span>
              <input v-model="profile.fullName" class="auth-control" placeholder="Alex Morgan" required type="text" />
            </label>
            <label class="space-y-stack-sm">
              <span class="auth-label">Correo</span>
              <input v-model="profile.email" class="auth-control" placeholder="you@email.com" required type="email" />
            </label>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-stack-sm">
              <label class="space-y-stack-sm">
                <span class="auth-label">Cedula / RNC</span>
                <input
                  v-model="profile.identificationNumber"
                  class="auth-control"
                  maxlength="20"
                  placeholder="001-0000000-0"
                  required
                  type="text"
                />
              </label>
              <label class="space-y-stack-sm">
                <span class="auth-label">Tipo Persona</span>
                <select v-model="profile.personType" class="auth-control" required>
                  <option value="Fisica">Fisica</option>
                  <option value="Juridica">Juridica</option>
                </select>
              </label>
            </div>
            <label class="space-y-stack-sm">
              <span class="auth-label">Limite Credito</span>
              <input
                v-model.number="profile.creditLimit"
                class="auth-control"
                min="0"
                placeholder="100000"
                required
                type="number"
              />
            </label>
            <label class="space-y-stack-sm">
              <span class="auth-label">Contrasena</span>
              <input v-model="profile.password" class="auth-control" placeholder="Crea una contrasena" required type="password" />
            </label>

            <label class="flex items-start gap-2 text-on-surface-variant">
              <input v-model="profile.acceptedTerms" class="mt-1 accent-primary-container" type="checkbox" />
              <span>Acepto los terminos de renta, la politica de privacidad y el proceso de verificacion de cuenta.</span>
            </label>

            <p v-if="errorMessage" class="auth-error">{{ errorMessage }}</p>

            <button
              class="w-full bg-primary-container text-on-primary-container py-4 rounded-lg font-bold hover:brightness-110 active:scale-[0.98] transition-all"
              :disabled="isSubmitting"
              type="submit"
            >
              {{ isSubmitting ? 'Creando cuenta...' : 'Crear cuenta' }}
            </button>
          </form>

          <div class="border-t border-outline-variant/20 mt-stack-lg pt-stack-md text-center">
            <p class="text-on-surface-variant mb-stack-sm">Ya tienes una cuenta?</p>
            <RouterLink class="text-primary font-bold" :to="{ name: 'client-login', query: { redirect } }">
              Entrar con mi cuenta
            </RouterLink>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.auth-label {
  color: #aeb4bf;
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1rem;
  text-transform: uppercase;
}

.auth-control {
  width: 100%;
  min-height: 48px;
  border: 1px solid rgba(65, 71, 84, 0.8);
  border-radius: 0.5rem;
  background: rgba(16, 16, 18, 0.82);
  color: #f7f7f8;
  padding: 0 0.85rem;
}

.auth-error {
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.28);
  border-radius: 0.5rem;
  color: #fca5a5;
  font-weight: 700;
  margin: 0;
  padding: 0.85rem;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.64;
}
</style>


