<template>
  <div class="student-jobs">
    <StudentNavbar />
    
    <div class="jobs-container">
      <div class="jobs-content">
        <div class="sidebar-left">
          <div class="category-menu">
            <div class="category-title">兼职分类</div>
            <div
              v-for="category in categories"
              :key="category"
              class="category-item"
              :class="{ active: currentCategory === category }"
              @click="handleCategoryChange(category)"
            >
              {{ category }}
            </div>
          </div>
        </div>
        
        <div class="main-content">
          <div class="carousel-section">
            <el-carousel :interval="5000" arrow="always" height="300px">
              <el-carousel-item v-for="item in carouselData" :key="item.id">
                <div class="carousel-item" @click="goToJobDetail(item.jobId)">
                  <img :src="item.image" :alt="item.title" />
                  <div class="carousel-overlay">
                    <h3>{{ item.title }}</h3>
                  </div>
                </div>
              </el-carousel-item>
            </el-carousel>
          </div>
          
          <div class="filter-section">
            <div class="filter-row">
              <div class="filter-item">
                <span class="filter-label">薪资范围：</span>
                <el-select v-model="filter.minSalary" placeholder="不限" @change="handleFilterChange">
                  <el-option label="不限" :value="null" />
                  <el-option label="50元/天以上" :value="50" />
                  <el-option label="100元/天以上" :value="100" />
                  <el-option label="150元/天以上" :value="150" />
                </el-select>
              </div>
              
              <div class="filter-item">
                <span class="filter-label">结算方式：</span>
                <el-select v-model="filter.settlementType" placeholder="不限" @change="handleFilterChange">
                  <el-option label="不限" :value="null" />
                  <el-option label="日结" value="日结" />
                  <el-option label="周结" value="周结" />
                  <el-option label="月结" value="月结" />
                </el-select>
              </div>
              
              <div class="filter-item">
                <span class="filter-label">排序方式：</span>
                <el-select v-model="filter.sortBy" placeholder="发布时间" @change="handleFilterChange">
                  <el-option label="发布时间" value="createTime" />
                  <el-option label="薪资高低" value="salary" />
                </el-select>
              </div>
            </div>
          </div>
          
          <div class="jobs-list">
            <div v-loading="loading" class="job-cards">
              <div
                v-for="job in jobList"
                :key="job.id"
                class="job-card"
                @click="goToJobDetail(job.id)"
              >
                <div class="job-card-header">
                  <h3 class="job-title">{{ job.title || job.description }}</h3>
                  <el-tag v-if="job.isHot" type="danger" size="small">热门</el-tag>
                </div>
                
                <div class="job-info">
                  <div class="info-item salary">
                    <i class="el-icon-money"></i>
                    <span class="salary-value">{{ job.salaryDisplayText }}</span>
                  </div>
                  <div class="info-item">
                    <i class="el-icon-location-outline"></i>
                    <span>{{ job.address || job.location || '未指定' }}</span>
                  </div>
                  <div class="info-item">
                    <i class="el-icon-time"></i>
                    <span>{{ job.workTime || '时间灵活' }}</span>
                  </div>
                  <div class="info-item">
                    <i class="el-icon-user"></i>
                    <span>招聘 {{ job.recruitCount || 1 }} 人</span>
                  </div>
                </div>
                
                <div class="job-tags">
                  <el-tag v-if="job.categoryName" size="small" type="info">{{ job.categoryName }}</el-tag>
                  <el-tag v-if="job.settlementTypeText" size="small">{{ job.settlementTypeText }}</el-tag>
                  <el-tag v-if="job.genderRequireText && job.genderRequireText !== '不限'" size="small" type="warning">{{ job.genderRequireText }}</el-tag>
                </div>
                
                <div class="job-footer">
                  <span class="job-merchant">
                    {{ job.companyName || job.merchantName || job.publisherName || '平台商家' }}
                    <el-button type="danger" size="mini" plain class="report-btn-inline" @click.stop="reportJob(job)">
                      举报
                    </el-button>
                  </span>
                  <span class="job-date">{{ formatDate(job.publishTime || job.createdAt || job.createTime) }}</span>
                </div>
                
                <div class="job-actions" @click.stop>
                  <el-button type="primary" size="small" @click="applyForJob(job)">
                    立即申请
                  </el-button>
                </div>
              </div>
            </div>
            
            <div v-if="jobList.length === 0 && !loading" class="empty-state">
              <i class="el-icon-box"></i>
              <p>暂无兼职信息</p>
              <el-button type="primary" @click="loadJobList" class="refresh-button">
                刷新试试
              </el-button>
            </div>
            
            <div v-if="total > 0" class="pagination">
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
      </div>
    </div>
    
    <Footer />

    <!-- 举报弹窗 -->
    <el-dialog title="举报兼职" :visible.sync="reportDialogVisible" width="500px">
      <el-form :model="reportForm" :rules="reportRules" ref="reportForm" label-width="100px">
        <el-form-item label="兼职标题">
          <div>{{ currentReportJob?.title || '-' }}</div>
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
      <div slot="footer" class="dialog-footer">
        <el-button @click="reportDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReport" :loading="reportLoading">提交举报</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
/* eslint-disable vue/multi-word-component-names */
import StudentNavbar from '@/components/StudentNavbar.vue'
import Footer from '@/components/Footer.vue'
import { jobApi, carouselApi, categoryApi, reportApi } from '@/api'

export default {
  name: 'StudentJobs',
  components: {
    StudentNavbar,
    Footer
  },
  data() {
    return {
      carouselData: [],
      categories: ['全部'],
      currentCategory: '全部',
      jobList: [],
      loading: false,
      pageNum: 1,
      pageSize: 12,
      total: 0,
      filter: {
        minSalary: null,
        settlementType: null,
        sortBy: 'createTime'
      },
      reportDialogVisible: false,
      reportLoading: false,
      currentReportJob: null,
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
    this.loadCategories()
    this.loadJobList()
    this.loadCarousels()
  },
  methods: {
    async loadCategories() {
      try {
        const res = await categoryApi.getCategories()
        if (res.code === 200 && res.data) {
          const categoryNames = res.data.map(c => c.name)
          this.categories = ['全部', ...categoryNames]
        }
      } catch (error) {
        console.error('获取分类列表失败', error)
      }
    },
    async loadCarousels() {
      try {
        const res = await carouselApi.getCarousels()
        if (res.code === 200 && res.data) {
          this.carouselData = res.data.map(item => ({
            id: item.id,
            image: item.image,
            title: item.title,
            jobId: item.jobId
          }))
        }
      } catch (error) {
        console.error('获取轮播图失败:', error)
      }
    },
    async loadJobList() {
      this.loading = true
      
      try {
        const requestBase = {
          pageNum: 1,
          pageSize: 1000
        }
        const responses = await Promise.all([
          jobApi.getJobList({ ...requestBase, status: 1 }),
          jobApi.getJobList({ ...requestBase, status: 2 })
        ])
        
        const allJobs = responses.flatMap(res => this.getJobRecords(res.data)).map(this.normalizeJob)
        const uniqueJobs = Array.from(new Map(allJobs.map(job => [job.id, job])).values())
        this.jobList = uniqueJobs
        this.total = uniqueJobs.length
          
        // 根据分类筛选
        if (this.currentCategory !== '全部') {
          this.jobList = this.jobList.filter(job =>
            job.categoryName === this.currentCategory ||
            job.category === this.currentCategory
          )
        }
        
        // 根据薪资筛选
        if (this.filter.minSalary) {
          this.jobList = this.jobList.filter(job => {
            const salary = this.parseSalary(job.salary)
            return salary >= this.filter.minSalary
          })
        }
        
        // 根据结算方式筛选
        if (this.filter.settlementType) {
          this.jobList = this.jobList.filter(job =>
            job.settlementTypeText === this.filter.settlementType
          )
        }
        
        // 排序
        if (this.filter.sortBy === 'salary') {
          this.jobList.sort((a, b) => this.parseSalary(b.salary) - this.parseSalary(a.salary))
        }

        this.total = this.jobList.length
        const start = (this.pageNum - 1) * this.pageSize
        this.jobList = this.jobList.slice(start, start + this.pageSize)
      } catch (error) {
        console.error('获取兼职列表失败', error)
        this.$message.error(error.message || '获取兼职列表失败')
      } finally {
        this.loading = false
      }
    },
    
    parseSalary(salary) {
      if (!salary) return 0
      const match = String(salary).match(/\d+/)
      return match ? parseInt(match[0]) : 0
    },

    getJobRecords(data) {
      if (Array.isArray(data)) return data
      return data?.records || data?.list || []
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
      const settlementTypeMap = {
        1: '日结',
        2: '周结',
        3: '月结',
        4: '完工结算'
      }
      const genderRequireMap = {
        0: '不限',
        1: '男',
        2: '女'
      }
      const salaryUnit = salaryTypeMap[job.salaryType] || '/天'
      const recruitCount = job.recruitCount || 1
      const appliedCount = job.appliedCount || job.applyCount || 0

      return {
        ...job,
        salaryDisplayText: job.salaryDisplay || `${job.salary || 0}${salaryUnit}`,
        settlementTypeText: settlementTypeMap[job.settlementType] || job.settlementType,
        genderRequireText: genderRequireMap[job.genderRequire] || job.genderRequire,
        total: recruitCount,
        remaining: Math.max(0, recruitCount - appliedCount),
        publisherName: job.companyName || job.merchantName || job.publisherName
      }
    },
    
    getSalaryUnit(salaryType) {
      const unitMap = {
        1: '/小时',
        2: '/天',
        3: '/月',
        4: '/次',
        'hour': '/小时',
        'day': '/天',
        'month': '/月',
        'task': '/次'
      }
      return unitMap[salaryType] || '/天'
    },
    
    formatDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      const now = new Date()
      const diff = now - date
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      
      if (days === 0) return '今天'
      if (days === 1) return '昨天'
      if (days < 7) return `${days}天前`
      return date.toLocaleDateString()
    },
    
    handleCategoryChange(category) {
      this.currentCategory = category
      this.pageNum = 1
      this.loadJobList()
    },
    
    handleFilterChange() {
      this.pageNum = 1
      this.loadJobList()
    },
    
    handlePageChange(page) {
      this.pageNum = page
      this.loadJobList()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    
    goToJobDetail(id) {
      if (id) {
        sessionStorage.setItem('currentJobId', String(id))
      }
      this.$router.push('/job-detail')
    },
    
    applyForJob(job) {
      this.goToJobDetail(job.id)
    },
    reportJob(job) {
      this.currentReportJob = job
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
            reporterType: 'student',
            targetType: 'job',
            targetId: this.currentReportJob.id,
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
.student-jobs {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.jobs-container {
  flex: 1;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
}

.jobs-content {
  display: flex;
  gap: 20px;
  margin-top: 20px;
}

.sidebar-left {
  width: 200px;
  flex-shrink: 0;
}

.category-menu {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  position: sticky;
  top: 80px;
}

.category-title {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 15px 20px;
  font-size: 16px;
  font-weight: bold;
}

.category-item {
  padding: 12px 20px;
  cursor: pointer;
  transition: all 0.3s;
  color: #606266;
  border-bottom: 1px solid #f0f0f0;
}

.category-item:hover {
  background: #f5f7fa;
  color: #409EFF;
}

.category-item.active {
  background: #ecf5ff;
  color: #409EFF;
  border-left: 3px solid #409EFF;
}

.main-content {
  flex: 1;
  min-width: 0;
}

.carousel-section {
  margin-bottom: 20px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.carousel-item {
  position: relative;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.carousel-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  padding: 20px;
}

.carousel-overlay h3 {
  color: #fff;
  font-size: 20px;
  margin: 0;
}

.filter-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.filter-row {
  display: flex;
  gap: 30px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-label {
  color: #606266;
  font-size: 14px;
}

.jobs-list {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.job-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.job-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s;
  background: #fff;
  display: flex;
  flex-direction: column;
}

.job-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
  border-color: #409EFF;
}

.job-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.job-title {
  font-size: 16px;
  color: #2c3e50;
  margin: 0;
  flex: 1;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.job-info {
  margin-bottom: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  color: #606266;
  font-size: 14px;
}

.info-item i {
  color: #909399;
}

.info-item.salary .salary-value {
  color: #E6A23C;
  font-weight: bold;
  font-size: 18px;
}

.job-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.job-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  margin-top: auto;
}

.job-merchant {
  color: #909399;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.report-btn-inline {
  padding: 2px 8px;
  font-size: 12px;
}

.job-date {
  color: #909399;
  font-size: 12px;
}

.job-actions {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.job-actions .el-button {
  width: 100%;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: #909399;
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
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

@media (max-width: 1024px) {
  .jobs-content {
    flex-direction: column;
  }
  
  .sidebar-left {
    width: 100%;
  }
  
  .category-menu {
    position: static;
    display: flex;
    overflow-x: auto;
  }
  
  .category-title {
    flex-shrink: 0;
  }
  
  .category-item {
    flex-shrink: 0;
    border-bottom: none;
    border-left: none;
  }
  
  .category-item.active {
    border-left: none;
    border-bottom: 3px solid #409EFF;
  }
  
  .job-cards {
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }
}

@media (max-width: 768px) {
  .jobs-container {
    padding: 10px;
  }
  
  .filter-row {
    flex-direction: column;
    gap: 15px;
  }
  
  .filter-item {
    width: 100%;
  }
  
  .filter-item .el-select {
    flex: 1;
  }
  
  .job-cards {
    grid-template-columns: 1fr;
  }
}
</style>
