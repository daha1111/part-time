<template>
  <div class="admin-navbar">
    <div class="navbar-glow-bar"></div>
    <div class="admin-navbar-container">
      <div class="admin-logo">
        <div class="logo-icon">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M11 1L13.5 8.5L21 11L13.5 13.5L11 21L8.5 13.5L1 11L8.5 8.5L11 1Z" fill="url(#logo-grad)" stroke="none"/>
            <defs><linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff006e"/><stop offset="50%" stop-color="#8338ec"/><stop offset="100%" stop-color="#00f5d4"/></linearGradient></defs>
          </svg>
        </div>
        <h1>管理中心</h1>
        <span class="logo-badge">v2.0</span>
      </div>

      <div class="admin-nav-menu">
        <router-link to="/admin/dashboard" class="nav-item" :class="{ active: $route.path === '/admin/dashboard' }">
          <el-icon><HomeFilled /></el-icon>
          <span>控制台</span>
          <span v-if="$route.path === '/admin/dashboard'" class="nav-active-indicator"></span>
        </router-link>
        <router-link to="/admin/user-management" class="nav-item" :class="{ active: $route.path === '/admin/user-management' }">
          <el-icon><User /></el-icon>
          <span>用户管理</span>
          <span v-if="$route.path === '/admin/user-management'" class="nav-active-indicator"></span>
        </router-link>
        <router-link to="/admin/job-management" class="nav-item" :class="{ active: $route.path === '/admin/job-management' }">
          <el-icon><Document /></el-icon>
          <span>兼职管理</span>
          <span v-if="$route.path === '/admin/job-management'" class="nav-active-indicator"></span>
        </router-link>
        <router-link to="/admin/booking-management" class="nav-item" :class="{ active: $route.path === '/admin/booking-management' }">
          <el-icon><Clock /></el-icon>
          <span>预约管理</span>
          <span v-if="$route.path === '/admin/booking-management'" class="nav-active-indicator"></span>
        </router-link>
        <router-link to="/admin/report-management" class="nav-item" :class="{ active: $route.path === '/admin/report-management' }">
          <el-icon><Warning /></el-icon>
          <span>举报管理</span>
          <span v-if="$route.path === '/admin/report-management'" class="nav-active-indicator"></span>
        </router-link>
        <router-link to="/admin/system-settings" class="nav-item" :class="{ active: $route.path === '/admin/system-settings' }">
          <el-icon><Setting /></el-icon>
          <span>系统设置</span>
          <span v-if="$route.path === '/admin/system-settings'" class="nav-active-indicator"></span>
        </router-link>
      </div>

      <div class="admin-user-info">
        <el-dropdown @command="handleCommand" trigger="click">
          <span class="user-dropdown">
            <span class="user-avatar">{{ ($store.getters['user/userInfo']?.name || '管')[0] }}</span>
            <span class="user-name">{{ $store.getters['user/userInfo']?.name || '管理员' }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown><el-dropdown-menu class="neon-dropdown">
            <el-dropdown-item command="personal"><el-icon><User /></el-icon> 个人中心</el-dropdown-item>
            <el-dropdown-item command="logout" divided><el-icon><Switch /></el-icon> 退出登录</el-dropdown-item>
          </el-dropdown-menu></template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AdminNavbar',
  methods: {
    handleCommand(command) {
      if (command === 'personal') {
        if (this.$route.path !== '/admin/system-settings') {
          this.$router.push('/admin/system-settings')
        }
      } else if (command === 'logout') {
        this.$confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$store.commit('user/CLEAR_USER')
          this.$message.success('已退出登录')
          this.$router.push('/login')
        }).catch(() => {})
      }
    }
  }
}
</script>

<style scoped>
.admin-navbar {
  background: rgba(10, 7, 24, 0.9);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  position: sticky;
  top: 0;
  z-index: 100;
}
.navbar-glow-bar {
  height: 1px;
  background: linear-gradient(90deg, transparent, #ff006e 20%, #8338ec 50%, #00f5d4 80%, transparent);
  opacity: 0.4;
}

.admin-navbar-container {
  width: 100%;
  padding: 0 32px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.admin-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.logo-icon {
  width: 32px;
  height: 32px;
  background: rgba(25, 22, 48, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.admin-logo h1 {
  font-size: 17px;
  color: #fff;
  margin: 0;
  font-weight: 700;
  letter-spacing: 1px;
}
.logo-badge {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.04);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.admin-nav-menu {
  display: flex;
  gap: 2px;
}
.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.4);
  font-size: 13px;
  transition: all 0.3s;
  text-decoration: none;
}
.nav-item .el-icon { font-size: 15px; }
.nav-item:hover {
  color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.04);
}
.nav-item.active {
  color: #fff;
  background: rgba(131, 56, 236, 0.12);
}
.nav-active-indicator {
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background: linear-gradient(90deg, #ff006e, #8338ec);
  border-radius: 1px;
  box-shadow: 0 0 10px rgba(255, 0, 110, 0.5);
}

.admin-user-info { display: flex; align-items: center; }
.user-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 10px 4px 4px;
  border-radius: 8px;
  transition: all 0.3s;
}
.user-dropdown:hover {
  background: rgba(255, 255, 255, 0.04);
}
.user-avatar {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: linear-gradient(135deg, #ff006e, #8338ec);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}
.user-name {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
}

@media (max-width: 768px) {
  .admin-navbar-container { padding: 0 12px; }
  .nav-item span, .logo-badge, .user-name { display: none; }
  .admin-nav-menu { gap: 0; }
  .nav-item { padding: 7px 10px; }
}
</style>
