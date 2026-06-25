<template>
  <div class="register-page" :class="{ 'merchant-mode': registerForm.userType === '2' }">

    <!-- ========== 学生端：浮动装饰背景 ========== -->
    <div v-if="registerForm.userType !== '2'" class="bg-decoration">
      <div class="floating-shape shape-1">📚</div>
      <div class="floating-shape shape-2">☕</div>
      <div class="floating-shape shape-3">🎒</div>
      <div class="floating-shape shape-4">⭐</div>
      <div class="floating-shape shape-5">🛡️</div>
      <div class="floating-shape shape-6">✏️</div>
    </div>

    <!-- ========== 学生端：活动横幅 ========== -->
    <div v-if="registerForm.userType !== '2'" class="banner">
      <div class="banner-inner">
        <span class="banner-icon">🎉</span>
        <span class="banner-text">新学期兼职热招中！海量岗位等你来～</span>
        <span class="banner-icon">🎉</span>
      </div>
    </div>

    <!-- ========== 商家端：数据统计模块 ========== -->
    <div v-if="registerForm.userType === '2'" class="m-stats">
      <div class="m-stat-item">
        <div class="m-stat-num">10,000+</div>
        <div class="m-stat-label">活跃学生</div>
      </div>
      <div class="m-stat-divider"></div>
      <div class="m-stat-item">
        <div class="m-stat-num">5,000+</div>
        <div class="m-stat-label">成功招聘</div>
      </div>
      <div class="m-stat-divider"></div>
      <div class="m-stat-item">
        <div class="m-stat-num">98%</div>
        <div class="m-stat-label">企业满意度</div>
      </div>
    </div>

    <div class="register-wrapper">
      <!-- ========== 学生/商家：卡片主体 ========== -->
      <div class="register-card">
        <!-- 头部区域 -->
        <div v-if="registerForm.userType === '2'" class="card-header-merchant">
          <div class="m-logo-row">
            <div class="m-logo-icon">
              <svg viewBox="0 0 40 40" width="40" height="40">
                <rect x="6" y="10" width="28" height="22" rx="3" fill="#1e3a5f" />
                <rect x="10" y="14" width="20" height="3" rx="1" fill="#ff8c42" />
                <rect x="10" y="19" width="14" height="2" rx="1" fill="#94a3b8" opacity="0.6" />
                <rect x="10" y="23" width="18" height="2" rx="1" fill="#94a3b8" opacity="0.6" />
              </svg>
            </div>
            <div class="m-brand">
              <h1 class="m-brand-title">企业招聘平台</h1>
              <p class="m-brand-sub">高效匹配 · 快速到岗</p>
            </div>
            <span class="m-cert-badge">
              <i class="el-icon-check"></i> 企业认证
            </span>
          </div>
        </div>

        <div v-else class="card-illustration">
          <div class="illustration-scene">
            <span class="illu-book">📖</span>
            <span class="illu-coffee">☕</span>
            <span class="illu-vest">🦺</span>
            <span class="illu-laptop">💻</span>
          </div>
          <h1 class="app-title">校园兼职</h1>
          <p class="app-subtitle">找到属于你的第一份工作 ✨</p>
        </div>

        <!-- 表单区域 -->
        <div class="card-form">
          <p v-if="registerForm.userType === '2'" class="m-form-title">企业账号注册</p>

          <!-- 用户类型选择 - 仅学生和商家 -->
          <div class="role-selector">
            <div
              v-for="role in roles"
              :key="role.key"
              :class="['role-bubble', { active: registerForm.userType === role.key }]"
              @click="registerForm.userType = role.key"
            >
              <span class="role-emoji">{{ role.emoji }}</span>
              <span class="role-label">{{ role.label }}</span>
            </div>
          </div>

          <el-form
            ref="registerForm"
            :model="registerForm"
            :rules="registerRules"
            :class="['register-form', { 'm-form': registerForm.userType === '2' }]"
            @submit.native.prevent="handleRegister"
          >
            <el-form-item prop="username">
              <el-input
                v-model="registerForm.username"
                :placeholder="registerForm.userType === '2' ? '请输入商家账号' : '请输入学号/用户名'"
                size="large"
                :class="{ 'cute-input': registerForm.userType !== '2', 'm-input': registerForm.userType === '2' }"
              >
                <template slot="prefix">
                  <span v-if="registerForm.userType === '2'" class="m-input-prefix"><i class="el-icon-user"></i></span>
                  <span v-else class="input-emoji">👤</span>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="realName">
              <el-input
                v-model="registerForm.realName"
                :placeholder="registerForm.userType === '2' ? '请输入商家名称' : '请输入姓名'"
                size="large"
                :class="{ 'cute-input': registerForm.userType !== '2', 'm-input': registerForm.userType === '2' }"
              >
                <template slot="prefix">
                  <span v-if="registerForm.userType === '2'" class="m-input-prefix"><i class="el-icon-postcard"></i></span>
                  <span v-else class="input-emoji">📝</span>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="phone">
              <el-input
                v-model="registerForm.phone"
                placeholder="请输入手机号"
                size="large"
                :class="{ 'cute-input': registerForm.userType !== '2', 'm-input': registerForm.userType === '2' }"
              >
                <template slot="prefix">
                  <span v-if="registerForm.userType === '2'" class="m-input-prefix"><i class="el-icon-mobile-phone"></i></span>
                  <span v-else class="input-emoji">📱</span>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="请输入密码（至少6位）"
                size="large"
                show-password
                :class="{ 'cute-input': registerForm.userType !== '2', 'm-input': registerForm.userType === '2' }"
              >
                <template slot="prefix">
                  <span v-if="registerForm.userType === '2'" class="m-input-prefix"><i class="el-icon-lock"></i></span>
                  <span v-else class="input-emoji">🔒</span>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="请确认密码"
                size="large"
                show-password
                :class="{ 'cute-input': registerForm.userType !== '2', 'm-input': registerForm.userType === '2' }"
              >
                <template slot="prefix">
                  <span v-if="registerForm.userType === '2'" class="m-input-prefix"><i class="el-icon-lock"></i></span>
                  <span v-else class="input-emoji">🔐</span>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item class="agree-item">
              <el-checkbox v-model="registerForm.agree" :class="{ 'cute-checkbox': registerForm.userType !== '2', 'm-checkbox': registerForm.userType === '2' }">
                <span class="agree-text">我已阅读并同意</span>
                <el-button type="text" class="agree-link">《用户协议》</el-button>
                <span class="agree-text">和</span>
                <el-button type="text" class="agree-link">《隐私政策》</el-button>
              </el-checkbox>
            </el-form-item>

            <el-button
              type="primary"
              size="large"
              :loading="loading"
              :class="['register-btn', { 'm-register-btn': registerForm.userType === '2' }]"
              @click="handleRegister"
            >
              <span v-if="!loading && registerForm.userType === '2'">企业注册</span>
              <span v-else-if="!loading">🚀 立即注册</span>
            </el-button>
          </el-form>

          <div class="login-hint">
            <span>已有账号？</span>
            <span class="login-link" @click="goLogin">立即登录 👉</span>
          </div>
        </div>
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
        callback(new Error('请输入姓名/商家名称'))
      } else if (value.length < 2) {
        callback(new Error('至少2个字符'))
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
      roles: [
        { key: '1', label: '学生端', emoji: '🎓' },
        { key: '2', label: '商家端', emoji: '🏪' }
      ],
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
/* ========== 全局 ========== */
.register-page {
  min-height: 100vh;
  background: linear-gradient(160deg, #e8faf3 0%, #d4f1f9 25%, #fff0f3 50%, #fef9e7 75%, #e8faf3 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  position: relative;
  overflow: hidden;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', system-ui, -apple-system, sans-serif;
}

/* ========== 浮动装饰 ========== */
.bg-decoration {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}
.floating-shape {
  position: absolute;
  font-size: 36px;
  opacity: 0.5;
  animation: floatAround 8s ease-in-out infinite;
}
.shape-1 { top: 5%; left: 5%; animation-delay: 0s; }
.shape-2 { top: 12%; right: 8%; animation-delay: 1s; font-size: 30px; }
.shape-3 { bottom: 15%; left: 10%; animation-delay: 2s; font-size: 32px; }
.shape-4 { top: 45%; left: 3%; animation-delay: 3s; font-size: 24px; }
.shape-5 { bottom: 20%; right: 6%; animation-delay: 4s; }
.shape-6 { top: 60%; right: 4%; animation-delay: 5s; font-size: 28px; }

@keyframes floatAround {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  25% { transform: translateY(-12px) rotate(5deg); }
  50% { transform: translateY(-6px) rotate(-3deg); }
  75% { transform: translateY(-16px) rotate(3deg); }
}

/* ========== 活动横幅 ========== */
.banner {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  margin-bottom: 16px;
}
.banner-inner {
  background: linear-gradient(135deg, #fde68a, #fcd34d, #fbbf24);
  border-radius: 50px;
  padding: 10px 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 16px rgba(251, 191, 36, 0.3);
  animation: bannerPulse 2.5s ease-in-out infinite;
}
.banner-icon { font-size: 18px; }
.banner-text {
  font-size: 14px;
  font-weight: 600;
  color: #92400e;
  letter-spacing: 0.5px;
}
@keyframes bannerPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

/* ========== 包裹层 ========== */
.register-wrapper {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
}

/* ========== 主卡片 ========== */
.register-card {
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(20px);
  border-radius: 28px;
  box-shadow:
    0 8px 40px rgba(180, 160, 200, 0.12),
    0 2px 8px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

/* ========== 插画头部 ========== */
.card-illustration {
  background: linear-gradient(160deg, #a8e6cf 0%, #dcedc1 30%, #ffd3b6 60%, #ffaaa5 100%);
  padding: 32px 24px 28px;
  text-align: center;
  position: relative;
  overflow: hidden;
}
.illustration-scene {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
  font-size: 40px;
  filter: drop-shadow(0 3px 6px rgba(0,0,0,0.1));
}
.illu-book { animation: wiggle 3s ease-in-out infinite; }
.illu-coffee { animation: wiggle 3.2s ease-in-out 0.5s infinite; }
.illu-vest { animation: wiggle 2.8s ease-in-out 1s infinite; }
.illu-laptop { animation: wiggle 3.4s ease-in-out 1.5s infinite; }
@keyframes wiggle {
  0%, 100% { transform: rotate(0); }
  25% { transform: rotate(-5deg) translateY(-4px); }
  75% { transform: rotate(5deg) translateY(-4px); }
}
.app-title {
  font-size: 30px;
  font-weight: 700;
  color: #2d3436;
  margin: 0 0 6px;
  letter-spacing: 2px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.06);
}
.app-subtitle {
  font-size: 14px;
  color: #636e72;
  margin: 0;
  font-weight: 500;
}

/* ========== 表单区域 ========== */
.card-form {
  padding: 28px 28px 32px;
}

/* ========== 角色气泡选择器 ========== */
.role-selector {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
}
.role-bubble {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px 10px;
  border-radius: 20px;
  background: #f8fafc;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
}
.role-bubble:hover {
  background: #f0f9ff;
  border-color: #bae6fd;
  transform: translateY(-2px);
}
.role-bubble.active {
  background: linear-gradient(135deg, #d4f1f9, #e8faf3);
  border-color: #67d2b5;
  box-shadow: 0 4px 14px rgba(103, 210, 181, 0.25);
}
.role-emoji {
  font-size: 24px;
  transition: transform 0.3s;
}
.role-bubble.active .role-emoji {
  transform: scale(1.15);
}
.role-label {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
}
.role-bubble.active .role-label {
  color: #0f766e;
}

/* ========== 输入框 - 学生端 ========== */
.cute-input ::v-deep .el-input__inner {
  border-radius: 16px;
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  font-size: 15px;
  height: 48px;
  padding-left: 44px;
  transition: all 0.3s;
  color: #334155;
}
.cute-input ::v-deep .el-input__inner:focus {
  border-color: #67d2b5;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(103, 210, 181, 0.12);
}
.cute-input ::v-deep .el-input__inner::placeholder {
  color: #cbd5e1;
  font-size: 14px;
}
.cute-input ::v-deep .el-input__prefix {
  left: 14px;
}
.input-emoji {
  font-size: 18px;
  line-height: 48px;
}

/* ========== 勾选框 ========== */
.cute-checkbox {
  display: flex !important;
  align-items: center;
}
.cute-checkbox ::v-deep .el-checkbox__label {
  font-size: 13px;
  color: #94a3b8;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
}
.cute-checkbox ::v-deep .el-checkbox__inner {
  border-radius: 6px;
  border-color: #cbd5e1;
}
.agree-text {
  font-size: 13px;
  color: #94a3b8;
}
.agree-link {
  font-size: 13px !important;
  padding: 0 !important;
  color: #f472b6 !important;
  font-weight: 600 !important;
}
.agree-link:hover {
  color: #db2777 !important;
}
.agree-item {
  margin-bottom: 20px;
}

/* ========== 注册按钮 ========== */
.register-btn {
  width: 100%;
  height: 50px;
  border: none;
  border-radius: 25px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 2px;
  background: linear-gradient(135deg, #f9a8d4 0%, #fda4af 30%, #fbbf24 60%, #67d2b5 100%);
  background-size: 200% 200%;
  animation: gradientShift 4s ease infinite;
  box-shadow: 0 6px 24px rgba(249, 168, 212, 0.3);
  transition: all 0.3s;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0,0,0,0.1);
}
.register-btn:hover {
  box-shadow: 0 8px 30px rgba(249, 168, 212, 0.45);
  transform: translateY(-2px);
}
.register-btn:active {
  transform: translateY(0);
}
.register-btn ::v-deep span {
  color: #fff;
}
@keyframes gradientShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

/* ========== 登录提示 ========== */
.login-hint {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #94a3b8;
}
.login-link {
  color: #f472b6;
  cursor: pointer;
  font-weight: 600;
  transition: color 0.2s;
}
.login-link:hover {
  color: #db2777;
}

/* ========== 表单间距 ========== */
.register-form ::v-deep .el-form-item {
  margin-bottom: 18px;
}
.register-form ::v-deep .el-form-item__error {
  padding-left: 4px;
}

/* ===================================================
   商家端简约商务风
   =================================================== */
.register-page.merchant-mode {
  background: #f4f6f9;
  background-image:
    radial-gradient(#cbd5e1 1px, transparent 1px);
  background-size: 28px 28px;
}

.m-stats {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  max-width: 440px;
  width: 100%;
  margin-bottom: 24px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  padding: 20px 0;
}
.m-stat-item {
  flex: 1;
  text-align: center;
}
.m-stat-num {
  font-size: 26px;
  font-weight: 700;
  color: #1e3a5f;
  line-height: 1.2;
}
.m-stat-label {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 4px;
  font-weight: 500;
}
.m-stat-divider {
  width: 1px;
  height: 36px;
  background: #e2e8f0;
}

.card-header-merchant {
  padding: 28px 32px 20px;
  border-bottom: 1px solid #e2e8f0;
}
.m-logo-row {
  display: flex;
  align-items: center;
  gap: 14px;
}
.m-logo-icon {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  background: #e8f0fe;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.m-brand {
  flex: 1;
}
.m-brand-title {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 2px;
  letter-spacing: 1px;
}
.m-brand-sub {
  font-size: 12px;
  color: #94a3b8;
  margin: 0;
  font-weight: 500;
}
.m-cert-badge {
  flex-shrink: 0;
  font-size: 11px;
  color: #1e3a5f;
  background: #e8f0fe;
  padding: 4px 10px;
  border-radius: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.m-cert-badge i {
  font-size: 12px;
  margin-right: 2px;
}

.merchant-mode .register-card {
  background: #fff;
  backdrop-filter: none;
  border-radius: 12px;
  box-shadow: 0 1px 6px rgba(0,0,0,0.06), 0 4px 24px rgba(0,0,0,0.04);
}
.merchant-mode .card-form {
  padding: 24px 32px 32px;
}

.m-form-title {
  font-size: 15px;
  font-weight: 600;
  color: #475569;
  margin: 0 0 16px;
  text-align: center;
}

.merchant-mode .role-bubble {
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}
.merchant-mode .role-bubble:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
  transform: none;
}
.merchant-mode .role-bubble.active {
  background: #1e3a5f;
  border-color: #1e3a5f;
  box-shadow: 0 2px 8px rgba(30, 58, 95, 0.15);
}
.merchant-mode .role-bubble.active .role-label {
  color: #fff;
}
.merchant-mode .role-emoji {
  font-size: 18px;
}

.m-input ::v-deep .el-input__inner {
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #fff;
  font-size: 14px;
  height: 44px;
  padding-left: 40px;
  color: #334155;
  transition: border-color 0.2s;
}
.m-input ::v-deep .el-input__inner:focus {
  border-color: #1e3a5f;
  box-shadow: 0 0 0 2px rgba(30, 58, 95, 0.08);
}
.m-input ::v-deep .el-input__inner::placeholder {
  color: #cbd5e1;
  font-size: 13px;
}
.m-input ::v-deep .el-input__prefix {
  left: 12px;
}
.m-input-prefix {
  font-size: 15px;
  color: #94a3b8;
  line-height: 44px;
}

.m-register-btn {
  border-radius: 6px;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #1e3a5f, #ff8c42);
  background-size: 100% 100%;
  animation: none;
  box-shadow: 0 2px 8px rgba(255, 140, 66, 0.25);
}
.m-register-btn:hover {
  box-shadow: 0 4px 16px rgba(255, 140, 66, 0.35);
  transform: translateY(-1px);
}

.merchant-mode .login-link {
  color: #ff8c42;
}
.merchant-mode .login-link:hover {
  color: #e67a30;
}

.m-checkbox {
  display: flex !important;
  align-items: center;
}
.m-checkbox ::v-deep .el-checkbox__label {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
}
.m-checkbox ::v-deep .el-checkbox__inner {
  border-radius: 3px;
  border-color: #cbd5e1;
}

/* ========== 移动端 ========== */
@media (max-width: 480px) {
  .register-page {
    padding: 10px;
    justify-content: flex-start;
    padding-top: 24px;
  }
  .banner {
    margin-bottom: 12px;
  }
  .banner-inner {
    padding: 8px 16px;
  }
  .banner-text {
    font-size: 12px;
  }
  .register-card {
    border-radius: 22px;
  }
  .card-illustration {
    padding: 24px 20px 22px;
  }
  .illustration-scene {
    font-size: 32px;
    gap: 8px;
  }
  .app-title {
    font-size: 24px;
  }
  .app-subtitle {
    font-size: 13px;
  }
  .card-form {
    padding: 20px 20px 24px;
  }
  .role-bubble {
    padding: 10px 6px 8px;
    border-radius: 16px;
  }
  .role-emoji {
    font-size: 20px;
  }
  .role-label {
    font-size: 11px;
  }
  .register-btn {
    height: 46px;
    font-size: 16px;
  }
  .floating-shape {
    font-size: 26px;
  }

  .merchant-mode .register-page {
    padding: 12px;
  }
  .m-stats {
    padding: 14px 0;
    margin-bottom: 16px;
  }
  .m-stat-num {
    font-size: 22px;
  }
  .card-header-merchant {
    padding: 20px 20px 16px;
  }
  .m-brand-title {
    font-size: 18px;
  }
  .merchant-mode .card-form {
    padding: 18px 20px 24px;
  }
}

@media (max-width: 360px) {
  .role-selector {
    gap: 6px;
  }
  .role-label {
    font-size: 10px;
  }
  .card-form {
    padding: 16px 14px 20px;
  }
}
</style>
