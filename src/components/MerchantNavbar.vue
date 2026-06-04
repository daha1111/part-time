<template>
  <div class="merchant-navbar">
    <div class="merchant-navbar-container">
      <div class="merchant-logo">
        <h1>商家中心</h1>
      </div>
      
      <div class="merchant-nav-menu">
        <router-link to="/merchant/dashboard" class="nav-item" :class="{ active: $route.path === '/merchant/dashboard' }">
          <i class="el-icon-s-home"></i>
          <span>仪表盘</span>
        </router-link>
        <router-link to="/merchant/publish-job" class="nav-item" :class="{ active: $route.path === '/merchant/publish-job' }">
          <i class="el-icon-edit"></i>
          <span>发布兼职</span>
        </router-link>
        <router-link to="/merchant/manage-jobs" class="nav-item" :class="{ active: $route.path === '/merchant/manage-jobs' }">
          <i class="el-icon-s-grid"></i>
          <span>管理兼职</span>
        </router-link>
        <router-link to="/merchant/applications" class="nav-item" :class="{ active: $route.path === '/merchant/applications' }">
          <i class="el-icon-s-order"></i>
          <span>查看申请</span>
        </router-link>
        <router-link to="/merchant/settings" class="nav-item" :class="{ active: $route.path === '/merchant/settings' }">
          <i class="el-icon-setting"></i>
          <span>设置</span>
        </router-link>
      </div>
      
      <div class="merchant-user-info">
        <el-dropdown @command="handleCommand">
          <span class="user-dropdown">
            <span class="user-name">{{ $store.getters['user/userInfo'].name }}</span>
            <i class="el-icon-arrow-down"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="personal">个人中心</el-dropdown-item>
            <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
          </el-dropdown-menu>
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
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.merchant-navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.merchant-logo h1 {
  font-size: 20px;
  color: #409EFF;
  margin: 0;
  font-weight: bold;
}

.merchant-nav-menu {
  display: flex;
  gap: 20px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 4px;
  color: #606266;
  transition: all 0.3s;
  text-decoration: none;
}

.nav-item:hover {
  color: #409EFF;
  background: #ecf5ff;
}

.nav-item.active {
  color: #409EFF;
  background: #ecf5ff;
  font-weight: 500;
}

.merchant-user-info {
  display: flex;
  align-items: center;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.user-dropdown:hover {
  background: #f5f7fa;
}

.user-name {
  font-weight: 500;
  color: #303133;
}

@media (max-width: 768px) {
  .merchant-navbar-container {
    padding: 0 10px;
  }
  
  .merchant-logo h1 {
    font-size: 16px;
  }
  
  .merchant-nav-menu {
    gap: 10px;
  }
  
  .nav-item {
    padding: 6px 12px;
    font-size: 14px;
  }
  
  .nav-item span {
    display: none;
  }
}
</style>