<template>
  <div class="admin-booking-management">
    <div class="particles-bg">
      <div class="grid-overlay"></div>
      <div class="particle p1"></div>
      <div class="particle p2"></div>
      <div class="particle p3"></div>
      <div class="particle p4"></div>
      <div class="particle p5"></div>
      <div class="particle p6"></div>
      <div class="glow-orb glow-1"></div>
      <div class="glow-orb glow-2"></div>
      <div class="glow-orb glow-3"></div>
      <div class="scanline"></div>
    </div>
    <AdminNavbar />
    <div class="content">
      <!-- 顶部标题区 -->
      <div class="page-header">
        <div class="header-left">
          <div class="header-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M22 6H20V4H18V6H10V4H8V6H6C4.9 6 4 6.9 4 8V22C4 23.1 4.9 24 6 24H22C23.1 24 24 23.1 24 22V8C24 6.9 23.1 6 22 6ZM22 22H6V12H22V22ZM22 10H6V8H22V10ZM9 18H11V16H9V18ZM13 18H15V16H13V18ZM17 18H19V16H17V18ZM9 14H11V12H9V14ZM13 14H15V12H13V14ZM17 14H19V12H17V14Z" fill="url(#bm-grad)" stroke="none"/>
              <defs><linearGradient id="bm-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#00f5d4"/><stop offset="50%" stop-color="#8338ec"/><stop offset="100%" stop-color="#ff006e"/></linearGradient></defs>
            </svg>
          </div>
          <div>
            <h2>预约管理</h2>
            <p class="header-sub">
              <span class="status-dot"></span>
              系统运行中 · 共 {{ bookingTotal }} 条预约
            </p>
          </div>
        </div>
        <div class="header-right">
          <div class="time-display">{{ currentTime }}</div>
        </div>
      </div>
      
      <div class="table-card">
      <!-- 搜索和筛选 -->
      <div class="search-section">
        <el-input
          v-model="searchQuery"
          placeholder="搜索学生姓名或兼职标题"
          :prefix-icon="Search"
          style="width: 300px; margin-right: 10px;"
        />
        <el-select v-model="bookingStatus" placeholder="预约状态" style="width: 120px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="待确认" value="pending" />
          <el-option label="已确认" value="confirmed" />
          <el-option label="已完成" value="completed" />
          <el-option label="已取消" value="cancelled" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="margin-right: 10px;"
        />
        <el-button type="primary" @click="searchBookings">搜索</el-button>
      </div>

      <!-- 预约列表 -->
      <el-table :data="bookings" style="width: 100%; margin-top: 20px;">
        <el-table-column prop="studentName" label="学生姓名" />
        <el-table-column prop="studentPhone" label="学生手机号" />
        <el-table-column prop="jobTitle" label="兼职标题" />
        <el-table-column prop="merchantName" label="商家名称" />
        <el-table-column prop="bookingTime" label="预约时间" />
        <el-table-column prop="status" label="状态">
          <template v-slot="scope">
            <el-tag :type="getBookingStatusType(scope.row.status)">
              {{ getBookingStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template v-slot="scope">
            <div class="action-buttons">
              <el-button size="small" @click="viewBookingDetail(scope.row)">查看详情</el-button>
              <el-button size="small" type="danger" @click="cancelBooking(scope.row)" v-if="scope.row.status !== 'cancelled'">
                取消预约
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination" style="margin-top: 20px;">
        <el-pagination
          layout="prev, pager, next"
          :total="bookingTotal"
          :page-size="10"
          @current-change="handlePageChange"
        />
      </div>
      </div>

      <!-- 详情弹窗 -->
      <el-dialog title="预约详情" v-model="detailDialogVisible" width="700px">
        <div v-loading="detailLoading">
          <div v-if="!detailLoading" class="job-detail-content">
            <div class="detail-section">
              <h4 class="section-title">学生简历</h4>
              <div v-if="studentResume" class="detail-grid">
                <div class="detail-item">
                  <span class="label">姓名：</span>
                  <span class="value">{{ studentResume.realName || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">性别：</span>
                  <span class="value">{{ studentResume.gender === 1 ? '男' : studentResume.gender === 0 ? '女' : '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">手机号：</span>
                  <span class="value">{{ studentResume.phone || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">年龄：</span>
                  <span class="value">{{ studentResume.age || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">学校：</span>
                  <span class="value">{{ studentResume.school || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">专业：</span>
                  <span class="value">{{ studentResume.major || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">学历：</span>
                  <span class="value">{{ studentResume.education || '-' }}</span>
                </div>
              </div>
              <div v-if="studentResume" class="detail-text" style="margin-top: 16px;">
                <p><strong>个人简介：</strong></p>
                <div class="text-content">{{ studentResume.introduction || '暂无简介' }}</div>
                <p><strong>工作经历：</strong></p>
                <div class="text-content">{{ studentResume.experience || '暂无工作经历' }}</div>
                <p><strong>技能特长：</strong></p>
                <div class="text-content">{{ studentResume.skills || '暂无技能特长' }}</div>
              </div>
              <div v-else class="empty-tip">暂无简历信息</div>
            </div>

            <div class="detail-section">
              <h4 class="section-title">兼职详情</h4>
              <div v-if="jobDetail" class="detail-grid">
                <div class="detail-item">
                  <span class="label">兼职标题：</span>
                  <span class="value">{{ jobDetail.title || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">商家名称：</span>
                  <span class="value">{{ jobDetail.merchantName || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">薪资：</span>
                  <span class="value salary">{{ jobDetail.salary ? jobDetail.salary + '/小时' : '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">工作地点：</span>
                  <span class="value">{{ jobDetail.location || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">兼职类型：</span>
                  <span class="value">{{ jobDetail.type || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">招聘人数：</span>
                  <span class="value">{{ jobDetail.recruitCount || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">开始日期：</span>
                  <span class="value">{{ jobDetail.startDate || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">结束日期：</span>
                  <span class="value">{{ jobDetail.endDate || '-' }}</span>
                </div>
              </div>
              <div v-if="jobDetail" class="detail-text" style="margin-top: 16px;">
                <p><strong>工作描述：</strong></p>
                <div class="text-content">{{ jobDetail.description || '-' }}</div>
                <p><strong>职位要求：</strong></p>
                <div class="text-content">{{ jobDetail.requirements || '-' }}</div>
              </div>
              <div v-else class="empty-tip">暂无兼职信息</div>
            </div>
          </div>
          <div v-else class="empty-tip">加载中...</div>
        </div>
        <template #footer><div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div></template>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import AdminNavbar from '@/components/AdminNavbar.vue'
import { adminApi } from '@/api/index.js'

export default {
  name: 'AdminBookingManagement',
  components: {
    AdminNavbar
  },
  data() {
    return {
      searchQuery: '',
      bookingStatus: '',
      dateRange: [],
      bookings: [],
      bookingTotal: 0,
      bookingPage: 1,
      detailDialogVisible: false,
      detailLoading: false,
      studentResume: null,
      jobDetail: null,
      currentBooking: null,
      currentTime: '',
      timeInterval: null
    }
  },
  mounted() {
    this.fetchBookings()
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
    async fetchBookings() {
      try {
        // 将前端状态映射到后端状态
        let status = undefined
        if (this.bookingStatus === 'pending') status = 0
        else if (this.bookingStatus === 'confirmed') status = 1
        else if (this.bookingStatus === 'completed') status = 2
        else if (this.bookingStatus === 'cancelled') status = 3
        
        const res = await adminApi.getApplications({
          pageNum: this.bookingPage,
          pageSize: 10,
          status: status
        })
        
        if (res.code === 200) {
          this.bookings = res.data.list.map(app => ({
            id: app.id,
            studentId: app.studentId || app.userId,
            jobId: app.jobId,
            studentName: app.realName || app.studentName || '-',
            studentPhone: app.phone || app.studentPhone || '-',
            jobTitle: app.jobTitle || '-',
            merchantName: app.merchantName || '-',
            bookingTime: app.createdAt,
            status: this.getBookingStatus(app.status)
          }))
          this.bookingTotal = res.data.total
        }
      } catch (error) {
        console.error('获取预约列表失败:', error)
        this.$message.error('获取预约列表失败')
      }
    },
    getBookingStatus(code) {
      switch (code) {
        case 0:
          return 'pending'
        case 1:
          return 'confirmed'
        case 2:
          return 'completed'
        case 3:
          return 'cancelled'
        default:
          return 'pending'
      }
    },
    searchBookings() {
      this.bookingPage = 1
      this.fetchBookings()
    },
    handlePageChange(page) {
      this.bookingPage = page
      this.fetchBookings()
    },
    getBookingStatusType(status) {
      switch (status) {
        case 'pending':
          return 'warning'
        case 'confirmed':
          return 'success'
        case 'completed':
          return 'info'
        case 'cancelled':
          return 'danger'
        default:
          return ''
      }
    },
    getBookingStatusText(status) {
      switch (status) {
        case 'pending':
          return '待确认'
        case 'confirmed':
          return '已确认'
        case 'completed':
          return '已完成'
        case 'cancelled':
          return '已取消'
        default:
          return ''
      }
    },
    async viewBookingDetail(booking) {
      this.currentBooking = booking
      this.detailDialogVisible = true
      this.detailLoading = true
      this.studentResume = null
      this.jobDetail = null

      try {
        // 并行获取学生简历和兼职详情
        const [resumeRes, jobRes] = await Promise.all([
          booking.studentId ? adminApi.getUserResume(booking.studentId) : Promise.resolve({ code: 404 }),
          booking.jobId ? adminApi.getJobDetail(booking.jobId) : Promise.resolve({ code: 404 })
        ])

        if (resumeRes.code === 200 && resumeRes.data) {
          this.studentResume = resumeRes.data
        }
        if (jobRes.code === 200 && jobRes.data) {
          this.jobDetail = jobRes.data
        }
      } catch (error) {
        console.error('获取详情失败:', error)
      } finally {
        this.detailLoading = false
      }
    },
    async cancelBooking(booking) {
      try {
        await this.$confirm('确定要取消这个预约吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await adminApi.updateApplicationStatus(booking.id, 3)
        booking.status = 'cancelled'
        this.$message.success('已取消预约')
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('取消失败')
        }
      }
    }
  }
}
</script>

<style scoped>
.admin-booking-management {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0718 0%, #120e24 40%, #1a1633 70%, #0f0c29 100%);
  position: relative;
  overflow-x: hidden;
}
.particles-bg {
  position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden;
}
.grid-overlay {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(131,56,236,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(131,56,236,0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  animation: gridMove 30s linear infinite;
}
@keyframes gridMove { 0% { transform: translate(0,0); } 100% { transform: translate(40px,40px); } }
.particle {
  position: absolute; width: 3px; height: 3px; border-radius: 50%;
  animation: particleDrift 12s linear infinite;
}
.p1 { top: 10%; left: 15%; background: #ff006e; box-shadow: 0 0 6px #ff006e; }
.p2 { top: 25%; right: 20%; background: #00f5d4; box-shadow: 0 0 6px #00f5d4; animation-delay: 2s; }
.p3 { top: 50%; left: 8%; background: #8338ec; box-shadow: 0 0 6px #8338ec; animation-delay: 4s; }
.p4 { bottom: 30%; right: 12%; background: #ffbe0b; box-shadow: 0 0 6px #ffbe0b; animation-delay: 6s; }
.p5 { top: 70%; left: 40%; background: #ff006e; box-shadow: 0 0 6px #ff006e; animation-delay: 3s; }
.p6 { top: 15%; left: 60%; background: #00f5d4; box-shadow: 0 0 6px #00f5d4; animation-delay: 5s; }
@keyframes particleDrift {
  0% { transform: translate(0,0) scale(1); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 0.8; }
  100% { transform: translate(30px,-50px) scale(0); opacity: 0; }
}
.glow-orb {
  position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.25;
  animation: orbPulse 6s ease-in-out infinite alternate;
}
.glow-1 { top: 5%; left: 10%; width: 400px; height: 400px; background: rgba(255,0,110,0.15); }
.glow-2 { bottom: 5%; right: 10%; width: 350px; height: 350px; background: rgba(131,56,236,0.12); animation-delay: 2s; }
.glow-3 { top: 50%; left: 50%; width: 300px; height: 300px; background: rgba(0,245,212,0.08); animation-delay: 4s; }
@keyframes orbPulse { 0% { transform: scale(1); opacity: 0.2; } 100% { transform: scale(1.2); opacity: 0.35; } }

.scanline {
  position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.008) 2px, rgba(255,255,255,0.008) 4px);
  animation: scanlineMove 8s linear infinite;
}
@keyframes scanlineMove { 0% { background-position: 0 0; } 100% { background-position: 0 8px; } }

.content {
  padding: 24px 32px;
  position: relative;
  z-index: 1;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px 24px;
  background: rgba(35, 32, 55, 0.55);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  box-shadow:
    0 4px 24px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.03);
  transition: all 0.3s ease;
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
  background: linear-gradient(135deg, #d4c0f0, #b8a0e0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 2px;
  text-shadow: 0 0 30px rgba(180, 140, 240, 0.15);
}
.header-sub {
  margin: 0;
  font-size: 13px;
  color: #7a6e9a;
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
  color: #6b5e8a;
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
}

.table-card {
  position: relative;
  background: rgba(25, 22, 48, 0.65);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 20px 24px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow:
    0 0 20px rgba(255, 0, 110, 0.03),
    0 0 40px rgba(0, 245, 212, 0.02),
    inset 0 0 20px rgba(0, 245, 212, 0.01);
  overflow: hidden;
}
.table-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg,
    transparent,
    rgba(255, 0, 110, 0.2) 15%,
    rgba(131, 56, 236, 0.4) 50%,
    rgba(0, 245, 212, 0.2) 85%,
    transparent
  );
  box-shadow:
    0 0 8px rgba(255, 0, 110, 0.08),
    0 0 16px rgba(131, 56, 236, 0.06);
  pointer-events: none;
}
.table-card:hover {
  border-color: rgba(131, 56, 236, 0.2);
  box-shadow:
    0 8px 32px rgba(131, 56, 236, 0.06),
    0 0 20px rgba(255, 0, 110, 0.05);
}

.search-section {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
  padding-top: 12px;
}

.action-buttons {
  display: flex;
  flex-wrap: nowrap;
  white-space: nowrap;
}

.action-buttons .el-button {
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .admin-booking-management {
    flex-direction: column;
  }

  .content {
    margin-left: 0;
  }

  .search-section {
    flex-direction: column;
    align-items: flex-start;
  }

  .search-section .el-input,
  .search-section .el-select,
  .search-section .el-date-picker {
    margin-bottom: 10px;
    margin-right: 0;
  }
}

/* ========== 霓虹风格 Element UI 覆盖 ========== */
.admin-booking-management :deep(.el-button--primary) {
  background: linear-gradient(135deg, #ff006e, #8338ec) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.2) !important;
  transition: all 0.3s !important;
}
.admin-booking-management :deep(.el-button--primary:hover) {
  box-shadow: 0 0 35px rgba(255, 0, 110, 0.4) !important;
  transform: translateY(-2px);
}
.admin-booking-management :deep(.el-button--danger) {
  background: linear-gradient(135deg, #ff006e, #dc2626) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.2) !important;
}
.admin-booking-management :deep(.el-button--danger:hover) {
  box-shadow: 0 0 35px rgba(255, 0, 110, 0.4) !important;
}
.admin-booking-management :deep(.el-button--default) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: rgba(255, 255, 255, 0.6) !important;
  transition: all 0.3s !important;
}
.admin-booking-management :deep(.el-button--default:hover) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  color: #fff !important;
}
.admin-booking-management :deep(.el-table) {
  background: transparent !important;
  color: #c4b8dc !important;
  border-radius: 12px;
  overflow: visible;
}
.admin-booking-management :deep(.el-table th.el-table__cell) {
  background: rgba(42, 38, 62, 0.7) !important;
  color: #d0c4e8 !important;
  font-weight: 600 !important;
  font-size: 13px !important;
  border-bottom: none !important;
  letter-spacing: 0.5px;
  padding: 14px 16px !important;
  position: relative !important;
  backdrop-filter: blur(4px);
  transition: background 0.25s ease;
}
.admin-booking-management :deep(.el-table thead) {
  position: relative;
}
.admin-booking-management :deep(.el-table thead::after) {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: rgba(131, 56, 236, 0.25);
  pointer-events: none;
  z-index: 2;
}
.admin-booking-management :deep(.el-table td.el-table__cell) {
  background: transparent !important;
  color: #b8acd0 !important;
  border-bottom: none !important;
  font-size: 13px !important;
  padding: 16px 16px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.admin-booking-management :deep(.el-table td.el-table__cell:first-child) {
  padding-left: 20px !important;
}
.admin-booking-management :deep(.el-table .el-table__body) {
  border-collapse: separate;
  border-spacing: 0 8px;
}
.admin-booking-management :deep(.el-table .el-table__body tr.el-table__row) {
  background: transparent;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.02);
}
.admin-booking-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell) {
  background: transparent !important;
}
.admin-booking-management :deep(.el-table .el-table__body tr.el-table__row:hover) {
  transform: translateY(-2px);
  box-shadow:
    0 4px 20px rgba(131, 56, 236, 0.10),
    0 0 40px rgba(131, 56, 236, 0.04),
    0 0 0 1px rgba(131, 56, 236, 0.08);
}
.admin-booking-management :deep(.el-table .el-table__body tr.el-table__row:hover td.el-table__cell) {
  background: rgba(131, 56, 236, 0.03) !important;
  cursor: pointer;
}
.admin-booking-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell:first-child) {
  border-radius: 10px 0 0 10px;
}
.admin-booking-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell:last-child) {
  border-radius: 0 10px 10px 0;
}
.admin-booking-management :deep(.el-table .el-table__body tr.el-table__row--striped td) {
  background: transparent !important;
}
.admin-booking-management :deep(.el-table::before) {
  background: transparent !important;
}
.admin-booking-management :deep(.el-table__empty-text) {
  color: #5c4f7a !important;
}
.admin-booking-management :deep(.el-table__body-wrapper) {
  scrollbar-width: thin;
  scrollbar-color: rgba(131, 56, 236, 0.15) transparent;
  margin-top: 0;
}
.admin-booking-management :deep(.el-table__body-wrapper::-webkit-scrollbar) {
  width: 4px;
  height: 4px;
}
.admin-booking-management :deep(.el-table__body-wrapper::-webkit-scrollbar-track) {
  background: transparent;
}
.admin-booking-management :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(131, 56, 236, 0.2);
  border-radius: 4px;
}
.admin-booking-management :deep(.el-tag) {
  border-radius: 8px !important;
  font-weight: 500 !important;
}
.admin-booking-management :deep(.el-tag--warning) {
  background: rgba(255, 190, 11, 0.08) !important;
  color: #ffbe0b !important;
  border: 1px solid rgba(255, 190, 11, 0.2) !important;
  box-shadow: 0 0 12px rgba(255, 190, 11, 0.08);
}
.admin-booking-management :deep(.el-tag--success) {
  background: rgba(0, 245, 212, 0.08) !important;
  color: #00f5d4 !important;
  border: 1px solid rgba(0, 245, 212, 0.2) !important;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.08);
}
.admin-booking-management :deep(.el-tag--info) {
  background: rgba(255, 255, 255, 0.04) !important;
  color: rgba(255, 255, 255, 0.5) !important;
  border: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-booking-management :deep(.el-tag--danger) {
  background: rgba(255, 140, 66, 0.08) !important;
  color: #ff8c42 !important;
  border: 1px solid rgba(255, 140, 66, 0.2) !important;
  box-shadow: 0 0 12px rgba(255, 140, 66, 0.08);
}
.admin-booking-management :deep(.el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-booking-management :deep(.el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: #fff !important;
}
.admin-booking-management :deep(.el-input__inner:focus) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.08) !important;
}
.admin-booking-management :deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-booking-management :deep(.el-select .el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-booking-management :deep(.el-select .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}
.admin-booking-management :deep(.el-date-editor .el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-booking-management :deep(.el-date-editor .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: #fff !important;
}
.admin-booking-management :deep(.el-date-editor .el-input__inner:focus) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.08) !important;
}
.admin-booking-management :deep(.el-date-editor--daterange) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
}
.admin-booking-management :deep(.el-date-editor--daterange .el-range-input) {
  background: transparent !important;
  color: #fff !important;
  font-size: 13px !important;
}
.admin-booking-management :deep(.el-date-editor--daterange .el-range-input::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-booking-management :deep(.el-date-editor--daterange .el-range-separator) {
  color: rgba(255, 255, 255, 0.2) !important;
  line-height: 28px !important;
}
.admin-booking-management :deep(.el-date-editor--daterange .el-range__icon) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-booking-management :deep(.el-date-editor .el-input__prefix),
.admin-booking-management :deep(.el-date-editor .el-input__suffix) {
  color: #5c4f7a !important;
}
.admin-booking-management :deep(.el-dialog) {
  background: rgba(15, 15, 25, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  border-radius: 16px !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5) !important;
}
.admin-booking-management :deep(.el-dialog__title) {
  color: #fff !important;
}
.admin-booking-management :deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-booking-management :deep(.el-dialog__body) {
  color: rgba(255, 255, 255, 0.85) !important;
}
.admin-booking-management :deep(.el-dialog__footer) {
  border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-booking-management :deep(.el-pagination) {
  font-weight: 400 !important;
  background: rgba(5, 3, 12, 0.5) !important;
  backdrop-filter: blur(8px) !important;
  padding: 6px 12px !important;
  border-radius: 10px !important;
  border: 1px solid rgba(40, 25, 65, 0.3) !important;
  display: inline-flex !important;
  align-items: center !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.03) !important;
}
.admin-booking-management :deep(.el-pagination button,
.admin-booking-management :deep(.el-pager li)) {
  background: transparent !important;
  color: rgba(255, 255, 255, 0.35) !important;
  border: none !important;
  font-size: 13px !important;
  min-width: 28px !important;
  height: 28px !important;
  line-height: 28px !important;
  border-radius: 6px !important;
  transition: all 0.3s ease !important;
}
.admin-booking-management :deep(.el-pager li:hover) {
  color: rgba(255, 255, 255, 0.7) !important;
  background: rgba(30, 20, 50, 0.4) !important;
}
.admin-booking-management :deep(.el-pager li.active) {
  color: #00f5d4 !important;
  font-weight: 600 !important;
  background: rgba(0, 245, 212, 0.04) !important;
  box-shadow: 0 0 14px rgba(0, 245, 212, 0.12), 0 0 30px rgba(0, 245, 212, 0.04) !important;
  text-shadow: 0 0 10px rgba(0, 245, 212, 0.3) !important;
}
.admin-booking-management :deep(.el-pagination .el-input__inner) {
  background: rgba(5, 3, 12, 0.5) !important;
  border: 1px solid rgba(40, 25, 65, 0.3) !important;
  color: rgba(255, 255, 255, 0.6) !important;
  height: 26px !important;
  border-radius: 6px !important;
}
.admin-booking-management :deep(.el-pagination .el-input__inner:focus) {
  border-color: rgba(0, 245, 212, 0.3) !important;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.06) !important;
}
.admin-booking-management :deep(.el-tabs__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-booking-management :deep(.el-tabs__item) {
  color: rgba(255, 255, 255, 0.4) !important;
}
.admin-booking-management :deep(.el-tabs__item.is-active) {
  color: #fff !important;
}
.admin-booking-management :deep(.el-tabs__active-bar) {
  background: linear-gradient(90deg, #ff006e, #8338ec) !important;
}
.admin-booking-management :deep(.el-descriptions__title) {
  color: #fff !important;
}
.admin-booking-management :deep(.el-descriptions__label) {
  background: rgba(255, 255, 255, 0.03) !important;
  color: rgba(255, 255, 255, 0.5) !important;
  border: 1px solid rgba(255, 255, 255, 0.04) !important;
}
.admin-booking-management :deep(.el-descriptions__content) {
  background: transparent !important;
  color: rgba(255, 255, 255, 0.7) !important;
  border: 1px solid rgba(255, 255, 255, 0.04) !important;
}
.admin-booking-management :deep(.el-tabs--border-card) {
  background: transparent !important;
  border: 1px solid rgba(255, 255, 255, 0.06) !important;
}

.resume-info,
.job-info {
  padding: 10px 0;
}

.resume-info .el-descriptions,
.job-info .el-descriptions {
  font-size: 14px;
}

.no-data {
  padding: 40px 0;
  text-align: center;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

/* ========== 响应式 ========== */
@media (min-width: 1920px) {
  .content { padding: 24px 60px; }
}
@media (max-width: 1024px) {
  .search-section .el-input {
    width: 240px !important;
  }
}
@media (max-width: 768px) {
  .content { padding: 16px; }
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .search-section {
    flex-direction: column;
    align-items: stretch;
  }
  .search-section .el-input,
  .search-section .el-select,
  .search-section .el-date-picker {
    width: 100% !important;
    margin-right: 0 !important;
    margin-bottom: 10px;
  }
  .table-card {
    padding: 14px 16px;
    overflow-x: auto;
  }
  .action-buttons {
    flex-direction: column;
    gap: 6px;
  }
  .admin-booking-management :deep(.el-table) {
    overflow-x: auto !important;
  }
}
@media (max-width: 480px) {
  .admin-booking-management :deep(.el-dialog) {
    width: 95% !important;
    border-radius: 16px !important;
  }
  .admin-booking-management :deep(.el-dialog__body) {
    padding: 16px 20px !important;
  }
  .admin-booking-management :deep(.el-dialog__header) {
    padding: 16px 20px 12px !important;
  }
  .admin-booking-management :deep(.el-dialog__footer) {
    padding: 12px 20px !important;
  }
}
</style>