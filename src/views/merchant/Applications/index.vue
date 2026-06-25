<template>
  <div class="merchant-applications">
    <MerchantNavbar />
    
    <div class="applications-container">
      <!-- 欢迎区头部 -->
      <div class="page-welcome">
        <div class="welcome-left">
          <h2 class="page-title">查看申请</h2>
          <p class="page-subtitle">管理学生的兼职申请</p>
        </div>
        <div class="welcome-right">
          <span class="total-badge">共 {{ total }} 条申请</span>
        </div>
      </div>
      
      <div class="applications-content">
        <div class="application-filter">
          <el-select v-model="statusFilter" placeholder="筛选状态" size="large">
            <el-option label="全部" :value="null" />
            <el-option label="待处理" :value="1" />
            <el-option label="已录用" :value="2" />
            <el-option label="已拒绝" :value="3" />
            <el-option label="已取消" :value="4" />
          </el-select>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索兼职名称或申请人"
            :prefix-icon="Search"
            size="large"
            style="width: 300px; margin-left: 10px;"
          />
          <el-button class="btn-search" size="large" @click="handleSearch" style="margin-left: 10px;">
            搜索
          </el-button>
        </div>
        
        <el-table :data="applicationList" style="width: 100%" v-loading="loading">
          <el-table-column prop="id" label="申请ID" width="80" />
          <el-table-column label="兼职名称" min-width="200">
            <template v-slot="scope">
              {{ scope.row.jobTitle }}
              <span v-if="scope.row.jobStatus === 3" class="inline-tag tag-offline">已下架</span>
            </template>
          </el-table-column>
          <el-table-column prop="applicantName" label="申请人" width="100" />
          <el-table-column prop="applicantPhone" label="联系方式" width="120" />
          <el-table-column prop="message" label="备注" min-width="150" />
          <el-table-column prop="createTime" label="申请时间" width="180">
            <template v-slot="scope">
              {{ formatTime(scope.row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template v-slot="scope">
              <span v-if="scope.row.status === 1" class="tag tag-pending">待处理</span>
              <span v-else-if="scope.row.status === 2" class="tag tag-approved">已录用</span>
              <span v-else-if="scope.row.status === 3" class="tag tag-rejected">已拒绝</span>
              <span v-else-if="scope.row.status === 4" class="tag tag-cancelled">已取消</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="320">
            <template v-slot="scope">
              <template v-if="scope.row.jobStatus === 3">
                <span class="text-danger">兼职已下架</span>
              </template>
              <template v-else>
                <el-button class="btn-sm-outline" size="small" @click="viewResume(scope.row)">查看简历</el-button>
                <el-button class="btn-sm-outline" size="small" @click="viewApplicationDetail(scope.row)">详情</el-button>
                <el-button class="btn-sm-danger" size="small" @click="reportStudent(scope.row)">举报</el-button>
              </template>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination">
          <el-pagination
            :current-page="pageNum"
            :page-size="pageSize"
            :total="total"
            layout="total, prev, pager, next, jumper"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>

    <!-- 申请详情弹窗 -->
    <el-dialog title="申请详情" v-model="detailVisible" width="560px" :close-on-click-modal="false">
      <div v-if="currentApplication" class="detail-panel">
        <div class="detail-row">
          <span class="label">兼职名称：</span>
          <span>{{ currentApplication.jobTitle || '-' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">申请人：</span>
          <span>{{ currentApplication.applicantName || '-' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">联系方式：</span>
          <span>{{ currentApplication.applicantPhone || '-' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">可工作时间：</span>
          <span>{{ currentApplication.availableTime || '-' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">备注：</span>
          <span>{{ currentApplication.message || '-' }}</span>
        </div>
        <div class="detail-row" v-if="currentApplication.handleRemark">
          <span class="label">处理原因：</span>
          <span>{{ currentApplication.handleRemark }}</span>
        </div>
      </div>

      <template #footer><span class="dialog-footer">
        <el-button class="btn-cancel" @click="detailVisible = false">关闭</el-button>
        <template v-if="currentApplication && currentApplication.jobStatus === 3">
          <span class="text-danger">兼职已下架，无法操作</span>
        </template>
        <template v-else-if="currentApplication && currentApplication.status === 1">
          <el-button class="btn-reject" @click="rejectApplication(currentApplication.id)">不录用</el-button>
          <el-button class="btn-approve" @click="approveApplication(currentApplication.id)">录用</el-button>
        </template>
        <template v-else-if="currentApplication && currentApplication.status === 2">
          <el-button class="btn-warning" @click="cancelHire(currentApplication.id)">取消录用</el-button>
        </template>
        <template v-else-if="currentApplication && currentApplication.status === 3">
          <el-button class="btn-approve" @click="approveApplication(currentApplication.id)">重新录用</el-button>
        </template>
      </span></template>
    </el-dialog>

    <!-- 学生简历弹窗 -->
    <el-dialog title="学生简历" v-model="resumeVisible" width="620px" :close-on-click-modal="false">
      <div v-loading="resumeLoading">
        <div v-if="currentResume" class="resume-panel">
          <div class="resume-title">
            <h3>{{ currentResume.name || '未填写姓名' }}</h3>
            <span class="resume-gender">{{ getGenderText(currentResume.gender) }}</span>
          </div>
          <div class="resume-grid">
            <div class="resume-grid-item"><span class="label">电话：</span>{{ currentResume.phone || '-' }}</div>
            <div class="resume-grid-item"><span class="label">邮箱：</span>{{ currentResume.email || '-' }}</div>
            <div class="resume-grid-item"><span class="label">学校：</span>{{ currentResume.school || '-' }}</div>
            <div class="resume-grid-item"><span class="label">专业：</span>{{ currentResume.major || '-' }}</div>
            <div class="resume-grid-item"><span class="label">学历：</span>{{ currentResume.education || '-' }}</div>
            <div class="resume-grid-item"><span class="label">毕业年份：</span>{{ currentResume.graduationYear || '-' }}</div>
          </div>
          <div class="resume-block">
            <h4>技能特长</h4>
            <p>{{ currentResume.skills || '-' }}</p>
          </div>
          <div class="resume-block">
            <h4>经历</h4>
            <p>{{ currentResume.experience || '-' }}</p>
          </div>
          <div class="resume-block">
            <h4>自我介绍</h4>
            <p>{{ currentResume.selfIntroduction || '-' }}</p>
          </div>
        </div>
        <div v-else class="empty-resume">该学生还没有填写简历</div>
      </div>
    </el-dialog>

    <!-- 举报弹窗 -->
    <el-dialog title="举报学生" v-model="reportDialogVisible" width="500px" :close-on-click-modal="false">
      <el-form :model="reportForm" :rules="reportRules" ref="reportForm" label-width="100px">
        <el-form-item label="学生姓名">
          <div class="form-readonly">{{ currentReportStudent?.applicantName || '-' }}</div>
        </el-form-item>
        <el-form-item label="举报兼职">
          <div class="form-readonly">{{ currentReportStudent?.jobTitle || '-' }}</div>
        </el-form-item>
        <el-form-item label="举报原因" prop="reason">
          <el-select v-model="reportForm.reason" placeholder="请选择举报原因" style="width: 100%;">
            <el-option label="无故缺勤" value="无故缺勤" />
            <el-option label="工作态度差" value="工作态度差" />
            <el-option label="泄露信息" value="泄露信息" />
            <el-option label="损坏财物" value="损坏财物" />
            <el-option label="其他违规行为" value="其他违规行为" />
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
        <el-button class="btn-cancel" @click="reportDialogVisible = false">取消</el-button>
        <el-button class="btn-approve" @click="submitReport" :loading="reportLoading">提交举报</el-button>
      </div></template>
    </el-dialog>
  </div>
</template>

<script>
import MerchantNavbar from '@/components/MerchantNavbar.vue'
import { Search } from '@element-plus/icons-vue'
import { bookingApi, resumeApi, reportApi } from '@/api'

export default {
  name: 'MerchantApplications',
  components: {
    MerchantNavbar
  },
  setup() {
    return { Search }
  },
  data() {
    return {
      loading: false,
      applicationList: [],
      total: 0,
      pageNum: 1,
      pageSize: 10,
      statusFilter: null,
      searchKeyword: '',
      detailVisible: false,
      resumeVisible: false,
      resumeLoading: false,
      currentApplication: null,
      currentResume: null,
      reportDialogVisible: false,
      reportLoading: false,
      currentReportStudent: null,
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
  created() {
    this.loadApplications()
  },
  methods: {
    async loadApplications() {
      this.loading = true
      
      try {
        const res = await bookingApi.getReceivedApplications({})
        let applications = res.data?.records || res.data?.list || (Array.isArray(res.data) ? res.data : [])
        applications = applications.map(this.normalizeApplication)

        // 筛选状态
        if (this.statusFilter !== null && this.statusFilter !== undefined) {
          applications = applications.filter(a => a.status === this.statusFilter)
        }
        
        // 搜索
        if (this.searchKeyword) {
          const keyword = this.searchKeyword.toLowerCase()
          applications = applications.filter(a => 
            (a.jobTitle && a.jobTitle.toLowerCase().includes(keyword)) || 
            (a.applicantName && a.applicantName.toLowerCase().includes(keyword))
          )
        }
        
        this.total = applications.length
        this.applicationList = applications.slice(
          (this.pageNum - 1) * this.pageSize,
          this.pageNum * this.pageSize
        )
      } catch (error) {
        console.error('获取申请列表失败:', error)
        this.$message.error('获取申请列表失败')
      } finally {
        this.loading = false
      }
    },
    getStatusCode(label) {
      const map = { '已预定': 1, '待处理': 1, '已通过': 2, '已录用': 2, '已拒绝': 3, '已取消': 4, cancelled: 4 }
      return map[label]
    },
    normalizeApplication(app) {
      return {
        ...app,
        applicantName: app.applicantName || app.studentName || app.realName,
        applicantPhone: app.applicantPhone || app.studentPhone || app.phone,
        message: app.message || app.remark,
        createTime: app.createTime || app.createdAt,
        status: typeof app.status === 'string' ? this.getStatusCode(app.status) : app.status
      }
    },
    handleSearch() {
      this.pageNum = 1
      this.loadApplications()
    },
    handlePageChange(page) {
      this.pageNum = page
      this.loadApplications()
    },
    approveApplication(applicationId) {
      this.$confirm('确定要通过这个申请吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }).then(async () => {
        try {
          await bookingApi.updateApplicationStatus(applicationId, 2)
          this.$message.success('申请已通过')
          this.detailVisible = false
          this.loadApplications()
        } catch (error) {
          this.$message.error('操作失败')
        }
      }).catch(() => {
        // 取消操作
      })
    },
    cancelHire(applicationId) {
      this.$confirm('确定要取消录用该学生吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await bookingApi.updateApplicationStatus(applicationId, 1)
          this.$message.success('已取消录用')
          this.detailVisible = false
          this.loadApplications()
        } catch (error) {
          this.$message.error('操作失败')
        }
      }).catch(() => {
        // 取消操作
      })
    },
    rejectApplication(applicationId) {
      this.$prompt('请填写不通过原因，学生会看到这条原因', '不通过申请', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputValidator: value => value && value.trim().length >= 2,
        inputErrorMessage: '请填写至少2个字的原因'
      }).then(async ({ value }) => {
        try {
          await bookingApi.updateApplicationStatus(applicationId, 3, value.trim())
          this.$message.success('申请已拒绝')
          this.detailVisible = false
          this.loadApplications()
        } catch (error) {
          this.$message.error('操作失败')
        }
      }).catch(() => {
        // 取消操作
      })
    },
    viewApplicationDetail(application) {
      this.currentApplication = application
      this.detailVisible = true
    },
    async viewResume(application) {
      this.resumeVisible = true
      this.resumeLoading = true
      this.currentResume = null

      try {
        const res = await resumeApi.getPublicResumes()
        const resumes = Array.isArray(res.data) ? res.data : []
        this.currentResume = resumes.find(item => item.userId === application.studentId) || null
      } catch (error) {
        this.$message.error(error.message || '获取简历失败')
      } finally {
        this.resumeLoading = false
      }
    },
    getGenderText(gender) {
      if (gender === 1) return '男'
      if (gender === 2) return '女'
      return '未填'
    },
    formatTime(time) {
      if (!time) return ''
      const date = new Date(time)
      return date.toLocaleString('zh-CN')
    },
    reportStudent(application) {
      this.currentReportStudent = application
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
    async submitReport() {
      this.$refs.reportForm.validate(async (valid) => {
        if (!valid) return
        
        this.reportLoading = true
        try {
          const userInfo = this.$store.getters['user/userInfo']
          await reportApi.submitReport({
            reporterId: userInfo?.id,
            reporterType: 'merchant',
            targetType: 'student',
            targetId: this.currentReportStudent.studentId || this.currentReportStudent.userId,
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
.merchant-applications {
  min-height: 100vh;
  background: #f4f6f9;
  background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 28px 28px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  -webkit-font-smoothing: antialiased;
}

.applications-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 32px;
}

/* ========== 页面欢迎区 ========== */
.page-welcome {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.page-title {
  margin: 0 0 4px 0;
  color: #1e3a5f;
  font-size: 22px;
  font-weight: 600;
}

.page-subtitle {
  margin: 0;
  color: #94a3b8;
  font-size: 13px;
}

.total-badge {
  font-size: 12px;
  color: #6B95A8;
  background: rgba(107, 149, 168, 0.08);
  padding: 5px 14px;
  border-radius: 12px;
  font-weight: 500;
  border: 1px solid #e2e8f0;
}

/* ========== 主内容卡片 ========== */
.applications-content {
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px 24px;
}

/* ========== 筛选区 ========== */
.application-filter {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.application-filter :deep(.el-input__inner) {
  border-color: #D0D5DD;
  border-radius: 6px;
  font-size: 13px;
}

.application-filter :deep(.el-input__inner:hover) {
  border-color: #8C9BA8;
}

.application-filter :deep(.el-input__inner:focus),
.application-filter :deep(.el-input.is-focus .el-input__inner) {
  border-color: #6B95A8;
}

.application-filter :deep(.el-select .el-input__inner) {
  border-color: #D0D5DD;
}

.btn-search {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42) !important;
  border: none !important;
  color: #FFFFFF !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  padding: 10px 24px !important;
  border-radius: 6px !important;
  box-shadow: 0 2px 8px rgba(255, 140, 66, 0.25) !important;
}

.btn-search:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  box-shadow: 0 4px 12px rgba(255, 140, 66, 0.35) !important;
  transform: translateY(-1px);
}

/* ========== 自定义状态标签 ========== */
.tag {
  display: inline-block;
  font-size: 11px;
  padding: 2px 10px;
  border-radius: 10px;
  font-weight: 400;
  line-height: 18px;
}

.tag-pending {
  background: rgba(232, 122, 62, 0.1);
  color: #E87A3E;
}

.tag-approved {
  background: rgba(82, 196, 26, 0.1);
  color: #389E0D;
}

.tag-rejected {
  background: rgba(255, 77, 79, 0.08);
  color: #CF1322;
}

.tag-cancelled {
  background: rgba(140, 155, 168, 0.1);
  color: #5A6B7D;
}

.inline-tag {
  display: inline-block;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 8px;
  margin-left: 6px;
  vertical-align: middle;
}

.tag-offline {
  background: rgba(255, 77, 79, 0.08);
  color: #CF1322;
}

.text-danger {
  font-size: 12px;
  color: #CF1322;
}

/* ========== 表格按钮 ========== */
.btn-sm-outline {
  border: 1px solid #D0D5DD !important;
  color: #5A6B7D !important;
  background: #FFFFFF !important;
  font-size: 12px !important;
  padding: 5px 12px !important;
  border-radius: 5px !important;
  font-weight: 400 !important;
  transition: all 0.2s;
}

.btn-sm-outline:hover {
  border-color: #6B95A8 !important;
  color: #6B95A8 !important;
}

.btn-sm-approve {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42) !important;
  border: none !important;
  color: #FFFFFF !important;
  font-size: 12px !important;
  padding: 5px 12px !important;
  border-radius: 5px !important;
  font-weight: 400 !important;
  box-shadow: 0 2px 6px rgba(255, 140, 66, 0.2) !important;
}

.btn-sm-approve:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  box-shadow: 0 3px 10px rgba(255, 140, 66, 0.3) !important;
}

.btn-sm-reject {
  border: 1px solid #D0D5DD !important;
  color: #8C9BA8 !important;
  background: #FFFFFF !important;
  font-size: 12px !important;
  padding: 5px 12px !important;
  border-radius: 5px !important;
  font-weight: 400 !important;
}

.btn-sm-reject:hover {
  border-color: #FF4D4F !important;
  color: #FF4D4F !important;
}

.btn-sm-danger {
  border: 1px solid #FFD9D9 !important;
  color: #CF1322 !important;
  background: #FFFFFF !important;
  font-size: 12px !important;
  padding: 5px 12px !important;
  border-radius: 5px !important;
  font-weight: 400 !important;
}

.btn-sm-danger:hover {
  border-color: #FF4D4F !important;
  background: #FFF2F0 !important;
}

/* ========== 表格覆盖 ========== */
.applications-content :deep(.el-table th.el-table__cell) {
  background: #F8F9FB;
  color: #475569;
  font-weight: 500;
  font-size: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.applications-content :deep(.el-table td.el-table__cell) {
  color: #1e3a5f;
  font-size: 13px;
  border-bottom: 1px solid #e2e8f0;
}

.applications-content :deep(.el-table__body tr:hover > td) {
  background: #F8F9FB;
}

.applications-content :deep(.el-table::before) {
  background-color: transparent;
}

/* ========== 分页 ========== */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

/* ========== 对话框覆盖 ========== */
.merchant-applications :deep(.el-dialog) {
  border-radius: 10px;
  overflow: hidden;
}

.merchant-applications :deep(.el-dialog__header) {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #EAECF0;
}

.merchant-applications :deep(.el-dialog__title) {
  font-size: 16px;
  font-weight: 600;
  color: #1e3a5f;
}

.merchant-applications :deep(.el-dialog__body) {
  padding: 24px;
}

.merchant-applications :deep(.el-dialog__footer) {
  padding: 16px 24px;
  border-top: 1px solid #EAECF0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  align-items: center;
}

.btn-cancel {
  border: 1px solid #D0D5DD !important;
  color: #5A6B7D !important;
  background: #FFFFFF !important;
  border-radius: 6px !important;
  font-weight: 400 !important;
}

.btn-cancel:hover {
  border-color: #8C9BA8 !important;
  color: #1B2A4A !important;
}

.btn-approve {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42) !important;
  border: none !important;
  color: #FFFFFF !important;
  border-radius: 6px !important;
  font-weight: 500 !important;
  box-shadow: 0 2px 6px rgba(255, 140, 66, 0.2) !important;
}

.btn-approve:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  box-shadow: 0 3px 10px rgba(255, 140, 66, 0.3) !important;
}

.btn-reject {
  border: 1px solid #FFD9D9 !important;
  color: #CF1322 !important;
  background: #FFFFFF !important;
  border-radius: 6px !important;
  font-weight: 400 !important;
}

.btn-reject:hover {
  border-color: #FF4D4F !important;
  background: #FFF2F0 !important;
}

.btn-warning {
  border: 1px solid #E8A300 !important;
  color: #AD7A00 !important;
  background: #FFFFFF !important;
  border-radius: 6px !important;
  font-weight: 400 !important;
}

.btn-warning:hover {
  border-color: #D49400 !important;
  background: #FFFBE6 !important;
}

/* 弹窗内表单 */
.merchant-applications :deep(.el-dialog .el-input__inner),
.merchant-applications :deep(.el-dialog .el-textarea__inner) {
  border-color: #D0D5DD;
  border-radius: 6px;
  font-size: 13px;
}

.merchant-applications :deep(.el-dialog .el-form-item__label) {
  color: #5A6B7D;
  font-weight: 500;
}

.form-readonly {
  font-size: 13px;
  color: #1e3a5f;
}

/* ========== 详情面板 ========== */
.detail-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  font-size: 13px;
}

.detail-row .label {
  color: #94a3b8;
  flex-shrink: 0;
  min-width: 90px;
}

.detail-row span:last-child {
  color: #1e3a5f;
}

/* ========== 简历面板 ========== */
.resume-panel {
  padding: 0;
}

.resume-title {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid #EAECF0;
}

.resume-title h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1e3a5f;
  margin: 0;
}

.resume-gender {
  font-size: 12px;
  color: #6B95A8;
  background: rgba(107, 149, 168, 0.08);
  padding: 2px 10px;
  border-radius: 10px;
}

.resume-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 16px;
}

.resume-grid-item {
  font-size: 13px;
  color: #1B2A4A;
}

.resume-grid-item .label {
  color: #8C9BA8;
}

.resume-block {
  margin-bottom: 14px;
}

.resume-block h4 {
  font-size: 13px;
  font-weight: 600;
  color: #1B2A4A;
  margin: 0 0 6px 0;
}

.resume-block p {
  font-size: 13px;
  color: #5A6B7D;
  margin: 0;
  line-height: 1.6;
}

.empty-resume {
  text-align: center;
  color: #8C9BA8;
  font-size: 13px;
  padding: 32px 0;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .applications-container {
    padding: 16px;
  }
  
  .page-welcome {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .applications-content {
    padding: 15px;
  }
  
  .application-filter {
    flex-direction: column;
    align-items: stretch;
  }
  
  .application-filter .el-input {
    width: 100% !important;
    margin-left: 0 !important;
  }
  
  .application-filter .el-button {
    margin-left: 0 !important;
  }

  .resume-grid {
    grid-template-columns: 1fr;
  }
}
</style>
