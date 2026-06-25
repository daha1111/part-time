<template>
  <div class="student-applications">
    <StudentNavbar />
    
    <div class="applications-container">
      <div class="page-header">
        <h2>我的申请记录</h2>
      </div>
      
      <div class="filter-tabs">
        <el-tabs v-model="activeTab" @tab-click="handleTabChange">
          <el-tab-pane label="全部" name="all" />
          <el-tab-pane label="待查看" name="pending" />
          <el-tab-pane label="已录用" name="accepted" />
          <el-tab-pane label="已拒绝" name="rejected" />
          <el-tab-pane label="已取消" name="cancelled" />
        </el-tabs>
      </div>
      
      <div class="applications-list" v-loading="loading">
        <div
          v-for="application in applicationList"
          :key="application.id"
          class="application-card"
        >
          <div class="card-header">
            <h3 class="job-title">
              {{ application.jobTitle || application.jobName }}
              <el-tag v-if="application.jobStatus === 3" type="danger" size="small" class="offline-tag">已下架</el-tag>
            </h3>
            <el-tag :type="getStatusType(application.status)">
              {{ getStatusText(application.status) }}
            </el-tag>
          </div>
          
          <div class="card-info">
            <div class="info-item">
              <i class="el-icon-office-building"></i>
              <span>{{ application.merchantName || '商家' }}</span>
            </div>
            <div class="info-item">
              <i class="el-icon-location-outline"></i>
              <span>{{ application.jobAddress || application.address || '未指定' }}</span>
            </div>
            <div class="info-item">
              <i class="el-icon-money"></i>
              <span>{{ application.salary || '面议' }}</span>
            </div>
            <div class="info-item">
              <i class="el-icon-date"></i>
              <span>申请时间：{{ formatDate(application.createTime) }}</span>
            </div>
          </div>
          
          <div class="card-actions">
            <el-button size="small" :disabled="application.jobStatus === 3" @click="viewJobDetail(application.jobId)">
              查看详情
            </el-button>
            <el-button
              v-if="application.jobStatus !== 3 && (application.status === 1 || application.status === '待查看')"
              type="danger"
              size="small"
              @click="cancelApplication(application.id)"
            >
              取消申请
            </el-button>
            <el-button
              v-if="application.jobStatus !== 3 && (application.status === 4 || application.status === '已取消')"
              type="primary"
              size="small"
              @click="viewJobDetail(application.jobId)"
            >
              重新报名
            </el-button>
          </div>
        </div>
        
        <div v-if="applicationList.length === 0 && !loading" class="empty-state">
          <i class="el-icon-document"></i>
          <p>暂无申请记录</p>
          <el-button type="primary" @click="goToJobs">
            去逛逛兼职市场
          </el-button>
        </div>
      </div>
      
      <div v-if="total > 0" class="pagination">
        <el-pagination
          :current-page="pageNum"
          :page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </div>
    
    <Footer />
  </div>
</template>

<script>
/* eslint-disable vue/multi-word-component-names */
import StudentNavbar from '@/components/StudentNavbar.vue'
import Footer from '@/components/Footer.vue'
import { bookingApi } from '@/api'
import { mapGetters } from 'vuex'

export default {
  name: 'StudentApplications',
  components: {
    StudentNavbar,
    Footer
  },
  data() {
    return {
      activeTab: 'all',
      applicationList: [],
      loading: false,
      pageNum: 1,
      pageSize: 10,
      total: 0
    }
  },
  computed: {
    ...mapGetters('user', ['userInfo'])
  },
  created() {
    this.loadApplications()
  },
  methods: {
    async loadApplications() {
      this.loading = true
      
      try {
        const params = {
          pageNum: this.pageNum,
          pageSize: this.pageSize
        }
        
        if (this.activeTab !== 'all') {
          const statusMap = {
            'pending': 1,
            'accepted': 2,
            'rejected': 3,
            'cancelled': 4
          }
          params.status = statusMap[this.activeTab]
        }
        
        const res = await bookingApi.getBookingList(params)
        
        if (res.data) {
          // 处理数据
          if (Array.isArray(res.data)) {
            this.applicationList = res.data
            this.total = res.data.length
          } else if (res.data.records) {
            this.applicationList = res.data.records
            this.total = res.data.total || res.data.records.length
          } else if (res.data.list) {
            this.applicationList = res.data.list
            this.total = res.data.total || res.data.list.length
          } else {
            this.applicationList = []
            this.total = 0
          }
        }
      } catch (error) {
        console.error('获取申请记录失败', error)
        this.$message.error(error.message || '获取申请记录失败')
        this.applicationList = []
      } finally {
        this.loading = false
      }
    },
    
    getStatusType(status) {
      const typeMap = {
        0: 'warning',
        1: 'warning',
        2: 'success',
        3: 'danger',
        4: 'info',
        '待处理': 'warning',
        '待查看': 'warning',
        '已录用': 'success',
        '已拒绝': 'danger',
        '已取消': 'info'
      }
      return typeMap[status] || 'info'
    },
    
    getStatusText(status) {
      const textMap = {
        0: '待处理',
        1: '待查看',
        2: '已录用',
        3: '已拒绝',
        4: '已取消'
      }
      return textMap[status] || status || '未知'
    },
    
    formatDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    
    handleTabChange() {
      this.pageNum = 1
      this.loadApplications()
    },
    
    handlePageChange(page) {
      this.pageNum = page
      this.loadApplications()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    
    viewJobDetail(jobId) {
      this.$router.push(`/job-detail/${jobId}`)
    },
    
    async cancelApplication(applicationId) {
      try {
        await this.$confirm('确定要取消这个申请吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await bookingApi.cancelBooking(applicationId)
        this.$message.success('取消申请成功')
        this.loadApplications()
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error(error.message || '取消申请失败')
        }
      }
    },
    
    goToJobs() {
      this.$router.push('/student/jobs')
    }
  }
}
</script>

<style scoped>
.student-applications {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8faf8;
}

.applications-container {
  flex: 1;
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
}

.page-header {
  margin-bottom: 18px;
}

.page-header h2 {
  font-size: 22px;
  color: #1e293b;
  margin: 0;
  font-weight: 700;
}

.filter-tabs {
  background: #fff;
  padding: 8px 20px;
  border-radius: 18px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.04);
  margin-bottom: 18px;
}

.applications-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.application-card {
  background: #fff;
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.04);
  transition: all 0.3s;
  border: 2px solid transparent;
}

.application-card:hover {
  box-shadow: 0 6px 24px rgba(103,210,181,0.1);
  border-color: #a7f3d0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
}

.job-title {
  font-size: 17px;
  color: #1e293b;
  margin: 0;
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.offline-tag {
  font-size: 12px;
}

.card-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 14px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #64748b;
  font-size: 14px;
}

.info-item i {
  color: #94a3b8;
  font-size: 14px;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid #f1f5f9;
}

.card-actions .el-button {
  border-radius: 12px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: #fff;
  border-radius: 18px;
  color: #94a3b8;
  box-shadow: 0 2px 16px rgba(0,0,0,0.04);
}

.empty-state i {
  font-size: 64px;
  margin-bottom: 20px;
  display: block;
}

.empty-state p {
  font-size: 16px;
  margin: 0 0 20px 0;
}

.pagination {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

@media (max-width: 768px) {
  .applications-container {
    padding: 10px;
  }
  
  .card-info {
    grid-template-columns: 1fr;
  }
  
  .card-actions {
    flex-direction: column;
  }
  
  .card-actions .el-button {
    width: 100%;
  }
}
</style>
