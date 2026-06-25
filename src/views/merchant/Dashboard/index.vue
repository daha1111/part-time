<template>
  <div class="merchant-dashboard">
    <MerchantNavbar />
    
    <div class="dashboard-container">
      <!-- 欢迎区 -->
      <div class="welcome-section">
        <div class="welcome-info">
          <div class="welcome-greeting">
            <span class="greeting-icon">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="#6B95A8" stroke-width="1.2"/>
                <path d="M6 10.5L9 13L14 8" stroke="#6B95A8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            上午好，{{ $store.getters['user/userInfo']?.realName || $store.getters['user/userInfo']?.username || '商家用户' }}
          </div>
          <p class="welcome-sub">今日概况 · {{ todayDate }}</p>
        </div>
        <div class="welcome-actions">
          <el-button class="action-btn-outline" size="small" plain @click="$router.push('/merchant/settings')">
            <i class="el-icon-setting"></i> 账户设置
          </el-button>
          <el-button class="action-btn-primary" size="small" @click="$router.push('/merchant/publish-job')">
            <i class="el-icon-plus"></i> 发布兼职
          </el-button>
        </div>
      </div>
      
      <!-- 企业认证标识 -->
      <div class="certification-card">
        <div class="cert-left">
          <div class="cert-icon-box">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="#6B95A8" stroke="none"/>
              <path d="M10 12.5L11.5 14L14.5 10" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="cert-text">
            <div class="cert-title">企业已认证</div>
            <div class="cert-desc">{{ $store.getters['user/userInfo']?.name || '您的企业' }} · 认证商家</div>
          </div>
        </div>
        <div class="cert-right">
          <span class="cert-verified">
            <i class="el-icon-circle-check"></i> 资质已验证
          </span>
        </div>
      </div>
      
      <!-- 数据统计模块 -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon-wrapper" style="background: rgba(107, 149, 168, 0.1);">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="2" y="2" width="16" height="16" rx="3" stroke="#6B95A8" stroke-width="1.5"/>
              <line x1="2" y1="7" x2="18" y2="7" stroke="#6B95A8" stroke-width="1.5"/>
              <line x1="7" y1="7" x2="7" y2="18" stroke="#6B95A8" stroke-width="1.5"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ jobCount }}</div>
            <div class="stat-label">发布的兼职</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon-wrapper" style="background: rgba(27, 42, 74, 0.06);">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="8" cy="7" r="3" stroke="#1B2A4A" stroke-width="1.5"/>
              <path d="M2 18C2 14.6863 4.68629 12 8 12C11.3137 12 14 14.6863 14 18" stroke="#1B2A4A" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="14" cy="6" r="2" stroke="#1B2A4A" stroke-width="1.3" stroke-dasharray="2 1.5"/>
              <path d="M11 13C12.5 12 16 12.5 17.5 14.5" stroke="#1B2A4A" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="2 1.5"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ applicationCount }}</div>
            <div class="stat-label">收到的申请</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon-wrapper" style="background: rgba(82, 196, 26, 0.08);">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M5 11L8 14L15 7" stroke="#52C41A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <rect x="1" y="1" width="18" height="18" rx="4" stroke="#52C41A" stroke-width="1.5"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ approvedCount }}</div>
            <div class="stat-label">已通过的申请</div>
          </div>
        </div>
        
        <div class="stat-card stat-card--highlight">
          <div class="stat-icon-wrapper" style="background: rgba(232, 122, 62, 0.1);">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="8.5" stroke="#E87A3E" stroke-width="1.5"/>
              <path d="M10 5.5V10.5" stroke="#E87A3E" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="10" cy="13.5" r="1" fill="#E87A3E"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value accent">{{ pendingCount }}</div>
            <div class="stat-label">待处理的申请</div>
          </div>
          <div v-if="pendingCount > 0" class="stat-badge">{{ pendingCount }} 条待处理</div>
        </div>
      </div>
      
      <!-- 主内容区 -->
      <div class="dashboard-content">
        <!-- 最近发布的兼职 - 扁平卡片风格 -->
        <div class="content-panel">
          <div class="panel-header">
            <h3>最近发布的兼职</h3>
            <router-link to="/merchant/manage-jobs" class="panel-link">
              查看全部 <i class="el-icon-arrow-right"></i>
            </router-link>
          </div>
          
          <div v-if="recentJobs.length === 0" class="empty-state">
            <div class="empty-icon">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <rect x="8" y="6" width="32" height="36" rx="4" stroke="#D0D5DD" stroke-width="1.5"/>
                <line x1="16" y1="16" x2="32" y2="16" stroke="#D0D5DD" stroke-width="1.5"/>
                <line x1="16" y1="22" x2="28" y2="22" stroke="#D0D5DD" stroke-width="1.5"/>
                <line x1="16" y1="28" x2="24" y2="28" stroke="#D0D5DD" stroke-width="1.5"/>
              </svg>
            </div>
            <p>暂无发布的兼职</p>
            <el-button class="action-btn-primary" size="small" @click="$router.push('/merchant/publish-job')">
              立即发布
            </el-button>
          </div>
          
          <div v-else class="job-cards">
            <div v-for="job in recentJobs" :key="job.id" class="job-card" @click="$router.push('/merchant/manage-jobs')">
              <div class="job-card-top">
                <div class="job-card-main">
                  <h4 class="job-card-title">{{ job.title }}</h4>
                  <div class="job-card-meta">
                    <span class="meta-item">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <circle cx="6" cy="3.5" r="2" stroke="#8C9BA8" stroke-width="1"/>
                        <path d="M2.5 10.5C2.5 8.567 4.067 7 6 7C7.933 7 9.5 8.567 9.5 10.5" stroke="#8C9BA8" stroke-width="1" stroke-linecap="round"/>
                      </svg>
                      {{ job.recruitCount || '-' }}人
                    </span>
                    <span class="meta-item">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <circle cx="6" cy="6" r="4.5" stroke="#8C9BA8" stroke-width="1"/>
                        <circle cx="6" cy="6" r="1.5" fill="#8C9BA8"/>
                      </svg>
                      {{ job.location || '-' }}
                    </span>
                  </div>
                </div>
                <div class="job-card-salary">
                  <span class="salary-num">{{ job.salary }}</span>
                  <span class="salary-unit">{{ job.salaryType === 1 ? '/时' : job.salaryType === 2 ? '/天' : '/月' }}</span>
                </div>
              </div>
              <div class="job-card-bottom">
                <div class="job-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: job.recruitCount ? (job.applyCount || 0) / job.recruitCount * 100 + '%' : '0%' }"></div>
                  </div>
                  <span class="progress-text">{{ job.applyCount || 0 }}/{{ job.recruitCount || 0 }} 已报名</span>
                </div>
                <span :class="['job-status-tag', getJobStatusClass(job)]">
                  {{ getJobStatusText(job) }}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 最近收到的申请 -->
        <div class="content-panel">
          <div class="panel-header">
            <h3>最近收到的申请</h3>
            <router-link to="/merchant/applications" class="panel-link">
              查看全部 <i class="el-icon-arrow-right"></i>
            </router-link>
          </div>
          
          <div v-if="recentApplications.length === 0" class="empty-state">
            <div class="empty-icon">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <rect x="6" y="4" width="36" height="40" rx="4" stroke="#D0D5DD" stroke-width="1.5"/>
                <circle cx="17" cy="14" r="3" stroke="#D0D5DD" stroke-width="1.2"/>
                <line x1="23" y1="14" x2="40" y2="14" stroke="#D0D5DD" stroke-width="1.2"/>
                <line x1="14" y1="26" x2="40" y2="26" stroke="#D0D5DD" stroke-width="1.2"/>
                <line x1="14" y1="32" x2="36" y2="32" stroke="#D0D5DD" stroke-width="1.2"/>
              </svg>
            </div>
            <p>暂无收到的申请</p>
          </div>
          
          <div v-else class="application-list">
            <div v-for="app in recentApplications" :key="app.id" class="app-item">
              <div class="app-avatar">
                {{ (app.studentName || app.applicantName || '?')[0] }}
              </div>
              <div class="app-info">
                <div class="app-name-row">
                  <span class="app-name">{{ app.studentName || app.applicantName || '-' }}</span>
                  <span :class="['app-status-tag', getAppStatusClass(app.status)]">
                    {{ getAppStatusText(app.status) }}
                  </span>
                </div>
                <div class="app-meta">
                  <span>应聘：{{ app.jobTitle || '-' }}</span>
                  <span class="meta-divider"></span>
                  <span>{{ app.createdAt ? app.createdAt.substring(0, 10) : app.createTime ? app.createTime.substring(0, 10) : '-' }}</span>
                </div>
              </div>
              <div class="app-actions" v-if="app.status === 1">
                <el-button class="btn-approve" size="mini" @click.stop="approveApplication(app.id)">
                  <i class="el-icon-check"></i> 录用
                </el-button>
                <el-button class="btn-reject" size="mini" @click.stop="rejectApplication(app.id)">
                  拒绝
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
  </div>
</template>

<script>
import MerchantNavbar from '@/components/MerchantNavbar.vue'
import { jobApi, bookingApi } from '@/api'

export default {
  name: 'MerchantDashboard',
  components: {
    MerchantNavbar
  },
  data() {
    return {
      jobCount: 0,
      applicationCount: 0,
      approvedCount: 0,
      pendingCount: 0,
      recentJobs: [],
      recentApplications: []
    }
  },
  computed: {
    todayDate() {
      const d = new Date()
      const weekDays = ['日', '一', '二', '三', '四', '五', '六']
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${weekDays[d.getDay()]}`
    }
  },
  created() {
    this.loadDashboardData()
  },
  methods: {
    async loadDashboardData() {
      try {
        const jobsRes = await jobApi.getMyJobs()
        const jobs = jobsRes.data || []
        this.recentJobs = this.getLatestItems(jobs, ['createTime', 'publishTime', 'createdAt'], 4)
        this.jobCount = jobs.length
        
        const applicationsRes = await bookingApi.getReceivedApplications({})
        const applications = applicationsRes.data?.records || applicationsRes.data?.list || (Array.isArray(applicationsRes.data) ? applicationsRes.data : [])
        this.recentApplications = this.getLatestItems(applications, ['createdAt', 'createTime', 'bookTime'], 4)
        this.applicationCount = applications.length
        this.approvedCount = applications.filter(a => a.status === 2).length
        this.pendingCount = applications.filter(a => a.status === 1).length
      } catch (error) {
        console.error('加载数据失败:', error)
        this.$message.error('获取数据失败: ' + (error.message || '未知错误'))
      }
    },
    getLatestItems(items, timeFields, limit) {
      return [...items]
        .sort((a, b) => this.getItemTime(b, timeFields) - this.getItemTime(a, timeFields))
        .slice(0, limit)
    },
    getItemTime(item, timeFields) {
      const value = timeFields.map(field => item[field]).find(Boolean)
      const time = value ? new Date(value).getTime() : 0
      return Number.isNaN(time) ? 0 : time
    },
    getJobStatusClass(job) {
      if (job.status === 3) return 'status-offline'
      if (job.status === 1 && (job.applyCount || 0) >= job.recruitCount) return 'status-full'
      if (job.status === 1) return 'status-active'
      if (job.status === 0) return 'status-pending'
      return 'status-rejected'
    },
    getJobStatusText(job) {
      if (job.status === 3) return '已下架'
      if (job.status === 1 && (job.applyCount || 0) >= job.recruitCount) return '已招满'
      if (job.status === 1) return '招聘中'
      if (job.status === 0) return '待审核'
      return '未通过'
    },
    getAppStatusClass(status) {
      const map = { 1: 'app-pending', 2: 'app-approved', 3: 'app-rejected', 4: 'app-cancelled' }
      return map[status] || 'app-pending'
    },
    getAppStatusText(status) {
      const map = { 1: '待处理', 2: '已录用', 3: '已拒绝', 4: '已取消' }
      return map[status] || '未知'
    },
    async approveApplication(applicationId) {
      this.$confirm('确定要录用这个申请人吗？', '录用确认', {
        confirmButtonText: '确定录用',
        cancelButtonText: '取消',
        type: 'success'
      }).then(async () => {
        try {
          await bookingApi.updateApplicationStatus(applicationId, 2)
          this.$message.success('已录用')
          this.loadDashboardData()
        } catch (error) {
          console.error('录用失败:', error)
          this.$message.error(error.message || '操作失败')
        }
      }).catch(() => {})
    },
    async rejectApplication(applicationId) {
      this.$confirm('确定要拒绝这个申请吗？', '拒绝确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await bookingApi.updateApplicationStatus(applicationId, 3)
          this.$message.success('已拒绝')
          this.loadDashboardData()
        } catch (error) {
          console.error('拒绝失败:', error)
          this.$message.error(error.message || '操作失败')
        }
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
/* ========== 全局变量/底色 ========== */
.merchant-dashboard {
  min-height: 100vh;
  background: #f4f6f9;
  background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 28px 28px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  -webkit-font-smoothing: antialiased;
}

.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 32px;
}

/* ========== 欢迎区 ========== */
.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.welcome-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.welcome-greeting {
  font-size: 22px;
  font-weight: 600;
  color: #1e3a5f;
  display: flex;
  align-items: center;
  gap: 10px;
}

.greeting-icon {
  display: flex;
  align-items: center;
}

.welcome-sub {
  font-size: 13px;
  color: #94a3b8;
  margin: 0;
  padding-left: 30px;
}

.welcome-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.action-btn-outline {
  border: 1px solid #D0D5DD;
  color: #5A6B7D;
  background: #FFFFFF;
  font-size: 13px;
  padding: 7px 16px;
  border-radius: 6px;
  font-weight: 400;
  transition: all 0.2s;
}

.action-btn-outline:hover {
  border-color: #6B95A8;
  color: #6B95A8;
}

.action-btn-primary {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42);
  border: none;
  color: #FFFFFF;
  font-size: 13px;
  padding: 7px 18px;
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(255, 140, 66, 0.25);
}

.action-btn-primary:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30);
  box-shadow: 0 4px 12px rgba(255, 140, 66, 0.35);
  transform: translateY(-1px);
}

/* ========== 企业认证卡片 ========== */
.certification-card {
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cert-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.cert-icon-box {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(107, 149, 168, 0.08);
  border-radius: 8px;
}

.cert-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e3a5f;
}

.cert-desc {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 2px;
}

.cert-right {
  display: flex;
  align-items: center;
}

.cert-verified {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #6B95A8;
  background: rgba(107, 149, 168, 0.08);
  padding: 4px 12px;
  border-radius: 12px;
}

.cert-verified i {
  font-size: 13px;
}

/* ========== 数据统计卡片 ========== */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
  position: relative;
  cursor: default;
}

.stat-card:hover {
  border-color: #D0D5DD;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.stat-card--highlight {
  border-color: rgba(255, 140, 66, 0.15);
}

.stat-card--highlight:hover {
  border-color: rgba(255, 140, 66, 0.3);
}

.stat-icon-wrapper {
  width: 42px;
  height: 42px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: #1e3a5f;
  line-height: 1.1;
}

.stat-value.accent {
  color: #ff8c42;
}

.stat-label {
  font-size: 12px;
  color: #94a3b8;
  font-weight: 400;
}

.stat-badge {
  position: absolute;
  top: -8px;
  right: -6px;
  background: #ff8c42;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 10px;
  white-space: nowrap;
}

/* ========== 主内容区 ========== */
.dashboard-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.content-panel {
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.panel-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #1e3a5f;
}

.panel-link {
  font-size: 12px;
  color: #6B95A8;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 3px;
  transition: color 0.2s;
}

.panel-link:hover {
  color: #ff8c42;
}

/* ========== 空状态 ========== */
.empty-state {
  text-align: center;
  padding: 32px 20px;
}

.empty-icon {
  margin-bottom: 12px;
}

.empty-state p {
  color: #8C9BA8;
  font-size: 13px;
  margin: 0 0 12px 0;
}

/* ========== 兼职扁平卡片 ========== */
.job-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.job-card {
  border: 1px solid #EAECF0;
  border-radius: 8px;
  padding: 14px 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.job-card:hover {
  border-color: #6B95A8;
  box-shadow: 0 2px 8px rgba(107, 149, 168, 0.1);
}

.job-card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.job-card-main {
  flex: 1;
  min-width: 0;
}

.job-card-title {
  font-size: 14px;
  font-weight: 500;
  color: #1e3a5f;
  margin: 0 0 6px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.job-card-meta {
  display: flex;
  gap: 12px;
}

.meta-item {
  font-size: 12px;
  color: #8C9BA8;
  display: flex;
  align-items: center;
  gap: 4px;
}

.job-card-salary {
  text-align: right;
  flex-shrink: 0;
  margin-left: 12px;
}

.salary-num {
  font-size: 16px;
  font-weight: 600;
  color: #ff8c42;
}

.salary-unit {
  font-size: 11px;
  color: #8C9BA8;
}

.job-card-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.job-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.progress-bar {
  width: 80px;
  height: 4px;
  background: #EAECF0;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #6B95A8;
  border-radius: 2px;
  transition: width 0.3s;
}

.progress-text {
  font-size: 11px;
  color: #8C9BA8;
}

.job-status-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 400;
  white-space: nowrap;
}

.job-status-tag.status-active {
  background: rgba(82, 196, 26, 0.08);
  color: #52C41A;
}

.job-status-tag.status-full {
  background: rgba(250, 173, 20, 0.08);
  color: #FAAD14;
}

.job-status-tag.status-pending {
  background: rgba(107, 149, 168, 0.08);
  color: #6B95A8;
}

.job-status-tag.status-offline,
.job-status-tag.status-rejected {
  background: rgba(255, 77, 79, 0.06);
  color: #FF4D4F;
}

/* ========== 申请列表 ========== */
.application-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.app-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #EAECF0;
  border-radius: 8px;
  transition: all 0.2s;
}

.app-item:hover {
  border-color: #D0D5DD;
}

.app-avatar {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #1B2A4A;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.app-info {
  flex: 1;
  min-width: 0;
}

.app-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
}

.app-name {
  font-size: 13px;
  font-weight: 500;
  color: #1e3a5f;
}

.app-status-tag {
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 8px;
  font-weight: 400;
}

.app-status-tag.app-pending {
  background: rgba(232, 122, 62, 0.08);
  color: #ff8c42;
}

.app-status-tag.app-approved {
  background: rgba(82, 196, 26, 0.08);
  color: #52C41A;
}

.app-status-tag.app-rejected {
  background: rgba(255, 77, 79, 0.06);
  color: #FF4D4F;
}

.app-status-tag.app-cancelled {
  background: rgba(140, 155, 168, 0.08);
  color: #8C9BA8;
}

.app-meta {
  font-size: 12px;
  color: #94a3b8;
  display: flex;
  align-items: center;
  gap: 6px;
}

.meta-divider {
  width: 1px;
  height: 10px;
  background: #D0D5DD;
  display: inline-block;
}

.app-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.btn-approve {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42);
  border: none;
  color: #FFFFFF;
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 5px;
  font-weight: 400;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(255, 140, 66, 0.2);
}

.btn-approve:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30);
  box-shadow: 0 3px 10px rgba(255, 140, 66, 0.3);
  color: #FFFFFF;
}

.btn-reject {
  border: 1px solid #D0D5DD;
  color: #8C9BA8;
  background: #FFFFFF;
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 5px;
  font-weight: 400;
  transition: all 0.2s;
}

.btn-reject:hover {
  border-color: #FF4D4F;
  color: #FF4D4F;
}

/* ========== 响应式 ========== */
@media (max-width: 1024px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .dashboard-container {
    padding: 16px;
  }
  
  .welcome-section {
    flex-direction: column;
    gap: 12px;
  }
  
  .welcome-greeting {
    font-size: 18px;
  }
  
  .certification-card {
    flex-direction: column;
    gap: 10px;
  }
  
  .cert-left,
  .cert-right {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  
  .stat-card {
    padding: 14px;
  }
  
  .stat-value {
    font-size: 22px;
  }
  
  .job-card-top {
    flex-direction: column;
    gap: 8px;
  }
  
  .job-card-salary {
    text-align: left;
    margin-left: 0;
  }
}
</style>
