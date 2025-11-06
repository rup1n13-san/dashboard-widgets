import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import authApi from '../api/authApi'
import { toast } from 'react-hot-toast'

const AuthContext = createContext(null)

function useProvideAuth() {
  const [user, setUser] = useState(null)
  const [isLoginLoading, setIsLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState(null)
  const [isRegisterLoading, setIsRegisterLoading] = useState(false)
  const [registerError, setRegisterError] = useState(null)

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem('token')
    if (!token) return
    try {
      const { data } = await authApi.me()
      setUser(data.user)
    } catch (err) {
      console.warn('Failed to load profile', err)
      localStorage.removeItem('token')
      setUser(null)
    }
  }, [])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const login = async ({ email, password }) => {
    setIsLoginLoading(true)
    setLoginError(null)
    try {
      const { data } = await authApi.login({ email, password })
      if (data?.access_token) {
        localStorage.setItem('token', data.access_token)
      }
      setUser(data.user || null)
      toast.success('Signed in')
      // redirect to home
      window.location.href = '/'
      return data
    } catch (err) {
      setLoginError(err)
      toast.error(err?.response?.data?.message || 'Login failed')
      throw err
    } finally {
      setIsLoginLoading(false)
    }
  }

  const register = async ({ username, email, password, confirmPassword }) => {
    setIsRegisterLoading(true)
    setRegisterError(null)
    try {
      const { data } = await authApi.register({ username, email, password, confirmPassword })
      toast.success('Account created. Check your email for verification.')
      return data
    } catch (err) {
      setRegisterError(err)
      toast.error(err?.response?.data?.message || 'Registration failed')
      throw err
    } finally {
      setIsRegisterLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    window.location.href = '/login'
  }

  const isAuthenticated = Boolean(user)

  return {
    user,
    isAuthenticated,
    login,
    logout,
    register,
    isLoginLoading,
    loginError,
    isRegisterLoading,
    registerError,
    loadProfile,
  }
}

export function AuthProvider({ children }) {
  const auth = useProvideAuth()
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
