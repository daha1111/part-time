import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './assets/element-icons.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, ElNotification, ElLoading } from 'element-plus'
import router from './router'
import store from './store'

const app = createApp(App)

// 注册 Element Plus
app.use(ElementPlus, { size: 'default' })

// 全局注册所有 Element Plus 图标组件
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 兼容旧版 Element UI 的全局方法调用
app.config.globalProperties.$message = ElMessage
app.config.globalProperties.$confirm = ElMessageBox.confirm
app.config.globalProperties.$alert = ElMessageBox.alert
app.config.globalProperties.$prompt = ElMessageBox.prompt
app.config.globalProperties.$notify = ElNotification
app.config.globalProperties.$loading = ElLoading.service
app.config.globalProperties.$msgbox = ElMessageBox

app.use(router)
app.use(store)

// 确保网站初始状态是未登录
localStorage.clear()

app.mount('#app')
