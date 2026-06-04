import Vue from 'vue'
import VueRouter from 'vue-router'
import store from '@/store'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login/index.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register/index.vue'),
    meta: { title: '注册' }
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/Home/index.vue'),
    meta: { title: '校园兼职平台' }
  },
  {
    path: '/job-detail',
    name: 'JobDetailPlain',
    component: () => import('@/views/JobDetail/index.vue'),
    meta: { title: '兼职详情' }
  },
  {
    path: '/job-detail/:id',
    name: 'JobDetail',
    component: () => import('@/views/JobDetail/index.vue'),
    meta: { title: '兼职详情' }
  },
  {
    path: '/book-job/:id',
    name: 'BookJob',
    component: () => import('@/views/BookJob/index.vue'),
    meta: { title: '预定兼职', requiresAuth: true }
  },
  {
    path: '/personal-center',
    name: 'PersonalCenter',
    component: () => import('@/views/PersonalCenter/index.vue'),
    meta: { title: '个人中心', requiresAuth: true }
  },
  // 学生端路由
  {
    path: '/student',
    redirect: '/student/jobs',
    meta: { title: '学生中心', requiresAuth: true, requiresStudent: true }
  },
  {
    path: '/student/jobs',
    name: 'StudentJobs',
    component: () => import('@/views/student/Jobs/index.vue'),
    meta: { title: '兼职市场', requiresAuth: true, requiresStudent: true }
  },
  {
    path: '/student/applications',
    name: 'StudentApplications',
    component: () => import('@/views/student/Applications/index.vue'),
    meta: { title: '我的申请', requiresAuth: true, requiresStudent: true }
  },
  // 商家用户端路由
  {
    path: '/merchant',
    redirect: '/merchant/dashboard',
    meta: { title: '商家中心', requiresAuth: true, requiresMerchant: true }
  },
  {
    path: '/merchant/dashboard',
    name: 'MerchantDashboard',
    component: () => import('@/views/merchant/Dashboard/index.vue'),
    meta: { title: '商家仪表盘', requiresAuth: true, requiresMerchant: true }
  },
  {
    path: '/merchant/publish-job',
    name: 'MerchantPublishJob',
    component: () => import('@/views/merchant/PublishJob/index.vue'),
    meta: { title: '发布兼职', requiresAuth: true, requiresMerchant: true }
  },
  {
    path: '/merchant/manage-jobs',
    name: 'MerchantManageJobs',
    component: () => import('@/views/merchant/ManageJobs/index.vue'),
    meta: { title: '管理兼职', requiresAuth: true, requiresMerchant: true }
  },
  {
    path: '/merchant/applications',
    name: 'MerchantApplications',
    component: () => import('@/views/merchant/Applications/index.vue'),
    meta: { title: '查看申请', requiresAuth: true, requiresMerchant: true }
  },
  {
    path: '/merchant/settings',
    name: 'MerchantSettings',
    component: () => import('@/views/merchant/Settings/index.vue'),
    meta: { title: '商家设置', requiresAuth: true, requiresMerchant: true }
  },
  // 管理端路由
  {
    path: '/admin',
    redirect: '/admin/dashboard',
    meta: { title: '管理中心', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: () => import('@/views/admin/Dashboard/index.vue'),
    meta: { title: '控制台', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/user-management',
    name: 'AdminUserManagement',
    component: () => import('@/views/admin/UserManagement/index.vue'),
    meta: { title: '用户管理', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/job-management',
    name: 'AdminJobManagement',
    component: () => import('@/views/admin/JobManagement/index.vue'),
    meta: { title: '兼职管理', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/booking-management',
    name: 'AdminBookingManagement',
    component: () => import('@/views/admin/BookingManagement/index.vue'),
    meta: { title: '预约管理', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/report-management',
    name: 'AdminReportManagement',
    component: () => import('@/views/admin/ReportManagement/index.vue'),
    meta: { title: '举报管理', requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/system-settings',
    name: 'AdminSystemSettings',
    component: () => import('@/views/admin/SystemSettings/index.vue'),
    meta: { title: '系统设置', requiresAuth: true, requiresAdmin: true }
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { x: 0, y: 0 }
    }
  }
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '校园兼职平台'
  
  const isLogin = store.getters['user/isLogin']
  const isMerchant = store.getters['user/isMerchant']
  const isAdmin = store.getters['user/isAdmin']
  const isStudent = store.getters['user/isStudent']
  
  // 如果用户已登录且访问登录页，重定向到首页
  if (to.path === '/login' && isLogin) {
    const redirect = to.query.redirect
    if (redirect && redirect !== '/login') {
      next(redirect)
    } else {
      next('/home')
    }
    return
  }
  
  if (to.meta.requiresAuth && !isLogin) {
    next({
      path: '/login',
      query: { redirect: to.fullPath }
    })
    return
  }
  
  // 根据用户类型重定向到对应页面
  if (to.meta.requiresMerchant && !isMerchant) {
    if (isStudent) {
      next('/student/jobs')
    } else if (isAdmin) {
      next('/admin/dashboard')
    } else {
      next('/home')
    }
    return
  }
  
  if (to.meta.requiresAdmin && !isAdmin) {
    if (isStudent) {
      next('/student/jobs')
    } else if (isMerchant) {
      next('/merchant/dashboard')
    } else {
      next('/home')
    }
    return
  }
  
  if (to.meta.requiresStudent && !isStudent) {
    if (isMerchant) {
      next('/merchant/dashboard')
    } else if (isAdmin) {
      next('/admin/dashboard')
    } else {
      next('/home')
    }
    return
  }
  
  next()
})

// 全局捕获导航重复错误
const originalPush = VueRouter.prototype.push
VueRouter.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => {
    if (err.name !== 'NavigationDuplicated' && !err.message?.includes('Redirected')) {
      return Promise.reject(err)
    }
  })
}

const originalReplace = VueRouter.prototype.replace
VueRouter.prototype.replace = function replace(location) {
  return originalReplace.call(this, location).catch(err => {
    if (err.name !== 'NavigationDuplicated' && !err.message?.includes('Redirected')) {
      return Promise.reject(err)
    }
  })
}

export default router
