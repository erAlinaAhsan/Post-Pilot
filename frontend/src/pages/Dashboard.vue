<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useAnalyticsStore } from '../stores/analytics'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const analytics = useAnalyticsStore()
const router = useRouter()

const businessName = auth.user?.businessName || 'My Business'

onMounted(() => {
  analytics.fetchAnalytics()
})

function formatDate(dateStr) {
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
</script>

<template>
  <div class="space-y-8">
    <!-- Welcome section -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900">
        Welcome back, {{ businessName }}
      </h1>
      <p class="mt-1 text-slate-600">
        Manage your posts and grow your audience with AI-powered content.
      </p>
    </div>

    <!-- Stats grid -->
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <!-- Total Posts -->
      <div
        v-if="analytics.loading"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="h-12 w-12 animate-pulse rounded-lg bg-slate-200" />
        <div class="mt-4 h-8 w-16 animate-pulse rounded bg-slate-200" />
        <div class="mt-2 h-4 w-24 animate-pulse rounded bg-slate-100" />
      </div>
      <div
        v-else
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
          <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
        </div>
        <p class="mt-4 text-3xl font-bold text-slate-900">
          {{ analytics.data?.totalPosts ?? 0 }}
        </p>
        <p class="mt-1 text-sm text-slate-500">Total Posts</p>
      </div>

      <!-- Drafts -->
      <div
        v-if="analytics.loading"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="h-12 w-12 animate-pulse rounded-lg bg-slate-200" />
        <div class="mt-4 h-8 w-16 animate-pulse rounded bg-slate-200" />
        <div class="mt-2 h-4 w-24 animate-pulse rounded bg-slate-100" />
      </div>
      <div
        v-else
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100">
          <svg class="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125" />
          </svg>
        </div>
        <p class="mt-4 text-3xl font-bold text-slate-900">
          {{ analytics.data?.draftPosts ?? 0 }}
        </p>
        <p class="mt-1 text-sm text-slate-500">Drafts</p>
      </div>

      <!-- Scheduled -->
      <div
        v-if="analytics.loading"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="h-12 w-12 animate-pulse rounded-lg bg-slate-200" />
        <div class="mt-4 h-8 w-16 animate-pulse rounded bg-slate-200" />
        <div class="mt-2 h-4 w-24 animate-pulse rounded bg-slate-100" />
      </div>
      <div
        v-else
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
          <svg class="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        </div>
        <p class="mt-4 text-3xl font-bold text-slate-900">
          {{ analytics.data?.scheduledPosts ?? 0 }}
        </p>
        <p class="mt-1 text-sm text-slate-500">Scheduled</p>
      </div>

      <!-- Published -->
      <div
        v-if="analytics.loading"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="h-12 w-12 animate-pulse rounded-lg bg-slate-200" />
        <div class="mt-4 h-8 w-16 animate-pulse rounded bg-slate-200" />
        <div class="mt-2 h-4 w-24 animate-pulse rounded bg-slate-100" />
      </div>
      <div
        v-else
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
          <svg class="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        </div>
        <p class="mt-4 text-3xl font-bold text-slate-900">
          {{ analytics.data?.publishedPosts ?? 0 }}
        </p>
        <p class="mt-1 text-sm text-slate-500">Published</p>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid gap-6 sm:grid-cols-2">
      <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 class="text-lg font-semibold text-slate-900">Generate New Post</h3>
        <p class="mt-2 text-sm text-slate-600">
          Create AI-powered content for your social media in seconds.
        </p>
        <button
          type="button"
          class="mt-4 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          @click="router.push('/generate')"
        >
          Generate Post
        </button>
      </div>
      <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 class="text-lg font-semibold text-slate-900">View Scheduled</h3>
        <p class="mt-2 text-sm text-slate-600">
          See and manage your upcoming scheduled posts.
        </p>
        <button
          type="button"
          class="mt-4 rounded-lg border-2 border-purple-600 px-4 py-2.5 text-sm font-medium text-purple-600 transition-colors hover:bg-purple-50"
          @click="router.push('/scheduled')"
        >
          View Scheduled
        </button>
      </div>
    </div>

    <!-- Recent Posts -->
    <div class="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="border-b border-slate-200 px-6 py-4">
        <h3 class="text-lg font-semibold text-slate-900">Recent Posts</h3>
      </div>
      <div class="p-6">
        <!-- Loading skeleton -->
        <template v-if="analytics.loading">
          <div v-for="i in 5" :key="i" class="flex items-center gap-4 border-b border-slate-100 py-4 last:border-0">
            <div class="min-w-0 flex-1">
              <div class="h-4 w-full animate-pulse rounded bg-slate-200" />
              <div class="mt-2 h-3 w-24 animate-pulse rounded bg-slate-100" />
            </div>
            <div class="h-6 w-16 animate-pulse rounded-full bg-slate-200" />
            <div class="h-4 w-20 animate-pulse rounded bg-slate-100" />
          </div>
        </template>

        <!-- Empty state -->
        <div
          v-else-if="!analytics.data?.recentPosts?.length"
          class="py-12 text-center text-slate-500"
        >
          <p>No recent posts yet.</p>
          <p class="mt-1 text-sm">Generate your first post to get started.</p>
        </div>

        <!-- Recent posts list -->
        <div v-else class="divide-y divide-slate-100">
          <div
            v-for="post in analytics.data.recentPosts"
            :key="post.id ?? post._id ?? post.caption"
            class="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <p class="min-w-0 flex-1 truncate text-sm text-slate-900">
              {{ post.caption || post.content || 'Untitled post' }}
            </p>
            <div class="flex shrink-0 items-center gap-3">
              <span
                :class="[
                  'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
                  getStatusClasses(post.status),
                ]"
              >
                {{ post.status || 'draft' }}
              </span>
              <span class="text-xs text-slate-500">
                {{ formatDate(post.createdAt ?? post.date ?? post.scheduledAt) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
