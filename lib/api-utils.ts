// API utility functions for Next.js components
// This ensures consistent API calls between development and production

export const getApiBaseUrl = (): string => {
  // Check for environment variable first
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL
  }
  
  // Check if we're in production (not localhost)
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
    return 'https://consultancy-final-repo.onrender.com'
  }
  
  // Development fallback
  return ''
}

export const getAuthToken = (): string | null => {
  // Check all possible token locations in order of preference
  return localStorage.getItem("counselorToken") || 
         localStorage.getItem("clientToken") || 
         localStorage.getItem("token")
}

export const makeApiCall = async (
  endpoint: string, 
  options: RequestInit = {}
): Promise<Response> => {
  const apiBaseUrl = getApiBaseUrl()
  const token = getAuthToken()
  
  const url = `${apiBaseUrl}${endpoint}`
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers
  }
  
  return fetch(url, {
    ...options,
    headers
  })
}

export const checkAuthentication = (): boolean => {
  const isAuthenticated = localStorage.getItem("isAuthenticated")
  const userType = localStorage.getItem("userType")
  const token = getAuthToken()
  
  return !!(isAuthenticated && userType && token)
}
