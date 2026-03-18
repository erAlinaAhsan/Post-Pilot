<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const businessName = ref('')
const city = ref('')
const category = ref('')

const categoryOptions = [
  { value: '', label: 'Select category' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'salon', label: 'Salon' },
  { value: 'gym', label: 'Gym' },
  { value: 'cafe', label: 'Cafe' },
  { value: 'clinic', label: 'Clinic' },
  { value: 'other', label: 'Other' },
]

async function handleSubmit() {
  try {
    await authStore.register({
      email: email.value,
      password: password.value,
      businessName: businessName.value,
      city: city.value,
      category: category.value || undefined,
    })
    router.push('/')
  } catch {
    // Error is set in auth store
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8">
    <div class="w-full max-w-md">
      <div class="bg-white rounded-xl shadow-lg border border-slate-200 p-8">
        <!-- Branding -->
        <div class="flex items-center justify-center gap-2 mb-8">
          <div class="w-10 h-10 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold text-xl">
            P
          </div>
          <span class="text-xl font-semibold text-slate-800">PostPilot</span>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-5">
          <!-- Error message -->
          <div
            v-if="authStore.error"
            class="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            {{ authStore.error }}
          </div>

          <!-- Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-slate-700 mb-1.5">
              Email
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              autocomplete="email"
              class="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="you@example.com"
            />
          </div>

          <!-- Password -->
          <div>
            <label for="password" class="block text-sm font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <input
              id="password"
              v-model="password"
              type="password"
              required
              autocomplete="new-password"
              class="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          <!-- Business Name -->
          <div>
            <label for="businessName" class="block text-sm font-medium text-slate-700 mb-1.5">
              Business Name
            </label>
            <input
              id="businessName"
              v-model="businessName"
              type="text"
              required
              autocomplete="organization"
              class="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Your business name"
            />
          </div>

          <!-- City -->
          <div>
            <label for="city" class="block text-sm font-medium text-slate-700 mb-1.5">
              City
            </label>
            <input
              id="city"
              v-model="city"
              type="text"
              autocomplete="address-level2"
              class="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="City"
            />
          </div>

          <!-- Category -->
          <div>
            <label for="category" class="block text-sm font-medium text-slate-700 mb-1.5">
              Category
            </label>
            <select
              id="category"
              v-model="category"
              class="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option
                v-for="opt in categoryOptions"
                :key="opt.value"
                :value="opt.value"
              >
                {{ opt.label }}
              </option>
            </select>
          </div>

          <!-- Submit -->
          <button
            type="submit"
            :disabled="authStore.loading"
            class="w-full py-3 px-4 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            <span v-if="authStore.loading">Creating account...</span>
            <span v-else>Create account</span>
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-slate-600">
          Already have an account?
          <router-link to="/login" class="font-medium text-primary-600 hover:text-primary-700">
            Sign in
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>
