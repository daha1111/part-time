const state = {
  token: localStorage.getItem('token') || '',
  userInfo: JSON.parse(localStorage.getItem('userInfo') || 'null'),
  userType: localStorage.getItem('userType') || 'student' // student、merchant 或 admin
}

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token
    localStorage.setItem('token', token)
  },
  
  SET_USER_INFO(state, userInfo) {
    state.userInfo = userInfo
    localStorage.setItem('userInfo', JSON.stringify(userInfo))
  },
  
  SET_USER_TYPE(state, userType) {
    state.userType = userType
    localStorage.setItem('userType', userType)
  },
  
  CLEAR_USER(state) {
    state.token = ''
    state.userInfo = null
    state.userType = 'student'
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('userType')
  }
}

const actions = {
  login({ commit }, { token, userInfo, userType = 'student' }) {
    commit('SET_TOKEN', token)
    // 映射后端字段到前端期望的格式
    const mappedUserInfo = {
      id: userInfo.id,
      username: userInfo.username,
      name: userInfo.realName || userInfo.name,
      realName: userInfo.realName,
      phone: userInfo.phone,
      studentId: userInfo.studentId || userInfo.username,
      userType: userInfo.userType,
      merchantId: userInfo.merchantId,
      companyName: userInfo.companyName,
      contactPerson: userInfo.contactPerson
    }
    commit('SET_USER_INFO', mappedUserInfo)
    commit('SET_USER_TYPE', userType)
  },
  
  logout({ commit }) {
    commit('CLEAR_USER')
  },
  
  updateUserInfo({ commit }, userInfo) {
    commit('SET_USER_INFO', userInfo)
  },
  
  setUserType({ commit }, userType) {
    commit('SET_USER_TYPE', userType)
  }
}

const getters = {
  isLogin: state => !!state.token,
  userInfo: state => state.userInfo,
  userType: state => state.userType,
  isMerchant: state => state.userType === 'merchant',
  isAdmin: state => state.userType === 'admin',
  isStudent: state => state.userType === 'student'
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}