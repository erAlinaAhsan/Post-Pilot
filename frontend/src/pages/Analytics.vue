<script setup>
import { onMounted, computed } from 'vue'
import { useAnalyticsStore } from '../stores/analytics'

const analytics = useAnalyticsStore()

onMounted(() => {
  analytics.fetchAnalytics()
})

const total = computed(() => {
  const d = analytics.data
  if (!d) return 0
  return (d.totalPosts ?? 0) || ((d.draftPosts ?? 0) + (d.scheduledPosts ?? 0) + (d.publishedPosts ?? 0)) || 1
})

const draftPercent = computed(() => {
  const d = analytics.data?.draftPosts ?? 0
  return total.value ? Math.round((d / total.value) * 100) : 0
})

const scheduledPercent = computed(() => {
  const s = analytics.data?.scheduledPosts ?? 0
  return total.value ? Math.round((s / total.value) * 100) : 0
})

const publishedPercent = computed(() => {
  const p = analytics.data?.publishedPosts ?? 0
  return total.value ? Math.round((p / total.value) * 100) : 0
})

const distributionBars = computed(() => {
  const d = analytics.data
  return [
    { label: 'Draft', count: d?.draftPosts ?? 0, percent: draftPercent.value, color: 'bg-amber-500' },
    { label: 'Scheduled', count: d?.scheduledPosts ?? 0, percent: scheduledPercent.value, color: 'bg-purple-500' },
    { label: 'Published', count: d?.publishedPosts ?? 0, percent: publishedPercent.value, color: 'bg-emerald-500' },
  ]
})

const recentPosts = computed(() => analytics.data?.recentPosts ?? [])

function getStatusClasses(status) {
  const map = {
    draft: 'bg-amber-100 text-amber-800',
    scheduled: 'bg-purple-100 text-purple-800',
    published: 'bg-emerald-100 text-emerald-800',
  }
  return map[status?.toLowerCase()] || 'bg-slate-100 text-slate-700'
}

function getStatusIcon(status) {
  const s = (status || 'draft').toLowerCase()
  if (s === 'draft') return 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125'
  if (s === 'scheduled') return 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z'
  return 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
}

function formatRelative(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function snippet(text, max = 60) {
  if (!text) return 'Untitled post'
  return text.length > max ? text.slice(0, max) + '…' : text
}
</script>

<template>
  <div class="space-y-8">
    <!-- Page header -->
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Analytics</h1>
      <p class="mt-1 text-slate-600">
        Track your content performance and post distribution.
      </p>
    </div>

    <!-- Stats overview -->
    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <!-- Total Posts -->
      <div
        v-if="analytics.loading"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="h-14 w-14 animate-pulse rounded-xl bg-slate-200" />
        <div class="mt-5 h-10 w-20 animate-pulse rounded bg-slate-200" />
        <div class="mt-2 h-4 w-28 animate-pulse rounded bg-slate-100" />
        <div class="mt-1 h-3 w-16 animate-pulse rounded bg-slate-100" />
      </div>
      <div
        v-else
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="flex items-start justify-between">
          <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-100">
            <svg class="h-7 w-7 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
        </div>
        <p class="mt-5 text-4xl font-bold text-slate-900">
          {{ analytics.data?.totalPosts ?? 0 }}
        </p>
        <p class="mt-1 text-sm text-slate-600">Total Posts</p>
        <p class="mt-0.5 text-xs text-slate-500">100% of total</p>
      </div>

      <!-- Drafts -->
      <div
        v-if="analytics.loading"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="h-14 w-14 animate-pulse rounded-xl bg-slate-200" />
        <div class="mt-5 h-10 w-20 animate-pulse rounded bg-slate-200" />
        <div class="mt-2 h-4 w-28 animate-pulse rounded bg-slate-100" />
        <div class="mt-1 h-3 w-16 animate-pulse rounded bg-slate-100" />
      </div>
      <div
        v-else
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-100">
          <svg class="h-7 w-7 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
          </svg>
        </div>
        <p class="mt-5 text-4xl font-bold text-slate-900">
          {{ analytics.data?.draftPosts ?? 0 }}
        </p>
        <p class="mt-1 text-sm text-slate-600">Drafts</p>
        <p class="mt-0.5 text-xs text-slate-500">{{ draftPercent }}% of total</p>
      </div>

      <!-- Scheduled -->
      <div
        v-if="analytics.loading"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="h-14 w-14 animate-pulse rounded-xl bg-slate-200" />
        <div class="mt-5 h-10 w-20 animate-pulse rounded bg-slate-200" />
        <div class="mt-2 h-4 w-28 animate-pulse rounded bg-slate-100" />
        <div class="mt-1 h-3 w-16 animate-pulse rounded bg-slate-100" />
      </div>
      <div
        v-else
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-purple-100">
          <svg class="h-7 w-7 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p class="mt-5 text-4xl font-bold text-slate-900">
          {{ analytics.data?.scheduledPosts ?? 0 }}
        </p>
        <p class="mt-1 text-sm text-slate-600">Scheduled</p>
        <p class="mt-0.5 text-xs text-slate-500">{{ scheduledPercent }}% of total</p>
      </div>

      <!-- Published -->
      <div
        v-if="analytics.loading"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="h-14 w-14 animate-pulse rounded-xl bg-slate-200" />
        <div class="mt-5 h-10 w-20 animate-pulse rounded bg-slate-200" />
        <div class="mt-2 h-4 w-28 animate-pulse rounded bg-slate-100" />
        <div class="mt-1 h-3 w-16 animate-pulse rounded bg-slate-100" />
      </div>
      <div
        v-else
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
          <svg class="h-7 w-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p class="mt-5 text-4xl font-bold text-slate-900">
          {{ analytics.data?.publishedPosts ?? 0 }}
        </p>
        <p class="mt-1 text-sm text-slate-600">Published</p>
        <p class="mt-0.5 text-xs text-slate-500">{{ publishedPercent }}% of total</p>
      </div>
    </div>

    <!-- Post Distribution -->
    <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 class="text-lg font-semibold text-slate-900">Post Distribution</h3>
      <p class="mt-1 text-sm text-slate-600">Breakdown by status</p>

      <template v-if="analytics.loading">
        <div v-for="i in 3" :key="i" class="mt-6">
          <div class="mb-2 flex justify-between">
            <div class="h-4 w-20 animate-pulse rounded bg-slate-200" />
            <div class="h-4 w-8 animate-pulse rounded bg-slate-100" />
          </div>
          <div class="h-8 w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
      </template>

      <template v-else-if="total === 0">
        <div class="mt-8 py-12 text-center text-slate-500">
          <p>No posts yet.</p>
          <p class="mt-1 text-sm">Generate posts to see distribution.</p>
        </div>
      </template>

      <div v-else class="mt-6 space-y-6">
        <div
          v-for="bar in distributionBars"
          :key="bar.label"
          class="space-y-2"
        >
          <div class="flex items-center justify-between text-sm">
            <span class="font-medium text-slate-700">{{ bar.label }}</span>
            <span class="text-slate-500">{{ bar.count }}</span>
          </div>
          <div class="h-8 overflow-hidden rounded-lg bg-slate-100">
            <div
              :class="[bar.color, 'h-full min-w-[4px] rounded-lg transition-all duration-500']"
              :style="{ width: `${Math.max(bar.percent, 2)}%` }"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 class="text-lg font-semibold text-slate-900">Recent Activity</h3>
      <p class="mt-1 text-sm text-slate-600">Latest posts across all statuses</p>

      <template v-if="analytics.loading">
        <div v-for="i in 5" :key="i" class="flex items-center gap-4 border-b border-slate-100 py-4 last:border-0">
          <div class="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-slate-200" />
          <div class="min-w-0 flex-1">
            <div class="h-4 w-full animate-pulse rounded bg-slate-200" />
            <div class="mt-2 h-3 w-24 animate-pulse rounded bg-slate-100" />
          </div>
          <div class="h-6 w-16 shrink-0 animate-pulse rounded-full bg-slate-200" />
          <div class="h-4 w-20 shrink-0 animate-pulse rounded bg-slate-100" />
        </div>
      </template>

      <template v-else-if="!recentPosts.length">
        <div class="py-12 text-center text-slate-500">
          <p>No recent activity.</p>
          <p class="mt-1 text-sm">Generate your first post to get started.</p>
        </div>
      </template>

      <div v-else class="divide-y divide-slate-100">
        <div
          v-for="post in recentPosts"
          :key="post.id ?? post._id ?? post.caption ?? post.createdAt"
          class="flex items-center gap-4 py-4"
        >
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
            <svg class="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" :d="getStatusIcon(post.status)" />
            </svg>
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm text-slate-900">
              {{ snippet(post.caption ?? post.content) }}
            </p>
            <span class="mt-1 inline-block text-xs text-slate-500">
              {{ formatRelative(post.createdAt ?? post.date ?? post.scheduledAt) }}
            </span>
          </div>
          <span
            :class="[
              'shrink-0 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
              getStatusClasses(post.status),
            ]"
          >
            {{ post.status || 'draft' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
