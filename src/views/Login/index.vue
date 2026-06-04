<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h2>欢迎登录</h2>
        <p>校园兼职平台</p>
      </div>
      
      <el-form
        ref="loginForm"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.native.prevent="handleLogin"
      >
        <el-form-item>
          <div class="user-type-selector">
            <el-radio-group v-model="userType" size="large">
              <el-radio-button label="student">学生端</el-radio-button>
              <el-radio-button label="merchant">商家端</el-radio-button>
              <el-radio-button label="admin">管理端</el-radio-button>
            </el-radio-group>
          </div>
        </el-form-item>
        
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            :placeholder="userType === 'student' ? '请输入学生账号' : userType === 'merchant' ? '请输入商家账号' : '请输入管理员账号'"
            prefix-icon="el-icon-user"
            size="large"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="el-icon-lock"
            size="large"
            show-password
          />
        </el-form-item>
        
        <el-form-item>
          <div class="form-options">
            <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
            <el-button type="text" @click="goResetPassword">忘记密码？</el-button>
          </div>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            class="login-button"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-footer">
        <span>还没有账号？</span>
        <el-button type="text" @click="goRegister">立即注册</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { userApi } from '@/api'

export default {
  name: 'LoginPage',
  data() {
    const validateUsername = (rule, value, callback) => {
      if (!value) {
        if (this.userType === 'student') {
          callback(new Error('请输入手机号或学号'))
        } else if (this.userType === 'merchant') {
          callback(new Error('请输入商家账号'))
        } else {
          callback(new Error('请输入管理员账号'))
        }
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
    
    return {
      userType: 'student',
      loginForm: {
        username: '',
        password: '',
        remember: false
      },
      loginRules: {
        username: [{ validator: validateUsername, trigger: 'blur' }],
        password: [{ validator: validatePassword, trigger: 'blur' }]
      },
      loading: false
    }
  },
  created() {
    // 重置为默认的学生端选项
    this.userType = 'student'
    
    const savedUsername = localStorage.getItem('savedUsername')
    if (savedUsername) {
      this.loginForm.username = savedUsername
      this.loginForm.remember = true
    }
  },
  mounted() {
    // 确保每次页面加载时都重置为学生端
    this.userType = 'student'
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate(async valid => {
        if (!valid) return
        
        this.loading = true
        
        try {
          const res = await userApi.login({
            username: this.loginForm.username,
            password: this.loginForm.password,
            userType: this.userType
          })
          
          // 适配后端返回格式：{token: "...", userInfo: {...}} 或 {token: "...", user: {...}}
          const token = res.token || res.data?.token
          const userInfo = res.userInfo || res.user || res.data?.userInfo || res.data?.user
          
          if (!token || !userInfo) {
            throw new Error('登录响应格式错误')
          }
          
          this.$store.dispatch('user/login', {
            token: token,
            userInfo: userInfo,
            userType: this.userType
          })
          
          if (this.loginForm.remember) {
            localStorage.setItem('savedUsername', this.loginForm.username)
          } else {
            localStorage.removeItem('savedUsername')
          }
          
          this.$message.success('登录成功')
          
          let redirect
          if (this.userType === 'admin') {
            redirect = this.$route.query.redirect || '/admin/dashboard'
          } else if (this.userType === 'merchant') {
            redirect = this.$route.query.redirect || '/merchant/dashboard'
          } else {
            redirect = this.$route.query.redirect || '/student/jobs'
          }
          this.$router.push(redirect)
        } catch (error) {
          this.$message.error(error.message || '登录失败')
        } finally {
          this.loading = false
        }
      })
    },
    
    goRegister() {
      this.$router.push('/register')
    },
    
    goResetPassword() {
      this.$message.info('密码重置功能开发中...')
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-box {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 50px 40px;
  width: 100%;
  max-width: 450px;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h2 {
  font-size: 28px;
  color: #2c3e50;
  margin-bottom: 10px;
}

.login-header p {
  font-size: 14px;
  color: #909399;
}

.login-form {
  margin-bottom: 30px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.login-button {
  width: 100%;
  height: 45px;
  font-size: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.login-button:hover {
  background: linear-gradient(135deg, #5568d3 0%, #6a4190 100%);
}

.login-footer {
  text-align: center;
  font-size: 14px;
  color: #606266;
}

.login-footer .el-button {
  color: #409EFF;
  font-weight: 500;
}

@media (max-width: 768px) {
  .login-box {
    padding: 40px 30px;
    max-width: 100%;
  }
  
  .login-header h2 {
    font-size: 24px;
  }
}
</style>