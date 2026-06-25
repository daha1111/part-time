<template>
  <div class="merchant-manage-jobs">
    <MerchantNavbar />
    
    <div class="manage-jobs-container">
      <!-- 欢迎区头部 -->
      <div class="page-welcome">
        <div class="welcome-left">
          <h2 class="page-title">管理兼职</h2>
          <p class="page-subtitle">查看和管理您发布的兼职岗位</p>
        </div>
        <div class="welcome-right">
          <el-button class="btn-publish" size="small" @click="goToPublishJob">
            <i class="el-icon-plus"></i> 发布新兼职
          </el-button>
        </div>
      </div>
      
      <!-- 状态说明 -->
      <div class="status-bar">
        <div class="status-item">
          <span class="status-dot dot-pending"></span>
          <span>待审核</span>
        </div>
        <div class="status-item">
          <span class="status-dot dot-active"></span>
          <span>已通过</span>
        </div>
        <div class="status-item">
          <span class="status-dot dot-rejected"></span>
          <span>已拒绝</span>
        </div>
        <div class="status-item">
          <span class="status-dot dot-offline"></span>
          <span>已强制下架</span>
        </div>
      </div>
      
      <div class="manage-jobs-content">
        <div class="job-filter">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索兼职名称"
            :prefix-icon="Search"
            size="large"
            style="width: 320px;"
            @keyup.enter.native="handleSearch"
          />
          <el-button class="btn-search" size="large" @click="handleSearch">
            搜索
          </el-button>
        </div>
        
        <el-table
          :data="filteredJobList"
          :row-class-name="getJobRowClassName"
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="title" label="兼职名称" min-width="200" />
          <el-table-column prop="categoryName" label="分类" width="100" />
          <el-table-column prop="salary" label="薪资" width="120">
            <template v-slot="scope">
              {{ scope.row.salary }}{{ scope.row.salaryType === 1 ? '元/小时' : scope.row.salaryType === 2 ? '元/天' : '元/月' }}
            </template>
          </el-table-column>
          <el-table-column prop="location" label="地点" width="150" />
          <el-table-column prop="recruitCount" label="招聘人数" width="100" />
          <el-table-column prop="applyCount" label="已报名" width="100" />
          <el-table-column prop="status" label="审核状态" width="120">
            <template v-slot="scope">
              <span v-if="scope.row.status === 0" class="tag tag-pending">待审核</span>
              <span v-else-if="scope.row.status === 1" class="tag tag-active">已通过</span>
              <span v-else-if="scope.row.status === 2" class="tag tag-rejected">已拒绝</span>
              <span v-else-if="scope.row.status === 3" class="tag tag-offline">已强制下架</span>
              <span v-else class="tag tag-unknown">未知</span>
            </template>
          </el-table-column>
          <el-table-column prop="rejectReason" label="拒绝/下架原因" width="200">
            <template v-slot="scope">
              <span v-if="scope.row.status === 3" class="offline-reason">管理员强制下架</span>
              <span v-else-if="scope.row.status === 2 && scope.row.rejectReason" class="reject-reason">{{ scope.row.rejectReason }}</span>
              <span v-else-if="scope.row.status === 2 && !scope.row.rejectReason" class="reject-reason">信息不符合要求</span>
              <span v-else class="no-reason">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="发布时间" width="150">
            <template v-slot="scope">
              {{ formatTime(scope.row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template v-slot="scope">
              <el-button class="btn-edit" size="small" @click="editJob(scope.row)">编辑</el-button>
              <el-button class="btn-delete" size="small" @click="deleteJob(scope.row.id)">删除</el-button>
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
    
    <!-- 编辑兼职对话框 -->
    <el-dialog
      :title="'编辑兼职'"
      v-model="dialogVisible"
      width="540px"
      :close-on-click-modal="false"
    >
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="兼职名称">
          <el-input v-model="editForm.title" placeholder="请输入兼职名称"></el-input>
        </el-form-item>
        <el-form-item label="薪资">
          <el-input-number v-model="editForm.salary" :min="0" :precision="2"></el-input-number>
        </el-form-item>
        <el-form-item label="地点">
          <el-input v-model="editForm.location" placeholder="请输入工作地点"></el-input>
        </el-form-item>
        <el-form-item label="招聘人数">
          <el-input-number v-model="editForm.recruitCount" :min="1" :max="100"></el-input-number>
        </el-form-item>
      </el-form>
      <template #footer><span class="dialog-footer">
        <el-button class="btn-cancel" @click="dialogVisible = false">取消</el-button>
        <el-button class="btn-confirm" @click="saveEdit">确定</el-button>
      </span></template>
    </el-dialog>
  </div>
</template>

<script>
import MerchantNavbar from '@/components/MerchantNavbar.vue'
import { Search } from '@element-plus/icons-vue'
import { jobApi } from '@/api'

export default {
  name: 'MerchantManageJobs',
  components: {
    MerchantNavbar
  },
  setup() {
    return { Search }
  },
  data() {
    return {
      loading: false,
      jobList: [],
      total: 0,
      pageNum: 1,
      pageSize: 10,
      searchKeyword: '',
      dialogVisible: false,
      editForm: {},
      currentJob: null
    }
  },
  computed: {
    filteredJobList() {
      let list = this.jobList
      if (this.searchKeyword) {
        const keyword = this.searchKeyword.toLowerCase()
        list = list.filter(job => 
          job.title && job.title.toLowerCase().includes(keyword)
        )
      }
      return list.slice((this.pageNum - 1) * this.pageSize, this.pageNum * this.pageSize)
    }
  },
  created() {
    this.loadJobList()
  },
  methods: {
    async loadJobList() {
      this.loading = true
      
      try {
        // 调用 getMyJobs 获取商家自己发布的兼职
        const res = await jobApi.getMyJobs()
        this.jobList = res.data || []
        this.total = this.jobList.length
      } catch (error) {
        console.error('获取兼职列表失败:', error)
        this.$message.error('获取兼职列表失败')
      } finally {
        this.loading = false
      }
    },
    handleSearch() {
      this.pageNum = 1
    },
    handlePageChange(page) {
      this.pageNum = page
    },
    getJobRowClassName({ row }) {
      if (row.status === 2) return 'rejected-job-row'
      if (row.status === 3) return 'offline-job-row'
      return ''
    },
    goToPublishJob() {
      this.$router.push('/merchant/publish-job')
    },
    editJob(job) {
      this.currentJob = job
      this.editForm = {
        id: job.id,
        title: job.title,
        salary: job.salary,
        location: job.location,
        recruitCount: job.recruitCount
      }
      this.dialogVisible = true
    },
    async saveEdit() {
      try {
        await jobApi.updateJob(this.editForm)
        this.$message.success('编辑成功')
        this.dialogVisible = false
        this.loadJobList()
      } catch (error) {
        this.$message.error('编辑失败')
      }
    },
    async deleteJob(id) {
      this.$confirm('确定要删除这个兼职吗？', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await jobApi.deleteJob(id)
          this.$message.success('删除成功')
          this.loadJobList()
        } catch (error) {
          this.$message.error('删除失败')
        }
      }).catch(() => {})
    },
    formatTime(time) {
      if (!time) return ''
      const date = new Date(time)
      return date.toLocaleString('zh-CN')
    }
  }
}
</script>

<style scoped>
.merchant-manage-jobs {
  min-height: 100vh;
  background: #f4f6f9;
  background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 28px 28px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  -webkit-font-smoothing: antialiased;
}

.manage-jobs-container {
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

/* ========== 状态说明栏 ========== */
.status-bar {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px 20px;
  margin-bottom: 16px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #475569;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-pending { background: #FAAD14; }
.dot-active { background: #52C41A; }
.dot-rejected { background: #FF4D4F; }
.dot-offline { background: #8C9BA8; }

/* ========== 操作按钮 ========== */
.btn-publish {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42) !important;
  border: none !important;
  color: #FFFFFF !important;
  font-size: 13px !important;
  font-weight: 500 !important;
  padding: 7px 18px !important;
  border-radius: 6px !important;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(255, 140, 66, 0.25) !important;
}

.btn-publish:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  box-shadow: 0 4px 12px rgba(255, 140, 66, 0.35) !important;
  transform: translateY(-1px);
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

.btn-edit {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42) !important;
  border: none !important;
  color: #FFFFFF !important;
  font-size: 12px !important;
  padding: 5px 14px !important;
  border-radius: 5px !important;
  font-weight: 400 !important;
  box-shadow: 0 2px 6px rgba(255, 140, 66, 0.2) !important;
}

.btn-edit:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  box-shadow: 0 3px 10px rgba(255, 140, 66, 0.3) !important;
}

.btn-delete {
  border: 1px solid #D0D5DD !important;
  color: #8C9BA8 !important;
  background: #FFFFFF !important;
  font-size: 12px !important;
  padding: 5px 14px !important;
  border-radius: 5px !important;
  font-weight: 400 !important;
}

.btn-delete:hover {
  border-color: #FF4D4F !important;
  color: #FF4D4F !important;
}

/* ========== 主内容卡片 ========== */
.manage-jobs-content {
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px 24px;
}

/* ========== 筛选区 ========== */
.job-filter {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  align-items: center;
}

.job-filter :deep(.el-input__inner) {
  border-color: #D0D5DD;
  border-radius: 6px;
  font-size: 13px;
}

.job-filter :deep(.el-input__inner:hover) {
  border-color: #8C9BA8;
}

.job-filter :deep(.el-input__inner:focus),
.job-filter :deep(.el-input.is-focus .el-input__inner) {
  border-color: #6B95A8;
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
  background: rgba(250, 173, 20, 0.1);
  color: #D48806;
}

.tag-active {
  background: rgba(82, 196, 26, 0.1);
  color: #389E0D;
}

.tag-rejected {
  background: rgba(255, 77, 79, 0.08);
  color: #CF1322;
}

.tag-offline {
  background: rgba(140, 155, 168, 0.1);
  color: #5A6B7D;
}

.tag-unknown {
  background: rgba(208, 213, 221, 0.2);
  color: #8C9BA8;
}

/* ========== 表格覆盖 ========== */
.manage-jobs-content :deep(.el-table th.el-table__cell) {
  background: #F8F9FB;
  color: #475569;
  font-weight: 500;
  font-size: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.manage-jobs-content :deep(.el-table td.el-table__cell) {
  color: #1e3a5f;
  font-size: 13px;
  border-bottom: 1px solid #e2e8f0;
}

.manage-jobs-content :deep(.el-table__body tr:hover > td) {
  background: #F8F9FB;
}

.manage-jobs-content :deep(.el-table::before) {
  background-color: transparent;
}

/* 特殊行样式 */
.merchant-manage-jobs :deep(.rejected-job-row > td) {
  background: #FFF7F7;
  color: #8C9BA8;
}

.merchant-manage-jobs :deep(.rejected-job-row:hover > td) {
  background: #FFF0F0 !important;
}

.merchant-manage-jobs :deep(.offline-job-row > td) {
  background: #F8F9FB;
  color: #8C9BA8;
}

.merchant-manage-jobs :deep(.offline-job-row:hover > td) {
  background: #EAECF0 !important;
}

/* ========== 拒绝/下架原因 ========== */
.reject-reason {
  color: #CF1322;
  font-size: 12px;
}

.offline-reason {
  color: #CF1322;
  font-size: 12px;
  font-weight: 500;
}

.no-reason {
  color: #D0D5DD;
}

/* ========== 分页 ========== */
.pagination {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

/* ========== 对话框覆盖 ========== */
.merchant-manage-jobs :deep(.el-dialog) {
  border-radius: 10px;
  overflow: hidden;
}

.merchant-manage-jobs :deep(.el-dialog__header) {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #EAECF0;
}

.merchant-manage-jobs :deep(.el-dialog__title) {
  font-size: 16px;
  font-weight: 600;
  color: #1e3a5f;
}

.merchant-manage-jobs :deep(.el-dialog__body) {
  padding: 24px;
}

.merchant-manage-jobs :deep(.el-dialog__footer) {
  padding: 16px 24px;
  border-top: 1px solid #EAECF0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-cancel {
  border: 1px solid #D0D5DD !important;
  color: #5A6B7D !important;
  background: #FFFFFF !important;
  border-radius: 6px !important;
}

.btn-cancel:hover {
  border-color: #8C9BA8 !important;
  color: #1B2A4A !important;
}

.btn-confirm {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42) !important;
  border: none !important;
  color: #FFFFFF !important;
  border-radius: 6px !important;
  font-weight: 500 !important;
  box-shadow: 0 2px 6px rgba(255, 140, 66, 0.2) !important;
}

.btn-confirm:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  box-shadow: 0 3px 10px rgba(255, 140, 66, 0.3) !important;
}

/* 对话框内表单 */
.merchant-manage-jobs :deep(.el-dialog .el-input__inner) {
  border-color: #D0D5DD;
  border-radius: 6px;
}

.merchant-manage-jobs :deep(.el-dialog .el-form-item__label) {
  color: #5A6B7D;
  font-weight: 500;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .manage-jobs-container {
    padding: 16px;
  }
  
  .page-welcome {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .status-bar {
    gap: 12px;
  }
  
  .manage-jobs-content {
    padding: 15px;
  }
  
  .job-filter {
    flex-direction: column;
    align-items: stretch;
  }
  
  .job-filter .el-input {
    width: 100% !important;
  }
}
</style>
