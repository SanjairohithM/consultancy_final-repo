"use client"

import { createContext, useContext, useState, useEffect } from "react"
import axios from "axios"
import API_BASE_URL from "../config/api"
import toast from "react-hot-toast"

// Configure Axios base URL for all requests
axios.defaults.baseURL = API_BASE_URL

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(null)

  // Set axios default header whenever token changes
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`
      console.log("✅ Token set in axios header:", token.substring(0, 20) + "...")
    } else {
      delete axios.defaults.headers.common["Authorization"]
      console.log("❌ Token removed from axios header")
    }
  }, [token])

  // Check if user is logged in on app start - NO localStorage, only memory
  useEffect(() => {
    // Just set loading to false - no token persistence
    setLoading(false)
  }, [])

  const login = async (email, password, userType) => {
    try {
      const response = await axios.post("/api/auth/login", {
        email,
        password,
        userType,
      })

      const { token: newToken, user: userData } = response.data

      console.log("🔐 Login successful for:", userData.userType, "- Setting token in memory only")
      
      // NO localStorage - only in-memory state
      setToken(newToken)
      setUser(userData)

      console.log("✅ Login complete - Token and user set in MEMORY only (no localStorage)")
      toast.success("Login successful!")
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || "Login failed"
      toast.error(message)
      return { success: false, message }
    }
  }

  const register = async (userData) => {
    try {
      const response = await axios.post("/api/auth/register", userData)

      const { token: newToken, user: newUser } = response.data

      console.log("🔐 Registration successful for:", newUser.userType, "- Setting token in memory only")
      
      // NO localStorage - only in-memory state
      setToken(newToken)
      setUser(newUser)

      console.log("✅ Registration complete - Token and user set in MEMORY only (no localStorage)")
      toast.success("Registration successful!")
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || "Registration failed"
      toast.error(message)
      return { success: false, message }
    }
  }

  const logout = () => {
    console.log("🚪 Logging out - Clearing all auth data from memory")
    
    // Clear state (NO localStorage to clear)
    setToken(null)
    setUser(null)
    
    // Clear axios header
    delete axios.defaults.headers.common["Authorization"]
    
    console.log("✅ Logout complete - All data cleared from memory")
    toast.success("Logged out successfully")
  }

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
