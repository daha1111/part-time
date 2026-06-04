<template>
  <div class="admin-navbar">
    <div class="admin-navbar-container">
      <div class="admin-logo">
        <h1>管理中心</h1>
      </div>

      <div class="admin-nav-menu">
        <router-link to="/admin/dashboard" class="nav-item" :class="{ active: $route.path === '/admin/dashboard' }">
          <i class="el-icon-s-home"></i>
          <span>控制台</span>
        </router-link>
        <router-link to="/admin/user-management" class="nav-item" :class="{ active: $route.path === '/admin/user-management' }">
          <i class="el-icon-user"></i>
          <span>用户管理</span>
        </router-link>
        <router-link to="/admin/job-management" class="nav-item" :class="{ active: $route.path === '/admin/job-management' }">
          <i class="el-icon-document"></i>
          <span>兼职管理</span>
        </router-link>
        <router-link to="/admin/booking-management" class="nav-item" :class="{ active: $route.path === '/admin/booking-management' }">
          <i class="el-icon-time"></i>
          <span>预约管理</span>
        </router-link>
        <router-link to="/admin/report-management" class="nav-item" :class="{ active: $route.path === '/admin/report-management' }">
          <i class="el-icon-warning-outline"></i>
          <span>举报管理</span>
        </router-link>
        <router-link to="/admin/system-settings" class="nav-item" :class="{ active: $route.path === '/admin/system-settings' }">
          <i class="el-icon-setting"></i>
          <span>系统设置</span>
        </router-link>
      </div>

      <div class="admin-user-info">
        <el-dropdown @command="handleCommand">
          <span class="user-dropdown">
            <span class="user-name">{{ $store.getters['user/userInfo'].name || '管理员' }}</span>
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
  name: 'AdminNavbar',
  methods: {
    handleCommand(command) {
      if (command === 'personal') {
        // 避免重复导航到同一路由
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
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.admin-navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.admin-logo h1 {
  font-size: 20px;
  color: #E6A23C;
  margin: 0;
  font-weight: bold;
}

.admin-nav-menu {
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
  color: #E6A23C;
  background: #fdf6ec;
}

.nav-item.active {
  color: #E6A23C;
  background: #fdf6ec;
  font-weight: 500;
}

.admin-user-info {
  display: flex;
  align-items: center;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: all 0.3s;
}

.user-dropdown:hover {
  background: #f5f5f5;
}

.user-name {
  font-size: 14px;
  color: #606266;
}
</style>