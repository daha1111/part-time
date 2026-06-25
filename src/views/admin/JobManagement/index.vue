<template>
  <div class="admin-job-management">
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
              <path d="M20 4H8C6.9 4 6 4.9 6 6V22C6 23.1 6.9 24 8 24H20C21.1 24 22 23.1 22 22V6C22 4.9 21.1 4 20 4ZM14 18.5L9.5 14H12.5V10H15.5V14H18.5L14 18.5Z" fill="url(#jm-grad)" stroke="none"/>
              <defs><linearGradient id="jm-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff006e"/><stop offset="50%" stop-color="#8338ec"/><stop offset="100%" stop-color="#00f5d4"/></linearGradient></defs>
            </svg>
          </div>
          <div>
            <h2>兼职管理</h2>
            <p class="header-sub">
              <span class="status-dot"></span>
              系统运行中 · 共 {{ jobTotal }} 个兼职岗位
            </p>
          </div>
        </div>
        <div class="header-right">
          <div class="time-display">{{ currentTime }}</div>
        </div>
      </div>
      
      <!-- 搜索和筛选 -->
      <div class="table-card">
      <div class="search-section">
        <el-input
          v-model="searchQuery"
          placeholder="搜索兼职标题"
          :prefix-icon="Search"
          style="width: 300px; margin-right: 10px;"
        />
        <el-select v-model="jobType" placeholder="兼职类型" style="width: 120px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="家教" value="tutor" />
          <el-option label="促销" value="promotion" />
          <el-option label="派单" value="leaflet" />
          <el-option label="餐饮" value="food" />
          <el-option label="其他" value="other" />
        </el-select>
        <el-select v-model="auditStatus" placeholder="审核状态" style="width: 120px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="待审核" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已拒绝" value="rejected" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="margin-right: 10px;"
        />
        <el-button type="primary" @click="searchJobs">搜索</el-button>
      </div>
      
      <!-- 兼职列表 -->
      <el-table :data="jobs" style="width: 100%; margin-top: 20px;">
        <el-table-column prop="title" label="标题" />
        <el-table-column prop="merchantName" label="商家" />
        <el-table-column prop="type" label="类型">
          <template v-slot="scope">
            <el-tag size="mini">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="salary" label="薪资" />
        <el-table-column prop="publishTime" label="发布时间" />
        <el-table-column prop="auditStatus" label="审核状态">
          <template v-slot="scope">
            <el-tag :type="getAuditStatusType(scope.row.auditStatus)">
              {{ getAuditStatusText(scope.row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template v-slot="scope">
            <div class="action-buttons">
              <el-button size="small" @click="viewJobDetail(scope.row)">查看详情</el-button>
              <template v-if="scope.row.auditStatus === 'pending'">
                <el-button size="small" type="primary" @click="approveJob(scope.row)">通过</el-button>
                <el-button size="small" type="danger" @click="rejectJob(scope.row)">拒绝</el-button>
              </template>
              <template v-else>
                <el-button size="small" type="warning" @click="forceOffline(scope.row)">强制下架</el-button>
              </template>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination" style="margin-top: 20px;">
        <el-pagination
          layout="prev, pager, next"
          :total="jobTotal"
          :page-size="10"
          @current-change="handlePageChange"
        />
      </div>
      </div>

      <!-- 兼职详情弹窗 -->
      <el-dialog title="兼职详情" v-model="jobDetailVisible" width="700px">
        <div v-loading="jobDetailLoading">
          <div v-if="jobDetail" class="job-detail-content">
            <div class="detail-section">
              <h4 class="section-title">基本信息</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="label">标题：</span>
                  <span class="value">{{ jobDetail.title }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">分类：</span>
                  <span class="value">{{ jobDetail.categoryName || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">薪资：</span>
                  <span class="value salary">{{ jobDetail.salaryDisplay || jobDetail.salary }}元</span>
                </div>
                <div class="detail-item">
                  <span class="label">工作地点：</span>
                  <span class="value">{{ jobDetail.location || '-' }}</span>
                </div>
                <div class="detail-item full-width">
                  <span class="label">详细地址：</span>
                  <span class="value">{{ jobDetail.address || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">工作时间：</span>
                  <span class="value">{{ jobDetail.workTime || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">招聘人数：</span>
                  <span class="value">{{ jobDetail.recruitCount || 0 }}人</span>
                </div>
                <div class="detail-item">
                  <span class="label">性别要求：</span>
                  <span class="value">{{ getGenderText(jobDetail.genderRequire) }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">学历要求：</span>
                  <span class="value">{{ getEducationText(jobDetail.educationRequire) }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">年龄要求：</span>
                  <span class="value">{{ jobDetail.ageRequire || '-' }}</span>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h4 class="section-title">商家信息</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="label">商家名称：</span>
                  <span class="value">{{ jobDetail.merchantName || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">联系电话：</span>
                  <span class="value">{{ jobDetail.contactPhone || jobDetail.merchantPhone || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">联系人：</span>
                  <span class="value">{{ jobDetail.contactName || '-' }}</span>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h4 class="section-title">兼职描述</h4>
              <div class="detail-text">
                <p><strong>岗位职责：</strong></p>
                <div class="text-content">{{ jobDetail.responsibilities || '暂无描述' }}</div>
                <p><strong>岗位要求：</strong></p>
                <div class="text-content">{{ jobDetail.requirements || '暂无要求' }}</div>
              </div>
            </div>

            <div class="detail-section">
              <h4 class="section-title">数据统计</h4>
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="label">浏览次数：</span>
                  <span class="value">{{ jobDetail.viewCount || 0 }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">申请人数：</span>
                  <span class="value">{{ jobDetail.appliedCount || 0 }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">发布时间：</span>
                  <span class="value">{{ formatTime(jobDetail.publishTime || jobDetail.createdAt) }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">审核状态：</span>
                  <el-tag :type="getAuditStatusType(jobDetail.status)">{{ getStatusText(jobDetail.status) }}</el-tag>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="empty-tip">暂无详情</div>
        </div>
        <template #footer><span class="dialog-footer">
          <el-button @click="jobDetailVisible = false">关闭</el-button>
        </span></template>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import AdminNavbar from '@/components/AdminNavbar.vue'
import { Search } from '@element-plus/icons-vue'
import { adminApi } from '@/api/index.js'

export default {
  name: 'AdminJobManagement',
  components: {
    AdminNavbar
  },
  setup() {
    return { Search }
  },
  data() {
    return {
      searchQuery: '',
      jobType: '',
      auditStatus: '',  // 空字符串表示显示所有状态
      dateRange: [],
      jobs: [],
      jobTotal: 0,
      jobPage: 1,
      jobDetailVisible: false,
      jobDetailLoading: false,
      jobDetail: null,
      currentTime: '',
      timeInterval: null
    }
  },
  mounted() {
    this.fetchJobs()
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
    async fetchJobs() {
      try {
        // 将前端状态映射到后端状态
        // 0=待审核 1=已通过 2=已拒绝 3=已强制下架
        let status = undefined
        if (this.auditStatus === 'pending') status = 0
        else if (this.auditStatus === 'approved') status = 1
        else if (this.auditStatus === 'rejected') status = 2
        else if (this.auditStatus === 'offline') status = 3
        
        const res = await adminApi.getJobs({
          pageNum: this.jobPage,
          pageSize: 10,
          keyword: this.searchQuery,
          status: status,
          category: this.jobType
        })
        
        if (res.code === 200) {
          this.jobs = res.data.list.map(job => ({
            id: job.id,
            title: job.title,
            merchantName: job.merchantName || '-',
            type: job.categoryName || job.category || '-',
            salary: job.salaryDisplay || `${job.salary}元`,
            publishTime: job.publishTime || job.createdAt,
            auditStatus: this.getAuditStatusFromCode(job.status)
          }))
          this.jobTotal = res.data.total
        }
      } catch (error) {
        console.error('获取兼职列表失败:', error)
        this.$message.error('获取兼职列表失败')
      }
    },
    getAuditStatusFromCode(code) {
      switch (code) {
        case 0:
          return 'pending'
        case 1:
          return 'approved'
        case 2:
          return 'rejected'
        case 3:
          return 'offline'
        default:
          return 'pending'
      }
    },
    searchJobs() {
      this.jobPage = 1
      this.fetchJobs()
    },
    handlePageChange(page) {
      this.jobPage = page
      this.fetchJobs()
    },
    getAuditStatusType(status) {
      switch (status) {
        case 'pending':
          return 'warning'
        case 'approved':
          return 'success'
        case 'rejected':
          return 'danger'
        default:
          return ''
      }
    },
    getAuditStatusText(status) {
      switch (status) {
        case 'pending':
          return '待审核'
        case 'approved':
          return '已通过'
        case 'rejected':
          return '已拒绝'
        case 'offline':
          return '已下架'
        default:
          return ''
      }
    },
    async viewJobDetail(job) {
      this.jobDetailVisible = true
      this.jobDetailLoading = true
      this.jobDetail = null
      try {
        const res = await adminApi.getJobDetail(job.id)
        if (res.code === 200) {
          this.jobDetail = res.data
        }
      } catch (error) {
        console.error('获取兼职详情失败:', error)
        this.$message.error('获取兼职详情失败')
      } finally {
        this.jobDetailLoading = false
      }
    },
    getGenderText(gender) {
      if (gender === null || gender === undefined) return '不限'
      switch (gender) {
        case 0: return '不限'
        case 1: return '男'
        case 2: return '女'
        default: return '不限'
      }
    },
    getEducationText(level) {
      if (level === null || level === undefined) return '不限'
      switch (level) {
        case 0: return '不限'
        case 1: return '初中及以下'
        case 2: return '高中/中专'
        case 3: return '大专'
        case 4: return '本科'
        case 5: return '硕士及以上'
        default: return '不限'
      }
    },
    getStatusText(status) {
      switch (status) {
        case 0:
          return '待审核'
        case 1:
          return '已通过'
        case 2:
          return '已拒绝'
        case 3:
          return '已下架'
        default:
          return '未知'
      }
    },
    formatTime(time) {
      if (!time) return '-'
      return new Date(time).toLocaleString('zh-CN')
    },
    async approveJob(job) {
      try {
        await adminApi.updateJobStatus(job.id, 1)  // 1 = 已通过
        job.auditStatus = 'approved'
        this.$message.success('审核通过')
      } catch (error) {
        this.$message.error('审核失败')
      }
    },
    async rejectJob(job) {
      try {
        const { value } = await this.$prompt('请输入拒绝原因（必填）', '拒绝兼职', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputPlaceholder: '请输入拒绝原因',
          inputValidator: (value) => {
            if (!value || value.trim() === '') {
              return '请输入拒绝原因'
            }
            return true
          }
        })
        if (value) {
          await adminApi.updateJobStatusWithReason(job.id, 2, value)  // 2 = 已拒绝
          job.auditStatus = 'rejected'
          this.$message.success('已拒绝该兼职')
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('拒绝失败')
        }
      }
    },
    async forceOffline(job) {
      try {
        await this.$confirm('确定要强制下架这个兼职吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await adminApi.updateJobStatus(job.id, 3)
        this.$message.success('已强制下架')
        this.fetchJobs()
      } catch (error) {
        if (error !== 'cancel') {
          console.error('强制下架失败:', error)
          this.$message.error(error.message || '操作失败，请检查后端服务是否运行')
        }
      }
    }
  }
}
</script>

<style scoped>
.admin-job-management {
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
  .admin-job-management {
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
.admin-job-management :deep(.el-button--primary) {
  background: linear-gradient(135deg, #ff006e, #8338ec) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.2) !important;
  transition: all 0.3s !important;
}
.admin-job-management :deep(.el-button--primary:hover) {
  box-shadow: 0 0 35px rgba(255, 0, 110, 0.4) !important;
  transform: translateY(-2px);
}
.admin-job-management :deep(.el-button--danger) {
  background: linear-gradient(135deg, #ff006e, #dc2626) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.2) !important;
}
.admin-job-management :deep(.el-button--danger:hover) {
  box-shadow: 0 0 35px rgba(255, 0, 110, 0.4) !important;
}
.admin-job-management :deep(.el-button--warning) {
  background: linear-gradient(135deg, #ffbe0b, #ff8c42) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
}
.admin-job-management :deep(.el-button--default) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: rgba(255, 255, 255, 0.6) !important;
  transition: all 0.3s !important;
}
.admin-job-management :deep(.el-button--default:hover) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  color: #fff !important;
}
.admin-job-management :deep(.el-table) {
  background: transparent !important;
  color: #c4b8dc !important;
  border-radius: 12px;
  overflow: visible;
}
.admin-job-management :deep(.el-table th.el-table__cell) {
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
.admin-job-management :deep(.el-table thead) {
  position: relative;
}
.admin-job-management :deep(.el-table thead::after) {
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
.admin-job-management :deep(.el-table td.el-table__cell) {
  background: transparent !important;
  color: #b8acd0 !important;
  border-bottom: none !important;
  font-size: 13px !important;
  padding: 16px 16px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.admin-job-management :deep(.el-table td.el-table__cell:first-child) {
  padding-left: 20px !important;
}
.admin-job-management :deep(.el-table .el-table__body) {
  border-collapse: separate;
  border-spacing: 0 8px;
}
.admin-job-management :deep(.el-table .el-table__body tr.el-table__row) {
  background: transparent;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.02);
}
.admin-job-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell) {
  background: transparent !important;
}
.admin-job-management :deep(.el-table .el-table__body tr.el-table__row:hover) {
  transform: translateY(-2px);
  box-shadow:
    0 4px 20px rgba(131, 56, 236, 0.10),
    0 0 40px rgba(131, 56, 236, 0.04),
    0 0 0 1px rgba(131, 56, 236, 0.08);
}
.admin-job-management :deep(.el-table .el-table__body tr.el-table__row:hover td.el-table__cell) {
  background: rgba(131, 56, 236, 0.03) !important;
  cursor: pointer;
}
.admin-job-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell:first-child) {
  border-radius: 10px 0 0 10px;
}
.admin-job-management :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell:last-child) {
  border-radius: 0 10px 10px 0;
}
.admin-job-management :deep(.el-table .el-table__body tr.el-table__row--striped td) {
  background: transparent !important;
}
.admin-job-management :deep(.el-table::before) {
  background: transparent !important;
}
.admin-job-management :deep(.el-table__empty-text) {
  color: #5c4f7a !important;
}
.admin-job-management :deep(.el-table__body-wrapper) {
  scrollbar-width: thin;
  scrollbar-color: rgba(131, 56, 236, 0.15) transparent;
  margin-top: 0;
}
.admin-job-management :deep(.el-table__body-wrapper::-webkit-scrollbar) {
  width: 4px;
  height: 4px;
}
.admin-job-management :deep(.el-table__body-wrapper::-webkit-scrollbar-track) {
  background: transparent;
}
.admin-job-management :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(131, 56, 236, 0.2);
  border-radius: 4px;
}
.admin-job-management :deep(.el-tag) {
  border-radius: 8px !important;
  border: 1px solid rgba(255, 255, 255, 0.06) !important;
  background: rgba(255, 255, 255, 0.04) !important;
  color: rgba(255, 255, 255, 0.6) !important;
  font-weight: 500 !important;
}
.admin-job-management :deep(.el-tag--warning) {
  background: rgba(255, 190, 11, 0.08) !important;
  color: #ffbe0b !important;
  border-color: rgba(255, 190, 11, 0.2) !important;
  box-shadow: 0 0 12px rgba(255, 190, 11, 0.08);
}
.admin-job-management :deep(.el-tag--success) {
  background: rgba(0, 245, 212, 0.08) !important;
  color: #00f5d4 !important;
  border-color: rgba(0, 245, 212, 0.2) !important;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.08);
}
.admin-job-management :deep(.el-tag--danger) {
  background: rgba(255, 0, 110, 0.08) !important;
  color: #ff006e !important;
  border-color: rgba(255, 0, 110, 0.2) !important;
  box-shadow: 0 0 12px rgba(255, 0, 110, 0.08);
}
.admin-job-management :deep(.el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-job-management :deep(.el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: #fff !important;
}
.admin-job-management :deep(.el-input__inner:focus) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.08) !important;
}
.admin-job-management :deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-job-management :deep(.el-select .el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-job-management :deep(.el-select .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}
.admin-job-management :deep(.el-date-editor .el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-job-management :deep(.el-date-editor .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: #fff !important;
}
.admin-job-management :deep(.el-date-editor .el-input__inner:focus) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.08) !important;
}
.admin-job-management :deep(.el-date-editor--daterange) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
}
.admin-job-management :deep(.el-date-editor--daterange .el-range-input) {
  background: transparent !important;
  color: #fff !important;
  font-size: 13px !important;
}
.admin-job-management :deep(.el-date-editor--daterange .el-range-input::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-job-management :deep(.el-date-editor--daterange .el-range-separator) {
  color: rgba(255, 255, 255, 0.2) !important;
  line-height: 28px !important;
}
.admin-job-management :deep(.el-date-editor--daterange .el-range__icon) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-job-management :deep(.el-date-editor .el-input__prefix),
.admin-job-management :deep(.el-date-editor .el-input__suffix) {
  color: #5c4f7a !important;
}
.admin-job-management :deep(.el-dialog) {
  background: rgba(15, 15, 25, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  border-radius: 16px !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5) !important;
}
.admin-job-management :deep(.el-dialog__title) {
  color: #fff !important;
}
.admin-job-management :deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-job-management :deep(.el-dialog__body) {
  color: rgba(255, 255, 255, 0.7) !important;
}
.admin-job-management :deep(.el-dialog__footer) {
  border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-job-management :deep(.el-pagination) {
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
.admin-job-management :deep(.el-pagination button,
.admin-job-management :deep(.el-pager li)) {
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
.admin-job-management :deep(.el-pager li:hover) {
  color: rgba(255, 255, 255, 0.7) !important;
  background: rgba(30, 20, 50, 0.4) !important;
}
.admin-job-management :deep(.el-pager li.active) {
  color: #00f5d4 !important;
  font-weight: 600 !important;
  background: rgba(0, 245, 212, 0.04) !important;
  box-shadow: 0 0 14px rgba(0, 245, 212, 0.12), 0 0 30px rgba(0, 245, 212, 0.04) !important;
  text-shadow: 0 0 10px rgba(0, 245, 212, 0.3) !important;
}
.admin-job-management :deep(.el-pagination .el-input__inner) {
  background: rgba(5, 3, 12, 0.5) !important;
  border: 1px solid rgba(40, 25, 65, 0.3) !important;
  color: rgba(255, 255, 255, 0.6) !important;
  height: 26px !important;
  border-radius: 6px !important;
}
.admin-job-management :deep(.el-pagination .el-input__inner:focus) {
  border-color: rgba(0, 245, 212, 0.3) !important;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.06) !important;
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

.detail-item.full-width {
  grid-column: 1 / -1;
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

.detail-item .value.salary {
  color: #ff006e;
  font-weight: bold;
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

/* ========== 响应式 ========== */
@media (min-width: 1920px) {
  .content { padding: 24px 60px; }
}
@media (max-width: 1024px) {
  .search-section .el-input,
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
  .search-section .el-input,
  .search-section .el-select,
  .search-section .el-date-picker,
  .search-section .el-autocomplete {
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
  .admin-job-management :deep(.el-table) {
    overflow-x: auto !important;
  }
}
@media (max-width: 480px) {
  .admin-job-management :deep(.el-dialog) {
    width: 95% !important;
    border-radius: 16px !important;
  }
  .admin-job-management :deep(.el-dialog__body) {
    padding: 16px 20px !important;
  }
}
</style>