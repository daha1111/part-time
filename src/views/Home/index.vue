<template>
  <div class="home">
    <Navbar />
    
    <div class="home-container">
      <div class="home-topbar">
        <div>
          <h2 class="home-title">兼职市场</h2>
          <p class="home-subtitle">浏览适合你的校园兼职岗位</p>
        </div>
        <el-button type="primary" :icon="Document" @click="goToApplications">
          我的预定
        </el-button>
      </div>

      <div class="home-content">
        <div class="sidebar-left">
          <div class="category-menu">
            <div class="category-title">兼职分类</div>
            <div
              v-for="category in displayCategories"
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
                <div class="carousel-item">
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
                  <el-option label="50元/小时以上" :value="50" />
                  <el-option label="100元/小时以上" :value="100" />
                  <el-option label="150元/小时以上" :value="150" />
                </el-select>
              </div>
              
              <div class="filter-item">
                <span class="filter-label">排序方式：</span>
                <el-select v-model="filter.sortBy" placeholder="发布时间" @change="handleFilterChange">
                  <el-option label="发布时间" value="time" />
                  <el-option label="薪资高低" value="salary" />
                </el-select>
              </div>
            </div>
          </div>
          
          <div class="job-list">
            <div v-loading="loading" class="job-cards">
              <div
                v-for="job in jobList"
                :key="job.id"
                class="job-card"
                @click="goToJobDetail(job.id)"
              >
                <div class="job-card-header">
                  <h3 class="job-title">{{ job.title }}</h3>
                  <el-tag v-if="job.isHot" type="danger" size="small">热门</el-tag>
                </div>
                
                <div class="job-info">
                  <div class="info-item">
                    <i class="el-icon-money"></i>
                    <span>{{ job.salaryDisplayText }}</span>
                  </div>
                  <div class="info-item">
                    <i class="el-icon-location-outline"></i>
                    <span>{{ job.location }}</span>
                  </div>
                  <div class="info-item">
                    <i class="el-icon-time"></i>
                    <span>{{ job.workTime }}</span>
                  </div>
                </div>
                
                <div class="job-footer">
                  <span class="job-type">{{ job.categoryName || job.type || '兼职' }}</span>
                  <span class="job-merchant" @click.stop>
                    <el-button v-if="isLogin" type="danger" size="mini" plain class="report-btn-inline" @click.stop="reportJob(job)">
                      举报
                    </el-button>
                  </span>
                  <span class="job-remaining">剩余 {{ job.remaining }}/{{ job.total }} 名额</span>
                </div>

                <div class="job-actions" @click.stop>
                  <el-button type="primary" size="small" @click="goToJobDetail(job.id)">
                    立即申请
                  </el-button>
                </div>
              </div>
            </div>
            
            <div v-if="jobList.length === 0 && !loading" class="empty-state">
              <i class="el-icon-box"></i>
              <p>{{ searchKeyword ? `暂无与"${searchKeyword}"相关的兼职` : '暂无兼职信息' }}</p>
              <el-button v-if="searchKeyword" type="primary" @click="clearSearch" class="back-button">
                返回全部兼职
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
    <el-dialog title="举报兼职" v-model="reportDialogVisible" width="500px" @click.stop>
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
      <template #footer><div class="dialog-footer">
        <el-button @click="reportDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReport" :loading="reportLoading">提交举报</el-button>
      </div></template>
    </el-dialog>
  </div>
</template>

<script>
/* eslint-disable vue/multi-word-component-names */
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import { jobApi, categoryApi, carouselApi, reportApi } from '@/api'
import { mapGetters } from 'vuex'

export default {
  name: 'Home',
  components: {
    Navbar,
    Footer
  },
  data() {
    return {
      categoriesData: [], // 从API获取的分类数据
      currentCategory: '全部',
      carouselData: [],
      jobList: [],
      loading: false,
      pageNum: 1,
      pageSize: 8,
      total: 0,
      filter: {
        minSalary: null,
        sortBy: 'time'
      },
      searchKeyword: '',
      // 举报相关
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
  computed: {
    ...mapGetters('user', ['isLogin', 'userInfo']),
    // 显示的分类列表，包含"全部"选项
    displayCategories() {
      const categoryNames = this.categoriesData.map(cat => cat.name)
      return ['全部', ...categoryNames]
    }
  },
  created() {
    if (this.$route.query.keyword) {
      this.searchKeyword = this.$route.query.keyword
    }
    this.loadCategories()
    this.loadJobList()
    this.loadCarousels()
  },
  watch: {
    '$route.query.keyword'(newKeyword) {
      if (newKeyword !== undefined) {
        this.searchKeyword = newKeyword
        this.pageNum = 1
        this.loadJobList()
      }
    }
  },
  methods: {
    async loadCategories() {
      try {
        const res = await categoryApi.getCategories()
        this.categoriesData = res.data || []
        // 分类数据加载完成后重新加载职位列表
        this.loadJobList()
      } catch (error) {
        console.error('获取分类失败:', error)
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
        // 查找当前分类对应的ID
        let categoryId = null
        if (this.currentCategory !== '全部') {
          const category = this.categoriesData.find(cat => cat.name === this.currentCategory)
          categoryId = category?.id || null
        }
        
        const requestBase = {
          categoryId: categoryId,
          keyword: this.searchKeyword,
          minSalary: this.filter.minSalary,
          pageNum: 1,
          pageSize: 1000
        }
        // 只请求已通过审核(status=1)的职位，不再包含已拒绝(status=2)
        const res = await jobApi.getJobList({ ...requestBase, status: 1 })
        let jobs = this.getJobRecords(res.data)
        jobs = Array.from(new Map(jobs.map(this.normalizeJob).map(job => [job.id, job])).values())

        // 客户端分类筛选（兜底，Mock API 不处理后端过滤）
        if (this.currentCategory !== '全部') {
          jobs = jobs.filter(job =>
            job.categoryName === this.currentCategory ||
            job.type === this.currentCategory ||
            job.category === this.currentCategory
          )
        }

        this.total = jobs.length
        const start = (this.pageNum - 1) * this.pageSize
        this.jobList = jobs.slice(start, start + this.pageSize)
      } catch (error) {
        this.$message.error(error.message || '获取兼职列表失败')
      } finally {
        this.loading = false
      }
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
    
    clearSearch() {
      this.searchKeyword = ''
      this.pageNum = 1
      this.$router.replace({ path: '/home' })
      this.loadJobList()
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

      return {
        ...job,
        total: recruitCount,
        remaining: Math.max(0, recruitCount - appliedCount),
        salaryDisplayText: job.salaryDisplay || `${job.salary || 0}${salaryUnit}`
      }
    },

    getJobRecords(data) {
      if (Array.isArray(data)) return data
      return data?.records || data?.list || []
    },

    goToJobDetail(id) {
      if (id) {
        sessionStorage.setItem('currentJobId', String(id))
      }
      this.$router.push('/job-detail')
    },

    goToApplications() {
      this.$router.push('/student/applications')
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
          await reportApi.submitReport({
            reporterId: this.userInfo?.id,
            reporterType: this.userInfo?.userType || 'student',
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
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.home-container {
  flex: 1;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
}

.home-topbar {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 18px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.home-title {
  margin: 0 0 6px 0;
  font-size: 20px;
  color: #2c3e50;
}

.home-subtitle {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.home-content {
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

.job-list {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.job-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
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
}

.job-info {
  margin-bottom: 15px;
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

.job-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.job-type {
  background: #ecf5ff;
  color: #409EFF;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
}

.job-remaining {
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
  border-radius: 12px;
  background: linear-gradient(135deg, #67d2b5, #34d399);
  border-color: #34d399;
}
.job-actions .el-button:hover {
  background: linear-gradient(135deg, #5bc4a2, #2bbd86);
  border-color: #2bbd86;
}
.job-actions .el-button:active {
  background: linear-gradient(135deg, #4cb894, #22ad78);
  border-color: #22ad78;
}

.job-merchant {
  display: flex;
  align-items: center;
  gap: 8px;
}

.report-btn-inline {
  padding: 2px 8px;
  font-size: 12px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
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

.empty-state .back-button {
  margin-top: 20px;
}

.pagination {
  display: flex;
  justify-content: center;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

@media (max-width: 1024px) {
  .home-content {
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
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
}

@media (max-width: 768px) {
  .home-container {
    padding: 10px;
  }

  .home-topbar {
    align-items: stretch;
    flex-direction: column;
  }

  .home-topbar .el-button {
    width: 100%;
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
