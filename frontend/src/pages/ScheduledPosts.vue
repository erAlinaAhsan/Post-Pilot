<script setup>
import { onMounted, computed } from 'vue'
import { usePostsStore } from '../stores/posts'

const postsStore = usePostsStore()

const scheduledPosts = computed(() => postsStore.posts)

function formatScheduledTime(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatDateMarker(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function getStatusClasses(status) {
  const map = {
    draft: 'bg-amber-100 text-amber-800',
    scheduled: 'bg-purple-100 text-purple-800',
    published: 'bg-emerald-100 text-emerald-800',
  }
  return map[status?.toLowerCase()] || 'bg-slate-100 text-slate-700'
}

function groupByDate(posts) {
  const groups = {}
  for (const post of posts) {
    const key = formatDateMarker(post.scheduledTime ?? post.createdAt)
    if (!groups[key]) groups[key] = []
    groups[key].push(post)
  }
  return Object.entries(groups).sort((a, b) => {
    const dA = new Date(a[1][0].scheduledTime ?? a[1][0].createdAt)
    const dB = new Date(b[1][0].scheduledTime ?? b[1][0].createdAt)
    return dA - dB
  })
}

const groupedPosts = computed(() => groupByDate(scheduledPosts.value))

onMounted(() => {
  postsStore.fetchPosts('scheduled')
})
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div>
      <h2 class="text-xl font-semibold text-slate-900">Scheduled Posts</h2>
      <p class="mt-1 text-sm text-slate-500">
        View and manage your upcoming scheduled content.
      </p>
    </div>

    <!-- Loading -->
    <div v-if="postsStore.loading" class="space-y-6">
      <div v-for="i in 4" :key="i" class="flex gap-4">
        <div class="flex shrink-0 flex-col items-center">
          <div class="h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div class="mt-2 h-4 w-4 rounded-full bg-slate-200" />
          <div class="mt-2 h-16 w-px bg-slate-200" />
        </div>
        <div class="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div class="h-4 w-full animate-pulse rounded bg-slate-200" />
          <div class="mt-2 h-4 w-3/4 animate-pulse rounded bg-slate-100" />
          <div class="mt-3 h-6 w-20 animate-pulse rounded-full bg-slate-200" />
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!scheduledPosts.length"
      class="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 shadow-sm"
    >
      <div class="flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
        <svg class="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      </div>
      <p class="mt-4 text-lg font-medium text-slate-900">No scheduled posts</p>
      <p class="mt-1 text-sm text-slate-500">Generate a post and schedule it to see it here.</p>
      <router-link
        to="/generate"
        class="mt-6 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-700"
      >
        Generate Post
      </router-link>
    </div>

    <!-- Timeline -->
    <div v-else class="relative">
      <div
        v-for="(group, groupIdx) in groupedPosts"
        :key="group[0]"
        class="flex gap-4"
      >
        <!-- Date marker + line -->
        <div class="flex shrink-0 flex-col items-center">
          <span class="text-xs font-medium text-slate-500">{{ group[0] }}</span>
          <div class="mt-2 h-3 w-3 shrink-0 rounded-full bg-primary-600" />
          <div
            v-if="groupIdx < groupedPosts.length - 1"
            class="mt-1 min-h-[60px] w-px flex-1 bg-slate-200"
          />
        </div>

        <!-- Posts for this date -->
        <div class="flex-1 space-y-4 pb-8">
          <article
            v-for="post in group[1]"
            :key="post.id"
            class="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <img
              v-if="post.imageUrl"
              :src="post.imageUrl"
              :alt="post.caption?.slice(0, 50) || 'Post'"
              class="h-16 w-16 shrink-0 rounded-lg object-cover"
            />
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium text-slate-900">
                {{ formatScheduledTime(post.scheduledTime ?? post.createdAt) }}
              </p>
              <p class="mt-1 line-clamp-2 text-sm text-slate-600">
                {{ post.caption || post.content || 'No caption' }}
              </p>
              <span
                :class="[
                  'mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
                  getStatusClasses(post.status),
                ]"
              >
                {{ post.status || 'scheduled' }}
              </span>
            </div>
          </article>
        </div>
      </div>
    </div>
  </div>
</template>
