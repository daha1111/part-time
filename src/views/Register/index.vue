<template>
  <div class="register-container">
    <div class="register-box">
      <div class="register-header">
        <h2>用户注册</h2>
        <p>加入校园兼职平台</p>
      </div>
      
      <el-form
        ref="registerForm"
        :model="registerForm"
        :rules="registerRules"
        class="register-form"
        @submit.native.prevent="handleRegister"
      >
        <!-- 用户类型选择 -->
        <el-form-item>
          <div class="user-type-selector">
            <el-radio-group v-model="registerForm.userType" size="large">
              <el-radio-button label="1">学生</el-radio-button>
              <el-radio-button label="2">商家</el-radio-button>
              <el-radio-button label="3">管理员</el-radio-button>
            </el-radio-group>
          </div>
        </el-form-item>
        
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            :placeholder="registerForm.userType === '1' ? '请输入学号/用户名' : registerForm.userType === '2' ? '请输入商家账号' : '请输入管理员账号'"
            prefix-icon="el-icon-user"
            size="large"
          />
        </el-form-item>
        
        <el-form-item prop="realName">
          <el-input
            v-model="registerForm.realName"
            placeholder="请输入姓名/商家名称"
            prefix-icon="el-icon-postcard"
            size="large"
          />
        </el-form-item>
        
        <el-form-item prop="phone">
          <el-input
            v-model="registerForm.phone"
            placeholder="请输入手机号"
            prefix-icon="el-icon-mobile-phone"
            size="large"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="请输入密码（至少6位）"
            prefix-icon="el-icon-lock"
            size="large"
            show-password
          />
        </el-form-item>
        
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请确认密码"
            prefix-icon="el-icon-lock"
            size="large"
            show-password
          />
        </el-form-item>
        
        <el-form-item>
          <el-checkbox v-model="registerForm.agree">
            我已阅读并同意
            <el-button type="text">《用户协议》</el-button>
            和
            <el-button type="text">《隐私政策》</el-button>
          </el-checkbox>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            class="register-button"
            @click="handleRegister"
          >
            注册
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="register-footer">
        <span>已有账号？</span>
        <el-button type="text" @click="goLogin">立即登录</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { userApi } from '@/api'

export default {
  name: 'RegisterPage',
  data() {
    const validateUsername = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入用户名'))
      } else {
        callback()
      }
    }
    
    const validateRealName = (rule, value, callback) => {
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
    
    const validatePassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入密码'))
      } else if (value.length < 6) {
        callback(new Error('密码长度不能少于6位'))
      } else {
        callback()
      }
    }
    
    const validateConfirmPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请确认密码'))
      } else if (value !== this.registerForm.password) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    
    return {
      registerForm: {
        userType: '1',
        username: '',
        realName: '',
        phone: '',
        password: '',
        confirmPassword: '',
        agree: false
      },
      registerRules: {
        username: [{ validator: validateUsername, trigger: 'blur' }],
        realName: [{ validator: validateRealName, trigger: 'blur' }],
        phone: [{ validator: validatePhone, trigger: 'blur' }],
        password: [{ validator: validatePassword, trigger: 'blur' }],
        confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }]
      },
      loading: false
    }
  },
  methods: {
    handleRegister() {
      this.$refs.registerForm.validate(async valid => {
        if (!valid) return
        
        if (!this.registerForm.agree) {
          this.$message.warning('请先阅读并同意用户协议和隐私政策')
          return
        }
        
        this.loading = true
        
        try {
          const registerData = {
            username: this.registerForm.username,
            realName: this.registerForm.realName,
            phone: this.registerForm.phone,
            password: this.registerForm.password,
            userType: parseInt(this.registerForm.userType)
          }
          console.log('注册数据:', JSON.stringify(registerData, null, 2))
          await userApi.register(registerData)
          
          this.$message.success('注册成功')
          
          this.$router.push('/login')
        } catch (error) {
          this.$message.error(error.message || '注册失败')
        } finally {
          this.loading = false
        }
      })
    },
    
    goLogin() {
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.register-box {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 50px 40px;
  width: 100%;
  max-width: 500px;
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-header h2 {
  font-size: 28px;
  color: #2c3e50;
  margin-bottom: 10px;
}

.register-header p {
  font-size: 14px;
  color: #909399;
}

.user-type-selector {
  display: flex;
  justify-content: center;
  width: 100%;
}

.user-type-selector .el-radio-group {
  width: 100%;
  display: flex;
}

.user-type-selector .el-radio-button {
  flex: 1;
}

.user-type-selector .el-radio-button__inner {
  width: 100%;
}

.register-form {
  margin-bottom: 30px;
}

.register-button {
  width: 100%;
  height: 45px;
  font-size: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.register-button:hover {
  background: linear-gradient(135deg, #5568d3 0%, #6a4190 100%);
}

.register-footer {
  text-align: center;
  font-size: 14px;
  color: #606266;
}

.register-footer .el-button {
  color: #409EFF;
  font-weight: 500;
}

@media (max-width: 768px) {
  .register-box {
    padding: 40px 30px;
    max-width: 100%;
  }
  
  .register-header h2 {
    font-size: 24px;
  }
}
</style>
