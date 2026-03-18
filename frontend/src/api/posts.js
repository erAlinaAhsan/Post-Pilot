import http from './axios'

export const generateContent = (data) => http.post('/posts/generate', data)
export const createPost = (data) => http.post('/posts/create', data)
export const getPosts = (params) => http.get('/posts', { params })
export const getPost = (id) => http.get(`/posts/${id}`)
export const schedulePost = (data) => http.post('/posts/schedule', data)
export const deletePost = (id) => http.delete(`/posts/${id}`)
