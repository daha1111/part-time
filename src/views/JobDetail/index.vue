<template>
  <div class="job-detail">
    <AppNavbar />
    
    <div class="detail-container">
      <div class="detail-content">
        <div class="detail-main">
          <div v-loading="loading" class="detail-card">
            <div v-if="jobDetail">
              <div class="detail-header">
                <h1 class="job-title">{{ jobDetail.title }}</h1>
                <div class="job-tags">
                  <el-tag type="primary">{{ jobDetail.categoryName || jobDetail.type || '兼职' }}</el-tag>
                  <el-tag v-if="jobDetail.isHot" type="danger">热门</el-tag>
                  <el-tag v-if="hasApplied" type="success">已投递</el-tag>
                </div>
              </div>
              
              <div class="job-salary">
                <span class="salary-label">薪资待遇：</span>
                <span class="salary-value">{{ jobDetail.salaryDisplayText }}</span>
              </div>
              
              <div class="detail-section">
                <h3>基本信息</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <i class="el-icon-location-outline"></i>
                    <div>
                      <div class="info-label">工作地点</div>
                      <div class="info-value">{{ jobDetail.address || jobDetail.location }}</div>
                    </div>
                  </div>
                  
                  <div class="info-item">
                    <i class="el-icon-time"></i>
                    <div>
                      <div class="info-label">工作时间</div>
                      <div class="info-value">{{ jobDetail.workTime }}</div>
                    </div>
                  </div>
                  
                  <div class="info-item">
                    <i class="el-icon-user"></i>
                    <div>
                      <div class="info-label">剩余名额</div>
                      <div class="info-value">{{ jobDetail.remaining }}/{{ jobDetail.total }}</div>
                    </div>
                  </div>
                  
                  <div class="info-item">
                    <i class="el-icon-date"></i>
                    <div>
                      <div class="info-label">发布时间</div>
                      <div class="info-value">{{ formatDateTime(jobDetail.publishTime || jobDetail.createdAt) }}</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="detail-section">
                <h3>兼职要求</h3>
                <p class="section-content">{{ jobDetail.requirements }}</p>
              </div>
              
              <div class="detail-section">
                <h3>岗位职责</h3>
                <p class="section-content">{{ jobDetail.responsibilities }}</p>
              </div>
              
              <div class="detail-section">
                <h3>发布者信息</h3>
                <div class="publisher-info">
                  <div class="publisher-item">
                    <span class="publisher-label">发布者：</span>
                    <span class="publisher-value">{{ jobDetail.companyName || jobDetail.merchantName || jobDetail.publisher || '平台商家' }}</span>
                  </div>
                  <div class="publisher-item">
                    <span class="publisher-label">联系电话：</span>
                    <span class="publisher-value">{{ jobDetail.contactPhone || jobDetail.publisherPhone || '-' }}</span>
                  </div>
                </div>
              </div>
              
              <div class="detail-actions">
                <el-button size="large" @click="goBack">返回</el-button>
                <el-button
                  type="danger"
                  size="large"
                  plain
                  @click="openReportDialog"
                >
                  举报该兼职
                </el-button>
                <el-button
                  type="primary"
                  size="large"
                  :disabled="jobDetail.remaining <= 0 || hasApplied"
                  @click="handleBookJob"
                >
                  {{ hasApplied ? '您已投递过该岗位' : (jobDetail.remaining > 0 ? '立即申请' : '名额已满') }}
                </el-button>
              </div>
            </div>
            
            <div v-else-if="!loading" class="empty-state">
              <i class="el-icon-warning"></i>
              <p>兼职信息不存在</p>
              <el-button type="primary" @click="goBack">返回</el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <Footer />
    
    <!-- 举报弹窗 -->
    <el-dialog title="举报兼职" v-model="reportDialogVisible" width="500px">
      <el-form :model="reportForm" :rules="reportRules" ref="reportForm" label-width="100px">
        <el-form-item label="兼职标题">
          <div>{{ jobDetail?.title || '-' }}</div>
        </el-form-item>
        <el-form-item label="举报原因" prop="reason">
          <el-select v-model="reportForm.reason" placeholder="请选择举报原因" style="width: 100%;">
            <el-option label="虚假信息" value="虚假信息" />
            <el-option label="涉及诈骗" value="涉及诈骗" />
            <el-option label="色情内容" value="色情内容" />
            <el-option label="违法内容" value="违法内容" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="详细描述" prop="description">
          <el-input
            type="textarea"
            v-model="reportForm.description"
            placeholder="请详细描述举报原因和证据（必填）"
            :rows="4"
          />
        </el-form-item>
        <el-form-item label="证据截图">
          <el-input
            type="textarea"
            v-model="reportForm.evidence"
            placeholder="如有证据截图链接，请粘贴在此（选填）"
            :rows="2"
          />
        </el-form-item>
      </el-form>
      <template #footer><div class="dialog-footer">
        <el-button @click="reportDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReport" :loading="reportLoading">提交举报</el-button>
      </div></template>
    </el-dialog>
  </div>
</template>

<script>
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import { jobApi, bookingApi, reportApi } from '@/api'
import { mapGetters } from 'vuex'

export default {
  name: 'JobDetail',
  components: {
    AppNavbar: Navbar,
    Footer
  },
  data() {
    return {
      jobDetail: null,
      loading: false,
      hasApplied: false,
      appliedJobIds: [],
      // 举报相关
      reportDialogVisible: false,
      reportLoading: false,
      reportForm: {
        reason: '',
        description: '',
        evidence: ''
      },
      reportRules: {
        reason: [{ required: true, message: '请选择举报原因', trigger: 'change' }],
        description: [{ required: true, message: '请详细描述举报原因', trigger: 'blur' }]
      }
    }
  },
  computed: {
    ...mapGetters('user', ['isLogin'])
  },
  created() {
    this.loadJobDetail()
    if (this.isLogin) {
      this.loadMyApplications()
    }
  },
  methods: {
    getCurrentJobId() {
      return this.$route.params.id || this.$route.query.id || sessionStorage.getItem('currentJobId')
    },

    normalizeJob(job) {
      const salaryTypeMap = {
        1: '/小时',
        2: '/天',
        3: '/月',
        4: '/次',
        hour: '/小时',
        day: '/天',
        month: '/月',
        task: '/次'
      }
      const recruitCount = job.recruitCount || 1
      const appliedCount = job.appliedCount || job.applyCount || 0
      const salaryUnit = salaryTypeMap[job.salaryType] || '/天'
      const remaining = job.remainingCount !== undefined
        ? Math.max(0, job.remainingCount)
        : Math.max(0, recruitCount - appliedCount)

      return {
        ...job,
        total: recruitCount,
        remaining,
        salaryDisplayText: job.salaryDisplay || `${job.salary || 0}${salaryUnit}`
      }
    },

    formatDateTime(value) {
      if (!value) return '-'
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return value
      return date.toLocaleString()
    },

    async loadJobDetail() {
      this.loading = true
      
      try {
          const jobId = this.getCurrentJobId()
          if (!jobId) {
            this.jobDetail = null
            return
          }
          sessionStorage.setItem('currentJobId', String(jobId))
          const res = await jobApi.getJobDetail(jobId)
          const job = res.data
          this.jobDetail = this.normalizeJob(job)
          // 检查当前岗位是否已投递
          this.checkIfApplied()
        } catch (error) {
          this.$message.error(error.message || '获取兼职详情失败')
        } finally {
          this.loading = false
        }
    },
    
    async loadMyApplications() {
      try {
        const res = await bookingApi.getBookingList({ pageNum: 1, pageSize: 100 })
        if (res.data) {
          const list = res.data.records || res.data.list || res.data
          if (Array.isArray(list)) {
            // 排除已取消(status=4)的申请，学生取消后可重新报名
            this.appliedJobIds = list
              .filter(item => item.status !== 4)
              .map(item => item.jobId)
            this.checkIfApplied()
          }
        }
      } catch (error) {
        console.error('获取投递记录失败', error)
      }
    },
    
    checkIfApplied() {
      if (this.jobDetail && this.appliedJobIds.length > 0) {
        this.hasApplied = this.appliedJobIds.includes(this.jobDetail.id)
      }
    },
    
    handleBookJob() {
      if (!this.isLogin) {
        this.$message.warning('请先登录')
        this.$router.push({
          path: '/login',
          query: { redirect: this.$route.fullPath }
        })
        return
      }
      
      if (this.hasApplied) {
        this.$message.warning('您已经投递过该岗位了')
        return
      }
      
      const jobId = this.getCurrentJobId()
      this.$router.push(`/book-job/${jobId}`)
    },
    
    goBack() {
      this.$router.go(-1)
    },
    openReportDialog() {
      if (!this.isLogin) {
        this.$message.warning('请先登录')
        this.$router.push({
          path: '/login',
          query: { redirect: this.$route.fullPath }
        })
        return
      }
      this.reportForm = {
        reason: '',
        description: '',
        evidence: ''
      }
      this.$nextTick(() => {
        this.$refs.reportForm?.clearValidate()
      })
      this.reportDialogVisible = true
    },
    submitReport() {
      this.$refs.reportForm.validate(async (valid) => {
        if (!valid) return

        this.reportLoading = true
        try {
          await reportApi.submitReport({
            reporterId: this.$store.getters['user/userInfo']?.id,
            reporterType: this.$store.getters['user/userInfo']?.userType || 'student',
            targetType: 'job',
            targetId: this.jobDetail.id,
            reason: this.reportForm.reason,
            description: this.reportForm.description,
            evidence: this.reportForm.evidence
          })
          this.$message.success('举报成功，我们会尽快处理')
          this.reportDialogVisible = false
        } catch (error) {
          this.$message.error(error.message || '提交举报失败')
        } finally {
          this.reportLoading = false
        }
      })
    }
  }
}
</script>

<style scoped>
.job-detail {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8faf8;
}

.detail-container {
  flex: 1;
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
}

.detail-content {
  margin-top: 20px;
}

.detail-main {
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  border: 2px solid #f1f5f9;
}

.detail-card {
  padding: 30px;
}

.detail-header {
  margin-bottom: 28px;
  padding-bottom: 18px;
  border-bottom: 1px solid #f1f5f9;
}

.job-title {
  font-size: 26px;
  color: #1e293b;
  margin: 0 0 14px 0;
  line-height: 1.4;
  font-weight: 700;
}

.job-tags {
  display: flex;
  gap: 8px;
}

.job-salary {
  background: linear-gradient(135deg, #67d2b5 0%, #34d399 100%);
  color: #fff;
  padding: 20px 24px;
  border-radius: 14px;
  margin-bottom: 28px;
  font-size: 17px;
  font-weight: 500;
}

.salary-label {
  font-weight: normal;
}

.salary-value {
  font-size: 26px;
  font-weight: bold;
  margin-left: 10px;
}

.detail-section {
  margin-bottom: 28px;
}

.detail-section h3 {
  font-size: 17px;
  color: #1e293b;
  margin-bottom: 14px;
  padding-left: 12px;
  border-left: 3px solid #34d399;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: #f0fdf4;
  border-radius: 14px;
}

.info-item i {
  font-size: 22px;
  color: #34d399;
}

.info-label {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 4px;
}

.info-value {
  font-size: 14px;
  color: #1e293b;
  font-weight: 600;
}

.section-content {
  color: #475569;
  line-height: 1.8;
  margin: 0;
  padding: 16px;
  background: #f0fdf4;
  border-radius: 14px;
  font-size: 14px;
}

.publisher-info {
  background: #f0fdf4;
  padding: 20px;
  border-radius: 14px;
}

.publisher-item {
  display: flex;
  margin-bottom: 14px;
}

.publisher-item:last-child {
  margin-bottom: 0;
}

.publisher-label {
  color: #94a3b8;
  min-width: 100px;
  font-size: 14px;
}

.publisher-value {
  color: #1e293b;
  font-weight: 500;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.detail-actions {
  display: flex;
  gap: 14px;
  padding-top: 28px;
  border-top: 1px solid #f1f5f9;
  flex-wrap: wrap;
}

.detail-actions .el-button {
  flex: 1;
  height: 45px;
  font-size: 15px;
  border-radius: 14px;
}
.detail-actions .el-button--primary {
  background: linear-gradient(135deg, #67d2b5, #34d399);
  border-color: #34d399;
}
.detail-actions .el-button--primary:hover {
  background: linear-gradient(135deg, #5bc4a2, #2bbd86);
  border-color: #2bbd86;
}
.detail-actions .el-button--primary:active {
  background: linear-gradient(135deg, #4cb894, #22ad78);
  border-color: #22ad78;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: #94a3b8;
}

.empty-state i {
  font-size: 64px;
  margin-bottom: 20px;
  display: block;
  color: #f59e0b;
}

.empty-state p {
  font-size: 18px;
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .detail-container {
    padding: 10px;
  }
  
  .detail-card {
    padding: 20px;
  }
  
  .job-title {
    font-size: 22px;
  }
  
  .job-salary {
    padding: 15px;
    font-size: 16px;
  }
  
  .salary-value {
    font-size: 22px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .detail-actions {
    flex-direction: column;
  }
  
  .detail-actions .el-button {
    width: 100%;
  }
}
</style>
