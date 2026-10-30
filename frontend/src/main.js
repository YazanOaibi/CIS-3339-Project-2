import {
  createApp,
  markRaw
} from 'vue'

import { createPinia } from 'pinia'

import router from './router'
import App from './App.vue'

import './index.css'

import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'

import { useLoggedInUserStore } from './store/loggedInUser'

const app = createApp(App)
const pinia = createPinia()

pinia.use(({ store }) => {
  store.$router = markRaw(router)
})

app.use(pinia)

const userStore = useLoggedInUserStore(pinia)

// Restore an existing valid session when the application starts
userStore.restoreSession()

// Clear Pinia session state when the API reports an unauthorized request
window.addEventListener('auth:unauthorized', () => {
  userStore.clearSession()
})

app.use(router)

const options = {
  position: 'bottom-right'
}

app.use(Toast, options)

app.mount('#app')