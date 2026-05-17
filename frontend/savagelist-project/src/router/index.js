import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/characters',
      name: 'characters',
      component: () => import('../views/CharacterPage.vue')
    },
    {
      path: '/effects',
      name: 'effects',
      component: () => import('../views/EffectsPage.vue')
    },    {
      path: '/skills',
      name: 'skills',
      component: () => import('../views/SkillsPage.vue')
    },
    {
      path: '/edges',
      name: 'edges',
      component: () => import('../views/EdgesPage.vue')
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('../views/ProfilePage.vue')
    },
    {
      path: '/auth',
      name: 'auth',
      component: () => import('../views/AuthView.vue')
    },
    {
      path: '/items',
      name: 'items',
      component: () => import('../views/ItemsPage.vue')
    },
    {
      path: '/races',
      name: 'races',
      component: () => import('../views/RacesPage.vue')
    },

    // ДЛЯ ПЕРСОНАЖА
    {
      path: '/characters/:id',
      name: 'character-character',
      component: () => import('../views/character/CharacterPage.vue')
    },
    {
      path: '/characters/:id/skills',
      name: 'character-skills',
      component: () => import('../views/character/SkillsPage.vue')
    },
    {
      path: '/characters/:id/edges',
      name: 'character-edges',
      component: () => import('../views/character/EdgesPage.vue')
    },
    {
      path: '/characters/:id/items',
      name: 'character-items',
      component: () => import('../views/character/ItemsPage.vue')
    },
    {
      path: '/characters/:id/effects',
      name: 'character-effects',
      component: () => import('../views/character/EffectsPage.vue')
    },
    {
      path: '/characters/:id/rolls',
      name: 'character-rolls',
      component: () => import('../views/character/RollsHistoryView.vue')
    }
  ]
})

export default router