import { createStore } from 'vuex'
import auth from './modules/auth'
import surveys from './modules/surveys'

export default createStore({
  modules: {
    auth,
    surveys
  }
}) 