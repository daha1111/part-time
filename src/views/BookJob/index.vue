<template>
  <div class="book-job">
    <AppNavbar />
    
    <div class="book-container">
      <div class="book-content">
        <div class="book-main">
          <div v-loading="loading" class="book-card">
            <div class="card-header">
              <h2>预定兼职</h2>
            </div>
            
            <div v-if="jobDetail" class="job-summary">
              <h3>{{ jobDetail.title }}</h3>
              <div class="summary-info">
                <span><i class="el-icon-money"></i> {{ jobDetail.salary }}</span>
                <span><i class="el-icon-location-outline"></i> {{ jobDetail.location }}</span>
                <span><i class="el-icon-user"></i> 剩余名额：{{ jobDetail.remaining || jobDetail.remainingCount || 0 }} / {{ jobDetail.recruitCount || jobDetail.total || 1 }}</span>
              </div>
            </div>
            
            <el-form
              ref="bookForm"
              :model="bookForm"
              :rules="bookRules"
              class="book-form"
              label-width="100px"
            >
              <el-form-item label="姓名" prop="name">
                <el-input
                  v-model="bookForm.name"
                  placeholder="请输入您的姓名"
                  size="large"
                />
              </el-form-item>
              
              <el-form-item label="手机号" prop="phone">
                <el-input
                  v-model="bookForm.phone"
                  placeholder="请输入手机号"
                  size="large"
                />
              </el-form-item>
              
              <el-form-item label="可工作时间" prop="availableTime">
                <el-input
                  v-model="bookForm.availableTime"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入您的可工作时间，如：周末全天、工作日晚上等"
                />
              </el-form-item>
              
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="bookForm.remark"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入备注信息（选填）"
                />
              </el-form-item>
              
              <el-form-item>
                <el-button
                  type="primary"
                  size="large"
                  :loading="submitting"
                  :disabled="!jobDetail || (jobDetail.remaining || jobDetail.remainingCount || 0) <= 0"
                  class="submit-button"
                  @click="handleSubmit"
                >
                  {{ !jobDetail || (jobDetail.remaining || jobDetail.remainingCount || 0) > 0 ? '提交预定' : '名额已满' }}
                </el-button>
                <el-button size="large" @click="goBack">取消</el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>
    </div>
    
    <Footer />
  </div>
</template>

<script>
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import { jobApi, bookingApi } from '@/api'
import { mapGetters } from 'vuex'

export default {
  name: 'BookJob',
  components: {
    AppNavbar: Navbar,
    Footer
  },
  data() {
    const validateName = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入姓名'))
      } else if (value.length < 2) {
        callback(new Error('姓名至少2个字符'))
      } else {
        callback()
      }
    }
    
    const validatePhone = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入手机号'))
      } else if (!/^1[3-9]\d{9}$/.test(value)) {
        callback(new Error('手机号格式不正确'))
      } else {
        callback()
      }
    }
    
    const validateAvailableTime = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入可工作时间'))
      } else if (value.length < 5) {
        callback(new Error('请详细描述您的可工作时间'))
      } else {
        callback()
      }
    }
    
    return {
      jobDetail: null,
      loading: false,
      submitting: false,
      bookForm: {
        name: '',
        phone: '',
        availableTime: '',
        remark: ''
      },
      bookRules: {
        name: [{ validator: validateName, trigger: 'blur' }],
        phone: [{ validator: validatePhone, trigger: 'blur' }],
        availableTime: [{ validator: validateAvailableTime, trigger: 'blur' }]
      }
    }
  },
  computed: {
    ...mapGetters('user', ['userInfo'])
  },
  created() {
    this.loadJobDetail()
    this.initForm()
  },
  methods: {
    async loadJobDetail() {
      this.loading = true
      
      try {
        const res = await jobApi.getJobDetail(this.$route.params.id)
        const job = res.data
        // 转换字段：后端返回recruitCount和appliedCount，前端需要remaining和total
        const recruitCount = job.recruitCount || 1
        const appliedCount = job.appliedCount || 0
        const remaining = Math.max(0, recruitCount - appliedCount)
        
        this.jobDetail = {
          ...job,
          total: recruitCount,
          remaining: remaining,
          remainingCount: remaining
        }
        
        // 如果已招满，禁用提交按钮
        if (remaining <= 0) {
          this.$message.warning('该岗位已招满')
        }
      } catch (error) {
        this.$message.error(error.message || '获取兼职信息失败')
        this.$router.go(-1)
      } finally {
        this.loading = false
      }
    },
    
    initForm() {
      if (this.userInfo) {
        this.bookForm.name = this.userInfo.name
        this.bookForm.phone = this.userInfo.phone
      }
    },
    
    async handleSubmit() {
      const valid = await this.$refs.bookForm.validate().catch(() => false)
      if (!valid) return
      
      this.submitting = true
      
      try {
        const res = await bookingApi.bookJob({
          userId: this.userInfo.id,
          jobId: this.jobDetail.id,
          name: this.bookForm.name,
          phone: this.bookForm.phone,
          availableTime: this.bookForm.availableTime,
          remark: this.bookForm.remark
        })
        
        // 如果已经申请过
        if (res.data && res.data.alreadyApplied) {
          this.$message.warning('您已投递过该岗位')
          this.$router.push('/student/applications')
          return
        }

        this.$message.success('预定成功！')
        this.$router.push('/student/applications')
      } catch (error) {
        this.$message.error(error.message || '预定失败')
      } finally {
        this.submitting = false
      }
    },
    
    goBack() {
      this.$router.go(-1)
    }
  }
}
</script>

<style scoped>
.book-job {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.book-container {
  flex: 1;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
}

.book-content {
  margin-top: 20px;
}

.book-main {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.book-card {
  padding: 30px;
}

.card-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header h2 {
  font-size: 24px;
  color: #2c3e50;
  margin: 0;
}

.job-summary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 30px;
}

.job-summary h3 {
  font-size: 18px;
  margin: 0 0 15px 0;
}

.summary-info {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.summary-info span {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
}

.book-form {
  margin-bottom: 30px;
}

.submit-button {
  width: 200px;
}

@media (max-width: 768px) {
  .book-container {
    padding: 10px;
  }
  
  .book-card {
    padding: 20px;
  }
  
  .card-header h2 {
    font-size: 20px;
  }
  
  .job-summary h3 {
    font-size: 16px;
  }
  
  .summary-info {
    flex-direction: column;
    gap: 10px;
  }
  
  .book-form {
    label-width: 80px;
  }
  
  .submit-button {
    width: 100%;
  }
}
</style>
