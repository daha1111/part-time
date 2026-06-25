import { createStore } from 'vuex'
import user from './modules/user'
import booking from './modules/booking'

const state = {
  loading: false
}

const mutations = {
  SET_LOADING(state, loading) {
    state.loading = loading
  }
}

const actions = {
  setLoading({ commit }, loading) {
    commit('SET_LOADING', loading)
  }
}

const getters = {
  loading: state => state.loading
}

export default createStore({
  modules: {
    user,
    booking
  },
  state,
  mutations,
  actions,
  getters
})
