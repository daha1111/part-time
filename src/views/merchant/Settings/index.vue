<template>
  <div class="merchant-settings">
    <MerchantNavbar />
    
    <div class="settings-container">
      <!-- 欢迎区头部 -->
      <div class="page-welcome">
        <div class="welcome-left">
          <h2 class="page-title">商家设置</h2>
          <p class="page-subtitle">管理商家信息和账户设置</p>
        </div>
        <div class="welcome-right">
          <div class="cert-mini">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L8.8 4.6L12.8 5.2L9.9 8L10.6 12L7 10.2L3.4 12L4.1 8L1.2 5.2L5.2 4.6L7 1Z" fill="#6B95A8"/>
            </svg>
            <span>认证商家</span>
          </div>
        </div>
      </div>
      
      <div class="settings-content">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <el-form
              ref="basicForm"
              :model="basicForm"
              :rules="basicRules"
              label-width="120px"
            >
              <el-form-item label="商家名称" prop="name">
                <el-input v-model="basicForm.name" size="large" />
              </el-form-item>
              
              <el-form-item label="联系人" prop="contactPerson">
                <el-input v-model="basicForm.contactPerson" size="large" />
              </el-form-item>
              
              <el-form-item label="联系电话" prop="phone">
                <el-input v-model="basicForm.phone" size="large" />
              </el-form-item>
              
              <el-form-item label="商家地址" prop="address">
                <el-input
                  v-model="basicForm.address"
                  type="textarea"
                  rows="3"
                  size="large"
                />
              </el-form-item>
              
              <el-form-item label="商家简介" prop="description">
                <el-input
                  v-model="basicForm.description"
                  type="textarea"
                  rows="4"
                  size="large"
                />
              </el-form-item>
              
              <el-form-item>
                <el-button class="btn-save" size="large" @click="updateBasicInfo">
                  保存修改
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="账户设置" name="account">
            <el-form
              ref="accountForm"
              :model="accountForm"
              :rules="accountRules"
              label-width="120px"
            >
              <el-form-item label="当前密码" prop="currentPassword">
                <el-input
                  v-model="accountForm.currentPassword"
                  type="password"
                  size="large"
                  show-password
                />
              </el-form-item>
              
              <el-form-item label="新密码" prop="newPassword">
                <el-input
                  v-model="accountForm.newPassword"
                  type="password"
                  size="large"
                  show-password
                />
              </el-form-item>
              
              <el-form-item label="确认新密码" prop="confirmPassword">
                <el-input
                  v-model="accountForm.confirmPassword"
                  type="password"
                  size="large"
                  show-password
                />
              </el-form-item>
              
              <el-form-item>
                <el-button class="btn-save" size="large" :loading="passwordLoading" @click="updatePassword">
                  修改密码
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="其他设置" name="other">
            <el-form
              ref="otherForm"
              :model="otherForm"
              label-width="140px"
            >
              <el-form-item label="是否接收邮件通知">
                <el-switch v-model="otherForm.emailNotification" />
              </el-form-item>
              
              <el-form-item label="是否接收短信通知">
                <el-switch v-model="otherForm.smsNotification" />
              </el-form-item>
              
              <el-form-item label="通知邮箱">
                <el-input v-model="otherForm.notificationEmail" size="large" />
              </el-form-item>
              
              <el-form-item>
                <el-button class="btn-save" size="large" @click="updateOtherSettings">
                  保存设置
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script>
import MerchantNavbar from '@/components/MerchantNavbar.vue'
import { userApi } from '@/api'
import { mapGetters } from 'vuex'

export default {
  name: 'MerchantSettings',
  components: {
    MerchantNavbar
  },
  computed: {
    ...mapGetters('user', ['userInfo', 'userType'])
  },
  data() {
    const validateCurrentPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入当前密码'))
      } else {
        callback()
      }
    }
    const validateNewPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入新密码'))
      } else if (value.length < 6) {
        callback(new Error('密码长度不能少于6位'))
      } else if (value === this.accountForm.currentPassword) {
        callback(new Error('新密码不能与旧密码相同'))
      } else {
        callback()
      }
    }
    const validateConfirmPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请确认新密码'))
      } else if (value !== this.accountForm.newPassword) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }

    return {
      activeTab: 'basic',
      passwordLoading: false,
      basicForm: {
        name: '',
        contactPerson: '',
        phone: '',
        address: '',
        description: ''
      },
      basicRules: {
        name: [
          { required: true, message: '请输入商家名称', trigger: 'blur' }
        ],
        contactPerson: [
          { required: true, message: '请输入联系人', trigger: 'blur' }
        ],
        phone: [
          { required: true, message: '请输入联系电话', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
        ]
      },
      accountForm: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      accountRules: {
        currentPassword: [
          { validator: validateCurrentPassword, trigger: 'blur' }
        ],
        newPassword: [
          { validator: validateNewPassword, trigger: 'blur' }
        ],
        confirmPassword: [
          { validator: validateConfirmPassword, trigger: 'blur' }
        ]
      },
      otherForm: {
        emailNotification: true,
        smsNotification: true,
        notificationEmail: ''
      }
    }
  },
  created() {
    this.loadMerchantInfo()
  },
  methods: {
    loadMerchantInfo() {
      // 从store中获取商家信息
      const userInfo = this.$store.getters['user/userInfo']
      if (userInfo) {
        this.basicForm.name = userInfo.name || ''
        this.basicForm.merchantId = userInfo.merchantId || ''
        this.basicForm.contactPerson = userInfo.contactPerson || ''
        this.basicForm.phone = userInfo.phone || ''
      }
    },
    updateBasicInfo() {
      this.$refs.basicForm.validate(async valid => {
        if (!valid) return
        
        try {
          // 这里应该调用API来更新商家信息
          // 由于是模拟环境，我们直接模拟成功
          setTimeout(() => {
            this.$message.success('基本信息更新成功')
            // 更新store中的用户信息
            this.$store.dispatch('user/updateUserInfo', {
              ...this.$store.getters['user/userInfo'],
              ...this.basicForm
            })
          }, 1000)
        } catch (error) {
          this.$message.error('更新失败，请重试')
        }
      })
    },
    updatePassword() {
      this.$refs.accountForm.validate(async valid => {
        if (!valid) return
        
        this.passwordLoading = true
        
        try {
          await userApi.updatePassword({
            userId: this.userInfo.id,
            oldPassword: this.accountForm.currentPassword,
            newPassword: this.accountForm.newPassword
          })
          
          // 同步更新 Mock 密码映射，确保后端挂了也能用新密码登录
          const mockKey = `${this.userType}_${this.userInfo.id}`
          const updatedPasswords = JSON.parse(localStorage.getItem('mockUpdatedPasswords') || '{}')
          updatedPasswords[mockKey] = this.accountForm.newPassword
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
    updateOtherSettings() {
      try {
        // 这里应该调用API来更新其他设置
        // 由于是模拟环境，我们直接模拟成功
        setTimeout(() => {
          this.$message.success('设置保存成功')
        }, 1000)
      } catch (error) {
        this.$message.error('保存失败，请重试')
      }
    }
  }
}
</script>

<style scoped>
.merchant-settings {
  min-height: 100vh;
  background: #f4f6f9;
  background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 28px 28px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  -webkit-font-smoothing: antialiased;
}

.settings-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px 32px;
}

/* ========== 页面欢迎区 ========== */
.page-welcome {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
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

.cert-mini {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #6B95A8;
  background: rgba(107, 149, 168, 0.08);
  padding: 5px 12px;
  border-radius: 12px;
  font-weight: 500;
}

/* ========== 主内容卡片 ========== */
.settings-content {
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px 28px;
}

/* ========== 保存按钮 ========== */
.btn-save {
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

.btn-save:hover {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  box-shadow: 0 4px 12px rgba(255, 140, 66, 0.35) !important;
  transform: translateY(-1px);
}

.btn-save.is-loading {
  background: linear-gradient(135deg, #1e3a5f, #e67a30) !important;
  opacity: 0.8;
}

/* ========== Tab 标签页覆盖 ========== */
.settings-content ::v-deep .el-tabs__header {
  margin: 0 0 24px 0;
  border-bottom: 1px solid #EAECF0;
}

.settings-content ::v-deep .el-tabs__nav-wrap::after {
  background-color: transparent;
}

.settings-content ::v-deep .el-tabs__item {
  font-size: 14px;
  font-weight: 500;
  color: #94a3b8;
  height: 40px;
  line-height: 40px;
  padding: 0 20px;
  transition: all 0.2s;
}

.settings-content ::v-deep .el-tabs__item:hover {
  color: #475569;
}

.settings-content ::v-deep .el-tabs__item.is-active {
  color: #1e3a5f;
  font-weight: 600;
}

.settings-content ::v-deep .el-tabs__active-bar {
  background-color: #6B95A8;
  height: 2px;
  border-radius: 1px;
}

/* ========== 表单覆盖 ========== */
.settings-content ::v-deep .el-form-item__label {
  color: #475569;
  font-weight: 500;
  font-size: 13px;
}

.settings-content ::v-deep .el-input__inner,
.settings-content ::v-deep .el-textarea__inner {
  border-color: #e2e8f0;
  border-radius: 6px;
  color: #1e3a5f;
  font-size: 13px;
  transition: border-color 0.2s;
}

.settings-content ::v-deep .el-input__inner:hover,
.settings-content ::v-deep .el-textarea__inner:hover {
  border-color: #cbd5e1;
}

.settings-content ::v-deep .el-input__inner:focus,
.settings-content ::v-deep .el-textarea__inner:focus,
.settings-content ::v-deep .el-input.is-focus .el-input__inner {
  border-color: #64748b;
}

.settings-content ::v-deep .el-textarea__inner {
  font-family: inherit;
}

.settings-content ::v-deep .el-form-item {
  margin-bottom: 20px;
}

/* 必填星号 */
.settings-content ::v-deep .el-form-item.is-required .el-form-item__label::before {
  color: #ff8c42;
}

/* 校验错误 */
.settings-content ::v-deep .el-form-item.is-error .el-input__inner,
.settings-content ::v-deep .el-form-item.is-error .el-textarea__inner {
  border-color: #FF4D4F;
}

/* ========== Switch 覆盖 ========== */
.settings-content ::v-deep .el-switch__core {
  border-color: #cbd5e1;
  background-color: #cbd5e1;
}

.settings-content ::v-deep .el-switch.is-checked .el-switch__core {
  border-color: #1e3a5f;
  background-color: #1e3a5f;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .settings-container {
    padding: 16px;
  }
  
  .page-welcome {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .settings-content {
    padding: 20px 16px;
  }
  
  .el-form-item {
    margin-bottom: 15px;
  }
}
</style>
