import Vue from 'vue'
import App from './App.vue'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import router from './router'
import store from './store'

Vue.config.productionTip = false

Vue.use(ElementUI)

// 确保网站初始状态是未登录
// 清除所有可能的登录状态
localStorage.clear()

new Vue({
  router,
  store,
  render: h => h(App),
}).$mount('#app')
