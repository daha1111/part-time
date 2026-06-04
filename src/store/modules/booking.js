const state = {
  bookingList: []
}

const mutations = {
  SET_BOOKING_LIST(state, list) {
    state.bookingList = list
  },
  
  ADD_BOOKING(state, booking) {
    state.bookingList.unshift(booking)
  },
  
  REMOVE_BOOKING(state, bookingId) {
    const index = state.bookingList.findIndex(b => b.id === bookingId)
    if (index !== -1) {
      state.bookingList.splice(index, 1)
    }
  },
  
  UPDATE_BOOKING_STATUS(state, { bookingId, status }) {
    const booking = state.bookingList.find(b => b.id === bookingId)
    if (booking) {
      booking.status = status
    }
  }
}

const actions = {
  setBookingList({ commit }, list) {
    commit('SET_BOOKING_LIST', list)
  },
  
  addBooking({ commit }, booking) {
    commit('ADD_BOOKING', booking)
  },
  
  removeBooking({ commit }, bookingId) {
    commit('REMOVE_BOOKING', bookingId)
  },
  
  updateBookingStatus({ commit }, payload) {
    commit('UPDATE_BOOKING_STATUS', payload)
  }
}

const getters = {
  bookingList: state => state.bookingList,
  bookingCount: state => state.bookingList.length
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}