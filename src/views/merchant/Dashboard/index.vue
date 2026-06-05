<template>
  <div class="merchant-dashboard">
    <MerchantNavbar />
    
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h2>商家仪表盘</h2>
        <p>欢迎回来，{{ $store.getters['user/userInfo']?.realName || $store.getters['user/userInfo']?.username }}</p>
      </div>
      
      <div class="dashboard-stats">
        <div class="stat-card">
          <div class="stat-icon">
            <i class="el-icon-s-order"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ jobCount }}</div>
            <div class="stat-label">发布的兼职</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <i class="el-icon-user"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ applicationCount }}</div>
            <div class="stat-label">收到的申请</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <i class="el-icon-check"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ approvedCount }}</div>
            <div class="stat-label">已通过的申请</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">
            <i class="el-icon-time"></i>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ pendingCount }}</div>
            <div class="stat-label">待处理的申请</div>
          </div>
        </div>
      </div>
      
      <div class="dashboard-content">
        <div class="recent-jobs">
          <h3>最近发布的兼职</h3>
          <el-table :data="recentJobs" style="width: 100%">
            <el-table-column prop="title" label="兼职名称" min-width="200" />
            <el-table-column prop="salary" label="薪资" width="120">
              <template slot-scope="scope">
                {{ scope.row.salary }}{{ scope.row.salaryType === 1 ? '元/时' : scope.row.salaryType === 2 ? '元/天' : '元/月' }}
              </template>
            </el-table-column>
            <el-table-column prop="location" label="工作地点" min-width="150" />
            <el-table-column prop="recruitCount" label="招聘人数" width="100" />
            <el-table-column prop="applyCount" label="已报名" width="100" />
            <el-table-column label="状态" width="100">
              <template slot-scope="scope">
                <el-tag v-if="scope.row.status === 3" type="danger" size="small">已下架</el-tag>
                <el-tag v-else-if="scope.row.status === 1 && scope.row.appliedCount >= scope.row.recruitCount" type="warning" size="small">已招满</el-tag>
                <el-tag v-else-if="scope.row.status === 1" type="success" size="small">招聘中</el-tag>
                <el-tag v-else-if="scope.row.status === 0" type="info" size="small">待审核</el-tag>
                <el-tag v-else type="info" size="small">未通过</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <div class="recent-applications">
          <h3>最近收到的申请</h3>
          <el-table :data="recentApplications" style="width: 100%">
            <el-table-column label="兼职名称" min-width="140">
              <template slot-scope="scope">
                {{ scope.row.jobTitle }}
                <el-tag v-if="scope.row.jobStatus === 3" type="danger" size="mini" style="margin-left: 4px;">已下架</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="studentName" label="申请人" width="90" />
            <el-table-column prop="studentPhone" label="联系方式" width="120" />
            <el-table-column prop="createdAt" label="申请时间" width="100">
              <template slot-scope="scope">
                {{ scope.row.createdAt ? scope.row.createdAt.substring(0, 10) : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="availableTime" label="可工作时间" width="110">
              <template slot-scope="scope">
                {{ scope.row.availableTime || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="120">
              <template slot-scope="scope">
                {{ scope.row.remark || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="90">
              <template slot-scope="scope">
                <el-tag v-if="scope.row.status === 1" type="info" size="small">待查看</el-tag>
                <el-tag v-else-if="scope.row.status === 2" type="success" size="small">已录用</el-tag>
                <el-tag v-else-if="scope.row.status === 3" type="danger" size="small">已拒绝</el-tag>
                <el-tag v-else-if="scope.row.status === 4" type="warning" size="small">已取消</el-tag>
                <el-tag v-else type="info" size="small">待处理</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180">
              <template slot-scope="scope">
                <template v-if="scope.row.jobStatus === 3">
                  <el-tag type="danger" size="small">兼职已下架</el-tag>
                </template>
                <template v-else>
                  <el-button v-if="scope.row.status === 1" type="success" size="small" @click="approveApplication(scope.row.id)">
                    录用
                  </el-button>
                  <el-button v-if="scope.row.status === 1" type="danger" size="small" plain @click="rejectApplication(scope.row.id)">
                    拒绝
                  </el-button>
                  <el-tag v-else-if="scope.row.status === 2" type="success" size="small">已录用</el-tag>
                  <el-tag v-else-if="scope.row.status === 3" type="danger" size="small">已拒绝</el-tag>
                  <el-tag v-else-if="scope.row.status === 4" type="warning" size="small">已取消</el-tag>
                </template>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    
  </div>
</template>

<script>
import MerchantNavbar from '@/components/MerchantNavbar.vue'
import { jobApi, bookingApi } from '@/api'

export default {
  name: 'MerchantDashboard',
  components: {
    MerchantNavbar
  },
  data() {
    return {
      jobCount: 0,
      applicationCount: 0,
      approvedCount: 0,
      pendingCount: 0,
      recentJobs: [],
      recentApplications: []
    }
  },
  created() {
    this.loadDashboardData()
  },
  methods: {
    async loadDashboardData() {
      try {
        // 加载商家自己发布的兼职
        const jobsRes = await jobApi.getMyJobs()
        this.recentJobs = (jobsRes.data || []).slice(0, 5)
        this.jobCount = jobsRes.data?.length || 0
        
        // 加载商家收到的投递申请
        const applicationsRes = await bookingApi.getReceivedApplications({})
        const applications = applicationsRes.data?.records || applicationsRes.data?.list || (Array.isArray(applicationsRes.data) ? applicationsRes.data : [])
        this.recentApplications = applications.slice(0, 5)
        this.applicationCount = applications.length
        this.approvedCount = applications.filter(a => a.status === 2).length
        this.pendingCount = applications.filter(a => a.status === 1).length
      } catch (error) {
        console.error('加载数据失败:', error)
        this.$message.error('获取数据失败: ' + (error.message || '未知错误'))
      }
    },
    async approveApplication(applicationId) {
      this.$confirm('确定要录用这个申请人吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }).then(async () => {
        try {
          await bookingApi.updateApplicationStatus(applicationId, 2)
          this.$message.success('已录用')
          this.loadDashboardData()
        } catch (error) {
          console.error('录用失败:', error)
          this.$message.error(error.message || '操作失败')
        }
      }).catch(() => {})
    },
    async rejectApplication(applicationId) {
      this.$confirm('确定要拒绝这个申请吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await bookingApi.updateApplicationStatus(applicationId, 3)
          this.$message.success('已拒绝')
          this.loadDashboardData()
        } catch (error) {
          console.error('拒绝失败:', error)
          this.$message.error(error.message || '操作失败')
        }
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.merchant-dashboard {
  min-height: 100vh;
  background: #f5f7fa;
}

.dashboard-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.dashboard-header {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.dashboard-header h2 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.dashboard-header p {
  margin: 0;
  color: #606266;
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #ecf5ff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409EFF;
  font-size: 24px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.recent-jobs,
.recent-applications {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.recent-jobs h3,
.recent-applications h3 {
  margin: 0 0 16px 0;
  color: #2c3e50;
  font-size: 16px;
}

@media (max-width: 768px) {
  .dashboard-container {
    padding: 10px;
  }
  
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .dashboard-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
