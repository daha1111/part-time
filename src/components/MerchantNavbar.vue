<template>
  <div class="merchant-navbar">
    <div class="merchant-navbar-container">
      <div class="merchant-logo">
        <div class="logo-icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="6" fill="#E87A3E"/>
            <path d="M7 20V12L14 8L21 12V20H7Z" stroke="white" stroke-width="2" fill="none"/>
            <rect x="11" y="15" width="6" height="5" rx="1" stroke="white" stroke-width="1.5" fill="none"/>
          </svg>
        </div>
        <h1>商家中心</h1>
        <span class="certified-badge">
          <el-icon><CircleCheckFilled /></el-icon>
          已认证
        </span>
      </div>
      
      <div class="merchant-nav-menu">
        <router-link to="/merchant/dashboard" class="nav-item" :class="{ active: $route.path === '/merchant/dashboard' }">
          <el-icon><TrendCharts /></el-icon>
          <span>仪表盘</span>
        </router-link>
        <router-link to="/merchant/publish-job" class="nav-item" :class="{ active: $route.path === '/merchant/publish-job' }">
          <el-icon><Plus /></el-icon>
          <span>发布兼职</span>
        </router-link>
        <router-link to="/merchant/manage-jobs" class="nav-item" :class="{ active: $route.path === '/merchant/manage-jobs' }">
          <el-icon><Grid /></el-icon>
          <span>管理兼职</span>
        </router-link>
        <router-link to="/merchant/applications" class="nav-item" :class="{ active: $route.path === '/merchant/applications' }">
          <el-icon><DocumentCopy /></el-icon>
          <span>查看申请</span>
        </router-link>
        <router-link to="/merchant/settings" class="nav-item" :class="{ active: $route.path === '/merchant/settings' }">
          <el-icon><Setting /></el-icon>
          <span>设置</span>
        </router-link>
      </div>
      
      <div class="merchant-user-info">
        <el-dropdown @command="handleCommand" trigger="click">
          <span class="user-dropdown">
            <div class="user-avatar">
              {{ ($store.getters['user/userInfo']?.name || '商')[0] }}
            </div>
            <span class="user-name">{{ $store.getters['user/userInfo']?.name }}</span>
            <el-icon class="arrow-icon"><ArrowDown /></el-icon>
          </span>
          <template #dropdown><el-dropdown-menu>
            <el-dropdown-item command="personal">
              <el-icon><User /></el-icon> 个人中心
            </el-dropdown-item>
            <el-dropdown-item command="logout" divided>
              <el-icon><Switch /></el-icon> 退出登录
            </el-dropdown-item>
          </el-dropdown-menu></template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MerchantNavbar',
  methods: {
    handleCommand(command) {
      if (command === 'personal') {
        if (this.$route.path !== '/merchant/settings') {
          this.$router.push('/merchant/settings').catch(() => {})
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
.merchant-navbar {
  background: #1B2A4A;
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.merchant-navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 32px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Logo */
.merchant-logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  display: flex;
  align-items: center;
}

.merchant-logo h1 {
  font-size: 16px;
  color: #ffffff;
  margin: 0;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.certified-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #6B95A8;
  background: rgba(107, 149, 168, 0.12);
  padding: 2px 8px;
  border-radius: 10px;
  letter-spacing: 0.3px;
}

.certified-badge .el-icon {
  font-size: 12px;
  color: #6B95A8;
}

/* Nav Menu */
.merchant-nav-menu {
  display: flex;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.6);
  transition: all 0.2s ease;
  text-decoration: none;
  font-size: 13px;
  font-weight: 400;
}

.nav-item .el-icon {
  font-size: 15px;
}

.nav-item:hover {
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.08);
}

.nav-item.active {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
  font-weight: 500;
}

/* User Info */
.merchant-user-info {
  display: flex;
  align-items: center;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-dropdown:hover {
  background: rgba(255, 255, 255, 0.08);
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 6px;
  background: #E87A3E;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
}

.user-name {
  font-weight: 400;
  color: rgba(255, 255, 255, 0.85);
  font-size: 13px;
}

.user-dropdown .arrow-icon {
  color: rgba(255, 255, 255, 0.45);
  font-size: 12px;
}

@media (max-width: 768px) {
  .merchant-navbar-container {
    padding: 0 16px;
  }
  
  .merchant-logo h1 {
    font-size: 14px;
  }
  
  .certified-badge {
    display: none;
  }
  
  .merchant-nav-menu {
    gap: 2px;
  }
  
  .nav-item {
    padding: 6px 10px;
    font-size: 12px;
  }
  
  .nav-item span {
    display: none;
  }

  .user-name {
    display: none;
  }
}
</style>