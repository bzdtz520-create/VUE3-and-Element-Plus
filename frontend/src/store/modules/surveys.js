import api from '../../api'

const state = {
  surveys: [],
  currentSurvey: null,
  mySurveys: [],
  loading: false
}

const mutations = {
  SET_SURVEYS(state, surveys) {
    state.surveys = surveys
  },
  
  SET_CURRENT_SURVEY(state, survey) {
    state.currentSurvey = survey
  },
  
  SET_MY_SURVEYS(state, surveys) {
    state.mySurveys = surveys
  },
  
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  
  ADD_SURVEY(state, survey) {
    state.surveys.unshift(survey)
  },
  
  UPDATE_SURVEY(state, updatedSurvey) {
    const index = state.surveys.findIndex(s => s.id === updatedSurvey.id)
    if (index !== -1) {
      state.surveys.splice(index, 1, updatedSurvey)
    }
  },
  
  DELETE_SURVEY(state, surveyId) {
    state.surveys = state.surveys.filter(s => s.id !== surveyId)
  }
}

const actions = {
  async fetchSurveys({ commit }, isAdmin = false) {
    commit('SET_LOADING', true)
    try {
      const endpoint = isAdmin ? '/surveys' : '/surveys/active'
      const response = await api.get(endpoint)
      commit('SET_SURVEYS', response.data)
    } catch (error) {
      console.error('获取问卷列表失败:', error)
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async fetchSurveyById({ commit }, id) {
    commit('SET_LOADING', true)
    try {
      const response = await api.get(`/surveys/${id}`)
      commit('SET_CURRENT_SURVEY', response.data)
      return response.data
    } catch (error) {
      console.error('获取问卷详情失败:', error)
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async createSurvey({ commit }, surveyData) {
    try {
      const response = await api.post('/surveys', surveyData)
      return { success: true, message: response.data.message }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '创建问卷失败' 
      }
    }
  },
  
  async updateSurveyStatus({ commit }, { id, status }) {
    try {
      const response = await api.put(`/surveys/${id}/status`, { status })
      commit('UPDATE_SURVEY', { id, status })
      return { success: true, message: response.data.message }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '更新问卷状态失败' 
      }
    }
  },
  
  async deleteSurvey({ commit }, id) {
    try {
      const response = await api.delete(`/surveys/${id}`)
      commit('DELETE_SURVEY', id)
      return { success: true, message: response.data.message }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '删除问卷失败' 
      }
    }
  },
  
  async fetchMySurveys({ commit }) {
    commit('SET_LOADING', true)
    try {
      const response = await api.get('/answers/user/completed')
      commit('SET_MY_SURVEYS', response.data)
    } catch (error) {
      console.error('获取我的问卷失败:', error)
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async startSurvey({ commit }, surveyId) {
    try {
      const response = await api.post(`/answers/${surveyId}/start`)
      return { success: true, message: response.data.message }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '开始问卷失败' 
      }
    }
  },
  
  async submitAnswer({ commit }, { surveyId, questionId, optionId, textAnswer, is_multiple_choice }) {
    try {
      const response = await api.post(`/answers/${surveyId}/questions/${questionId}/answer`, {
        optionId,
        textAnswer,
        is_multiple_choice
      })
      return { success: true, message: response.data.message }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '提交答案失败' 
      }
    }
  },
  
  async completeSurvey({ commit }, surveyId) {
    try {
      const response = await api.post(`/answers/${surveyId}/complete`)
      return { success: true, message: response.data.message }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || '完成问卷失败' 
      }
    }
  },
  
  async checkSurveyCompletion({ commit }, surveyId) {
    try {
      const response = await api.get(`/answers/${surveyId}/completion-status`)
      return response.data.hasCompleted
    } catch (error) {
      console.error('检查问卷完成状态失败:', error)
      return false
    }
  },
  
  async getSurveyStatistics({ commit }, surveyId) {
    try {
      const response = await api.get(`/surveys/${surveyId}/statistics`)
      return response.data
    } catch (error) {
      console.error('获取问卷统计失败:', error)
      throw error
    }
  },
  
  async getSurveyResponses({ commit }, surveyId) {
    try {
      const response = await api.get(`/surveys/${surveyId}/responses`)
      return response.data
    } catch (error) {
      console.error('获取问卷回答失败:', error)
      throw error
    }
  },
  
  async checkUserSurveyStatus({ commit }, surveyId) {
    try {
      const response = await api.get(`/answers/${surveyId}/completion-status`)
      return response.data.hasCompleted
    } catch (error) {
      console.error('检查问卷完成状态失败:', error)
      return false
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
} 