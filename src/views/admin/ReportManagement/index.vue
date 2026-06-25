<template>
  <div class="admin-report-management">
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
              <path d="M14 2L4 6V14C4 19.5 8.2 24.7 14 26C19.8 24.7 24 19.5 24 14V6L14 2ZM14 23.6C9.5 22.5 6 18.2 6 14.2V8.2L14 5.2V23.6ZM13 12H15V16H13V12ZM13 8H15V10H13V8Z" fill="url(#rm-grad)" stroke="none"/>
              <defs><linearGradient id="rm-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff006e"/><stop offset="50%" stop-color="#ff8c42"/><stop offset="100%" stop-color="#ffbe0b"/></linearGradient></defs>
            </svg>
          </div>
          <div>
            <h2>举报管理</h2>
            <p class="header-sub">
              <span class="status-dot"></span>
              系统运行中 · 共 {{ reportTotal }} 条举报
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
        <el-autocomplete
          v-model="searchQuery"
          :fetch-suggestions="querySearchAsync"
          placeholder="搜索活动名称或相关账号"
          :prefix-icon="Search"
          style="width: 300px; margin-right: 10px;"
          @select="handleActivitySelect"
        />
        <el-select v-model="reportType" placeholder="举报类型" style="width: 120px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="学生举报" value="student" />
          <el-option label="商家举报" value="merchant" />
        </el-select>
        <el-select v-model="reportStatus" placeholder="处理状态" style="width: 120px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="待处理" value="pending" />
          <el-option label="已处理" value="processed" />
          <el-option label="已忽略" value="ignored" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="margin-right: 10px;"
        />
        <el-button type="primary" @click="searchReports">搜索</el-button>
      </div>

      <!-- 举报列表 -->
      <el-table :data="reports" style="width: 100%; margin-top: 20px;">
        <el-table-column prop="reporterName" label="举报人" />
        <el-table-column prop="reporterType" label="举报人类型">
          <template v-slot="scope">
            <el-tag :type="scope.row.reporterType === 'student' ? 'info' : 'warning'" size="mini">
              {{ scope.row.reporterType === 'student' ? '学生' : scope.row.reporterType === 'merchant' ? '商家' : scope.row.reporterType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reportedAccount" label="被举报账号" />
        <el-table-column prop="reportContent" label="举报内容" show-overflow-tooltip />
        <el-table-column prop="reportTime" label="举报时间" />
        <el-table-column prop="status" label="处理状态">
          <template v-slot="scope">
            <el-tag :type="getReportStatusType(scope.row.status)">
              {{ getReportStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template v-slot="scope">
            <div class="action-buttons">
              <el-button size="small" @click="viewReportDetail(scope.row)">查看详情</el-button>
              <template v-if="scope.row.status === 'pending'">
                <el-button size="small" type="primary" @click="processReport(scope.row)">已处理</el-button>
                <el-button size="small" type="warning" @click="ignoreReport(scope.row)">忽略</el-button>
              </template>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination" style="margin-top: 20px;">
        <el-pagination
          layout="prev, pager, next"
          :total="reportTotal"
          :page-size="10"
          @current-change="handlePageChange"
        />
      </div>
      </div>
    </div>

    <!-- 举报详情弹窗 -->
    <el-dialog title="举报详情" v-model="detailDialogVisible" width="700px">
      <div v-if="currentReport" class="job-detail-content">
        <div class="detail-section">
          <h4 class="section-title">举报信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="label">举报人：</span>
              <span class="value">{{ currentReport.reporterName }}</span>
            </div>
            <div class="detail-item">
              <span class="label">举报人类型：</span>
              <span class="value">
                <el-tag :type="currentReport.reporterType === 'student' ? 'info' : 'warning'" size="small">
                  {{ currentReport.reporterType === 'student' ? '学生' : currentReport.reporterType === 'merchant' ? '商家' : currentReport.reporterType }}
                </el-tag>
              </span>
            </div>
            <div class="detail-item">
              <span class="label">举报人电话：</span>
              <span class="value">{{ currentReport.reporterPhone || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="label">举报时间：</span>
              <span class="value">{{ formatDateTime(currentReport.reportTime) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">被举报方：</span>
              <span class="value">{{ currentReport.reportedAccount }}</span>
            </div>
            <div class="detail-item">
              <span class="label">被举报类型：</span>
              <span class="value">
                <el-tag size="small">{{ currentReport.reportedType === 'job' ? '兼职岗位' : currentReport.reportedType === 'student' ? '学生' : currentReport.reportedType === 'merchant' ? '商家' : currentReport.reportedType }}</el-tag>
              </span>
            </div>
            <div class="detail-item">
              <span class="label">举报类型：</span>
              <span class="value">{{ currentReport.reportType || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="label">处理状态：</span>
              <span class="value">
                <el-tag :type="getReportStatusType(currentReport.status)">{{ getReportStatusText(currentReport.status) }}</el-tag>
              </span>
            </div>
          </div>
          <div class="detail-text" style="margin-top: 16px;">
            <p><strong>举报内容：</strong></p>
            <div class="text-content">{{ currentReport.reportContent || '-' }}</div>
          </div>
        </div>

        <div v-if="currentReport.evidence || currentReport.handleRemark || currentReport.handleTime" class="detail-section">
          <h4 class="section-title">处理详情</h4>
          <div class="detail-grid">
            <div v-if="currentReport.evidence" class="detail-item">
              <span class="label">证据截图：</span>
              <span class="value">
                <a v-if="currentReport.evidence" :href="currentReport.evidence" target="_blank">{{ currentReport.evidence }}</a>
                <template v-else>-</template>
              </span>
            </div>
            <div v-if="currentReport.handleTime" class="detail-item">
              <span class="label">处理时间：</span>
              <span class="value">{{ formatDateTime(currentReport.handleTime) }}</span>
            </div>
          </div>
          <div v-if="currentReport.handleRemark" class="detail-text" style="margin-top: 16px;">
            <p><strong>处理备注：</strong></p>
            <div class="text-content">{{ currentReport.handleRemark }}</div>
          </div>
        </div>
      </div>
      <div v-else class="empty-tip">暂无详情</div>
      <template #footer><div class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <template v-if="currentReport && currentReport.status === 'pending'">
          <el-button type="warning" @click="detailDialogVisible = false; ignoreReport(currentReport)">忽略</el-button>
          <el-button type="primary" @click="detailDialogVisible = false; processReport(currentReport)">标记已处理</el-button>
        </template>
      </div></template>
    </el-dialog>
  </div>
</template>

<script>
import AdminNavbar from '@/components/AdminNavbar.vue'
import { adminApi, jobApi } from '@/api/index.js'
import { mapGetters } from 'vuex'

export default {
  name: 'AdminReportManagement',
  components: {
    AdminNavbar
  },
  data() {
    return {
      searchQuery: '',
      reportType: '',
      reportStatus: '',
      dateRange: [],
      reports: [],
      reportTotal: 0,
      reportPage: 1,
      detailDialogVisible: false,
      currentReport: null,
      allJobTitles: [],
      currentTime: '',
      timeInterval: null
    }
  },
  computed: {
    ...mapGetters('user', ['userInfo'])
  },
  mounted() {
    this.fetchReports()
    this.loadAllJobTitles()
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
    async loadAllJobTitles() {
      try {
        const res = await jobApi.getJobList({ pageNum: 1, pageSize: 200 })
        const jobs = res.data?.list || res.data?.records || res.data || []
        this.allJobTitles = jobs.map(job => job.title)
      } catch (error) {
        console.error('加载活动名称失败:', error)
      }
    },
    querySearchAsync(queryString, cb) {
      if (!queryString.trim()) {
        cb([])
        return
      }
      const keyword = queryString.toLowerCase()
      const results = this.allJobTitles
        .filter(title => title.toLowerCase().includes(keyword))
        .map(title => ({ value: title }))
      cb(results)
    },
    handleActivitySelect(item) {
      this.searchQuery = item.value
    },
    async fetchReports() {
      try {
        // 将前端状态映射到后端状态
        let status = undefined
        if (this.reportStatus === 'pending') status = 0
        else if (this.reportStatus === 'processed') status = 1
        else if (this.reportStatus === 'ignored') status = 2
        
        const res = await adminApi.getReports({
          pageNum: this.reportPage,
          pageSize: 10,
          keyword: this.searchQuery,
          reporterType: this.reportType,
          status: status
        })
        
        if (res.code === 200 && res.data) {
          const list = res.data.records || res.data.list || []
          this.reports = list.map(report => ({
            id: report.id,
            reporterName: report.reporterName || ('用户#' + report.reporterId) || '-',
            reporterType: report.reporterType,
            reporterPhone: report.reporterPhone || '',
            reportedAccount: report.reportedUserName || report.reportedUserId || '-',
            reportedType: report.reportedType || '',
            reportedUserPhone: report.reportedUserPhone || '',
            reportContent: report.content,
            reportTime: report.createdAt,
            status: this.getReportStatus(report.status),
            reportType: report.reportType,
            evidence: report.evidence,
            handleRemark: report.handleRemark,
            handleTime: report.handleTime,
            handleUserId: report.handleUserId
          }))
          this.reportTotal = res.data.total || list.length
        } else {
          this.reports = []
          this.reportTotal = 0
        }
      } catch (error) {
        console.error('获取举报列表失败:', error)
        // 如果API不可用，显示空状态
        this.reports = []
        this.reportTotal = 0
      }
    },
    getReportStatus(code) {
      switch (code) {
        case 0:
          return 'pending'
        case 1:
          return 'processed'
        case 2:
          return 'ignored'
        default:
          return 'pending'
      }
    },
    searchReports() {
      this.reportPage = 1
      this.fetchReports()
    },
    handlePageChange(page) {
      this.reportPage = page
      this.fetchReports()
    },
    getReportStatusType(status) {
      switch (status) {
        case 'pending':
          return 'warning'
        case 'processed':
          return 'success'
        case 'ignored':
          return 'info'
        default:
          return ''
      }
    },
    getReportStatusText(status) {
      switch (status) {
        case 'pending':
          return '待处理'
        case 'processed':
          return '已处理'
        case 'ignored':
          return '已忽略'
        default:
          return ''
      }
    },
    viewReportDetail(report) {
      this.currentReport = { ...report }
      this.detailDialogVisible = true
    },
    async processReport(report) {
      let remark = ''
      try {
        const { value } = await this.$prompt('请输入处理备注（可选）', '处理举报', {
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        })
        remark = value || ''
      } catch {
        // 用户取消
        return
      }

      try {
        const adminUserId = this.userInfo?.id
        await adminApi.updateReportStatus(report.id, 1, remark, adminUserId)
        report.status = 'processed'
        report.handleRemark = remark
        report.handleTime = new Date().toISOString()
        if (this.currentReport) {
          this.currentReport.status = 'processed'
        }
        this.$message.success('已标记为已处理')
      } catch (error) {
        this.$message.error(error.message || '处理失败，请检查后端是否运行')
      }
    },
    async ignoreReport(report) {
      let remark = ''
      try {
        const { value } = await this.$prompt('请输入忽略原因（可选）', '忽略举报', {
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        })
        remark = value || ''
      } catch {
        // 用户取消
        return
      }

      try {
        const adminUserId = this.userInfo?.id
        await adminApi.updateReportStatus(report.id, 2, remark, adminUserId)
        report.status = 'ignored'
        report.handleRemark = remark
        report.handleTime = new Date().toISOString()
        if (this.currentReport) {
          this.currentReport.status = 'ignored'
        }
        this.$message.success('已忽略举报')
      } catch (error) {
        this.$message.error(error.message || '操作失败，请检查后端是否运行')
      }
    },
    formatDateTime(dateStr) {
      if (!dateStr) return '-'
      try {
        const d = new Date(dateStr)
        if (isNaN(d.getTime())) return dateStr
        const pad = (n) => String(n).padStart(2, '0')
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
      } catch {
        return dateStr
      }
    }
  }
}
</script>

<style scoped>
.admin-report-management {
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
  .admin-report-management {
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
.admin-report-management :deep(.el-button--primary) {
  background: linear-gradient(135deg, #ff006e, #8338ec) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.2) !important;
  transition: all 0.3s !important;
}
.admin-report-management :deep(.el-button--primary:hover) {
  box-shadow: 0 0 35px rgba(255, 0, 110, 0.4) !important;
  transform: translateY(-2px);
}
.admin-report-management :deep(.el-button--warning) {
  background: linear-gradient(135deg, #ffbe0b, #ff8c42) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
}
.admin-report-management :deep(.el-button--default) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: rgba(255, 255, 255, 0.6) !important;
  transition: all 0.3s !important;
}
.admin-report-management :deep(.el-button--default:hover) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  color: #fff !important;
}
.admin-report-management :deep(.el-table) {
  background: transparent !important;
  color: #c4b8dc !important;
  border-radius: 12px;
  overflow: visible;
}
.admin-report-management :deep(.el-table th.el-table__cell) {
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
.admin-report-management :deep(.el-table thead) {
  position: relative;
}
.admin-report-management :deep(.el-table thead::after) {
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
.admin-report-management :deep(.el-table td.el-table__cell) {
  background: transparent !important;
  color: #b8acd0 !important;
  border-bottom: none !important;
  font-size: 13px !important;
  padding: 16px 16px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.admin-report-management :deep(.el-table td.el-table__cell:first-child) {
  padding-left: 20px !important;
}
.admin-report-management :deep(.el-table .el-table__body) {
  border-collapse: separate;
  border-spacing: 0 8px;
}
.admin-report-management :deep(.el-table .el-table__body tr.el-table__row) {
  background: transparent;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.02);
}
.admin-report-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell) {
  background: transparent !important;
}
.admin-report-management :deep(.el-table .el-table__body tr.el-table__row:hover) {
  transform: translateY(-2px);
  box-shadow:
    0 4px 20px rgba(131, 56, 236, 0.10),
    0 0 40px rgba(131, 56, 236, 0.04),
    0 0 0 1px rgba(131, 56, 236, 0.08);
}
.admin-report-management :deep(.el-table .el-table__body tr.el-table__row:hover td.el-table__cell) {
  background: rgba(131, 56, 236, 0.03) !important;
  cursor: pointer;
}
.admin-report-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell:first-child) {
  border-radius: 10px 0 0 10px;
}
.admin-report-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell:last-child) {
  border-radius: 0 10px 10px 0;
}
.admin-report-management :deep(.el-table .el-table__body tr.el-table__row--striped td) {
  background: transparent !important;
}
.admin-report-management :deep(.el-table::before) {
  background: transparent !important;
}
.admin-report-management :deep(.el-table__empty-text) {
  color: #5c4f7a !important;
}
.admin-report-management :deep(.el-table__body-wrapper) {
  scrollbar-width: thin;
  scrollbar-color: rgba(131, 56, 236, 0.15) transparent;
  margin-top: 0;
}
.admin-report-management :deep(.el-table__body-wrapper::-webkit-scrollbar) {
  width: 4px;
  height: 4px;
}
.admin-report-management :deep(.el-table__body-wrapper::-webkit-scrollbar-track) {
  background: transparent;
}
.admin-report-management :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(131, 56, 236, 0.2);
  border-radius: 4px;
}
.admin-report-management :deep(.el-tag) {
  border-radius: 8px !important;
  font-weight: 500 !important;
}
.admin-report-management :deep(.el-tag--info) {
  background: rgba(255, 255, 255, 0.04) !important;
  color: rgba(255, 255, 255, 0.5) !important;
  border: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-report-management :deep(.el-tag--warning) {
  background: rgba(255, 190, 11, 0.08) !important;
  color: #ffbe0b !important;
  border: 1px solid rgba(255, 190, 11, 0.2) !important;
  box-shadow: 0 0 12px rgba(255, 190, 11, 0.08);
}
.admin-report-management :deep(.el-tag--success) {
  background: rgba(0, 245, 212, 0.08) !important;
  color: #00f5d4 !important;
  border: 1px solid rgba(0, 245, 212, 0.2) !important;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.08);
}
.admin-report-management :deep(.el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-report-management :deep(.el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: #fff !important;
}
.admin-report-management :deep(.el-input__inner:focus) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.08) !important;
}
.admin-report-management :deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-report-management :deep(.el-select .el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-report-management :deep(.el-select .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}
.admin-report-management :deep(.el-date-editor .el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-report-management :deep(.el-date-editor .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: #fff !important;
}
.admin-report-management :deep(.el-date-editor .el-input__inner:focus) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.08) !important;
}
.admin-report-management :deep(.el-date-editor--daterange) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
}
.admin-report-management :deep(.el-date-editor--daterange .el-range-input) {
  background: transparent !important;
  color: #fff !important;
  font-size: 13px !important;
}
.admin-report-management :deep(.el-date-editor--daterange .el-range-input::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-report-management :deep(.el-date-editor--daterange .el-range-separator) {
  color: rgba(255, 255, 255, 0.2) !important;
  line-height: 28px !important;
}
.admin-report-management :deep(.el-date-editor--daterange .el-range__icon) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-report-management :deep(.el-date-editor .el-input__prefix),
.admin-report-management :deep(.el-date-editor .el-input__suffix) {
  color: #5c4f7a !important;
}
.admin-report-management :deep(.el-dialog) {
  background: rgba(15, 15, 25, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  border-radius: 16px !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5) !important;
}
.admin-report-management :deep(.el-dialog__title) {
  color: #fff !important;
}
.admin-report-management :deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-report-management :deep(.el-dialog__body) {
  color: rgba(255, 255, 255, 0.7) !important;
}
.admin-report-management :deep(.el-dialog__footer) {
  border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
}

/* ========== 详情弹窗样式 ========== */
.job-detail-content {
  max-height: 60vh;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 20px;
}
.detail-section:last-child {
  margin-bottom: 0;
}

.section-title {
  margin: 0 0 12px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 16px;
  color: #fff;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.detail-item {
  display: flex;
  align-items: flex-start;
}

.detail-item .label {
  color: rgba(255, 255, 255, 0.5);
  min-width: 80px;
  flex-shrink: 0;
}

.detail-item .value {
  color: rgba(255, 255, 255, 0.8);
  word-break: break-word;
}

.detail-text {
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.8;
}

.detail-text p {
  margin: 0 0 8px 0;
}

.text-content {
  padding: 10px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 6px;
  white-space: pre-wrap;
  margin-bottom: 16px;
  border: 1px solid rgba(255, 255, 255, 0.04);
}

.empty-tip {
  text-align: center;
  color: rgba(255, 255, 255, 0.4);
  padding: 40px 0;
}

.admin-report-management :deep(.el-pagination) {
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
.admin-report-management :deep(.el-pagination button,
.admin-report-management :deep(.el-pager li)) {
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
.admin-report-management :deep(.el-pager li:hover) {
  color: rgba(255, 255, 255, 0.7) !important;
  background: rgba(30, 20, 50, 0.4) !important;
}
.admin-report-management :deep(.el-pager li.active) {
  color: #00f5d4 !important;
  font-weight: 600 !important;
  background: rgba(0, 245, 212, 0.04) !important;
  box-shadow: 0 0 14px rgba(0, 245, 212, 0.12), 0 0 30px rgba(0, 245, 212, 0.04) !important;
  text-shadow: 0 0 10px rgba(0, 245, 212, 0.3) !important;
}
.admin-report-management :deep(.el-pagination .el-input__inner) {
  background: rgba(5, 3, 12, 0.5) !important;
  border: 1px solid rgba(40, 25, 65, 0.3) !important;
  color: rgba(255, 255, 255, 0.6) !important;
  height: 26px !important;
  border-radius: 6px !important;
}
.admin-report-management :deep(.el-pagination .el-input__inner:focus) {
  border-color: rgba(0, 245, 212, 0.3) !important;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.06) !important;
}

/* ========== 响应式 ========== */
@media (min-width: 1920px) {
  .content { padding: 24px 60px; }
}
@media (max-width: 1024px) {
  .search-section .el-autocomplete {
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
  .search-section .el-autocomplete,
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
  .admin-report-management :deep(.el-table) {
    overflow-x: auto !important;
  }
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 480px) {
  .admin-report-management :deep(.el-dialog) {
    width: 95% !important;
    border-radius: 16px !important;
  }
  .admin-report-management :deep(.el-dialog__body) {
    padding: 16px 20px !important;
  }
  .admin-report-management :deep(.el-dialog__header) {
    padding: 16px 20px 12px !important;
  }
  .admin-report-management :deep(.el-dialog__footer) {
    padding: 12px 20px !important;
  }
}
</style>