<template>
  <div class="merchant-applications">
    <MerchantNavbar />
    
    <div class="applications-container">
      <div class="applications-header">
        <h2>查看申请</h2>
        <p>管理学生的兼职申请</p>
      </div>
      
      <div class="applications-content">
        <div class="application-filter">
          <el-select v-model="statusFilter" placeholder="筛选状态" size="large">
            <el-option label="全部" :value="null" />
            <el-option label="待处理" :value="1" />
            <el-option label="已录用" :value="2" />
            <el-option label="已拒绝" :value="3" />
          </el-select>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索兼职名称或申请人"
            prefix-icon="el-icon-search"
            size="large"
            style="width: 300px; margin-left: 10px;"
          />
          <el-button type="primary" size="large" @click="handleSearch" style="margin-left: 10px;">
            搜索
          </el-button>
        </div>
        
        <el-table :data="applicationList" style="width: 100%" v-loading="loading">
          <el-table-column prop="id" label="申请ID" width="80" />
          <el-table-column label="兼职名称" min-width="200">
            <template slot-scope="scope">
              {{ scope.row.jobTitle }}
              <el-tag v-if="scope.row.jobStatus === 3" type="danger" size="mini" style="margin-left: 4px;">已下架</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="applicantName" label="申请人" width="100" />
          <el-table-column prop="applicantPhone" label="联系方式" width="120" />
          <el-table-column prop="message" label="备注" min-width="150" />
          <el-table-column prop="createTime" label="申请时间" width="180">
            <template slot-scope="scope">
              {{ formatTime(scope.row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.status === 1" type="warning">待处理</el-tag>
              <el-tag v-else-if="scope.row.status === 2" type="success">已录用</el-tag>
              <el-tag v-else-if="scope.row.status === 3" type="danger">已拒绝</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="320">
            <template slot-scope="scope">
              <template v-if="scope.row.jobStatus === 3">
                <el-tag type="danger" size="small">兼职已下架</el-tag>
              </template>
              <template v-else>
                <el-button type="success" size="small" @click="viewResume(scope.row)">
                  查看简历
                </el-button>
                <el-button type="primary" size="small" @click="viewApplicationDetail(scope.row)">
                  详情
                </el-button>
                <el-button v-if="scope.row.status === 1" type="success" size="small" plain @click="approveApplication(scope.row.id)">
                  通过
                </el-button>
                <el-button v-if="scope.row.status === 1" type="danger" size="small" plain @click="rejectApplication(scope.row.id)">
                  不通过
                </el-button>
                <el-button type="danger" size="small" plain @click="reportStudent(scope.row)">
                  举报
                </el-button>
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

    <el-dialog title="申请详情" :visible.sync="detailVisible" width="620px">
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

      <span slot="footer" class="dialog-footer">
        <el-button @click="detailVisible = false">关闭</el-button>
        <template v-if="currentApplication && currentApplication.jobStatus === 3">
          <el-tag type="danger" size="small">兼职已下架，无法操作</el-tag>
        </template>
        <template v-else-if="currentApplication && currentApplication.status === 1">
          <el-button
            type="danger"
            @click="rejectApplication(currentApplication.id)"
          >
            不通过
          </el-button>
          <el-button
            type="primary"
            @click="approveApplication(currentApplication.id)"
          >
            通过
          </el-button>
        </template>
      </span>
    </el-dialog>

    <el-dialog title="学生简历" :visible.sync="resumeVisible" width="680px">
      <div v-loading="resumeLoading">
        <div v-if="currentResume" class="resume-panel">
          <div class="resume-title">
            <h3>{{ currentResume.name || '未填写姓名' }}</h3>
            <span>{{ getGenderText(currentResume.gender) }}</span>
          </div>
          <div class="resume-grid">
            <div><span class="label">电话：</span>{{ currentResume.phone || '-' }}</div>
            <div><span class="label">邮箱：</span>{{ currentResume.email || '-' }}</div>
            <div><span class="label">学校：</span>{{ currentResume.school || '-' }}</div>
            <div><span class="label">专业：</span>{{ currentResume.major || '-' }}</div>
            <div><span class="label">学历：</span>{{ currentResume.education || '-' }}</div>
            <div><span class="label">毕业年份：</span>{{ currentResume.graduationYear || '-' }}</div>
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
    <el-dialog title="举报学生" :visible.sync="reportDialogVisible" width="500px">
      <el-form :model="reportForm" :rules="reportRules" ref="reportForm" label-width="100px">
        <el-form-item label="学生姓名">
          <div>{{ currentReportStudent?.applicantName || '-' }}</div>
        </el-form-item>
        <el-form-item label="举报兼职">
          <div>{{ currentReportStudent?.jobTitle || '-' }}</div>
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
      <div slot="footer" class="dialog-footer">
        <el-button @click="reportDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReport" :loading="reportLoading">提交举报</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import MerchantNavbar from '@/components/MerchantNavbar.vue'
import { bookingApi, resumeApi, reportApi } from '@/api'

export default {
  name: 'MerchantApplications',
  components: {
    MerchantNavbar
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
      const map = { '已预定': 1, '待处理': 1, '已通过': 2, '已拒绝': 3 }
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
  background: #f5f7fa;
}

.applications-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.applications-header {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.applications-header h2 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.applications-header p {
  margin: 0;
  color: #606266;
}

.applications-content {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.application-filter {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

@media (max-width: 768px) {
  .applications-container {
    padding: 10px;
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
}
</style>
