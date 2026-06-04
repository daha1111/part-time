import Vue from 'vue'
import Vuex from 'vuex'
import user from './modules/user'
import booking from './modules/booking'

Vue.use(Vuex)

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

export default new Vuex.Store({
  modules: {
    user,
    booking
  },
  state,
  mutations,
  actions,
  getters
})