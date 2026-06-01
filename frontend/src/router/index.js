import { createRouter, createWebHistory } from 'vue-router'
import store from '../store'

// 页面组件
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import Profile from '../views/Profile.vue'
import Surveys from '../views/Surveys.vue'
import SurveyDetail from '../views/SurveyDetail.vue'
import TakeSurvey from '../views/TakeSurvey.vue'
import MySurveys from '../views/MySurveys.vue'
import MyAnswer from '../views/MyAnswer.vue'
import AdminDashboard from '../views/admin/AdminDashboard.vue'
import AdminSurveys from '../views/admin/AdminSurveys.vue'
import AdminUsers from '../views/admin/AdminUsers.vue'
import AdminSurveyDetail from '../views/admin/AdminSurveyDetail.vue'
import AdminSurveyCreate from '../views/admin/AdminSurveyCreate.vue'
import AdminSurveyResponses from '../views/admin/AdminSurveyResponses.vue'
import AdminVisualization from '../views/admin/AdminVisualization.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { requiresGuest: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { requiresAuth: true }
  },
  {
    path: '/surveys',
    name: 'Surveys',
    component: Surveys,
    meta: { requiresAuth: true }
  },
  {
    path: '/surveys/:id',
    name: 'SurveyDetail',
    component: SurveyDetail,
    meta: { requiresAuth: true }
  },
  {
    path: '/surveys/:id/take',
    name: 'TakeSurvey',
    component: TakeSurvey,
    meta: { requiresAuth: true }
  },
  {
    path: '/surveys/:id/my-answer',
    name: 'MyAnswer',
    component: MyAnswer,
    meta: { requiresAuth: true }
  },
  {
    path: '/my-surveys',
    name: 'MySurveys',
    component: MySurveys,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/surveys',
    name: 'AdminSurveys',
    component: AdminSurveys,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/surveys/create',
    name: 'AdminSurveyCreate',
    component: AdminSurveyCreate,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/surveys/:id',
    name: 'AdminSurveyDetail',
    component: AdminSurveyDetail,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/surveys/:id/responses',
    name: 'AdminSurveyResponses',
    component: AdminSurveyResponses,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/users',
    name: 'AdminUsers',
    component: AdminUsers,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/visualization',
    name: 'AdminVisualization',
    component: AdminVisualization,
    meta: { requiresAuth: true, requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  // 等待认证状态初始化完成
  if (!store.state.auth.isInitialized) {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        await store.dispatch('auth/checkAuth')
      } catch (error) {
        console.error('Token验证失败:', error)
      }
    } else {
      store.commit('auth/SET_INITIALIZED')
    }
  }
  
  const isLoggedIn = store.state.auth.isLoggedIn
  const isAdmin = store.getters['auth/isAdmin']
  
  // 需要登录的页面
  if (to.meta.requiresAuth && !isLoggedIn) {
    // 保存当前路径作为登录后的重定向目标
    next(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
    return
  }
  
  // 需要管理员权限的页面
  if (to.meta.requiresAdmin && !isAdmin) {
    next('/')
    return
  }
  
  // 已登录用户访问登录/注册页面
  if (to.meta.requiresGuest && isLoggedIn) {
    next('/')
    return
  }
  
  next()
})

export default router 