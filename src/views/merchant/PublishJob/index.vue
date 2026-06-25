<template>
  <div class="merchant-publish-job">
    <MerchantNavbar />
    
    <div class="publish-job-container">
      <!-- 欢迎区头部 -->
      <div class="page-welcome">
        <div class="welcome-left">
          <h2 class="page-title">发布兼职</h2>
          <p class="page-subtitle">填写以下信息发布新的兼职岗位</p>
        </div>
        <div class="welcome-right">
          <el-button class="btn-outline" size="small" plain @click="$router.push('/merchant/manage-jobs')">
            <i class="el-icon-s-grid"></i> 管理兼职
          </el-button>
        </div>
      </div>
      
      <div class="publish-job-form">
        <el-form
          ref="jobForm"
          :model="jobForm"
          :rules="jobRules"
          label-width="120px"
          class="job-form"
        >
          <!-- 基本信息区 -->
          <div class="form-section-title">
            <span class="section-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="14" height="14" rx="3" stroke="#6B95A8" stroke-width="1.2"/>
                <line x1="4.5" y1="5" x2="11.5" y2="5" stroke="#6B95A8" stroke-width="1.2"/>
                <line x1="4.5" y1="8" x2="11.5" y2="8" stroke="#6B95A8" stroke-width="1.2"/>
                <line x1="4.5" y1="11" x2="8.5" y2="11" stroke="#6B95A8" stroke-width="1.2"/>
              </svg>
            </span>
            基本信息
          </div>
          
          <el-form-item label="兼职标题" prop="title">
            <el-input v-model="jobForm.title" placeholder="请输入兼职标题" size="large" />
          </el-form-item>
          
          <el-form-item label="兼职分类" prop="categoryId">
            <el-select v-model="jobForm.categoryId" placeholder="请选择兼职分类" size="large">
              <el-option
                v-for="cat in categories"
                :key="cat.id"
                :label="cat.name"
                :value="cat.id"
              />
            </el-select>
          </el-form-item>
          
          <el-form-item label="岗位描述" prop="description">
            <el-input
              v-model="jobForm.description"
              type="textarea"
              placeholder="请输入岗位描述"
              rows="3"
              size="large"
            />
          </el-form-item>
          
          <!-- 薪资与工作信息区 -->
          <div class="form-section-title">
            <span class="section-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6.5" stroke="#6B95A8" stroke-width="1.2"/>
                <path d="M5.5 8L7 9.5L10.5 6" stroke="#6B95A8" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            薪资与工作信息
          </div>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="薪资" prop="salary">
                <el-input-number v-model="jobForm.salary" :min="0" :precision="2" size="large" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="薪资单位" prop="salaryType">
                <el-select v-model="jobForm.salaryType" placeholder="请选择" size="large">
                  <el-option label="元/小时" :value="1" />
                  <el-option label="元/天" :value="2" />
                  <el-option label="元/月" :value="3" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-form-item label="结算方式" prop="settlementType">
            <el-radio-group v-model="jobForm.settlementType">
              <el-radio :label="1">日结</el-radio>
              <el-radio :label="2">周结</el-radio>
              <el-radio :label="3">月结</el-radio>
              <el-radio :label="4">做完结算</el-radio>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item label="工作地点" prop="location">
            <el-input v-model="jobForm.location" placeholder="请输入工作地点" size="large" />
          </el-form-item>
          
          <el-form-item label="详细地址" prop="address">
            <el-input v-model="jobForm.address" placeholder="请输入详细地址" size="large" />
          </el-form-item>
          
          <el-form-item label="工作时间" prop="workTime">
            <el-input v-model="jobForm.workTime" placeholder="例如：周一至周五 9:00-18:00" size="large" />
          </el-form-item>
          
          <el-form-item label="招聘人数" prop="recruitCount">
            <el-input-number v-model="jobForm.recruitCount" :min="1" :max="100" size="large" />
          </el-form-item>
          
          <!-- 岗位要求与联系方式区 -->
          <div class="form-section-title">
            <span class="section-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="6" cy="5" r="2.5" stroke="#6B95A8" stroke-width="1.2"/>
                <path d="M1.5 13.5C1.5 11 3.5 9 6 9C8.5 9 10.5 11 10.5 13.5" stroke="#6B95A8" stroke-width="1.2" stroke-linecap="round"/>
              </svg>
            </span>
            岗位要求与联系方式
          </div>
          <el-form-item label="岗位要求" prop="requirements">
            <el-input
              v-model="jobForm.requirements"
              type="textarea"
              placeholder="请输入岗位要求"
              rows="3"
              size="large"
            />
          </el-form-item>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="性别要求" prop="genderRequire">
                <el-select v-model="jobForm.genderRequire" placeholder="请选择" size="large">
                  <el-option label="不限" :value="0" />
                  <el-option label="男" :value="1" />
                  <el-option label="女" :value="2" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="学历要求" prop="educationRequire">
                <el-select v-model="jobForm.educationRequire" placeholder="请选择" size="large">
                  <el-option label="不限" :value="0" />
                  <el-option label="初中及以上" :value="1" />
                  <el-option label="高中及以上" :value="2" />
                  <el-option label="大专及以上" :value="3" />
                  <el-option label="本科及以上" :value="4" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-form-item label="年龄要求" prop="ageRequire">
            <el-input v-model="jobForm.ageRequire" placeholder="例如：18-25岁" size="large" />
          </el-form-item>
          
          <el-form-item label="联系人" prop="contactName">
            <el-input v-model="jobForm.contactName" placeholder="请输入联系人姓名" size="large" />
          </el-form-item>
          
          <el-form-item label="联系电话" prop="contactPhone">
            <el-input v-model="jobForm.contactPhone" placeholder="请输入联系电话" size="large" />
          </el-form-item>
          
          <el-form-item class="form-actions">
            <el-button class="btn-submit" size="large" @click="handleSubmit" :loading="loading">
              <i class="el-icon-upload2"></i> 发布兼职
            </el-button>
            <el-button class="btn-reset" size="large" @click="resetForm">
              重置表单
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
import MerchantNavbar from '@/components/MerchantNavbar.vue'
import { jobApi, categoryApi } from '@/api'

export default {
  name: 'MerchantPublishJob',
  components: {
    MerchantNavbar
  },
  data() {
    return {
      loading: false,
      categories: [],
      jobForm: {
        title: '',
        categoryId: null,
        description: '',
        salary: 0,
        salaryType: 1,
        settlementType: 1,
        location: '',
        address: '',
        workTime: '',
        recruitCount: 1,
        requirements: '',
        genderRequire: 0,
        educationRequire: 0,
        ageRequire: '',
        contactName: '',
        contactPhone: ''
      },
      jobRules: {
        title: [
          { required: true, message: '请输入兼职标题', trigger: 'blur' },
          { min: 2, max: 50, message: '标题长度在 2 到 50 个字符', trigger: 'blur' }
        ],
        categoryId: [
          { required: true, message: '请选择兼职分类', trigger: 'change' }
        ],
        salary: [
          { required: true, message: '请输入薪资', trigger: 'blur' }
        ],
        location: [
          { required: true, message: '请输入工作地点', trigger: 'blur' }
        ],
        workTime: [
          { required: true, message: '请输入工作时间', trigger: 'blur' }
        ],
        recruitCount: [
          { required: true, message: '请输入招聘人数', trigger: 'blur' }
        ],
        requirements: [
          { required: true, message: '请输入岗位要求', trigger: 'blur' }
        ],
        contactName: [
          { required: true, message: '请输入联系人', trigger: 'blur' }
        ],
        contactPhone: [
          { required: true, message: '请输入联系电话', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    this.loadCategories()
  },
  methods: {
    async loadCategories() {
      try {
        const res = await categoryApi.getCategories()
        this.categories = res.data || []
      } catch (error) {
        console.error('加载分类失败:', error)
      }
    },
    handleSubmit() {
      this.$refs.jobForm.validate(async valid => {
        if (!valid) return
        
        this.loading = true
        
        try {
          // 调试日志
          console.log('发布兼职数据:', JSON.stringify(this.jobForm, null, 2))
          const res = await jobApi.publishJob(this.jobForm)
          
          if (res.code === 200) {
            this.$message.success('兼职提交成功，请等待管理员审核')
            this.$router.push('/merchant/manage-jobs')
          } else {
            this.$message.error(res.message || '发布失败')
          }
        } catch (error) {
          this.$message.error(error.message || '发布失败，请重试')
        } finally {
          this.loading = false
        }
      })
    },
    resetForm() {
      this.$refs.jobForm.resetFields()
      this.jobForm.recruitCount = 1
      this.jobForm.salary = 0
      this.jobForm.salaryType = 1
      this.jobForm.settlementType = 1
      this.jobForm.genderRequire = 0
      this.jobForm.educationRequire = 0
    }
  }
}
</script>

<style scoped>
.merchant-publish-job {
  min-height: 100vh;
  background: #f4f6f9;
  background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 28px 28px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  -webkit-font-smoothing: antialiased;
}

.publish-job-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px 32px;
}

/* ========== 页面欢迎区 ========== */
.page-welcome {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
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

.btn-outline {
  border: 1px solid #e2e8f0;
  color: #475569;
  background: #FFFFFF;
  font-size: 13px;
  padding: 7px 16px;
  border-radius: 6px;
  font-weight: 400;
  transition: all 0.2s;
}

.btn-outline:hover {
  border-color: #cbd5e1;
  color: #1e3a5f;
}

/* ========== 表单卡片 ========== */
.publish-job-form {
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 28px 32px;
}

/* ========== 分区标题 ========== */
.form-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #1e3a5f;
  padding-bottom: 12px;
  margin-bottom: 18px;
  border-bottom: 1px solid #e2e8f0;
}

.form-section-title:not(:first-child) {
  margin-top: 28px;
}

.section-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: rgba(107, 149, 168, 0.08);
  border-radius: 6px;
}

/* ========== 表单动作按钮 ========== */
.form-actions {
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
}

.form-actions ::v-deep .el-form-item__content {
  display: flex;
  gap: 12px;
}

.btn-submit {
  background: linear-gradient(135deg, #1e3a5f, #ff8c42) !important;
  border: none !important;
  color: #FFFFFF !important;
  font-size: 14px !important;
  font-weight: 500 !important;
  padding: 10px 28px !important;
  border-radius: 6px !important;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(255, 140, 66, 0.25) !important;
}

.btn-submit:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  box-shadow: 0 4px 12px rgba(255, 140, 66, 0.35) !important;
  transform: translateY(-1px);
}

.btn-submit.is-loading {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  opacity: 0.8;
}

.btn-reset {
  border: 1px solid #e2e8f0 !important;
  color: #475569 !important;
  background: #FFFFFF !important;
  font-size: 14px !important;
  font-weight: 400 !important;
  padding: 10px 24px !important;
  border-radius: 6px !important;
  transition: all 0.2s;
}

.btn-reset:hover {
  border-color: #cbd5e1 !important;
  color: #1e3a5f !important;
}

/* ========== 全局覆盖 Element UI 组件 ========== */
/* 表单标签 */
.publish-job-form ::v-deep .el-form-item__label {
  color: #475569;
  font-weight: 500;
  font-size: 13px;
}

/* 输入框 */
.publish-job-form ::v-deep .el-input__inner,
.publish-job-form ::v-deep .el-textarea__inner {
  border-color: #e2e8f0;
  border-radius: 6px;
  color: #1e3a5f;
  font-size: 13px;
  transition: border-color 0.2s;
}

.publish-job-form ::v-deep .el-input__inner:hover,
.publish-job-form ::v-deep .el-textarea__inner:hover {
  border-color: #cbd5e1;
}

.publish-job-form ::v-deep .el-input__inner:focus,
.publish-job-form ::v-deep .el-textarea__inner:focus,
.publish-job-form ::v-deep .el-input.is-focus .el-input__inner {
  border-color: #64748b;
}

.publish-job-form ::v-deep .el-textarea__inner {
  font-family: inherit;
}

/* Select 下拉框 */
.publish-job-form ::v-deep .el-select .el-input__inner {
  border-color: #e2e8f0;
}

/* Input Number */
.publish-job-form ::v-deep .el-input-number .el-input__inner {
  border-color: #e2e8f0;
}

/* Radio */
.publish-job-form ::v-deep .el-radio__input.is-checked .el-radio__inner {
  border-color: #1e3a5f;
  background: #1e3a5f;
}

.publish-job-form ::v-deep .el-radio__input.is-checked + .el-radio__label {
  color: #1e3a5f;
}

/* 必填星号 */
.publish-job-form ::v-deep .el-form-item.is-required .el-form-item__label::before {
  color: #ff8c42;
}

/* 校验错误 */
.publish-job-form ::v-deep .el-form-item.is-error .el-input__inner,
.publish-job-form ::v-deep .el-form-item.is-error .el-textarea__inner {
  border-color: #FF4D4F;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .publish-job-container {
    padding: 16px;
  }
  
  .page-welcome {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .publish-job-form {
    padding: 20px 16px;
  }
  
  .form-actions ::v-deep .el-form-item__content {
    flex-wrap: wrap;
  }
  
  .btn-submit,
  .btn-reset {
    width: 100%;
  }
}
</style>