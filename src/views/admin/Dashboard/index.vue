<template>
  <div class="admin-dashboard">
    <AdminNavbar />
    <div class="content">
      <div class="page-header">
        <h2>控制台</h2>
        <p>欢迎回来，{{ userName }}</p>
      </div>
      
      <!-- 数据概览 -->
      <div class="stats-section">
        <div class="stat-card">
          <div class="stat-icon bg-blue">
            <i class="el-icon-user"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ totalUsers }}</div>
            <div class="stat-label">总用户数</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-green">
            <i class="el-icon-user"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ studentCount }}</div>
            <div class="stat-label">学生数</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-orange">
            <i class="el-icon-s-custom"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ merchantCount }}</div>
            <div class="stat-label">商家数</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-purple">
            <i class="el-icon-document"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ jobCount }}</div>
            <div class="stat-label">兼职总数</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-red">
            <i class="el-icon-warning-outline"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ pendingJobs }}</div>
            <div class="stat-label">待审核数</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon bg-yellow">
            <i class="el-icon-time"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ todayBookings }}</div>
            <div class="stat-label">今日预约数</div>
          </div>
        </div>
      </div>
      
      <!-- 图表展示 -->
      <div class="charts-section">
        <div class="chart-card">
          <h3>近7日发布量</h3>
          <div class="chart-container">
            <el-empty description="暂无数据" />
          </div>
        </div>
        <div class="chart-card">
          <h3>用户增长量</h3>
          <div class="chart-container">
            <el-empty description="暂无数据" />
          </div>
        </div>
      </div>
      
      <!-- 快捷入口 -->
      <div class="quick-actions">
        <div class="action-card">
          <h3>快捷入口</h3>
          <div class="action-buttons">
            <el-button type="primary" @click="goToPendingJobs">
              <i class="el-icon-warning-outline"></i> 待审核兼职
            </el-button>
            <el-button type="danger" @click="goToReports">
              <i class="el-icon-warning"></i> 待处理举报
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import AdminNavbar from '@/components/AdminNavbar.vue'
import { adminApi } from '@/api/index.js'

export default {
  name: 'AdminDashboard',
  components: {
    AdminNavbar
  },
  data() {
    return {
      totalUsers: 0,
      studentCount: 0,
      merchantCount: 0,
      jobCount: 0,
      pendingJobs: 0,
      todayBookings: 0
    }
  },
  computed: {
    userName() {
      return this.$store.getters['user/userInfo']?.realName || 
             this.$store.getters['user/userInfo']?.name || 
             '管理员'
    }
  },
  mounted() {
    this.fetchStats()
  },
  methods: {
    async fetchStats() {
      try {
        const res = await adminApi.getDashboardStats()
        if (res.code === 200 && res.data) {
          this.totalUsers = res.data.totalUsers || 0
          this.studentCount = res.data.studentCount || 0
          this.merchantCount = res.data.merchantCount || 0
          this.jobCount = res.data.jobCount || 0
          this.pendingJobs = res.data.pendingJobs || 0
          this.todayBookings = res.data.todayBookings || 0
        }
      } catch (error) {
        console.error('获取统计数据失败:', error)
      }
    },
    goToPendingJobs() {
      this.$router.push('/admin/job-management')
    },
    goToReports() {
      this.$router.push('/admin/report-management')
    }
  }
}
</script>

<style scoped>
.admin-dashboard {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.content {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #303133;
}

.page-header p {
  margin: 0;
  color: #909399;
}

.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: #fff;
  font-size: 20px;
}

.bg-blue {
  background-color: #409EFF;
}

.bg-green {
  background-color: #67C23A;
}

.bg-orange {
  background-color: #E6A23C;
}

.bg-purple {
  background-color: #909399;
}

.bg-red {
  background-color: #F56C6C;
}

.bg-yellow {
  background-color: #E6A23C;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.chart-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.chart-card h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #303133;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-actions {
  margin-bottom: 24px;
}

.action-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.action-card h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #303133;
}

.action-buttons {
  display: flex;
  gap: 16px;
}

@media (max-width: 768px) {
  .admin-dashboard {
    flex-direction: column;
  }
  
  .content {
    margin-left: 0;
  }
  
  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .charts-section {
    grid-template-columns: 1fr;
  }
}
</style>