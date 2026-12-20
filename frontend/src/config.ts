const env = import.meta.env

export const API_BASE_URL = env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1'
export const USE_MOCK = (env.VITE_USE_MOCK ?? 'true') === 'true'
