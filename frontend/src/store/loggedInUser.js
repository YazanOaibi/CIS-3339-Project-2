// This Pinia store manages the logged-in user's session.

import { defineStore } from 'pinia'
import { useToast } from 'vue-toastification'
import {
  loginUser,
  logoutUser,
  setAuthHeader,
  removeAuthHeader
} from '../api/api'
import jwt_decode from 'jwt-decode'

export const useLoggedInUserStore = defineStore({
  id: 'loggedInUser',

  state: () => ({
    name: '',
    role: '',
    isLoggedIn: false
  }),

  actions: {
    /*
     * Save user information from a valid JWT.
     */
    setUserFromToken(token) {
      const decodedToken = jwt_decode(token)

      this.$patch({
        isLoggedIn: true,
        role: decodedToken.role || '',
        name: decodedToken.name || ''
      })
    },

    /*
     * F4 - Restore the user's session when
     * the application starts.
     */
    restoreSession() {
      const token = localStorage.getItem('authToken')

      if (!token) {
        this.clearSession()
        return false
      }

      try {
        const decodedToken = jwt_decode(token)

        /*
         * Check JWT expiration.
         * exp is stored in seconds.
         */
        if (
          decodedToken.exp &&
          decodedToken.exp * 1000 <= Date.now()
        ) {
          this.clearSession()
          return false
        }

        /*
         * Restore Axios Authorization header.
         */
        setAuthHeader(token)

        /*
         * Restore Pinia user state.
         */
        this.$patch({
          isLoggedIn: true,
          role: decodedToken.role || '',
          name: decodedToken.name || ''
        })

        return true
      } catch (error) {
        /*
         * Invalid token.
         */
        this.clearSession()
        return false
      }
    },

    /*
     * Clear local token, Axios header,
     * and Pinia state.
     */
    clearSession() {
      localStorage.removeItem('authToken')
      removeAuthHeader()

      this.$patch({
        name: '',
        role: '',
        isLoggedIn: false
      })
    },

    async login(username, password) {
      const toast = useToast()

      try {
        const token = await loginUser(
          username,
          password
        )

        setAuthHeader(token)

        this.setUserFromToken(token)

        this.$router.push('/')

        toast.success('Login Successful!')
      } catch (error) {
        toast.error(
          error?.message || 'Login failed'
        )
      }
    },

    logout() {
      const toast = useToast()

      /*
       * api.js removes the saved token
       * and Authorization header.
       */
      logoutUser()

      /*
       * Clear Pinia state.
       */
      this.$patch({
        name: '',
        role: '',
        isLoggedIn: false
      })

      this.$router.push('/')

      toast.info('You have been logged out!')
    }
  }
})