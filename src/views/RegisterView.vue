<script setup lang="ts">
import { computed, reactive } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const profile = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  acceptedTerms: false,
})

const redirect = computed(() => String(route.query.redirect ?? '/'))
</script>

<template>
  <main class="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased grid lg:grid-cols-[1fr_560px]">
    <section class="relative min-h-[360px] lg:min-h-screen overflow-hidden">
      <img
        alt="Premium car on a coastal road"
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
            New client
          </p>
          <h1 class="font-headline-h1 text-headline-h1">Create your profile.</h1>
          <p class="text-on-surface-variant max-w-md mt-stack-md">
            A verified account will later power reservations, license validation and customer history.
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
          Back to login
        </RouterLink>

        <div class="glass-panel rounded-xl p-stack-lg">
          <p class="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-stack-sm">
            Registro de Nuevo Cliente
          </p>
          <h2 class="font-headline-h2 text-[2rem] leading-tight font-bold mb-stack-md">
            Start your account
          </h2>

          <form class="space-y-stack-md">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-stack-sm">
              <label class="space-y-stack-sm">
                <span class="auth-label">First name</span>
                <input v-model="profile.firstName" class="auth-control" placeholder="Alex" type="text" />
              </label>
              <label class="space-y-stack-sm">
                <span class="auth-label">Last name</span>
                <input v-model="profile.lastName" class="auth-control" placeholder="Morgan" type="text" />
              </label>
            </div>
            <label class="space-y-stack-sm">
              <span class="auth-label">Email</span>
              <input v-model="profile.email" class="auth-control" placeholder="you@email.com" type="email" />
            </label>
            <label class="space-y-stack-sm">
              <span class="auth-label">Phone</span>
              <input v-model="profile.phone" class="auth-control" placeholder="+1 809 000 0000" type="tel" />
            </label>
            <label class="space-y-stack-sm">
              <span class="auth-label">Password</span>
              <input v-model="profile.password" class="auth-control" placeholder="Create a password" type="password" />
            </label>

            <label class="flex items-start gap-2 text-on-surface-variant">
              <input v-model="profile.acceptedTerms" class="mt-1 accent-primary-container" type="checkbox" />
              <span>I agree to the rental terms, privacy policy and account verification process.</span>
            </label>

            <button
              class="w-full bg-primary-container text-on-primary-container py-4 rounded-lg font-bold hover:brightness-110 active:scale-[0.98] transition-all"
              type="button"
            >
              Create account
            </button>
          </form>

          <div class="border-t border-outline-variant/20 mt-stack-lg pt-stack-md text-center">
            <p class="text-on-surface-variant mb-stack-sm">Already have an account?</p>
            <RouterLink class="text-primary font-bold" :to="{ name: 'client-login', query: { redirect } }">
              Sign in instead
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
</style>
