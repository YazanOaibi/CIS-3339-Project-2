import {
  createRouter,
  createWebHistory
} from 'vue-router'

import { useLoggedInUserStore } from '../store/loggedInUser'

const routes = [
  {
    path: '/',
    component: () => import('../views/home.vue')
  },

  {
    path: '/login',
    name: 'login',
    component: () => import('../views/login.vue')
  },

  /*
   * Creating clients is editor-only.
   */
  {
    path: '/clientform',
    name: 'clientform',
    meta: {
      requiresAuth: true,
      requiresEditor: true
    },
    component: () => import('../views/clientform.vue')
  },

  {
    path: '/findclient',
    name: 'findclient',
    meta: {
      requiresAuth: true
    },
    component: () => import('../views/findclient.vue')
  },

  {
    path: '/clientdetails/:id',
    name: 'clientdetails',
    meta: {
      requiresAuth: true
    },
    component: () => import('../views/clientdetails.vue')
  },

  /*
   * Creating events is editor-only.
   */
  {
    path: '/eventform',
    name: 'eventform',
    meta: {
      requiresAuth: true,
      requiresEditor: true
    },
    component: () => import('../views/eventform.vue')
  },

  {
    path: '/findevents',
    name: 'findevents',
    meta: {
      requiresAuth: true
    },
    component: () => import('../views/findevents.vue')
  },

  {
    path: '/eventdetails/:id',
    name: 'eventdetails',
    meta: {
      requiresAuth: true
    },
    component: () => import('../views/eventdetails.vue')
  },

  /*
   * Creating services is editor-only.
   */
  {
    path: '/serviceform',
    name: 'serviceform',
    meta: {
      requiresAuth: true,
      requiresEditor: true
    },
    component: () => import('../views/serviceform.vue')
  },

  {
    path: '/findservice',
    name: 'findservice',
    meta: {
      requiresAuth: true
    },
    component: () => import('../views/findservice.vue')
  },

  {
    path: '/servicedetails/:id',
    name: 'servicedetails',
    meta: {
      requiresAuth: true
    },
    component: () => import('../views/servicedetails.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

/*
 * F4 Global Router Guard
 */
router.beforeEach((to) => {
  const store = useLoggedInUserStore()

  /*
   * User must be logged in for protected routes.
   */
  if (
    to.meta.requiresAuth &&
    !store.isLoggedIn
  ) {
    return {
      path: '/login',
      query: {
        redirect: to.fullPath
      }
    }
  }

  /*
   * Editor-only routes.
   */
  if (
    to.meta.requiresEditor &&
    store.role !== 'editor'
  ) {
    return {
      path: '/'
    }
  }

  /*
   * Logged-in users do not need
   * to return to the login page.
   */
  if (
    to.path === '/login' &&
    store.isLoggedIn
  ) {
    return {
      path: '/'
    }
  }
})

export default router