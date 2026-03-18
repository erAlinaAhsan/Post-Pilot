import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { loginUser, registerUser } from '../api/auth'
import { getProfile, updateProfile } from '../api/user'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const token = ref(localStorage.getItem('token') || '')
  const loading = ref(false)
  const error = ref('')

  const isAuthenticated = computed(() => !!token.value)

  function setSession(data) {
    token.value = data.token
    user.value = data.user
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  async function login(credentials) {
    loading.value = true
    error.value = ''
    try {
      const { data } = await loginUser(credentials)
      setSession(data)
      return data
    } catch (err) {
      error.value = err.response?.data?.error || 'Login failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function register(payload) {
    loading.value = true
    error.value = ''
    try {
      const { data } = await registerUser(payload)
      setSession(data)
      return data
    } catch (err) {
      error.value = err.response?.data?.error || 'Registration failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchProfile() {
    try {
      const { data } = await getProfile()
      user.value = data
      localStorage.setItem('user', JSON.stringify(data))
    } catch (err) {
      console.error('Failed to fetch profile', err)
    }
  }

  async function saveProfile(payload) {
    loading.value = true
    error.value = ''
    try {
      const { data } = await updateProfile(payload)
      user.value = data
      localStorage.setItem('user', JSON.stringify(data))
      return data
    } catch (err) {
      error.value = err.response?.data?.error || 'Update failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    user, token, loading, error, isAuthenticated,
    login, register, logout, fetchProfile, saveProfile,
  }
})
