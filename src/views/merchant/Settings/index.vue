<template>
  <div class="merchant-settings">
    <MerchantNavbar />
    
    <div class="settings-container">
      <div class="settings-header">
        <h2>商家设置</h2>
        <p>管理商家信息和账户设置</p>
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
                <el-button type="primary" size="large" @click="updateBasicInfo">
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
                <el-button type="primary" size="large" @click="updatePassword">
                  修改密码
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="其他设置" name="other">
            <el-form
              ref="otherForm"
              :model="otherForm"
              label-width="120px"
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
                <el-button type="primary" size="large" @click="updateOtherSettings">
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

export default {
  name: 'MerchantSettings',
  components: {
    MerchantNavbar
  },
  data() {
    return {
      activeTab: 'basic',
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
          { required: true, message: '请输入当前密码', trigger: 'blur' }
        ],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请确认新密码', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (value !== this.accountForm.newPassword) {
                callback(new Error('两次输入的密码不一致'))
              } else {
                callback()
              }
            },
            trigger: 'blur'
          }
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
        
        try {
          // 这里应该调用API来更新密码
          // 由于是模拟环境，我们直接模拟成功
          setTimeout(() => {
            this.$message.success('密码修改成功')
            // 重置表单
            this.$refs.accountForm.resetFields()
          }, 1000)
        } catch (error) {
          this.$message.error('修改失败，请重试')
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
  background: #f5f7fa;
}

.settings-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.settings-header {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.settings-header h2 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.settings-header p {
  margin: 0;
  color: #606266;
}

.settings-content {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .settings-container {
    padding: 10px;
  }
  
  .settings-content {
    padding: 15px;
  }
  
  .el-form-item {
    margin-bottom: 15px;
  }
}
</style>