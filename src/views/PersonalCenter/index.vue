<template>
  <div class="personal-center">
    <Navbar />
    
    <div class="center-container">
      <div class="center-content">
        <div class="sidebar-wrapper">
          <Sidebar :active-menu="activeMenu" @menu-change="handleMenuChange" />
        </div>
        
        <div class="main-wrapper">
          <div class="content-card">
            <div v-if="activeMenu === 'info'" class="info-section">
              <div class="section-header">
                <h2>个人信息</h2>
              </div>
              
              <div class="user-info-display">
                <div class="info-row">
                  <span class="label">{{ accountLabel }}：</span>
                  <span class="value">{{ userInfo?.username || userInfo?.studentId || '-' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">姓名：</span>
                  <span class="value">{{ userInfo?.realName || userInfo?.name || '-' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">手机号：</span>
                  <span class="value">{{ userInfo?.phone || '-' }}</span>
                </div>
              </div>
              
              <div class="password-section">
                <h3>修改密码</h3>
                <el-form
                  ref="passwordForm"
                  :model="passwordForm"
                  :rules="passwordRules"
                  label-width="100px"
                  class="password-form"
                >
                  <el-form-item label="旧密码" prop="oldPassword">
                    <el-input
                      v-model="passwordForm.oldPassword"
                      type="password"
                      placeholder="请输入旧密码"
                      show-password
                    />
                  </el-form-item>

                  <el-form-item label="新密码" prop="newPassword">
                    <el-input
                      v-model="passwordForm.newPassword"
                      type="password"
                      placeholder="请输入新密码（至少6位）"
                      show-password
                    />
                  </el-form-item>
                  
                  <el-form-item label="确认密码" prop="confirmPassword">
                    <el-input
                      v-model="passwordForm.confirmPassword"
                      type="password"
                      placeholder="请再次输入新密码"
                      show-password
                    />
                  </el-form-item>
                  
                  <el-form-item>
                    <el-button
                      type="primary"
                      :loading="passwordLoading"
                      @click="handleUpdatePassword"
                    >
                      立即修改
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </div>
            
            <div v-if="activeMenu === 'bookings'" class="bookings-section">
              <div class="section-header">
                <h2>我的预定</h2>
              </div>
              
              <div v-loading="bookingsLoading" class="bookings-list">
                <div
                  v-for="booking in bookingList"
                  :key="booking.id"
                  class="booking-item"
                >
                  <div class="booking-header">
                    <h3>{{ booking.jobTitle }}</h3>
                    <el-tag :type="getStatusType(booking.status)">
                      {{ getStatusText(booking.status) }}
                    </el-tag>
                  </div>
                  
                  <div class="booking-info">
                    <div class="info-row">
                      <span class="label">录取情况：</span>
                      <span class="value status-value">{{ getStatusText(booking.status) }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">预定时间：</span>
                      <span class="value">{{ formatDate(booking.createdAt || booking.bookTime) }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">联系人：</span>
                      <span class="value">{{ booking.realName || booking.name }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">联系电话：</span>
                      <span class="value">{{ booking.phone }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">可工作时间：</span>
                      <span class="value">{{ booking.availableTime }}</span>
                    </div>
                    <div v-if="booking.remark" class="info-row">
                      <span class="label">备注：</span>
                      <span class="value">{{ booking.remark }}</span>
                    </div>
                    <div v-if="booking.handleRemark" class="info-row">
                      <span class="label">处理备注：</span>
                      <span class="value">{{ booking.handleRemark }}</span>
                    </div>
                  </div>
                  
                  <div v-if="canCancelBooking(booking)" class="booking-actions">
                    <el-button
                      type="danger"
                      size="small"
                      @click="handleCancelBooking(booking)"
                    >
                      取消预定
                    </el-button>
                  </div>
                </div>
                
                <div v-if="bookingList.length === 0 && !bookingsLoading" class="empty-state">
                  <i class="el-icon-document"></i>
                  <p>暂无预定记录</p>
                </div>
              </div>
            </div>

            <div v-if="activeMenu === 'resume'" class="resume-section">
              <div class="section-header">
                <h2>我的简历</h2>
              </div>

              <el-form
                ref="resumeForm"
                :model="resumeForm"
                :rules="resumeRules"
                label-width="100px"
                class="resume-form"
                v-loading="resumeLoading"
              >
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="姓名" prop="name">
                      <el-input v-model="resumeForm.name" placeholder="请输入姓名" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="性别">
                      <el-select v-model="resumeForm.gender" placeholder="请选择性别">
                        <el-option label="未填" :value="0" />
                        <el-option label="男" :value="1" />
                        <el-option label="女" :value="2" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="手机号" prop="phone">
                      <el-input v-model="resumeForm.phone" placeholder="请输入手机号" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="邮箱">
                      <el-input v-model="resumeForm.email" placeholder="请输入邮箱" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="学校">
                      <el-input v-model="resumeForm.school" placeholder="请输入学校" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="专业">
                      <el-input v-model="resumeForm.major" placeholder="请输入专业" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="学历">
                      <el-input v-model="resumeForm.education" placeholder="例如：本科在读" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="毕业年份">
                      <el-input-number v-model="resumeForm.graduationYear" :min="2020" :max="2040" />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-form-item label="技能特长">
                  <el-input v-model="resumeForm.skills" type="textarea" :rows="3" placeholder="例如：沟通能力、收银系统、Vue 基础等" />
                </el-form-item>

                <el-form-item label="经历">
                  <el-input v-model="resumeForm.experience" type="textarea" :rows="4" placeholder="请输入兼职、社团、项目或实习经历" />
                </el-form-item>

                <el-form-item label="自我介绍">
                  <el-input v-model="resumeForm.selfIntroduction" type="textarea" :rows="4" placeholder="简单介绍你的优势和可工作时间" />
                </el-form-item>

                <el-form-item>
                  <el-button type="primary" :loading="resumeSaving" @click="handleSaveResume">
                    保存简历
                  </el-button>
                </el-form-item>
              </el-form>
            </div>

            <div v-if="activeMenu === 'reports'" class="reports-section">
              <div class="section-header">
                <h2>我的举报</h2>
              </div>

              <div v-loading="reportsLoading" class="reports-list">
                <div
                  v-for="report in reportList"
                  :key="report.id"
                  class="report-item"
                >
                  <div class="report-header">
                    <div class="report-header-left">
                      <span class="report-type-tag">{{ report.reportType || '-' }}</span>
                      <span class="report-target">被举报方：{{ report.reportedUserName || report.reportedUserId || '-' }}</span>
                    </div>
                    <el-tag :type="getReportStatusTag(report.status)">
                      {{ getReportStatusText(report.status) }}
                    </el-tag>
                  </div>

                  <div class="report-body">
                    <div class="info-row">
                      <span class="label">举报内容：</span>
                      <span class="value">{{ report.content || '-' }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">举报时间：</span>
                      <span class="value">{{ formatDate(report.createdAt) }}</span>
                    </div>
                    <div v-if="report.evidence" class="info-row">
                      <span class="label">证据：</span>
                      <span class="value">
                        <a :href="report.evidence" target="_blank">查看证据</a>
                      </span>
                    </div>
                    <div v-if="report.handleRemark" class="info-row">
                      <span class="label">处理备注：</span>
                      <span class="value">{{ report.handleRemark }}</span>
                    </div>
                    <div v-if="report.handleTime" class="info-row">
                      <span class="label">处理时间：</span>
                      <span class="value">{{ formatDate(report.handleTime) }}</span>
                    </div>
                  </div>
                </div>

                <div v-if="reportList.length === 0 && !reportsLoading" class="empty-state">
                  <i class="el-icon-warning"></i>
                  <p>暂无举报记录</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <Footer />
  </div>
</template>

<script>
/* eslint-disable vue/no-unused-components */
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import Sidebar from '@/components/Sidebar.vue'
import { userApi, bookingApi, resumeApi, reportApi } from '@/api'
import { mapGetters } from 'vuex'

export default {
  name: 'PersonalCenter',
  components: {
    Navbar,
    Footer,
    Sidebar
  },
  computed: {
    ...mapGetters('user', ['userInfo', 'userType']),
    // 根据用户类型返回账号标签
    accountLabel() {
      if (this.userType === 'merchant') return '商家账号'
      if (this.userType === 'admin') return '管理员账号'
      return '学号/用户名'
    }
  },
  data() {
    const validateOldPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入旧密码'))
      } else {
        callback()
      }
    }

    const validateNewPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入新密码'))
      } else if (value.length < 6) {
        callback(new Error('密码长度不能少于6位'))
      } else if (value === this.passwordForm.oldPassword) {
        callback(new Error('新密码不能与旧密码相同'))
      } else {
        callback()
      }
    }
    
    const validateConfirmPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请确认密码'))
      } else if (value !== this.passwordForm.newPassword) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    
    return {
      activeMenu: 'info',
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      passwordRules: {
        oldPassword: [{ validator: validateOldPassword, trigger: 'blur' }],
        newPassword: [{ validator: validateNewPassword, trigger: 'blur' }],
        confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }]
      },
      passwordLoading: false,
      bookingList: [],
      bookingsLoading: false,
      resumeLoading: false,
      resumeSaving: false,
      resumeForm: {
        id: null,
        name: '',
        gender: 0,
        phone: '',
        email: '',
        education: '',
        school: '',
        major: '',
        graduationYear: new Date().getFullYear() + 2,
        skills: '',
        experience: '',
        selfIntroduction: '',
        isDefault: 1
      },
      resumeRules: {
        name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
        phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
      },
      reportList: [],
      reportsLoading: false
    }
  },
  created() {
    this.loadBookingList()
    this.initResumeForm()
  },
  methods: {
    handleMenuChange(menu) {
      this.activeMenu = menu
      if (menu === 'bookings') {
        this.loadBookingList()
      } else if (menu === 'resume') {
        this.loadResume()
      } else if (menu === 'reports') {
        this.loadReportList()
      }
    },
    
    async handleUpdatePassword() {
      this.$refs.passwordForm.validate(async valid => {
        if (!valid) return
        
        this.passwordLoading = true
        
        try {
          await userApi.updatePassword({
            userId: this.userInfo.id,
            oldPassword: this.passwordForm.oldPassword,
            newPassword: this.passwordForm.newPassword
          })
          
          // 同步更新 Mock 密码映射，确保后端挂了也能用新密码登录
          const mockKey = `${this.userType}_${this.userInfo.id}`
          const updatedPasswords = JSON.parse(localStorage.getItem('mockUpdatedPasswords') || '{}')
          updatedPasswords[mockKey] = this.passwordForm.newPassword
          localStorage.setItem('mockUpdatedPasswords', JSON.stringify(updatedPasswords))
          
          this.$message.success('密码修改成功，请重新登录')
          this.$store.dispatch('user/logout')
          this.$router.push('/login')
        } catch (error) {
          this.$message.error(error.message || '密码修改失败')
        } finally {
          this.passwordLoading = false
        }
      })
    },
    
    async loadBookingList() {
      this.bookingsLoading = true
      
      try {
        const res = await bookingApi.getBookingList()
        this.bookingList = res.data?.list || res.data?.records || []
        this.$store.dispatch('booking/setBookingList', this.bookingList)
      } catch (error) {
        this.$message.error(error.message || '获取预定列表失败')
      } finally {
        this.bookingsLoading = false
      }
    },

    initResumeForm() {
      if (!this.userInfo) return
      this.resumeForm.name = this.userInfo.realName || this.userInfo.name || ''
      this.resumeForm.phone = this.userInfo.phone || ''
    },

    async loadResume() {
      this.resumeLoading = true

      try {
        const res = await resumeApi.getMyResume()
        if (res.data) {
          this.resumeForm = {
            ...this.resumeForm,
            ...res.data,
            gender: res.data.gender ?? 0,
            isDefault: res.data.isDefault ?? 1
          }
        } else {
          this.initResumeForm()
        }
      } catch (error) {
        this.$message.error(error.message || '获取简历失败')
      } finally {
        this.resumeLoading = false
      }
    },

    handleSaveResume() {
      this.$refs.resumeForm.validate(async valid => {
        if (!valid) return

        this.resumeSaving = true
        try {
          const res = await resumeApi.saveResume(this.resumeForm)
          if (res.data) {
            this.resumeForm = {
              ...this.resumeForm,
              ...res.data
            }
          }
          this.$message.success('简历保存成功')
        } catch (error) {
          this.$message.error(error.message || '简历保存失败')
        } finally {
          this.resumeSaving = false
        }
      })
    },
    
    async handleCancelBooking(booking) {
      try {
        let cancelReason = ''
        if (this.isAcceptedBooking(booking)) {
          cancelReason = await this.$prompt('该预定已录用，取消时必须填写取消原因。', '取消预定', {
            confirmButtonText: '确认取消',
            cancelButtonText: '返回',
            inputType: 'textarea',
            inputPlaceholder: '请输入取消原因',
            inputValidator: value => {
              if (!value || !value.trim()) return '已录用的预定必须填写取消原因'
              return true
            }
          }).then(({ value }) => value.trim())
        } else {
          await this.$confirm('确定要取消这个预定吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          })
        }

        await bookingApi.cancelBooking(booking.id, cancelReason)
        this.$message.success('取消预定成功')
        this.loadBookingList()
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error(error.message || '取消预定失败')
        }
      }
    },
    
    getStatusType(status) {
      const statusMap = {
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
      return statusMap[status] || 'info'
    },

    getStatusText(status) {
      const statusMap = {
        0: '待处理',
        1: '待查看',
        2: '已录用',
        3: '已拒绝',
        4: '已取消'
      }
      return statusMap[status] || status || '未知'
    },

    isAcceptedBooking(booking) {
      return booking.status === 2 || booking.status === '已录用'
    },

    canCancelBooking(booking) {
      return booking.status === 1 || booking.status === '待查看'
    },

    async loadReportList() {
      this.reportsLoading = true
      try {
        const res = await reportApi.getMyReports({
          reporterId: this.userInfo?.id
        })
        this.reportList = res.data?.list || res.data?.records || []
      } catch (error) {
        this.$message.error(error.message || '获取举报列表失败')
      } finally {
        this.reportsLoading = false
      }
    },

    getReportStatusTag(status) {
      const map = { 0: 'warning', 1: 'success', 2: 'info' }
      return map[status] || 'info'
    },

    getReportStatusText(status) {
      const map = { 0: '待处理', 1: '已处理', 2: '已忽略' }
      return map[status] || '未知'
    },

    formatDate(dateStr) {
      if (!dateStr) return '-'
      const date = new Date(dateStr)
      if (Number.isNaN(date.getTime())) return dateStr
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }
}
</script>

<style scoped>
.personal-center {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.center-container {
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
}

.center-content {
  display: flex;
  gap: 20px;
  margin-top: 20px;
}

.sidebar-wrapper {
  width: 200px;
  flex-shrink: 0;
}

.main-wrapper {
  flex: 1;
  min-width: 0;
}

.content-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  min-height: 600px;
}

.section-header {
  padding: 20px 30px;
  border-bottom: 1px solid #f0f0f0;
}

.section-header h2 {
  font-size: 20px;
  color: #2c3e50;
  margin: 0;
}

.info-section {
  padding: 30px;
}

.user-info-display {
  background: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 30px;
}

.info-row {
  display: flex;
  margin-bottom: 15px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-row .label {
  color: #909399;
  min-width: 100px;
  font-size: 14px;
}

.info-row .value {
  color: #2c3e50;
  font-weight: 500;
  font-size: 14px;
}

.password-section {
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.password-section h3 {
  font-size: 16px;
  color: #2c3e50;
  margin-bottom: 20px;
}

.password-form {
  max-width: 500px;
}

.bookings-section,
.resume-section {
  padding: 30px;
}

.resume-form {
  max-width: 860px;
}

.reports-section {
  padding: 30px;
}

.reports-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.report-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  transition: all 0.3s;
}

.report-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.report-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.report-type-tag {
  background: #ecf5ff;
  color: #409EFF;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 13px;
  white-space: nowrap;
}

.report-target {
  color: #606266;
  font-size: 14px;
}

.report-body {
  margin-bottom: 10px;
}

.bookings-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.booking-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  transition: all 0.3s;
}

.booking-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.booking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.booking-header h3 {
  font-size: 16px;
  color: #2c3e50;
  margin: 0;
}

.booking-info {
  margin-bottom: 15px;
}

.booking-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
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
  margin: 0;
}

@media (max-width: 1024px) {
  .center-content {
    flex-direction: column;
  }
  
  .sidebar-wrapper {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .center-container {
    padding: 10px;
  }
  
  .info-section,
  .bookings-section,
  .resume-section {
    padding: 20px;
  }
  
  .section-header {
    padding: 15px 20px;
  }
  
  .password-form {
    max-width: 100%;
  }
  
  .booking-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
