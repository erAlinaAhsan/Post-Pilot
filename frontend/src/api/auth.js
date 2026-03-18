import http from './axios'

export const loginUser = (data) => http.post('/auth/login', data)
export const registerUser = (data) => http.post('/auth/register', data)
