<template>
  <div class="sidebar">
    <div class="sidebar-menu">
      <div
        class="menu-item"
        :class="{ active: activeMenu === 'info' }"
        @click="handleMenuClick('info')"
      >
        <i class="el-icon-user"></i>
        <span>个人信息</span>
      </div>
      
      <div
        class="menu-item"
        :class="{ active: activeMenu === 'bookings' }"
        @click="handleMenuClick('bookings')"
      >
        <i class="el-icon-document"></i>
        <span>我的预定</span>
      </div>

      <div
        class="menu-item"
        :class="{ active: activeMenu === 'resume' }"
        @click="handleMenuClick('resume')"
      >
        <i class="el-icon-postcard"></i>
        <span>我的简历</span>
      </div>

      <div
        class="menu-item"
        :class="{ active: activeMenu === 'reports' }"
        @click="handleMenuClick('reports')"
      >
        <i class="el-icon-warning"></i>
        <span>我的举报</span>
      </div>

      <div
        class="menu-item logout"
        @click="handleLogout"
      >
        <i class="el-icon-switch-button"></i>
        <span>退出登录</span>
      </div>
    </div>
  </div>
</template>

<script>
/* eslint-disable vue/multi-word-component-names */
export default {
  name: 'Sidebar',
  props: {
    activeMenu: {
      type: String,
      default: 'info'
    }
  },
  methods: {
    handleMenuClick(menu) {
      this.$emit('menu-change', menu)
    },
    handleLogout() {
      this.$confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 先清除用户状态
        this.$store.commit('user/CLEAR_USER')
        this.$message.success('已退出登录')
        // 然后跳转到登录页面
        this.$router.push('/login')
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.sidebar {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.sidebar-menu {
  padding: 20px 0;
}

.menu-item {
  padding: 15px 25px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s;
  color: #606266;
  font-size: 15px;
}

.menu-item:hover {
  background: #f5f7fa;
  color: #409EFF;
}

.menu-item.active {
  background: #ecf5ff;
  color: #409EFF;
  border-right: 3px solid #409EFF;
}

.menu-item i {
  font-size: 18px;
}

.menu-item.logout {
  margin-top: 20px;
  color: #f56c6c;
}

.menu-item.logout:hover {
  background: #fef0f0;
  color: #f56c6c;
}

@media (max-width: 768px) {
  .menu-item {
    padding: 12px 20px;
    font-size: 14px;
  }
  
  .menu-item i {
    font-size: 16px;
  }
}
</style>
