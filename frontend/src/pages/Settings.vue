<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const businessName = ref('')
const city = ref('')
const category = ref('')
const instagramToken = ref('')
const showToken = ref(false)

const profileSaving = ref(false)
const tokenSaving = ref(false)
const profileSuccess = ref('')
const tokenSuccess = ref('')

const categories = [
  { value: '', label: 'Select category' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'salon', label: 'Salon' },
  { value: 'gym', label: 'Gym' },
  { value: 'cafe', label: 'Cafe' },
  { value: 'clinic', label: 'Clinic' },
  { value: 'other', label: 'Other' },
]

const isConnected = computed(() => !!auth.user?.instagramToken)

const memberSince = computed(() => {
  const d = auth.user?.createdAt
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
})

onMounted(async () => {
  await auth.fetchProfile()
  businessName.value = auth.user?.businessName ?? ''
  city.value = auth.user?.city ?? ''
  category.value = auth.user?.category ?? ''
  instagramToken.value = auth.user?.instagramToken ?? ''
})

async function saveProfile() {
  profileSuccess.value = ''
  profileSaving.value = true
  try {
    await auth.saveProfile({
      businessName: businessName.value,
      city: city.value,
      category: category.value,
    })
    profileSuccess.value = 'Profile saved successfully.'
  } catch {
    // Error shown via auth.error
  } finally {
    profileSaving.value = false
  }
}

async function saveToken() {
  tokenSuccess.value = ''
  tokenSaving.value = true
  try {
    await auth.saveProfile({ instagramToken: instagramToken.value })
    tokenSuccess.value = 'Instagram token saved.'
  } catch {
    // Error shown via auth.error
  } finally {
    tokenSaving.value = false
  }
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="space-y-8">
    <!-- Page header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Settings</h1>
      <p class="mt-1 text-slate-600">
        Manage your business profile and integrations.
      </p>
    </div>

    <!-- Business Profile -->
    <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 class="text-lg font-semibold text-slate-900">Business Profile</h3>
      <p class="mt-1 text-sm text-slate-600">Update your business information.</p>

      <div class="mt-6 space-y-4">
        <div>
          <label for="businessName" class="block text-sm font-medium text-slate-700">Business Name</label>
          <input
            id="businessName"
            v-model="businessName"
            type="text"
            class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            placeholder="My Business"
          />
        </div>
        <div>
          <label for="city" class="block text-sm font-medium text-slate-700">City</label>
          <input
            id="city"
            v-model="city"
            type="text"
            class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            placeholder="New York"
          />
        </div>
        <div>
          <label for="category" class="block text-sm font-medium text-slate-700">Category</label>
          <select
            id="category"
            v-model="category"
            class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option v-for="opt in categories" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>
      </div>

      <div v-if="auth.error" class="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {{ auth.error }}
      </div>
      <div v-if="profileSuccess" class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
        {{ profileSuccess }}
      </div>

      <button
        type="button"
        :disabled="profileSaving"
        class="mt-6 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
        @click="saveProfile"
      >
        <span v-if="profileSaving" class="inline-flex items-center gap-2">
          <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Saving...
        </span>
        <span v-else>Save</span>
      </button>
    </div>

    <!-- Instagram Integration -->
    <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 class="text-lg font-semibold text-slate-900">Instagram Integration</h3>
      <p class="mt-1 text-sm text-slate-600">
        Connect your Instagram Business account to publish posts directly.
      </p>

      <div class="mt-6 flex items-center gap-2">
        <span
          :class="[
            'h-2.5 w-2.5 shrink-0 rounded-full',
            isConnected ? 'bg-emerald-500' : 'bg-red-500',
          ]"
        />
        <span class="text-sm font-medium" :class="isConnected ? 'text-emerald-700' : 'text-red-600'">
          {{ isConnected ? 'Connected' : 'Not connected' }}
        </span>
      </div>

      <div class="mt-4">
        <label for="instagramToken" class="block text-sm font-medium text-slate-700">Instagram Token</label>
        <div class="mt-1.5 flex gap-2">
          <div class="relative flex-1">
            <input
              id="instagramToken"
              v-model="instagramToken"
              :type="showToken ? 'text' : 'password'"
              class="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 pr-10 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              placeholder="Enter your Instagram token"
            />
            <button
              type="button"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              @click="showToken = !showToken"
            >
              <svg v-if="showToken" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
              </svg>
              <svg v-else class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.124.07.257 0 .381C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
          <button
            type="button"
            :disabled="tokenSaving"
            class="shrink-0 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
            @click="saveToken"
          >
            <span v-if="tokenSaving" class="inline-flex items-center gap-2">
              <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Saving...
            </span>
            <span v-else>Save Token</span>
          </button>
        </div>
      </div>

      <div v-if="tokenSuccess" class="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
        {{ tokenSuccess }}
      </div>
    </div>

    <!-- Account Info -->
    <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 class="text-lg font-semibold text-slate-900">Account Info</h3>
      <p class="mt-1 text-sm text-slate-600">Your account details.</p>

      <div class="mt-6 space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700">Email</label>
          <p class="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900">
            {{ auth.user?.email ?? '—' }}
          </p>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700">Member since</label>
          <p class="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-900">
            {{ memberSince }}
          </p>
        </div>
      </div>

      <div class="mt-6 border-t border-slate-200 pt-6">
        <p class="text-sm font-medium text-slate-700">Danger zone</p>
        <button
          type="button"
          class="mt-3 rounded-lg border-2 border-red-500 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          @click="handleLogout"
        >
          Logout
        </button>
      </div>
    </div>
  </div>
</template>
