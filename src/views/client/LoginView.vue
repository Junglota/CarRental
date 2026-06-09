<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { apiFetch, type AuthUser } from '../../services/api'

const route = useRoute()
const router = useRouter()

const credentials = reactive({
  email: '',
  password: '',
  remember: true,
})

const redirect = computed(() => String(route.query.redirect ?? '/'))
const isSubmitting = ref(false)
const errorMessage = ref('')

async function submitLogin() {
  isSubmitting.value = true
  errorMessage.value = ''

  try {
    const user = await apiFetch<AuthUser>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    })

    if (user.role !== 'Customer') {
      await apiFetch<void>('/api/auth/logout', { method: 'POST', skipJson: true })
      errorMessage.value = 'Esta cuenta no pertenece a un cliente.'
      return
    }

    await router.push(redirect.value || '/dashboard')
  } catch {
    errorMessage.value = 'Credenciales invalidas. Verifica el correo y la contrasena.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased grid lg:grid-cols-[1fr_520px]">
    <section class="relative min-h-[360px] lg:min-h-screen overflow-hidden">
      <img
        alt="Interior de vehiculo de lujo"
        class="absolute inset-0 w-full h-full object-cover"
        src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=85"
      />
      <div class="absolute inset-0 bg-[linear-gradient(90deg,rgba(19,19,19,0.92),rgba(19,19,19,0.42))]"></div>
      <div class="relative z-10 h-full px-container-padding py-stack-lg flex flex-col justify-between">
        <RouterLink class="font-headline-h2 text-headline-h2 font-bold tracking-tighter text-primary" to="/">
          LUXEDRIVE
        </RouterLink>
        <div class="max-w-2xl">
          <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
            Acceso de clientes
          </p>
          <h1 class="font-headline-h1 text-headline-h1">Bienvenido de nuevo.</h1>
          <p class="text-on-surface-variant max-w-md mt-stack-md">
            Inicia sesion para confirmar reservas, reutilizar tu perfil verificado y gestionar tus rentas.
          </p>
        </div>
      </div>
    </section>

    <section class="bg-surface min-h-screen flex items-center px-container-padding py-stack-lg">
      <div class="w-full max-w-md mx-auto">
        <RouterLink class="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2 mb-stack-lg" to="/">
          <span class="material-symbols-outlined text-sm">arrow_back</span>
          Volver al inicio
        </RouterLink>

        <div class="glass-panel rounded-xl p-stack-lg">
          <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
            Login de Cliente
          </p>
          <h2 class="font-headline-h2 text-[2rem] leading-tight font-bold mb-stack-md">
            Accede a tu cuenta
          </h2>

          <form class="space-y-stack-md" @submit.prevent="submitLogin">
            <label class="space-y-stack-sm">
              <span class="auth-label">Correo</span>
              <input v-model="credentials.email" class="auth-control" placeholder="you@email.com" type="email" />
            </label>
            <label class="space-y-stack-sm">
              <span class="auth-label">Contrasena</span>
              <input v-model="credentials.password" class="auth-control" placeholder="Ingresa tu contrasena" type="password" />
            </label>

            <div class="flex items-center justify-between gap-stack-sm">
              <label class="flex items-center gap-2 text-on-surface-variant">
                <input v-model="credentials.remember" class="accent-primary-container" type="checkbox" />
                Recordarme
              </label>
              <a class="text-primary font-semibold" href="#">Olvide mi contrasena</a>
            </div>

            <p v-if="errorMessage" class="auth-error">{{ errorMessage }}</p>

            <button
              class="w-full bg-primary-container text-on-primary-container py-4 rounded-lg font-bold hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-60"
              :disabled="isSubmitting"
              type="submit"
            >
              {{ isSubmitting ? 'Entrando...' : 'Entrar' }}
            </button>
          </form>

          <div class="border-t border-outline-variant/20 mt-stack-lg pt-stack-md text-center">
            <p class="text-on-surface-variant mb-stack-sm">No tienes una cuenta?</p>
            <RouterLink
              class="text-primary font-bold"
              :to="{ name: 'client-register', query: { redirect } }"
            >
              Crear perfil de cliente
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
  background: rgba(248, 113, 113, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.28);
  border-radius: 0.5rem;
  color: #fca5a5;
  font-weight: 800;
  padding: 0.85rem 1rem;
}
</style>


