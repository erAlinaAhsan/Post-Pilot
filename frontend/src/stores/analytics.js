import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getAnalytics } from '../api/analytics'

export const useAnalyticsStore = defineStore('analytics', () => {
  const data = ref(null)
  const loading = ref(false)

  async function fetchAnalytics() {
    loading.value = true
    try {
      const res = await getAnalytics()
      data.value = res.data
    } catch (err) {
      console.error('Analytics fetch failed', err)
    } finally {
      loading.value = false
    }
  }

  return { data, loading, fetchAnalytics }
})
