<template>
  <div class="admin-job-management">
    <AdminNavbar />
    <div class="content">
      <div class="page-header">
        <h2>兼职管理</h2>
      </div>
      
      <!-- 搜索和筛选 -->
      <div class="search-section">
        <el-input
          v-model="searchQuery"
          placeholder="搜索兼职标题"
          prefix-icon="el-icon-search"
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
        <el-table-column prop="title" label="标题" width="300" />
        <el-table-column prop="merchantName" label="商家" width="150" />
        <el-table-column prop="type" label="类型" width="100">
          <template slot-scope="scope">
            <el-tag>{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="salary" label="薪资" width="120" />
        <el-table-column prop="publishTime" label="发布时间" />
        <el-table-column prop="auditStatus" label="审核状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getAuditStatusType(scope.row.auditStatus)">
              {{ getAuditStatusText(scope.row.auditStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="22" fixed="right">
          <template slot-scope="scope">
            <div class="action-buttons">
              <el-button size="small" @click="viewJobDetail(scope.row)">查看详情</el-button>
              <template v-if="scope.row.auditStatus === 'pending'">
                <el-button size="small" type="primary" @click="approveJob(scope.row)">通过</el-button>
                <el-button size="small" type="danger" @click="rejectJob(scope.row)">拒绝</el-button>
              </template>
              <template v-else>
                <el-button size="small" type="warning" @click="forceOffline(scope.row)">强制下架</el-button>
                <el-button size="small" type="danger" @click="deleteJob(scope.row)">删除</el-button>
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

      <!-- 兼职详情弹窗 -->
      <el-dialog title="兼职详情" :visible.sync="jobDetailVisible" width="700px">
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
        <span slot="footer" class="dialog-footer">
          <el-button @click="jobDetailVisible = false">关闭</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import AdminNavbar from '@/components/AdminNavbar.vue'
import { adminApi } from '@/api/index.js'

export default {
  name: 'AdminJobManagement',
  components: {
    AdminNavbar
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
      jobDetail: null
    }
  },
  mounted() {
    this.fetchJobs()
  },
  methods: {
    async fetchJobs() {
      try {
        // 将前端状态映射到后端状态
        let status = undefined
        if (this.auditStatus === 'pending') status = 0
        else if (this.auditStatus === 'approved') status = 2
        else if (this.auditStatus === 'rejected') status = 3
        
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
        case 1:
          return '待审核'
        case 2:
          return '已通过'
        case 3:
          return '已拒绝'
        case 4:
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
        await adminApi.updateJobStatus(job.id, 3)  // 3 = 已下架
        this.$message.success('已强制下架')
        this.fetchJobs()
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('操作失败')
        }
      }
    },
    async deleteJob(job) {
      try {
        await this.$confirm('确定要删除这个兼职吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await adminApi.deleteJob(job.id)
        const index = this.jobs.indexOf(job)
        if (index > -1) {
          this.jobs.splice(index, 1)
          this.jobTotal--
        }
        this.$message.success('删除成功')
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败')
        }
      }
    }
  }
}
</script>

<style scoped>
.admin-job-management {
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
  margin: 0;
  font-size: 24px;
  color: #303133;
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

/* 详情弹窗样式 */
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
  border-bottom: 1px solid #ebeef5;
  font-size: 16px;
  color: #303133;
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
  color: #909399;
  min-width: 80px;
  flex-shrink: 0;
}

.detail-item .value {
  color: #303133;
  word-break: break-word;
}

.detail-item .value.salary {
  color: #f56c6c;
  font-weight: bold;
}

.detail-text {
  color: #606266;
  line-height: 1.8;
}

.detail-text p {
  margin: 0 0 8px 0;
}

.text-content {
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  white-space: pre-wrap;
  margin-bottom: 16px;
}

.empty-tip {
  text-align: center;
  color: #909399;
  padding: 40px 0;
}
</style>