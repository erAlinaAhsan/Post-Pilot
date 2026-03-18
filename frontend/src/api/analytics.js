import http from './axios'

export const getAnalytics = () => http.get('/analytics')
