<script setup>
import { ref, onMounted, computed } from 'vue'
import { usePostsStore } from '../stores/posts'

const postsStore = usePostsStore()

const activeTab = ref('all')
const scheduleModalPost = ref(null)
const scheduleDateTime = ref('')

const tabs = [
  { id: 'all', label: 'All', status: undefined },
  { id: 'drafts', label: 'Drafts', status: 'draft' },
  { id: 'scheduled', label: 'Scheduled', status: 'scheduled' },
  { id: 'published', label: 'Published', status: 'published' },
]

const filteredPosts = computed(() => postsStore.posts)

function getStatusClasses(status) {
  const map = {
    draft: 'bg-amber-100 text-amber-800',
    scheduled: 'bg-purple-100 text-purple-800',
    published: 'bg-emerald-100 text-emerald-800',
  }
  return map[status?.toLowerCase()] || 'bg-slate-100 text-slate-700'
}

function extractHashtags(text) {
  if (!text) return []
  const matches = text.match(/#[\w]+/g)
  return matches || []
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function selectTab(tab) {
  activeTab.value = tab.id
  postsStore.fetchPosts(tab.status)
}

function openScheduleModal(post) {
  scheduleModalPost.value = post
  const d = post.scheduledTime ? new Date(post.scheduledTime) : new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  scheduleDateTime.value = d.toISOString().slice(0, 16)
}

function closeScheduleModal() {
  scheduleModalPost.value = null
  scheduleDateTime.value = ''
}

async function confirmSchedule() {
  if (!scheduleModalPost.value || !scheduleDateTime.value) return
  try {
    await postsStore.schedule(scheduleModalPost.value.id, scheduleDateTime.value)
    closeScheduleModal()
  } catch {
    // error handled in store
  }
}

function confirmDelete(post) {
  if (!window.confirm('Are you sure you want to delete this post?')) return
  postsStore.removePost(post.id)
}

onMounted(() => {
  postsStore.fetchPosts()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Tab filter -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        :class="[
          'rounded-full px-4 py-2 text-sm font-medium transition-colors',
          activeTab === tab.id
            ? 'bg-primary-600 text-white'
            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50',
        ]"
        @click="selectTab(tab)"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Loading -->
    <div v-if="postsStore.loading" class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div v-for="i in 6" :key="i" class="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div class="h-48 bg-slate-200 animate-pulse" />
        <div class="p-4 space-y-3">
          <div class="h-4 w-full rounded bg-slate-200 animate-pulse" />
          <div class="h-4 w-3/4 rounded bg-slate-100 animate-pulse" />
          <div class="h-4 w-1/2 rounded bg-slate-100 animate-pulse" />
          <div class="flex gap-2">
            <div class="h-6 w-16 rounded-full bg-slate-200 animate-pulse" />
            <div class="h-6 w-20 rounded-full bg-slate-200 animate-pulse" />
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!filteredPosts.length"
      class="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 shadow-sm"
    >
      <div class="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <svg class="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
      </div>
      <p class="mt-4 text-lg font-medium text-slate-900">No posts yet</p>
      <p class="mt-1 text-sm text-slate-500">Generate your first post to get started.</p>
      <router-link
        to="/generate"
        class="mt-6 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-700"
      >
        Generate Post
      </router-link>
    </div>

    <!-- Posts grid -->
    <div v-else class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      <article
        v-for="post in filteredPosts"
        :key="post.id"
        class="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden"
      >
        <img
          v-if="post.imageUrl"
          :src="post.imageUrl"
          :alt="post.caption?.slice(0, 50) || 'Post image'"
          class="h-48 w-full object-cover rounded-t-xl"
        />
        <div class="flex flex-1 flex-col p-4">
          <p class="line-clamp-3 text-sm text-slate-700">
            {{ post.caption || post.content || 'No caption' }}
          </p>
          <div v-if="extractHashtags(post.caption || post.content).length" class="mt-2 flex flex-wrap gap-1.5">
            <span
              v-for="tag in extractHashtags(post.caption || post.content)"
              :key="tag"
              class="rounded-md bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700"
            >
              {{ tag }}
            </span>
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <span
              :class="[
                'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
                getStatusClasses(post.status),
              ]"
            >
              {{ post.status || 'draft' }}
            </span>
            <span class="text-xs text-slate-500">
              {{ formatDate(post.createdAt ?? post.scheduledTime) }}
            </span>
          </div>
          <div class="mt-4 flex gap-2">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
              title="Schedule"
              @click="openScheduleModal(post)"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              Schedule
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 hover:border-red-300"
              title="Delete"
              @click="confirmDelete(post)"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
              Delete
            </button>
          </div>
        </div>
      </article>
    </div>

    <!-- Schedule modal -->
    <Teleport to="body">
      <div
        v-if="scheduleModalPost"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        @click.self="closeScheduleModal"
      >
        <div
          class="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-lg"
          @click.stop
        >
          <h3 class="text-lg font-semibold text-slate-900">Schedule Post</h3>
          <p class="mt-1 text-sm text-slate-500 line-clamp-2">
            {{ scheduleModalPost.caption || scheduleModalPost.content || 'No caption' }}
          </p>
          <input
            v-model="scheduleDateTime"
            type="datetime-local"
            class="mt-4 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
          <div class="mt-6 flex gap-3">
            <button
              type="button"
              class="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
              @click="closeScheduleModal"
            >
              Cancel
            </button>
            <button
              type="button"
              class="flex-1 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-700"
              @click="confirmSchedule"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
