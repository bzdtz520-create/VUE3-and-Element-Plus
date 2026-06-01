import api from '../../api'

const token = localStorage.getItem('token')

const state = {
  isLoggedIn: false,  // 初始设为false，等待验证
  currentUser: null,
  token: token,
  isInitialized: false  // 标记是否已完成初始化验证
}

const getters = {
  isAdmin: (state) => state.currentUser?.isAdmin || false
}

const mutations = {
  SET_AUTH(state, { token, user }) {
    state.isLoggedIn = true
    state.currentUser = user
    state.token = token
    state.isInitialized = true
    localStorage.setItem('token', token)
  },
  
  CLEAR_AUTH(state) {
    state.isLoggedIn = false
    state.currentUser = null
    state.token = null
    state.isInitialized = true
    localStorage.removeItem('token')
  },
  
  SET_USER(state, user) {
    state.currentUser = user
  },
  
  SET_INITIALIZED(state) {
    state.isInitialized = true
  }
}

const actions = {
  async login({ commit }, credentials) {
    try {
      const response = await api.post('/auth/login', credentials)
      const { token, user } = response.data
      
      commit('SET_AUTH', { token, user })
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '登录失败' 
      }
    }
  },
  
  async register({ commit }, userData) {
    try {
      const response = await api.post('/auth/register', userData)
      return { success: true, message: response.data.message }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '注册失败' 
      }
    }
  },
  
  async logout({ commit }) {
    commit('CLEAR_AUTH')
    delete api.defaults.headers.common['Authorization']
  },
  
  async checkAuth({ commit, state }) {
    if (state.token) {
      try {
        api.defaults.headers.common['Authorization'] = `Bearer ${state.token}`
        const response = await api.get('/auth/profile')
        const user = response.data
        commit('SET_USER', user)
        commit('SET_AUTH', { token: state.token, user })
        return true
      } catch (error) {
        console.error('Token验证失败:', error)
        commit('CLEAR_AUTH')
        delete api.defaults.headers.common['Authorization']
        return false
      }
    } else {
      commit('SET_INITIALIZED')
      return false
    }
  },
  
  async updateProfile({ commit }, userData) {
    try {
      const response = await api.put('/auth/profile', userData)
      commit('SET_USER', response.data)
      return { success: true, message: '个人资料更新成功' }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '更新失败' 
      }
    }
  },
  
  async updatePassword({ commit }, passwordData) {
    try {
      const response = await api.put('/auth/password', passwordData)
      return { success: true, message: response.data.message }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '修改密码失败' 
      }
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
} 