<template>
  <div class="merchant-publish-job">
    <MerchantNavbar />
    
    <div class="publish-job-container">
      <div class="publish-job-header">
        <h2>发布兼职</h2>
        <p>填写以下信息发布新的兼职岗位</p>
      </div>
      
      <div class="publish-job-form">
        <el-form
          ref="jobForm"
          :model="jobForm"
          :rules="jobRules"
          label-width="120px"
        >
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
          
          <el-form-item>
            <el-button type="primary" size="large" @click="handleSubmit" :loading="loading">
              发布兼职
            </el-button>
            <el-button size="large" @click="resetForm">
              重置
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
            this.$message.success('兼职发布成功')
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
  background: #f5f7fa;
}

.publish-job-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.publish-job-header {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.publish-job-header h2 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.publish-job-header p {
  margin: 0;
  color: #606266;
}

.publish-job-form {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .publish-job-container {
    padding: 10px;
  }
  
  .publish-job-form {
    padding: 15px;
  }
  
  .el-form-item {
    margin-bottom: 15px;
  }
}
</style>