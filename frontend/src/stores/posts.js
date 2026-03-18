import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  generateContent,
  createPost,
  getPosts,
  schedulePost,
  deletePost,
} from '../api/posts'

export const usePostsStore = defineStore('posts', () => {
  const posts = ref([])
  const loading = ref(false)
  const generating = ref(false)
  const error = ref('')

  async function fetchPosts(status) {
    loading.value = true
    try {
      const params = status ? { status } : {}
      const { data } = await getPosts(params)
      posts.value = data
    } catch (err) {
      error.value = err.response?.data?.error || 'Failed to load posts'
    } finally {
      loading.value = false
    }
  }

  async function generate(payload) {
    generating.value = true
    error.value = ''
    try {
      const { data } = await generateContent(payload)
      return data
    } catch (err) {
      error.value = err.response?.data?.error || 'AI generation failed'
      throw err
    } finally {
      generating.value = false
    }
  }

  async function savePost(payload) {
    loading.value = true
    try {
      const { data } = await createPost(payload)
      posts.value.unshift(data)
      return data
    } catch (err) {
      error.value = err.response?.data?.error || 'Failed to save post'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function schedule(postId, scheduledTime) {
    try {
      const { data } = await schedulePost({ postId, scheduledTime })
      const idx = posts.value.findIndex((p) => p.id === postId)
      if (idx !== -1) posts.value[idx] = data
      return data
    } catch (err) {
      error.value = err.response?.data?.error || 'Failed to schedule'
      throw err
    }
  }

  async function removePost(id) {
    try {
      await deletePost(id)
      posts.value = posts.value.filter((p) => p.id !== id)
    } catch (err) {
      error.value = err.response?.data?.error || 'Failed to delete'
      throw err
    }
  }

  return {
    posts, loading, generating, error,
    fetchPosts, generate, savePost, schedule, removePost,
  }
})
