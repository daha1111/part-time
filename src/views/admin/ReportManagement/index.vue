<template>
  <div class="admin-report-management">
    <AdminNavbar />
    <div class="content">
      <div class="page-header">
        <h2>举报管理</h2>
      </div>
      
      <!-- 搜索和筛选 -->
      <div class="search-section">
        <el-autocomplete
          v-model="searchQuery"
          :fetch-suggestions="querySearchAsync"
          placeholder="搜索活动名称或相关账号"
          prefix-icon="el-icon-search"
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
        <el-table-column prop="reporterName" label="举报人" width="100" />
        <el-table-column prop="reporterType" label="举报人类型" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.reporterType === 'student' ? 'info' : 'warning'">
              {{ scope.row.reporterType === 'student' ? '学生' : '商家' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reportedAccount" label="被举报账号" width="150" />
        <el-table-column prop="reportContent" label="举报内容" />
        <el-table-column prop="reportTime" label="举报时间" />
        <el-table-column prop="status" label="处理状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getReportStatusType(scope.row.status)">
              {{ getReportStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="16" fixed="right">
          <template slot-scope="scope">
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

    <!-- 举报详情弹窗 -->
    <el-dialog title="举报详情" :visible.sync="detailDialogVisible" width="600px">
      <el-descriptions :column="2" border v-if="currentReport">
        <el-descriptions-item label="举报人">{{ currentReport.reporterName }}</el-descriptions-item>
        <el-descriptions-item label="举报人类型">
          <el-tag :type="currentReport.reporterType === 'student' ? 'info' : 'warning'" size="small">
            {{ currentReport.reporterType === 'student' ? '学生' : currentReport.reporterType === 'merchant' ? '商家' : currentReport.reporterType }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="举报人电话">{{ currentReport.reporterPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="举报时间">{{ formatDateTime(currentReport.reportTime) }}</el-descriptions-item>
        <el-descriptions-item label="被举报方">{{ currentReport.reportedAccount }}</el-descriptions-item>
        <el-descriptions-item label="被举报类型">
          <el-tag size="small">{{ currentReport.reportedType === 'job' ? '兼职岗位' : currentReport.reportedType === 'student' ? '学生' : currentReport.reportedType === 'merchant' ? '商家' : currentReport.reportedType }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="举报类型">{{ currentReport.reportType || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getReportStatusType(currentReport.status)">{{ getReportStatusText(currentReport.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="举报内容" :span="2">{{ currentReport.reportContent || '-' }}</el-descriptions-item>
        <el-descriptions-item v-if="currentReport.evidence" label="证据截图" :span="2">
          <a :href="currentReport.evidence" target="_blank" v-if="currentReport.evidence">{{ currentReport.evidence }}</a>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentReport.handleRemark" label="处理备注" :span="2">{{ currentReport.handleRemark }}</el-descriptions-item>
        <el-descriptions-item v-if="currentReport.handleTime" label="处理时间" :span="2">{{ formatDateTime(currentReport.handleTime) }}</el-descriptions-item>
      </el-descriptions>
      <div slot="footer" class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <template v-if="currentReport && currentReport.status === 'pending'">
          <el-button type="warning" @click="detailDialogVisible = false; ignoreReport(currentReport)">忽略</el-button>
          <el-button type="primary" @click="detailDialogVisible = false; processReport(currentReport)">标记已处理</el-button>
        </template>
      </div>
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
      allJobTitles: []
    }
  },
  computed: {
    ...mapGetters('user', ['userInfo'])
  },
  mounted() {
    this.fetchReports()
    this.loadAllJobTitles()
  },
  methods: {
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
</style>