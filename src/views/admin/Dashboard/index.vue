<template>
  <div class="admin-dashboard">
    <!-- 粒子背景 -->
    <div class="particles-bg">
      <div class="grid-overlay"></div>
      <div class="particle p1"></div>
      <div class="particle p2"></div>
      <div class="particle p3"></div>
      <div class="particle p4"></div>
      <div class="particle p5"></div>
      <div class="particle p6"></div>
      <div class="particle p7"></div>
      <div class="particle p8"></div>
      <!-- 霓虹光晕 -->
      <div class="glow-orb glow-1"></div>
      <div class="glow-orb glow-2"></div>
      <div class="glow-orb glow-3"></div>
      <!-- 扫描线 -->
      <div class="scanline"></div>
    </div>

    <AdminNavbar />
    <div class="content">
      <!-- 顶部标题区 -->
      <div class="page-header">
        <div class="header-left">
          <div class="header-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M14 2L16.5 9.5L24 12L16.5 14.5L14 22L11.5 14.5L4 12L11.5 9.5L14 2Z" fill="url(#star-grad)" stroke="none"/>
              <defs><linearGradient id="star-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff006e"/><stop offset="50%" stop-color="#8338ec"/><stop offset="100%" stop-color="#00f5d4"/></linearGradient></defs>
            </svg>
          </div>
          <div>
            <h2>控制台</h2>
            <p class="header-sub">
              <span class="status-dot"></span>
              系统运行中 · 欢迎回来，{{ userName }}
            </p>
          </div>
        </div>
        <div class="header-right">
          <div class="time-display">{{ currentTime }}</div>
        </div>
      </div>

      <!-- 数据概览 - 磨砂玻璃卡片 -->
      <div class="stats-section">
        <div class="stat-card" v-for="stat in statCards" :key="stat.label">
          <div class="stat-icon" :style="{ background: stat.gradient, boxShadow: `0 0 24px ${stat.glowColor}` }">
            <i :class="stat.icon"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value" :style="{ color: stat.textColor }">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
          <div class="stat-glow-bar" :style="{ background: stat.gradient }"></div>
        </div>
      </div>

      <!-- 图表 + 用户列表 双栏 -->
      <div class="charts-section">
        <!-- 近7日发布折线图 -->
        <div class="chart-card">
          <div class="card-header">
            <h3>
              <span class="card-dot" style="background: #00f5d4; box-shadow: 0 0 10px #00f5d4;"></span>
              近7日发布量
            </h3>
            <span class="card-badge">{{ recentJobsTotal }} 个岗位</span>
          </div>
          <div class="chart-container" v-loading="recentJobsLoading">
            <template v-if="recentJobsDaily.length > 0">
              <!-- SVG 折线图 -->
              <div class="line-chart-wrap">
                <svg class="line-chart" :viewBox="`0 0 ${chartW} ${chartH}`" preserveAspectRatio="none">
                  <!-- 网格线 -->
                  <line v-for="(g, i) in gridLines" :key="'g'+i" :x1="g.x" y1="0" :x2="g.x" :y2="chartH" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
                  <line v-for="(g, i) in gridLinesH" :key="'gh'+i" x1="0" :y1="g.y" :x2="chartW" :y2="g.y" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
                  <!-- 面积填充 -->
                  <path :d="areaPath" fill="url(#areaGrad)" opacity="0.25"/>
                  <!-- 折线 -->
                  <path :d="linePath" fill="none" stroke="url(#lineGrad)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
                        class="chart-line"/>
                  <!-- 数据点 -->
                  <circle v-for="(pt, i) in linePoints" :key="'pt'+i" :cx="pt.x" :cy="pt.y" r="4" fill="#00f5d4" stroke="#0f0c29" stroke-width="2"
                          class="chart-dot"/>
                  <circle v-for="(pt, i) in linePoints" :key="'gl'+i" :cx="pt.x" :cy="pt.y" r="10" fill="none" stroke="#00f5d4" opacity="0.2"
                          class="chart-glow"/>
                  <defs>
                    <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stop-color="#ff006e"/>
                      <stop offset="50%" stop-color="#8338ec"/>
                      <stop offset="100%" stop-color="#00f5d4"/>
                    </linearGradient>
                    <linearGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#00f5d4"/>
                      <stop offset="100%" stop-color="transparent"/>
                    </linearGradient>
                  </defs>
                </svg>
                <!-- X轴标签 -->
                <div class="chart-x-labels">
                  <span v-for="item in recentJobsDaily" :key="item.date" class="x-label">{{ formatShortDate(item.date) }}</span>
                </div>
              </div>
              <div class="chart-summary">
                近7日共发布 <span class="highlight">{{ recentJobsTotal }}</span> 个兼职岗位
              </div>
            </template>
            <el-empty v-else description="近7日暂无发布" />
          </div>
        </div>

        <!-- 用户增长列表 -->
        <div class="chart-card">
          <div class="card-header">
            <h3>
              <span class="card-dot" style="background: #ff006e; box-shadow: 0 0 10px #ff006e;"></span>
              用户增长量
            </h3>
            <span class="card-badge">最新注册</span>
          </div>
          <div class="chart-container" v-loading="recentUsersLoading">
            <template v-if="recentUsers.length > 0">
              <div class="user-list">
                <div class="user-item" v-for="(user, idx) in recentUsers" :key="user.id + '_' + user.userType">
                  <div class="user-rank" :class="getRankClass(idx)">{{ idx + 1 }}</div>
                  <div class="user-avatar" :class="user.userType === 'student' ? 'avatar-blue' : 'avatar-orange'">
                    <i :class="user.userType === 'student' ? 'el-icon-user' : 'el-icon-s-custom'"></i>
                  </div>
                  <div class="user-info">
                    <div class="user-name">{{ user.name || user.contactPerson }}</div>
                    <div class="user-meta">
                      <span class="user-type-tag" :class="user.userType === 'student' ? 'tag-student' : 'tag-merchant'">
                        {{ user.userType === 'student' ? '学生' : '商家' }}
                      </span>
                      <span class="user-time">{{ formatTimeAgo(user.createdAt) }}</span>
                    </div>
                  </div>
                  <div class="user-status-ring" :class="user.userType === 'student' ? 'ring-blue' : 'ring-orange'"></div>
                </div>
              </div>
            </template>
            <el-empty v-else description="暂无新注册用户" />
          </div>
        </div>
      </div>

      <!-- 底部渐变快捷入口 -->
      <div class="quick-actions">
        <div class="action-card">
          <div class="action-accent-line"></div>
          <div class="action-inner">
            <div class="action-left">
              <div class="action-icon-stack">
                <i class="el-icon-s-management"></i>
              </div>
              <div>
                <h3>快捷操作</h3>
                <p>快速访问高频管理功能</p>
              </div>
            </div>
            <div class="action-buttons">
              <button class="neon-btn neon-btn--pink" @click="goToPendingJobs">
                <i class="el-icon-warning-outline"></i>
                <span>待审核兼职</span>
                <span class="btn-glow"></span>
              </button>
              <button class="neon-btn neon-btn--cyan" @click="goToReports">
                <i class="el-icon-warning"></i>
                <span>待处理举报</span>
                <span class="btn-glow"></span>
              </button>
              <button class="neon-btn neon-btn--purple" @click="goToUserManagement">
                <i class="el-icon-user"></i>
                <span>用户管理</span>
                <span class="btn-glow"></span>
              </button>
            </div>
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
      chartW: 360,
      chartH: 180,
      totalUsers: 0,
      studentCount: 0,
      merchantCount: 0,
      jobCount: 0,
      pendingJobs: 0,
      todayBookings: 0,
      recentJobsDaily: [],
      recentJobsTotal: 0,
      recentJobsLoading: false,
      recentUsers: [],
      recentUsersLoading: false,
      currentTime: '',
      timeInterval: null
    }
  },
  computed: {
    userName() {
      return this.$store.getters['user/userInfo']?.realName ||
             this.$store.getters['user/userInfo']?.name ||
             '管理员'
    },
    statCards() {
      return [
        { icon: 'el-icon-user', label: '总用户数', value: this.totalUsers, gradient: 'linear-gradient(135deg, #409EFF, #2563eb)', glowColor: 'rgba(64,158,255,0.3)', textColor: '#60a5fa' },
        { icon: 'el-icon-user', label: '学生数', value: this.studentCount, gradient: 'linear-gradient(135deg, #00f5d4, #2563eb)', glowColor: 'rgba(0,245,212,0.3)', textColor: '#00f5d4' },
        { icon: 'el-icon-s-custom', label: '商家数', value: this.merchantCount, gradient: 'linear-gradient(135deg, #ff8c42, #ff006e)', glowColor: 'rgba(255,140,66,0.3)', textColor: '#ff8c42' },
        { icon: 'el-icon-document', label: '兼职总数', value: this.jobCount, gradient: 'linear-gradient(135deg, #8338ec, #ff006e)', glowColor: 'rgba(131,56,236,0.3)', textColor: '#a78bfa' },
        { icon: 'el-icon-warning-outline', label: '待审核数', value: this.pendingJobs, gradient: 'linear-gradient(135deg, #ff006e, #ff006e)', glowColor: 'rgba(255,0,110,0.3)', textColor: '#ff006e' },
        { icon: 'el-icon-time', label: '今日预约数', value: this.todayBookings, gradient: 'linear-gradient(135deg, #ffbe0b, #ff8c42)', glowColor: 'rgba(255,190,11,0.3)', textColor: '#ffbe0b' }
      ]
    },
    maxCount() {
      if (!this.recentJobsDaily.length) return 1
      return Math.max(...this.recentJobsDaily.map(d => d.count), 1)
    },
    linePoints() {
      if (!this.recentJobsDaily.length) return []
      const w = this.chartW
      const h = this.chartH
      const max = this.maxCount
      const step = w / (this.recentJobsDaily.length - 1 || 1)
      return this.recentJobsDaily.map((d, i) => ({
        x: i * step,
        y: h - (d.count / max) * (h - 20) - 10
      }))
    },
    linePath() {
      if (!this.linePoints.length) return ''
      return this.linePoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')
    },
    areaPath() {
      if (!this.linePoints.length) return ''
      const top = this.linePoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')
      const last = this.linePoints[this.linePoints.length - 1]
      const first = this.linePoints[0]
      return `${top}L${last.x},${this.chartH}L${first.x},${this.chartH}Z`
    },
    gridLines() {
      if (!this.recentJobsDaily.length) return []
      const step = this.chartW / (this.recentJobsDaily.length - 1 || 1)
      return this.recentJobsDaily.map((_, i) => ({ x: i * step }))
    },
    gridLinesH() {
      const lines = []
      for (let i = 0; i <= 4; i++) {
        lines.push({ y: (this.chartH / 4) * i })
      }
      return lines
    }
  },
  mounted() {
    this.fetchStats()
    this.fetchRecentJobs()
    this.fetchRecentUsers()
    this.updateTime()
    this.timeInterval = setInterval(this.updateTime, 1000)
  },
  beforeDestroy() {
    if (this.timeInterval) clearInterval(this.timeInterval)
  },
  methods: {
    updateTime() {
      const d = new Date()
      const pad = n => String(n).padStart(2, '0')
      this.currentTime = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    },
    getRankClass(idx) {
      if (idx === 0) return 'rank-gold'
      if (idx === 1) return 'rank-silver'
      if (idx === 2) return 'rank-bronze'
      return 'rank-normal'
    },
    formatTimeAgo(dateStr) {
      if (!dateStr) return ''
      const now = Date.now()
      const t = new Date(dateStr).getTime()
      const diff = now - t
      if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
      return this.formatDateTime(dateStr)
    },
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
    async fetchRecentJobs() {
      this.recentJobsLoading = true
      try {
        const res = await adminApi.getRecentJobs()
        if (res.code === 200 && res.data) {
          this.recentJobsDaily = res.data.daily || []
          this.recentJobsTotal = res.data.total || 0
        }
      } catch (error) {
        console.error('获取近七日发布量失败:', error)
      } finally {
        this.recentJobsLoading = false
      }
    },
    async fetchRecentUsers() {
      this.recentUsersLoading = true
      try {
        const res = await adminApi.getRecentUsers()
        if (res.code === 200 && res.data) {
          this.recentUsers = res.data.list || []
        }
      } catch (error) {
        console.error('获取用户增长量失败:', error)
      } finally {
        this.recentUsersLoading = false
      }
    },
    formatShortDate(dateStr) {
      if (!dateStr) return ''
      const parts = dateStr.split('-')
      return `${parts[1]}/${parts[2]}`
    },
    formatDateTime(dateStr) {
      if (!dateStr) return '-'
      try {
        const d = new Date(dateStr)
        if (isNaN(d.getTime())) return dateStr
        const pad = (n) => String(n).padStart(2, '0')
        return `${d.getMonth() + 1}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
      } catch {
        return dateStr
      }
    },
    goToPendingJobs() {
      this.$router.push('/admin/job-management')
    },
    goToReports() {
      this.$router.push('/admin/report-management')
    },
    goToUserManagement() {
      this.$router.push('/admin/user-management')
    }
  }
}
</script>

<style scoped>
/* ============================================================
   霓虹科技风管理后台 Dashboard
   Dark grid + 粒子 + 磨砂玻璃 + 粉紫青霓虹发光
   ============================================================ */

/* ---------- 基础布局 ---------- */
.admin-dashboard {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0718 0%, #120e24 40%, #1a1633 70%, #0f0c29 100%);
  position: relative;
  overflow-x: hidden;
}

/* ---------- 粒子背景 ---------- */
.particles-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

/* 网格 */
.grid-overlay {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(131, 56, 236, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(131, 56, 236, 0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  animation: gridMove 30s linear infinite;
}
@keyframes gridMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(40px, 40px); }
}

/* 粒子 */
.particle {
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  animation: particleDrift 12s linear infinite;
}
.p1 { top: 10%; left: 15%; background: #ff006e; box-shadow: 0 0 6px #ff006e; animation-delay: 0s; }
.p2 { top: 25%; right: 20%; background: #00f5d4; box-shadow: 0 0 6px #00f5d4; animation-delay: 2s; }
.p3 { top: 50%; left: 8%; background: #8338ec; box-shadow: 0 0 6px #8338ec; animation-delay: 4s; }
.p4 { bottom: 30%; right: 12%; background: #ffbe0b; box-shadow: 0 0 6px #ffbe0b; animation-delay: 6s; }
.p5 { top: 70%; left: 40%; background: #ff006e; box-shadow: 0 0 6px #ff006e; animation-delay: 3s; }
.p6 { top: 15%; left: 60%; background: #00f5d4; box-shadow: 0 0 6px #00f5d4; animation-delay: 5s; }
.p7 { bottom: 15%; left: 25%; background: #8338ec; box-shadow: 0 0 6px #8338ec; animation-delay: 7s; }
.p8 { top: 80%; right: 35%; background: #ffbe0b; box-shadow: 0 0 6px #ffbe0b; animation-delay: 1s; }

@keyframes particleDrift {
  0% { transform: translate(0, 0) scale(1); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 0.8; }
  100% { transform: translate(30px, -50px) scale(0); opacity: 0; }
}

/* 霓虹光晕 */
.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.25;
  animation: orbPulse 6s ease-in-out infinite alternate;
}
.glow-1 { top: 5%; left: 10%; width: 400px; height: 400px; background: rgba(255, 0, 110, 0.15); animation-delay: 0s; }
.glow-2 { bottom: 5%; right: 10%; width: 350px; height: 350px; background: rgba(131, 56, 236, 0.12); animation-delay: 2s; }
.glow-3 { top: 50%; left: 50%; width: 300px; height: 300px; background: rgba(0, 245, 212, 0.08); animation-delay: 4s; }

@keyframes orbPulse {
  0% { transform: scale(1); opacity: 0.2; }
  100% { transform: scale(1.2); opacity: 0.35; }
}

/* 扫描线 */
.scanline {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(255, 255, 255, 0.008) 2px,
    rgba(255, 255, 255, 0.008) 4px
  );
  animation: scanlineMove 8s linear infinite;
}
@keyframes scanlineMove {
  0% { background-position: 0 0; }
  100% { background-position: 0 8px; }
}

/* ---------- 主内容 ---------- */
.content {
  position: relative;
  z-index: 1;
  padding: 24px 40px;
  width: 100%;
  box-sizing: border-box;
}
@media (min-width: 1920px) {
  .content { padding: 24px 60px; }
}
@media (max-width: 768px) {
  .content { padding: 16px 16px; }
}

/* ========== 顶部标题区 ========== */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.header-icon {
  width: 48px;
  height: 48px;
  background: rgba(30, 30, 60, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.page-header h2 {
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2px;
}
.header-sub {
  margin: 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.45);
  display: flex;
  align-items: center;
  gap: 8px;
}
.status-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #00f5d4;
  box-shadow: 0 0 10px #00f5d4, 0 0 20px rgba(0, 245, 212, 0.3);
  animation: dotPulse 1.5s ease-in-out infinite;
}
@keyframes dotPulse {
  0%, 100% { opacity: 1; box-shadow: 0 0 6px #00f5d4, 0 0 12px rgba(0,245,212,0.3); }
  50% { opacity: 0.5; box-shadow: 0 0 3px #00f5d4; }
}
.time-display {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.35);
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
}

/* ========== 数据概览卡片 ========== */
.stats-section {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
@media (min-width: 1600px) {
  .stats-section { grid-template-columns: repeat(6, 1fr); }
}
@media (max-width: 1200px) {
  .stats-section { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 600px) {
  .stats-section { grid-template-columns: repeat(2, 1fr); gap: 10px; }
}
.stat-card {
  background: rgba(25, 22, 48, 0.65);
  backdrop-filter: blur(24px);
  padding: 20px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  gap: 14px;
  position: relative;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.stat-card:hover {
  border-color: rgba(131, 56, 236, 0.25);
  box-shadow: 0 12px 40px rgba(131, 56, 236, 0.08);
  transform: translateY(-3px);
}
.stat-glow-bar {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  opacity: 0.6;
}
.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #fff;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.stat-info { flex: 1; }
.stat-value {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
}
.stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
  margin-top: 4px;
}

/* ========== 图表双栏 ========== */
.charts-section {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}
@media (max-width: 1100px) {
  .charts-section { grid-template-columns: 1fr; }
}
@media (min-width: 1800px) {
  .charts-section { gap: 24px; }
}

/* 卡片 */
.chart-card {
  background: rgba(25, 22, 48, 0.65);
  backdrop-filter: blur(24px);
  padding: 20px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  transition: all 0.3s;
}
.chart-card:hover {
  border-color: rgba(131, 56, 236, 0.2);
  box-shadow: 0 8px 32px rgba(131, 56, 236, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.card-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 8px;
}
.card-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.card-badge {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.04);
  padding: 3px 10px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.chart-container {
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* ========== SVG 折线图 ========== */
.line-chart-wrap {
  width: 100%;
  padding: 8px 0 0;
}
.line-chart {
  width: 100%;
  height: 180px;
}
.chart-line {
  filter: drop-shadow(0 0 8px rgba(0, 245, 212, 0.4));
  animation: drawLine 1.5s ease-out forwards;
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
}
@keyframes drawLine {
  to { stroke-dashoffset: 0; }
}
.chart-dot {
  animation: dotAppear 0.4s ease-out forwards;
  opacity: 0;
}
.chart-dot:nth-child(1) { animation-delay: 1.5s; }
.chart-dot:nth-child(2) { animation-delay: 1.6s; }
.chart-dot:nth-child(3) { animation-delay: 1.7s; }
.chart-dot:nth-child(4) { animation-delay: 1.8s; }
.chart-dot:nth-child(5) { animation-delay: 1.9s; }
.chart-dot:nth-child(6) { animation-delay: 2.0s; }
.chart-dot:nth-child(7) { animation-delay: 2.1s; }
@keyframes dotAppear {
  to { opacity: 1; }
}
.chart-glow {
  animation: glowPulse 2s ease-in-out infinite alternate;
}
.chart-glow:nth-child(8) { animation-delay: 0s; }
.chart-glow:nth-child(9) { animation-delay: 0.3s; }
.chart-glow:nth-child(10) { animation-delay: 0.6s; }
@keyframes glowPulse {
  0% { opacity: 0.1; r: 8; }
  100% { opacity: 0.3; r: 12; }
}
.chart-x-labels {
  display: flex;
  justify-content: space-between;
  padding: 6px 4px 0;
}
.x-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.3);
  flex: 1;
  text-align: center;
}
.chart-summary {
  margin-top: 14px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  text-align: center;
}
.chart-summary .highlight {
  color: #00f5d4;
  font-weight: 700;
  font-size: 20px;
  text-shadow: 0 0 20px rgba(0, 245, 212, 0.3);
}

/* ========== 用户列表 ========== */
.user-list {
  width: 100%;
  max-height: 270px;
  overflow-y: auto;
  padding: 0;
}
.user-list::-webkit-scrollbar { width: 3px; }
.user-list::-webkit-scrollbar-track { background: transparent; }
.user-list::-webkit-scrollbar-thumb { background: rgba(131, 56, 236, 0.2); border-radius: 3px; }

.user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  transition: all 0.2s;
  position: relative;
}
.user-item:hover {
  background: rgba(131, 56, 236, 0.04);
  border-radius: 8px;
}
.user-item:last-child { border-bottom: none; }

.user-rank {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}
.rank-gold { background: linear-gradient(135deg, #ffbe0b, #ff8c42); color: #fff; box-shadow: 0 0 12px rgba(255,190,11,0.3); }
.rank-silver { background: linear-gradient(135deg, #94a3b8, #64748b); color: #fff; box-shadow: 0 0 12px rgba(148,163,184,0.2); }
.rank-bronze { background: linear-gradient(135deg, #d97706, #b45309); color: #fff; box-shadow: 0 0 12px rgba(217,119,6,0.2); }
.rank-normal { background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.3); }

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #fff;
  flex-shrink: 0;
}
.avatar-blue {
  background: linear-gradient(135deg, #409EFF, #2563eb);
  box-shadow: 0 0 16px rgba(64, 158, 255, 0.2);
}
.avatar-orange {
  background: linear-gradient(135deg, #ff8c42, #ff006e);
  box-shadow: 0 0 16px rgba(255, 140, 66, 0.2);
}

.user-info { flex: 1; min-width: 0; }
.user-name {
  font-size: 13px;
  color: #fff;
  font-weight: 500;
  margin-bottom: 3px;
}
.user-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}
.user-type-tag {
  font-size: 10px;
  padding: 1px 7px;
  border-radius: 6px;
  font-weight: 500;
}
.tag-student {
  background: rgba(0, 245, 212, 0.1);
  color: #00f5d4;
  border: 1px solid rgba(0, 245, 212, 0.15);
}
.tag-merchant {
  background: rgba(255, 140, 66, 0.1);
  color: #ff8c42;
  border: 1px solid rgba(255, 140, 66, 0.15);
}
.user-time {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.3);
}

.user-status-ring {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.ring-blue {
  background: #409EFF;
  box-shadow: 0 0 8px rgba(64, 158, 255, 0.4);
  animation: ringPulse 2s ease-in-out infinite;
}
.ring-orange {
  background: #ff8c42;
  box-shadow: 0 0 8px rgba(255, 140, 66, 0.4);
  animation: ringPulse 2s ease-in-out 0.5s infinite;
}
@keyframes ringPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* ========== 底部快捷入口 ========== */
.quick-actions {
  margin-bottom: 24px;
}
.action-card {
  background: rgba(25, 22, 48, 0.65);
  backdrop-filter: blur(24px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  position: relative;
  overflow: hidden;
  transition: all 0.3s;
}
.action-card:hover {
  border-color: rgba(131, 56, 236, 0.2);
  box-shadow: 0 8px 40px rgba(131, 56, 236, 0.08);
}
.action-accent-line {
  height: 3px;
  background: linear-gradient(90deg, #ff006e, #8338ec, #00f5d4, #ffbe0b);
  background-size: 200% 100%;
  animation: accentShift 4s linear infinite;
}
@keyframes accentShift {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.action-inner {
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}
.action-left {
  display: flex;
  align-items: center;
  gap: 14px;
}
.action-icon-stack {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, rgba(255, 0, 110, 0.15), rgba(131, 56, 236, 0.15));
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #fff;
}
.action-left h3 {
  margin: 0 0 2px 0;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}
.action-left p {
  margin: 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* 霓虹按钮 */
.neon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 22px;
  border: none;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  letter-spacing: 0.5px;
}
.neon-btn i { font-size: 16px; }
.neon-btn .btn-glow {
  position: absolute;
  inset: 0;
  border-radius: 10px;
  opacity: 0;
  transition: opacity 0.3s;
}
.neon-btn:hover .btn-glow { opacity: 1; }
.neon-btn:hover {
  transform: translateY(-2px);
}

.neon-btn--pink {
  background: linear-gradient(135deg, #ff006e, #cc0058);
  box-shadow: 0 4px 20px rgba(255, 0, 110, 0.3);
}
.neon-btn--pink:hover {
  box-shadow: 0 8px 35px rgba(255, 0, 110, 0.5);
}
.neon-btn--pink .btn-glow {
  background: radial-gradient(circle at 30% 50%, rgba(255,255,255,0.15), transparent 60%);
}

.neon-btn--cyan {
  background: linear-gradient(135deg, #00f5d4, #00b8a0);
  box-shadow: 0 4px 20px rgba(0, 245, 212, 0.3);
  color: #0a0718;
}
.neon-btn--cyan:hover {
  box-shadow: 0 8px 35px rgba(0, 245, 212, 0.5);
}
.neon-btn--cyan .btn-glow {
  background: radial-gradient(circle at 30% 50%, rgba(255,255,255,0.2), transparent 60%);
}

.neon-btn--purple {
  background: linear-gradient(135deg, #8338ec, #6d28d9);
  box-shadow: 0 4px 20px rgba(131, 56, 236, 0.3);
}
.neon-btn--purple:hover {
  box-shadow: 0 8px 35px rgba(131, 56, 236, 0.5);
}
.neon-btn--purple .btn-glow {
  background: radial-gradient(circle at 30% 50%, rgba(255,255,255,0.15), transparent 60%);
}

/* ========== 响应式 ========== */
@media (max-width: 1024px) {
  .charts-section {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 768px) {
  .page-header { flex-direction: column; align-items: flex-start; gap: 12px; }
  .stat-card { padding: 14px; }
  .stat-value { font-size: 18px; }
  .action-inner { flex-direction: column; align-items: flex-start; }
  .action-buttons { width: 100%; }
  .neon-btn { flex: 1; justify-content: center; }
}
</style>
