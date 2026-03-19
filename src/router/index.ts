import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
    },
    {
      path: '/convention',
      name: 'convention',
      component: () => import('@/views/ConventionView.vue'),
    },
    {
      path: '/contributors',
      name: 'contributors',
      component: () => import('@/views/ContributorView.vue'),
    },
    {
      path: '/trends',
      name: 'trends',
      component: () => import('@/views/TrendView.vue'),
    },
  ],
})

export default router
