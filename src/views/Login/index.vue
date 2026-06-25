<template>
  <div class="login-page" :class="{ 'merchant-mode': userType === 'merchant', 'admin-mode': userType === 'admin' }">
    <!-- ========== 管理端：潮酷霓虹装饰背景 ========== -->
    <div v-if="userType === 'admin'" class="admin-bg">
      <!-- 霓虹几何形 -->
      <div class="geo-shape geo-tri-1"></div>
      <div class="geo-shape geo-tri-2"></div>
      <div class="geo-shape geo-hex-1"></div>
      <div class="geo-shape geo-hex-2"></div>
      <div class="geo-shape geo-circle-1"></div>
      <div class="geo-shape geo-circle-2"></div>
      <div class="geo-shape geo-diamond-1"></div>
      <div class="geo-shape geo-cross-1"></div>
      <!-- 霓虹光线 -->
      <div class="neon-line line-1"></div>
      <div class="neon-line line-2"></div>
      <div class="neon-line line-3"></div>
      <!-- 粒子 -->
      <div class="particle p-1"></div>
      <div class="particle p-2"></div>
      <div class="particle p-3"></div>
      <div class="particle p-4"></div>
      <div class="particle p-5"></div>
      <div class="particle p-6"></div>
      <!-- 网格背景 -->
      <div class="grid-bg"></div>
    </div>

    <!-- ========== 学生/管理员：装饰背景 ========== -->
    <div v-if="userType !== 'merchant' && userType !== 'admin'" class="bg-decoration">
      <div class="floating-shape shape-1">📚</div>
      <div class="floating-shape shape-2">☕</div>
      <div class="floating-shape shape-3">🎒</div>
      <div class="floating-shape shape-4">⭐</div>
      <div class="floating-shape shape-5">🛡️</div>
      <div class="floating-shape shape-6">✏️</div>
    </div>

    <!-- ========== 学生端：活动横幅 ========== -->
    <div v-if="userType !== 'merchant' && userType !== 'admin'" class="banner">
      <div class="banner-inner">
        <span class="banner-icon">🎉</span>
        <span class="banner-text">新学期兼职热招中！海量岗位等你来～</span>
        <span class="banner-icon">🎉</span>
      </div>
    </div>

    <!-- ========== 管理端：顶部大字标语 ========== -->
    <div v-if="userType === 'admin'" class="admin-hero">
      <h1 class="hero-title">
        <span class="ht-char" v-for="(ch, i) in '管理后台'" :key="i" :style="{ animationDelay: i * 0.1 + 's' }">{{ ch }}</span>
      </h1>
      <p class="hero-sub">SYSTEM CONTROL PANEL</p>
      <div class="hero-divider">
        <span class="hd-line"></span>
        <span class="hd-dot"></span>
        <span class="hd-line"></span>
      </div>
    </div>

    <!-- ========== 商家端：数据统计模块 ========== -->
    <div v-if="userType === 'merchant'" class="m-stats">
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

    <div class="login-wrapper">
      <!-- ========== 管理端：短视频式卡片栈 ========== -->
      <div v-if="userType === 'admin'" class="admin-card-stack">
        <!-- 背后装饰卡片 -->
        <div class="stack-card stack-back-1"></div>
        <div class="stack-card stack-back-2"></div>
        <!-- 主卡片 -->
        <div class="admin-login-card">
          <!-- 卡片顶部装饰条 -->
          <div class="card-top-accent"></div>
          <!-- 头像区域 -->
          <div class="admin-avatar-zone">
            <div class="admin-avatar-ring">
              <div class="admin-avatar-inner">
                <svg viewBox="0 0 48 48" width="48" height="48">
                  <defs>
                    <linearGradient id="shield-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style="stop-color:#ff006e"/>
                      <stop offset="50%" style="stop-color:#8338ec"/>
                      <stop offset="100%" style="stop-color:#00f5d4"/>
                    </linearGradient>
                  </defs>
                  <path d="M24 4L8 12v12c0 9.4 6.8 18.2 16 20 9.2-1.8 16-10.6 16-20V12L24 4z" fill="url(#shield-grad)"/>
                  <text x="24" y="32" text-anchor="middle" fill="#fff" font-size="20" font-weight="bold">A</text>
                </svg>
              </div>
            </div>
            <div class="admin-status-dot"></div>
          </div>

          <!-- 标题 -->
          <h2 class="admin-card-title">管理员登录</h2>
          <p class="admin-card-sub">Administrator Access</p>

          <!-- 角色选择器 -->
          <div class="admin-role-selector">
            <div
              v-for="role in roles"
              :key="role.key"
              :class="['admin-role-item', { active: userType === role.key }]"
              @click="userType = role.key"
            >
              <span class="ari-emoji">{{ role.emoji }}</span>
              <span class="ari-label">{{ role.label }}</span>
            </div>
          </div>

          <!-- 表单 -->
          <el-form
            ref="loginForm"
            :model="loginForm"
            :rules="loginRules"
            class="admin-form"
            @submit.native.prevent="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                :placeholder="currentRolePlaceholder"
                size="large"
                class="admin-input"
              >
                <template #prefix>
                  <el-icon class="admin-input-icon"><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                show-password
                class="admin-input"
              >
                <template #prefix>
                  <el-icon class="admin-input-icon"><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <div class="admin-form-extra">
              <el-checkbox v-model="loginForm.remember" class="admin-checkbox">
                <span class="ac-label">记住我</span>
              </el-checkbox>
              <span class="admin-forgot" @click="goResetPassword">FORGOT?</span>
            </div>

            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="admin-login-btn"
              @click="handleLogin"
            >
              <span v-if="!loading">⚡ 进入系统</span>
            </el-button>
          </el-form>

        </div>
      </div>

      <!-- ========== 学生/商家：原有卡片主体 ========== -->
      <div v-if="userType !== 'admin'" class="login-card">
        <!-- 头部区域 -->
        <div v-if="userType === 'merchant'" class="card-header-merchant">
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
              <el-icon><Check /></el-icon> 企业认证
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
          <p v-if="userType === 'merchant'" class="m-form-title">企业账号登录</p>

          <!-- 气泡标签选择器 -->
          <div class="role-selector">
            <div
              v-for="role in roles"
              :key="role.key"
              :class="['role-bubble', { active: userType === role.key }]"
              @click="userType = role.key"
            >
              <span class="role-emoji">{{ role.emoji }}</span>
              <span class="role-label">{{ role.label }}</span>
            </div>
          </div>

          <el-form
            ref="loginForm"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            @submit.native.prevent="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                :placeholder="currentRolePlaceholder"
                size="large"
                :class="{ 'cute-input': userType !== 'merchant', 'm-input': userType === 'merchant' }"
              >
                <template #prefix>
                  <el-icon v-if="userType === 'merchant'" class="m-input-icon"><User /></el-icon>
                  <span v-else class="input-emoji">👤</span>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                show-password
                :class="{ 'cute-input': userType !== 'merchant', 'm-input': userType === 'merchant' }"
              >
                <template #prefix>
                  <el-icon v-if="userType === 'merchant'" class="m-input-icon"><Lock /></el-icon>
                  <span v-else class="input-emoji">🔒</span>
                </template>
              </el-input>
            </el-form-item>

            <div class="form-extra">
              <el-checkbox v-model="loginForm.remember" class="cute-checkbox">
                记住密码
              </el-checkbox>
              <span class="forgot-link" @click="goResetPassword">忘记密码？</span>
            </div>

            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="login-btn"
              @click="handleLogin"
            >
              <span v-if="!loading && userType === 'merchant'">企业登录</span>
              <span v-else-if="!loading">🚀 立即登录</span>
            </el-button>
          </el-form>

          <div class="register-hint">
            <span>还没有账号？</span>
            <span class="register-link" @click="goRegister">立即注册 👉</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { userApi } from '@/api'
import { User, Lock, Check } from '@element-plus/icons-vue'

export default {
  name: 'LoginPage',
  components: {
    User,
    Lock,
    Check
  },
  data() {
    const validateUsername = (rule, value, callback) => {
      if (!value) {
        callback(new Error(this.currentRolePlaceholder))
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
      roles: [
        { key: 'student', label: '学生端', emoji: '🎓' },
        { key: 'merchant', label: '商家端', emoji: '🏪' },
        { key: 'admin', label: '管理端', emoji: '⚙️' }
      ],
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
  computed: {
    currentRolePlaceholder() {
      const map = {
        student: '请输入学生账号',
        merchant: '请输入商家账号',
        admin: '请输入管理员账号'
      }
      return map[this.userType] || '请输入账号'
    }
  },
  created() {
    this.userType = 'student'
    const savedUsername = localStorage.getItem('savedUsername')
    if (savedUsername) {
      this.loginForm.username = savedUsername
      this.loginForm.remember = true
    }
  },
  mounted() {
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

          this.$message.success('登录成功 🎉')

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
/* ========== 全局 ========== */
.login-page {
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
.login-wrapper {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
}

/* ========== 主卡片 ========== */
.login-card {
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

/* ========== 输入框 ========== */
/* Element Plus 结构：.el-input > .el-input__wrapper > .el-input__inner */
/* 需要同时重置 wrapper（去掉默认 box-shadow 边框）和 inner */
.cute-input {
  background: transparent;
  border: none;
  box-shadow: none;
  border-radius: 0;
  display: block;
}
.cute-input :deep(.el-input__wrapper) {
  border-radius: 16px;
  border: 2px solid #e2e8f0;
  background: #f8fafc;
  box-shadow: none !important;
  transition: all 0.3s;
  width: 100%;
}
.cute-input :deep(.el-input__wrapper:focus-within) {
  border-color: #67d2b5;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(103, 210, 181, 0.12) !important;
}
.cute-input :deep(.el-input__inner) {
  border: none !important;
  border-radius: 0;
  background: transparent;
  font-size: 15px;
  height: 48px;
  padding-left: 44px;
  color: #334155;
  box-shadow: none !important;
}
.cute-input :deep(.el-input__inner::placeholder) {
  color: #cbd5e1;
  font-size: 14px;
}
.cute-input :deep(.el-input__prefix) {
  left: 14px;
}
.input-emoji {
  font-size: 18px;
  line-height: 48px;
}

/* ========== 额外选项 ========== */
.form-extra {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 4px;
}
.cute-checkbox :deep(.el-checkbox__label) {
  font-size: 13px;
  color: #94a3b8;
  font-weight: 500;
}
.cute-checkbox :deep(.el-checkbox__inner) {
  border-radius: 6px;
  border-color: #cbd5e1;
}
.forgot-link {
  font-size: 13px;
  color: #a78bfa;
  cursor: pointer;
  font-weight: 500;
  transition: color 0.2s;
}
.forgot-link:hover {
  color: #7c3aed;
}

/* ========== 登录按钮 ========== */
.login-btn {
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
.login-btn:hover {
  box-shadow: 0 8px 30px rgba(249, 168, 212, 0.45);
  transform: translateY(-2px);
}
.login-btn:active {
  transform: translateY(0);
}
.login-btn :deep(span) {
  color: #fff;
}
@keyframes gradientShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

/* ========== 注册提示 ========== */
.register-hint {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #94a3b8;
}
.register-link {
  color: #f472b6;
  cursor: pointer;
  font-weight: 600;
  transition: color 0.2s;
}
.register-link:hover {
  color: #db2777;
}

/* ========== 底部标签云 ========== */
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
  padding: 0 8px;
}
.cloud-tag {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(203, 213, 225, 0.5);
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  transition: all 0.3s;
  cursor: default;
}
.cloud-tag:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}
.cloud-tag:nth-child(1) { background: rgba(232, 250, 243, 0.9); border-color: #a7f3d0; color: #065f46; }
.cloud-tag:nth-child(2) { background: rgba(255, 240, 243, 0.9); border-color: #fbcfe8; color: #9d174d; }
.cloud-tag:nth-child(3) { background: rgba(254, 249, 231, 0.9); border-color: #fde68a; color: #92400e; }
.cloud-tag:nth-child(4) { background: rgba(212, 241, 249, 0.9); border-color: #bae6fd; color: #0c4a6e; }
.cloud-tag:nth-child(5) { background: rgba(243, 232, 255, 0.9); border-color: #d8b4fe; color: #6b21a8; }
.cloud-tag:nth-child(6) { background: rgba(255, 247, 237, 0.9); border-color: #fed7aa; color: #9a3412; }

/* ========== 移动端 ========== */
@media (max-width: 480px) {
  .login-page {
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
  .login-card {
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
  .login-btn {
    height: 46px;
    font-size: 16px;
  }
  .floating-shape {
    font-size: 26px;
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
  .tag-cloud {
    gap: 6px;
  }
  .cloud-tag {
    padding: 5px 12px;
    font-size: 11px;
  }
}

/* ===================================================
   商家端简约商务风
   =================================================== */
.login-page.merchant-mode {
  background: #f4f6f9;
  background-image:
    radial-gradient(circle, #cbd5e1 1px, transparent 1px);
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
.m-cert-badge .el-icon {
  font-size: 12px;
  margin-right: 2px;
  vertical-align: middle;
}

.merchant-mode .login-card {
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

/* 重置 el-input 外层包裹器 */
.m-input {
  background: transparent;
  border: none;
  box-shadow: none;
  border-radius: 0;
  display: block;
}
.m-input :deep(.el-input__wrapper) {
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background: #fff;
  box-shadow: none !important;
  transition: border-color 0.2s;
  width: 100%;
}
.m-input :deep(.el-input__wrapper:focus-within) {
  border-color: #1e3a5f;
  box-shadow: 0 0 0 2px rgba(30, 58, 95, 0.08) !important;
}
.m-input :deep(.el-input__inner) {
  border: none !important;
  border-radius: 0;
  background: transparent;
  font-size: 14px;
  height: 44px;
  padding-left: 40px;
  color: #334155;
  box-shadow: none !important;
}
.m-input :deep(.el-input__inner::placeholder) {
  color: #cbd5e1;
  font-size: 13px;
}
.m-input :deep(.el-input__prefix) {
  left: 12px;
}
.m-input-icon {
  font-size: 15px;
  color: #94a3b8;
  display: flex;
  align-items: center;
}

.merchant-mode .login-btn {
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
.merchant-mode .login-btn:hover {
  box-shadow: 0 4px 16px rgba(255, 140, 66, 0.35);
  transform: translateY(-1px);
}

.merchant-mode .register-link {
  color: #ff8c42;
}
.merchant-mode .register-link:hover {
  color: #e67a30;
}
.merchant-mode .forgot-link {
  color: #64748b;
}
.merchant-mode .forgot-link:hover {
  color: #ff8c42;
}

.m-resume-cards {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  max-width: 440px;
  width: 100%;
}
.m-resume-card {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-radius: 10px;
  padding: 14px 16px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  border: 1px solid #f1f5f9;
}
.m-rc-avatar {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #1e3a5f;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}
.m-rc-body {
  flex: 1;
  min-width: 0;
}
.m-rc-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.m-rc-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}
.m-rc-tag {
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  background: #dcfce7;
  color: #166534;
  font-weight: 500;
}
.m-rc-detail {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}

@media (max-width: 480px) {
  .merchant-mode .login-page {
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
  .m-resume-cards {
    flex-direction: column;
    gap: 8px;
  }
}

/* ===================================================
   ⚡ 管理端潮酷霓虹风 ⚡
   =================================================== */

/* --- 基础布局 --- */
.login-page.admin-mode {
  background: #0a0a0f;
  justify-content: center;
  padding: 20px;
}

/* --- 网格背景 --- */
.admin-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}
.grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 0, 110, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 0, 110, 0.03) 1px, transparent 1px);
  background-size: 60px 60px;
  animation: gridMove 20s linear infinite;
}
@keyframes gridMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(60px, 60px); }
}

/* --- 不规则几何形 --- */
.geo-shape {
  position: absolute;
  opacity: 0;
  animation: geoFloat 6s ease-in-out infinite, geoGlow 3s ease-in-out infinite alternate;
}
/* 三角形 */
.geo-tri-1 {
  top: 8%; left: 8%;
  width: 0; height: 0;
  border-left: 40px solid transparent;
  border-right: 40px solid transparent;
  border-bottom: 70px solid rgba(255, 0, 110, 0.15);
  animation-delay: 0s;
  filter: drop-shadow(0 0 20px rgba(255, 0, 110, 0.4));
}
.geo-tri-2 {
  bottom: 12%; right: 10%;
  width: 0; height: 0;
  border-left: 30px solid transparent;
  border-right: 30px solid transparent;
  border-top: 55px solid rgba(0, 245, 212, 0.12);
  animation-delay: 2s;
  filter: drop-shadow(0 0 20px rgba(0, 245, 212, 0.4));
}
/* 六边形 - 用伪元素模拟 */
.geo-hex-1 {
  top: 20%; right: 5%;
  width: 60px; height: 35px;
  background: rgba(131, 56, 236, 0.1);
  clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
  animation-delay: 1s;
  filter: drop-shadow(0 0 15px rgba(131, 56, 236, 0.5));
}
.geo-hex-2 {
  bottom: 25%; left: 5%;
  width: 50px; height: 30px;
  background: rgba(255, 0, 110, 0.08);
  clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
  animation-delay: 3.5s;
  filter: drop-shadow(0 0 15px rgba(255, 0, 110, 0.4));
}
/* 圆形 */
.geo-circle-1 {
  top: 40%; left: 2%;
  width: 80px; height: 80px;
  border-radius: 50%;
  border: 2px solid rgba(0, 245, 212, 0.15);
  background: radial-gradient(circle, rgba(0, 245, 212, 0.06) 0%, transparent 70%);
  animation-delay: 1.5s;
}
.geo-circle-2 {
  top: 55%; right: 2%;
  width: 100px; height: 100px;
  border-radius: 50%;
  border: 2px dashed rgba(131, 56, 236, 0.12);
  animation-delay: 4s;
  filter: drop-shadow(0 0 15px rgba(131, 56, 236, 0.3));
}
/* 菱形 */
.geo-diamond-1 {
  top: 70%; left: 70%;
  width: 40px; height: 40px;
  background: rgba(255, 0, 110, 0.08);
  transform: rotate(45deg);
  animation-delay: 2.5s;
  filter: drop-shadow(0 0 15px rgba(255, 0, 110, 0.3));
  border: 1px solid rgba(255, 0, 110, 0.2);
}
/* 十字 */
.geo-cross-1 {
  top: 15%; left: 60%;
  width: 40px; height: 40px;
  background: rgba(0, 245, 212, 0.06);
  clip-path: polygon(40% 0%, 60% 0%, 60% 40%, 100% 40%, 100% 60%, 60% 60%, 60% 100%, 40% 100%, 40% 60%, 0% 60%, 0% 40%, 40% 40%);
  animation-delay: 5s;
  filter: drop-shadow(0 0 10px rgba(0, 245, 212, 0.3));
}

@keyframes geoFloat {
  0%, 100% { transform: translateY(0); opacity: 0.8; }
  25% { transform: translateY(-20px); opacity: 1; }
  50% { transform: translateY(-10px) translateX(5px); opacity: 0.6; }
  75% { transform: translateY(-25px); opacity: 0.9; }
}
@keyframes geoGlow {
  0% { filter: drop-shadow(0 0 10px currentColor); }
  100% { filter: drop-shadow(0 0 30px currentColor); }
}

/* --- 霓虹光线 --- */
.neon-line {
  position: absolute;
  border-radius: 50%;
  opacity: 0.5;
  animation: linePulse 4s ease-in-out infinite;
}
.line-1 {
  top: -10%; right: -5%;
  width: 400px; height: 400px;
  background: radial-gradient(circle, rgba(255, 0, 110, 0.12) 0%, transparent 60%);
  animation-delay: 0s;
}
.line-2 {
  bottom: -10%; left: -5%;
  width: 350px; height: 350px;
  background: radial-gradient(circle, rgba(0, 245, 212, 0.1) 0%, transparent 60%);
  animation-delay: 1.5s;
}
.line-3 {
  top: 40%; left: 50%;
  width: 300px; height: 300px;
  background: radial-gradient(circle, rgba(131, 56, 236, 0.08) 0%, transparent 60%);
  animation-delay: 3s;
}
@keyframes linePulse {
  0%, 100% { transform: scale(1); opacity: 0.4; }
  50% { transform: scale(1.15); opacity: 0.7; }
}

/* --- 粒子 --- */
.particle {
  position: absolute;
  width: 4px; height: 4px;
  border-radius: 50%;
  background: #fff;
  animation: particleDrift 8s linear infinite;
}
.p-1 { top: 10%; left: 20%; background: #ff006e; box-shadow: 0 0 8px #ff006e; animation-delay: 0s; }
.p-2 { top: 30%; right: 15%; background: #00f5d4; box-shadow: 0 0 8px #00f5d4; animation-delay: 1.5s; }
.p-3 { top: 60%; left: 10%; background: #8338ec; box-shadow: 0 0 8px #8338ec; animation-delay: 3s; }
.p-4 { bottom: 20%; right: 20%; background: #ff006e; box-shadow: 0 0 8px #ff006e; animation-delay: 4.5s; }
.p-5 { top: 50%; left: 40%; background: #00f5d4; box-shadow: 0 0 8px #00f5d4; animation-delay: 6s; }
.p-6 { top: 25%; right: 30%; background: #ffbe0b; box-shadow: 0 0 8px #ffbe0b; animation-delay: 2s; }
@keyframes particleDrift {
  0% { transform: translate(0, 0) scale(1); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 0.8; }
  100% { transform: translate(50px, -60px) scale(0); opacity: 0; }
}

/* --- 管理端 Hero 区域 --- */
.admin-hero {
  position: relative;
  z-index: 1;
  text-align: center;
  margin-bottom: 30px;
}
.hero-title {
  font-size: 36px;
  font-weight: 900;
  letter-spacing: 8px;
  margin: 0 0 8px;
  display: flex;
  justify-content: center;
  gap: 4px;
}
.ht-char {
  display: inline-block;
  background: linear-gradient(135deg, #ff006e 0%, #8338ec 40%, #00f5d4 70%, #ffbe0b 100%);
  background-size: 300% 300%;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: charGlow 3s ease-in-out infinite alternate, gradientShift 5s ease infinite;
  text-shadow: none;
  filter: drop-shadow(0 0 20px rgba(255, 0, 110, 0.5));
}
@keyframes charGlow {
  0% { filter: drop-shadow(0 0 10px rgba(255, 0, 110, 0.4)); }
  100% { filter: drop-shadow(0 0 25px rgba(131, 56, 236, 0.6)); }
}
.hero-sub {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 6px;
  color: rgba(255, 255, 255, 0.3);
  margin: 0 0 16px;
  text-transform: uppercase;
}
.hero-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.hd-line {
  width: 50px;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(255, 0, 110, 0.6), transparent);
}
.hd-dot {
  width: 6px; height: 6px;
  background: #ff006e;
  border-radius: 50%;
  box-shadow: 0 0 10px #ff006e, 0 0 20px #ff006e;
  animation: dotPulse 1.5s ease-in-out infinite;
}
@keyframes dotPulse {
  0%, 100% { box-shadow: 0 0 8px #ff006e, 0 0 16px #ff006e; }
  50% { box-shadow: 0 0 16px #00f5d4, 0 0 32px #00f5d4; background: #00f5d4; }
}

/* --- 短视频式卡片栈 --- */
.admin-card-stack {
  position: relative;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

/* 背后装饰卡片 */
.stack-card {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(10px);
}
.stack-back-1 {
  width: 92%;
  height: 100%;
  top: 12px;
  z-index: -2;
  transform: translateX(-50%) rotate(-2deg);
  background: rgba(131, 56, 236, 0.05);
  border-color: rgba(131, 56, 236, 0.15);
}
.stack-back-2 {
  width: 96%;
  height: 100%;
  top: 6px;
  z-index: -1;
  transform: translateX(-50%) rotate(1.5deg);
  background: rgba(255, 0, 110, 0.04);
  border-color: rgba(255, 0, 110, 0.12);
}

/* --- 管理端主卡片 --- */
.admin-login-card {
  position: relative;
  background: rgba(15, 15, 25, 0.85);
  backdrop-filter: blur(40px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  overflow: hidden;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.05) inset,
    0 0 80px rgba(255, 0, 110, 0.08);
}

/* 卡片顶部霓虹装饰条 */
.card-top-accent {
  height: 3px;
  background: linear-gradient(90deg,
    transparent,
    #ff006e 10%,
    #8338ec 35%,
    #00f5d4 60%,
    #ffbe0b 85%,
    transparent
  );
  animation: accentShift 3s linear infinite;
  background-size: 200% 100%;
}
@keyframes accentShift {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* --- 头像区域 --- */
.admin-avatar-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 0 12px;
  position: relative;
}
.admin-avatar-ring {
  width: 80px; height: 80px;
  border-radius: 50%;
  padding: 3px;
  background: linear-gradient(135deg, #ff006e, #8338ec, #00f5d4);
  animation: ringRotate 3s linear infinite;
  display: flex;
  align-items: center;
  justify-content: center;
}
.admin-avatar-inner {
  width: 100%; height: 100%;
  border-radius: 50%;
  background: #0a0a0f;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
@keyframes ringRotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.admin-status-dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  background: #00f5d4;
  box-shadow: 0 0 10px #00f5d4, 0 0 20px #00f5d4;
  margin-top: -5px;
  margin-left: 40px;
  animation: statusBlink 2s ease-in-out infinite;
}
@keyframes statusBlink {
  0%, 100% { opacity: 1; box-shadow: 0 0 8px #00f5d4, 0 0 16px #00f5d4; }
  50% { opacity: 0.4; box-shadow: 0 0 4px #00f5d4, 0 0 8px #00f5d4; }
}

/* --- 卡片标题 --- */
.admin-card-title {
  text-align: center;
  font-size: 26px;
  font-weight: 800;
  color: #fff;
  margin: 0 0 4px;
  letter-spacing: 4px;
}
.admin-card-sub {
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 5px;
  color: rgba(255, 255, 255, 0.25);
  margin: 0 0 24px;
  text-transform: uppercase;
}

/* --- 管理端角色选择器 --- */
.admin-role-selector {
  display: flex;
  gap: 8px;
  padding: 0 28px;
  margin-bottom: 28px;
}
.admin-role-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 6px 8px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
  position: relative;
  overflow: hidden;
}
.admin-role-item::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(255, 0, 110, 0.15), rgba(131, 56, 236, 0.15));
  opacity: 0;
  transition: opacity 0.4s;
}
.admin-role-item:hover {
  border-color: rgba(255, 0, 110, 0.3);
  transform: translateY(-2px);
}
.admin-role-item.active {
  border-color: transparent;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.2), 0 0 40px rgba(131, 56, 236, 0.1);
}
.admin-role-item.active::before {
  opacity: 1;
}
.admin-role-item.active::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: 15px;
  background: linear-gradient(135deg, #ff006e, #8338ec, #00f5d4);
  z-index: -1;
  opacity: 0.8;
}
.ari-emoji {
  font-size: 20px;
  position: relative;
  z-index: 1;
  transition: transform 0.3s;
}
.admin-role-item.active .ari-emoji {
  transform: scale(1.2);
}
.ari-label {
  font-size: 11px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.4);
  position: relative;
  z-index: 1;
  transition: color 0.3s;
}
.admin-role-item.active .ari-label {
  color: #fff;
}

/* --- 管理端表单 --- */
.admin-form {
  padding: 0 28px;
}

/* --- 管理端输入框 --- */
/* Element Plus 结构：.el-input > .el-input__wrapper > .el-input__inner */
.admin-input {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
  display: block !important;
}
.admin-input :deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 12px !important;
  box-shadow: none !important;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important;
  width: 100%;
}
.admin-input :deep(.el-input__wrapper:focus-within) {
  border-color: rgba(255, 0, 110, 0.5) !important;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.1), 0 0 40px rgba(131, 56, 236, 0.05) !important;
  background: rgba(255, 255, 255, 0.06) !important;
}
.admin-input :deep(.el-input__inner) {
  border: none !important;
  border-radius: 0;
  background: transparent;
  height: 50px !important;
  font-size: 15px !important;
  color: #fff !important;
  padding-left: 44px !important;
  letter-spacing: 1px;
  box-shadow: none !important;
}
.admin-input :deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
  font-size: 13px !important;
  letter-spacing: 1px;
}
.admin-input :deep(.el-input__prefix) {
  left: 16px !important;
}
.admin-input-icon {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.3);
  transition: color 0.3s;
  display: flex;
  align-items: center;
}
/* 聚焦时图标变霓虹粉 */
.admin-input:focus-within .admin-input-icon {
  color: #ff006e;
}

/* 密码可见切换图标 */
.admin-input :deep(.el-input__suffix) {
  right: 12px !important;
  background: transparent !important;
}
.admin-input :deep(.el-input__suffix-inner) {
  background: transparent !important;
}
.admin-input :deep(.el-input__suffix .el-icon-view),
.admin-input :deep(.el-input__suffix .el-input__clear) {
  color: rgba(255, 255, 255, 0.2);
  background: transparent !important;
}
.admin-input :deep(.el-input__suffix .el-icon-view:hover) {
  color: rgba(255, 255, 255, 0.5);
}

/* --- form-item 间距 --- */
.admin-form :deep(.el-form-item) {
  margin-bottom: 18px;
}
.admin-form :deep(.el-form-item__error) {
  color: #ff006e;
  font-size: 12px;
  padding-left: 4px;
  letter-spacing: 1px;
}

/* --- 额外选项 --- */
.admin-form-extra {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 4px;
  margin-bottom: 24px;
}
.admin-checkbox :deep(.el-checkbox__inner) {
  background: transparent !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
  border-radius: 4px;
}
.admin-checkbox :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background: linear-gradient(135deg, #ff006e, #8338ec) !important;
  border-color: transparent !important;
}
.ac-label {
  color: rgba(255, 255, 255, 0.35);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
}
.admin-forgot {
  font-size: 12px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.25);
  cursor: pointer;
  letter-spacing: 2px;
  transition: all 0.3s;
}
.admin-forgot:hover {
  color: #00f5d4;
  text-shadow: 0 0 10px rgba(0, 245, 212, 0.5);
}

/* --- 霓虹登录按钮 --- */
.admin-login-btn {
  width: 100%;
  height: 52px;
  border: none !important;
  border-radius: 14px;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 6px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #ff006e 0%, #8338ec 50%, #00f5d4 100%);
  background-size: 300% 300%;
  animation: neonBtnShift 4s ease infinite;
  box-shadow:
    0 8px 32px rgba(255, 0, 110, 0.3),
    0 0 0 1px rgba(255, 255, 255, 0.05) inset;
  color: #fff !important;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
}
.admin-login-btn::before {
  content: '';
  position: absolute;
  top: -50%; left: -50%;
  width: 200%; height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 60%);
  animation: btnShine 3s ease-in-out infinite;
}
.admin-login-btn:hover {
  transform: translateY(-3px);
  box-shadow:
    0 12px 40px rgba(255, 0, 110, 0.5),
    0 0 60px rgba(131, 56, 236, 0.3),
    0 0 0 1px rgba(255, 255, 255, 0.08) inset;
}
.admin-login-btn:active {
  transform: translateY(-1px) scale(0.98);
}
.admin-login-btn :deep(span) {
  position: relative;
  z-index: 1;
  color: #fff;
}
@keyframes neonBtnShift {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}
@keyframes btnShine {
  0%, 100% { transform: translate(-10%, -10%) rotate(0deg); }
  50% { transform: translate(10%, 10%) rotate(180deg); }
}

/* --- 卡内底部统计 --- */
.admin-card-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  margin-top: 28px;
  padding: 20px 28px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}
.acf-item {
  flex: 1;
  text-align: center;
}
.acf-num {
  display: block;
  font-size: 20px;
  font-weight: 800;
  background: linear-gradient(135deg, #ff006e, #00f5d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.2;
}
.acf-label {
  display: block;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.25);
  font-weight: 600;
  letter-spacing: 2px;
  margin-top: 2px;
  text-transform: uppercase;
}
.acf-divider {
  width: 1px;
  height: 30px;
  background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.1), transparent);
}

/* --- 管理端响应式 --- */
@media (max-width: 480px) {
  .login-page.admin-mode {
    padding: 12px;
  }
  .hero-title {
    font-size: 28px;
    letter-spacing: 4px;
  }
  .hero-sub {
    font-size: 10px;
    letter-spacing: 4px;
  }
  .admin-login-card {
    border-radius: 20px;
  }
  .admin-card-title {
    font-size: 22px;
  }
  .admin-card-sub {
    font-size: 10px;
    letter-spacing: 3px;
  }
  .admin-avatar-zone {
    padding: 24px 0 8px;
  }
  .admin-avatar-ring {
    width: 64px; height: 64px;
  }
  .admin-form {
    padding: 0 20px;
  }
  .admin-role-selector {
    padding: 0 20px;
  }
  .admin-input :deep(.el-input__inner) {
    height: 46px !important;
    font-size: 14px !important;
  }
  .admin-login-btn {
    height: 48px;
    font-size: 16px;
    letter-spacing: 4px;
  }
  .geo-tri-1 { border-left-width: 25px; border-right-width: 25px; border-bottom-width: 45px; }
  .geo-circle-1 { width: 50px; height: 50px; }
  .geo-circle-2 { width: 60px; height: 60px; }
  .line-1, .line-2, .line-3 { width: 200px; height: 200px; }
  .stack-back-1 { width: 90%; }
  .stack-back-2 { width: 95%; }
}
</style>
