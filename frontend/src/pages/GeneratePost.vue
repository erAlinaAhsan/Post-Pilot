<script setup>
import { ref, computed } from 'vue'
import { usePostsStore } from '../stores/posts'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const router = useRouter()
const postsStore = usePostsStore()
const authStore = useAuthStore()

const selectedType = ref('caption')
const offer = ref('')
const result = ref({})

const generationTypes = [
  { id: 'caption', label: 'Caption' },
  { id: 'hashtags', label: 'Hashtags' },
  { id: 'poster', label: 'Poster' },
  { id: 'all', label: 'All' },
]

const hasContent = computed(() => {
  const r = result.value
  return !!(r?.caption || r?.hashtags?.length || r?.imageUrl)
})

const hashtagList = computed(() => {
  const tags = result.value?.hashtags
  if (!tags) return []
  return Array.isArray(tags) ? tags : String(tags).split(/\s+/).filter(Boolean)
})

async function handleGenerate() {
  try {
    const data = await postsStore.generate({
      type: selectedType.value,
      offer: offer.value,
    })
    result.value = data || {}
  } catch {
    // Error handled in store
  }
}

async function handleSave() {
  try {
    await postsStore.savePost({
      caption: result.value?.caption,
      imageUrl: result.value?.imageUrl,
      hashtags: result.value?.hashtags,
      status: 'draft',
    })
    router.push('/posts')
  } catch {
    // Error handled in store
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 px-4 py-8">
    <div class="max-w-6xl mx-auto">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Left column - Generation Controls -->
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h1 class="text-2xl font-bold text-slate-800">AI Content Generator</h1>
          <p class="mt-1 text-slate-600">
            Generate captions, hashtags, and promotional posters using AI
          </p>

          <!-- Generation type selector -->
          <div class="mt-6">
            <label class="block text-sm font-medium text-slate-700 mb-3">
              Generation type
            </label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                v-for="type in generationTypes"
                :key="type.id"
                type="button"
                :class="[
                  'px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all duration-200',
                  selectedType === type.id
                    ? 'bg-primary-100 border-primary-600 text-primary-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-primary-300 hover:bg-primary-50',
                ]"
                @click="selectedType = type.id"
              >
                {{ type.label }}
              </button>
            </div>
          </div>

          <!-- Special offer input -->
          <div class="mt-6">
            <label for="offer" class="block text-sm font-medium text-slate-700 mb-2">
              Special offer
            </label>
            <input
              id="offer"
              v-model="offer"
              type="text"
              placeholder="e.g., 20% off this weekend"
              class="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <!-- Error message -->
          <div
            v-if="postsStore.error"
            class="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            {{ postsStore.error }}
          </div>

          <!-- Generate button -->
          <button
            type="button"
            :disabled="postsStore.generating"
            class="mt-6 w-full py-3 px-4 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            @click="handleGenerate"
          >
            <svg
              v-if="postsStore.generating"
              class="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>{{ postsStore.generating ? 'Generating...' : 'Generate with AI' }}</span>
          </button>
        </div>

        <!-- Right column - Preview & Save -->
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
          <h2 class="text-lg font-semibold text-slate-800 mb-4">Preview</h2>

          <!-- Loading shimmer when generating -->
          <div
            v-if="postsStore.generating"
            class="flex-1 space-y-4 animate-pulse"
          >
            <div class="h-24 rounded-lg bg-slate-200" />
            <div class="flex gap-2">
              <div class="h-8 w-20 rounded-full bg-slate-200" />
              <div class="h-8 w-24 rounded-full bg-slate-200" />
              <div class="h-8 w-16 rounded-full bg-slate-200" />
            </div>
            <div class="h-48 rounded-lg bg-slate-200" />
          </div>

          <!-- Empty state -->
          <div
            v-else-if="!hasContent"
            class="flex-1 flex flex-col items-center justify-center py-16 text-center"
          >
            <svg
              class="w-16 h-16 text-slate-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
            <p class="text-slate-500">Your AI-generated content will appear here</p>
          </div>

          <!-- Generated content -->
          <div v-else class="flex-1 space-y-4">
            <!-- Caption -->
            <div v-if="result.caption" class="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p class="text-sm font-medium text-slate-600 mb-2">Caption</p>
              <blockquote class="text-slate-800 italic border-l-4 border-primary-500 pl-4">
                {{ result.caption }}
              </blockquote>
            </div>

            <!-- Hashtags -->
            <div v-if="hashtagList.length" class="flex flex-wrap gap-2">
              <span
                v-for="tag in hashtagList"
                :key="tag"
                class="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-700"
              >
                {{ tag.startsWith('#') ? tag : `#${tag}` }}
              </span>
            </div>

            <!-- Poster image -->
            <div v-if="result.imageUrl" class="mt-2">
              <img
                :src="result.imageUrl"
                alt="Generated poster"
                class="rounded-lg max-w-full h-auto"
              />
            </div>
          </div>

          <!-- Save Post button -->
          <button
            v-if="hasContent && !postsStore.generating"
            type="button"
            :disabled="postsStore.loading"
            class="mt-6 w-full py-3 px-4 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            @click="handleSave"
          >
            {{ postsStore.loading ? 'Saving...' : 'Save Post' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
