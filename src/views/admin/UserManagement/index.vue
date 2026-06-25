<template>
  <div class="admin-user-management">
    <!-- 粒子背景 -->
    <div class="particles-bg">
      <div class="grid-overlay"></div>
      <div class="particle p1"></div>
      <div class="particle p2"></div>
      <div class="particle p3"></div>
      <div class="particle p4"></div>
      <div class="particle p5"></div>
      <div class="particle p6"></div>
      <div class="particle p7"></div>
      <div class="particle p8"></div>
      <div class="glow-orb glow-1"></div>
      <div class="glow-orb glow-2"></div>
      <div class="glow-orb glow-3"></div>
      <div class="scanline"></div>
    </div>

    <AdminNavbar />
    <div class="content">
      <!-- 顶部标题区 -->
      <div class="page-header">
        <div class="header-left">
          <div class="header-icon">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M14 2L16.5 9.5L24 12L16.5 14.5L14 22L11.5 14.5L4 12L11.5 9.5L14 2Z" fill="url(#um-star-grad)" stroke="none"/>
              <defs><linearGradient id="um-star-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff006e"/><stop offset="50%" stop-color="#8338ec"/><stop offset="100%" stop-color="#00f5d4"/></linearGradient></defs>
            </svg>
          </div>
          <div>
            <h2>用户管理</h2>
            <p class="header-sub">
              <span class="status-dot"></span>
              系统运行中 · 共 {{ studentTotal + merchantTotal }} 位用户
            </p>
          </div>
        </div>
        <div class="header-right">
          <div class="time-display">{{ currentTime }}</div>
        </div>
      </div>

      <!-- 标签页 -->
      <el-tabs v-model="activeTab" class="neon-tabs">
        <el-tab-pane label="学生管理" name="student">
          <div class="table-card">
            <!-- 搜索和筛选 -->
            <div class="search-section">
              <div class="search-input-wrap">
                <i class="el-icon-search search-icon"></i>
                <el-input
                  v-model="studentSearchQuery"
                  placeholder="搜索学号、姓名或手机号"
                  class="neon-input"
                  clearable
                  @keyup.enter.native="searchStudents"
                />
              </div>
              <el-select v-model="studentStatus" placeholder="状态" class="neon-select" clearable @change="searchStudents">
                <el-option label="全部" value="" />
                <el-option label="正常" value="active" />
                <el-option label="禁用" value="disabled" />
              </el-select>
              <el-button type="primary" class="neon-btn-primary" @click="searchStudents">
                <i class="el-icon-search"></i>
                <span>搜索</span>
              </el-button>
            </div>

            <!-- 学生列表 -->
            <el-table :data="students" class="neon-table" style="width: 100%; margin-top: 0;" v-loading="studentLoading">
              <el-table-column prop="studentId" label="学号" />
              <el-table-column prop="name" label="姓名" />
              <el-table-column prop="phone" label="手机号" />
              <el-table-column prop="registerTime" label="注册时间" />
              <el-table-column prop="status" label="状态">
                <template v-slot="scope">
                  <span :class="['status-tag', scope.row.status === 'active' ? 'status-active' : 'status-disabled']">
                    <span class="status-dot-inner"></span>
                    {{ scope.row.status === 'active' ? '正常' : '禁用' }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="操作">
                <template v-slot="scope">
                  <div class="action-buttons">
                    <button class="neon-action-btn detail-btn" @click="viewStudentDetail(scope.row)">
                      <i class="el-icon-view"></i>
                      <span>详情</span>
                    </button>
                    <button
                      :class="['neon-action-btn', scope.row.status === 'active' ? 'warn-btn' : 'success-btn']"
                      @click="toggleStudentStatus(scope.row)"
                    >
                      <i :class="scope.row.status === 'active' ? 'el-icon-remove-outline' : 'el-icon-circle-check'"></i>
                      <span>{{ scope.row.status === 'active' ? '禁用' : '启用' }}</span>
                    </button>
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-wrapper">
              <el-pagination
                layout="total, prev, pager, next"
                :total="studentTotal"
                :page-size="10"
                :current-page="studentPage"
                class="neon-pagination"
                @current-change="handleStudentPageChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="商家管理" name="merchant">
          <div class="table-card">
            <!-- 搜索和筛选 -->
            <div class="search-section">
              <div class="search-input-wrap">
                <i class="el-icon-search search-icon"></i>
                <el-input
                  v-model="merchantSearchQuery"
                  placeholder="搜索商家名称、联系人或手机号"
                  class="neon-input"
                  clearable
                  @keyup.enter.native="searchMerchants"
                />
              </div>
              <el-select v-model="merchantStatus" placeholder="状态" class="neon-select" clearable @change="searchMerchants">
                <el-option label="全部" value="" />
                <el-option label="正常" value="active" />
                <el-option label="禁用" value="disabled" />
              </el-select>
              <el-button type="primary" class="neon-btn-primary" @click="searchMerchants">
                <i class="el-icon-search"></i>
                <span>搜索</span>
              </el-button>
            </div>

            <!-- 商家列表 -->
            <el-table :data="merchants" class="neon-table" style="width: 100%; margin-top: 0;" v-loading="merchantLoading">
              <el-table-column prop="merchantId" label="商家账号" />
              <el-table-column prop="name" label="商家名称" />
              <el-table-column prop="contactPerson" label="联系人" />
              <el-table-column prop="phone" label="手机号" />
              <el-table-column prop="registerTime" label="注册时间" />
              <el-table-column prop="status" label="状态">
                <template v-slot="scope">
                  <span :class="['status-tag', scope.row.status === 'active' ? 'status-active' : 'status-disabled']">
                    <span class="status-dot-inner"></span>
                    {{ scope.row.status === 'active' ? '正常' : '禁用' }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="操作">
                <template v-slot="scope">
                  <div class="action-buttons">
                    <button class="neon-action-btn detail-btn" @click="viewMerchantDetail(scope.row)">
                      <i class="el-icon-view"></i>
                      <span>详情</span>
                    </button>
                    <button
                      :class="['neon-action-btn', scope.row.status === 'active' ? 'warn-btn' : 'success-btn']"
                      @click="toggleMerchantStatus(scope.row)"
                    >
                      <i :class="scope.row.status === 'active' ? 'el-icon-remove-outline' : 'el-icon-circle-check'"></i>
                      <span>{{ scope.row.status === 'active' ? '禁用' : '启用' }}</span>
                    </button>
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-wrapper">
              <el-pagination
                layout="total, prev, pager, next"
                :total="merchantTotal"
                :page-size="10"
                :current-page="merchantPage"
                class="neon-pagination"
                @current-change="handleMerchantPageChange"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 学生详情弹窗 -->
    <el-dialog title="学生详情" v-model="studentDetailVisible" width="700px">
      <div v-loading="studentDetailLoading">
        <div v-if="studentDetail.id" class="job-detail-content">
          <div class="detail-section">
            <h4 class="section-title">基本信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="label">学号：</span>
                <span class="value">{{ studentDetail.studentId || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">姓名：</span>
                <span class="value">{{ studentDetail.name || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">手机号：</span>
                <span class="value">{{ studentDetail.phone || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">注册时间：</span>
                <span class="value">{{ studentDetail.registerTime || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">状态：</span>
                <span class="value">
                  <span :class="['status-tag', studentDetail.status === 'active' ? 'status-active' : 'status-disabled']">
                    <span class="status-dot-inner"></span>
                    {{ studentDetail.status === 'active' ? '正常' : '禁用' }}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4 class="section-title">简历信息</h4>
            <div v-if="studentResume">
              <div class="detail-grid">
                <div class="detail-item">
                  <span class="label">性别：</span>
                  <span class="value">{{ getGenderText(studentResume.gender) }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">学校：</span>
                  <span class="value">{{ studentResume.school || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">专业：</span>
                  <span class="value">{{ studentResume.major || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">学历：</span>
                  <span class="value">{{ studentResume.education || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">毕业年份：</span>
                  <span class="value">{{ studentResume.graduationYear || '-' }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">邮箱：</span>
                  <span class="value">{{ studentResume.email || '-' }}</span>
                </div>
              </div>
              <div class="detail-text" style="margin-top: 16px;">
                <p><strong>技能特长：</strong></p>
                <div class="text-content">{{ studentResume.skills || '暂无' }}</div>
                <p><strong>经历：</strong></p>
                <div class="text-content">{{ studentResume.experience || '暂无' }}</div>
                <p><strong>自我介绍：</strong></p>
                <div class="text-content">{{ studentResume.selfIntroduction || '暂无' }}</div>
              </div>
            </div>
            <div v-else class="empty-tip">暂无简历</div>
          </div>

          <div class="detail-section">
            <h4 class="section-title">申请记录</h4>
            <div v-if="studentApplications.length > 0">
              <el-table :data="studentApplications" size="small">
                <el-table-column prop="jobTitle" label="兼职岗位" />
                <el-table-column prop="merchantName" label="商家" />
                <el-table-column prop="salary" label="薪资" />
                <el-table-column prop="applyTime" label="申请时间" />
                <el-table-column label="状态">
                  <template v-slot="scope">
                    <span :class="['status-tag', 'status-' + getApplicationStatusType(scope.row.status)]">
                      {{ getApplicationStatusText(scope.row.status) }}
                    </span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div v-else class="empty-tip">暂无申请记录</div>
          </div>
        </div>
        <div v-else class="empty-tip">暂无详情</div>
      </div>
      <template #footer><span class="dialog-footer">
        <el-button @click="studentDetailVisible = false">关闭</el-button>
      </span></template>
    </el-dialog>

    <!-- 商家详情弹窗 -->
    <el-dialog title="商家详情" v-model="merchantDetailVisible" width="700px">
      <div v-loading="merchantDetailLoading">
        <div v-if="merchantDetail.id" class="job-detail-content">
          <div class="detail-section">
            <h4 class="section-title">基本信息</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="label">商家账号：</span>
                <span class="value">{{ merchantDetail.merchantId || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">商家名称：</span>
                <span class="value">{{ merchantDetail.name || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">联系人：</span>
                <span class="value">{{ merchantDetail.contactPerson || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">手机号：</span>
                <span class="value">{{ merchantDetail.phone || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">注册时间：</span>
                <span class="value">{{ merchantDetail.registerTime || '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="label">状态：</span>
                <span class="value">
                  <span :class="['status-tag', merchantDetail.status === 'active' ? 'status-active' : 'status-disabled']">
                    <span class="status-dot-inner"></span>
                    {{ merchantDetail.status === 'active' ? '正常' : '禁用' }}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <h4 class="section-title">发布的兼职</h4>
            <div v-if="merchantJobs.length > 0">
              <el-table :data="merchantJobs" size="small">
                <el-table-column prop="title" label="兼职名称" />
                <el-table-column prop="salary" label="薪资" />
                <el-table-column prop="location" label="工作地点" />
                <el-table-column prop="createTime" label="发布时间" />
                <el-table-column label="状态">
                  <template v-slot="scope">
                    <span :class="['status-tag', scope.row.status === 1 ? 'status-active' : 'status-disabled']">
                      {{ scope.row.status === 1 ? '上架中' : '已下架' }}
                    </span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div v-else class="empty-tip">暂无发布的兼职</div>
          </div>
        </div>
        <div v-else class="empty-tip">暂无详情</div>
      </div>
      <template #footer><span class="dialog-footer">
        <el-button @click="merchantDetailVisible = false">关闭</el-button>
      </span></template>
    </el-dialog>
  </div>
</template>

<script>
import AdminNavbar from '@/components/AdminNavbar.vue'
import { adminApi } from '@/api/index.js'

export default {
  name: 'AdminUserManagement',
  components: {
    AdminNavbar
  },
  data() {
    return {
      activeTab: 'student',
      // 学生
      studentSearchQuery: '',
      studentStatus: '',
      students: [],
      studentTotal: 0,
      studentPage: 1,
      studentLoading: false,
      // 商家
      merchantSearchQuery: '',
      merchantStatus: '',
      merchants: [],
      merchantTotal: 0,
      merchantPage: 1,
      merchantLoading: false,
      // 学生详情弹窗
      studentDetailVisible: false,
      studentDetailLoading: false,
      studentDetail: {},
      studentResume: null,
      studentApplications: [],
      // 商家详情弹窗
      merchantDetailVisible: false,
      merchantDetailLoading: false,
      merchantDetail: {},
      merchantJobs: [],
      // 时间
      currentTime: '',
      timeInterval: null
    }
  },
  mounted() {
    this.fetchStudents()
    this.fetchMerchants()
    this.updateTime()
    this.timeInterval = setInterval(this.updateTime, 1000)
  },
  beforeDestroy() {
    if (this.timeInterval) clearInterval(this.timeInterval)
  },
  methods: {
    updateTime() {
      const d = new Date()
      const pad = n => String(n).padStart(2, '0')
      this.currentTime = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    },
    async fetchStudents() {
      this.studentLoading = true
      try {
        const res = await adminApi.getUsers({
          pageNum: this.studentPage,
          pageSize: 10,
          keyword: this.studentSearchQuery,
          userType: 1,
          status: this.studentStatus === 'active' ? 1 : (this.studentStatus === 'disabled' ? 0 : undefined)
        })
        if (res.code === 200) {
          this.students = res.data.list.map(user => ({
            id: user.id,
            studentId: user.username,
            name: user.realName || user.username,
            phone: user.phone,
            registerTime: user.createdAt,
            status: user.status === 1 ? 'active' : 'disabled'
          }))
          this.studentTotal = res.data.total
        }
      } catch (error) {
        console.error('获取学生列表失败:', error)
        this.$message.error('获取学生列表失败')
      } finally {
        this.studentLoading = false
      }
    },
    async fetchMerchants() {
      this.merchantLoading = true
      try {
        const res = await adminApi.getUsers({
          pageNum: this.merchantPage,
          pageSize: 10,
          keyword: this.merchantSearchQuery,
          userType: 2,
          status: this.merchantStatus === 'active' ? 1 : (this.merchantStatus === 'disabled' ? 0 : undefined)
        })
        if (res.code === 200) {
          this.merchants = res.data.list.map(user => ({
            id: user.id,
            merchantId: user.merchantId || user.username,
            name: user.realName || user.username,
            contactPerson: user.realName || '-',
            phone: user.phone,
            registerTime: user.createdAt,
            status: user.status === 1 ? 'active' : 'disabled'
          }))
          this.merchantTotal = res.data.total
        }
      } catch (error) {
        console.error('获取商家列表失败:', error)
        this.$message.error('获取商家列表失败')
      } finally {
        this.merchantLoading = false
      }
    },
    searchStudents() {
      this.studentPage = 1
      this.fetchStudents()
    },
    handleStudentPageChange(page) {
      this.studentPage = page
      this.fetchStudents()
    },
    async viewStudentDetail(student) {
      this.studentDetailVisible = true
      this.studentDetailLoading = true
      this.studentDetail = student
      this.studentResume = null
      this.studentApplications = []

      try {
        // 获取简历
        try {
          const resumeRes = await adminApi.getUserResume(student.id)
          if (resumeRes.code === 200 && resumeRes.data) {
            this.studentResume = resumeRes.data
          }
        } catch (e) {
          console.log('该学生暂无简历')
        }

        // 获取申请记录
        const appRes = await adminApi.getUserApplications(student.id)
        if (appRes.code === 200) {
          const list = appRes.data?.list || appRes.data?.records || []
          this.studentApplications = list.map(app => ({
            id: app.id,
            jobTitle: app.jobTitle || app.jobName || '-',
            merchantName: app.merchantName || '-',
            salary: app.salary || '-',
            applyTime: app.createTime || app.applyTime || '-',
            status: app.status
          }))
        }
      } catch (error) {
        console.error('获取学生详情失败:', error)
        this.$message.error('获取详情失败')
      } finally {
        this.studentDetailLoading = false
      }
    },
    getGenderText(gender) {
      const map = { 0: '未填', 1: '男', 2: '女' }
      return map[gender] || '未填'
    },
    getApplicationStatusType(status) {
      const typeMap = {
        0: 'warning',
        1: 'warning',
        2: 'active',
        3: 'disabled',
        4: 'info'
      }
      return typeMap[status] || 'info'
    },
    getApplicationStatusText(status) {
      const textMap = {
        0: '待处理',
        1: '待查看',
        2: '已录用',
        3: '已拒绝',
        4: '已取消'
      }
      return textMap[status] || status || '未知'
    },
    async toggleStudentStatus(student) {
      try {
        const newStatus = student.status === 'active' ? 0 : 1
        await adminApi.updateUserStatus(student.id, newStatus)
        student.status = student.status === 'active' ? 'disabled' : 'active'
        this.$message.success(`已${student.status === 'active' ? '启用' : '禁用'}学生 ${student.name}`)
      } catch (error) {
        this.$message.error('状态更新失败')
      }
    },
    searchMerchants() {
      this.merchantPage = 1
      this.fetchMerchants()
    },
    handleMerchantPageChange(page) {
      this.merchantPage = page
      this.fetchMerchants()
    },
    async viewMerchantDetail(merchant) {
      this.merchantDetailVisible = true
      this.merchantDetailLoading = true
      this.merchantDetail = merchant
      this.merchantJobs = []

      try {
        // 获取商家发布的兼职列表
        const jobsRes = await adminApi.getMerchantJobs(merchant.id)
        if (jobsRes.code === 200) {
          const list = jobsRes.data?.list || jobsRes.data?.records || []
          this.merchantJobs = list.map(job => ({
            id: job.id,
            title: job.title || job.name || '-',
            salary: job.salary || '-',
            location: job.location || job.workAddress || '-',
            createTime: job.createTime || job.createdAt || '-',
            status: job.status
          }))
        }
      } catch (error) {
        console.error('获取商家详情失败:', error)
        this.$message.error('获取详情失败')
      } finally {
        this.merchantDetailLoading = false
      }
    },
    async toggleMerchantStatus(merchant) {
      try {
        const newStatus = merchant.status === 'active' ? 0 : 1
        await adminApi.updateUserStatus(merchant.id, newStatus)
        merchant.status = merchant.status === 'active' ? 'disabled' : 'active'
        this.$message.success(`已${merchant.status === 'active' ? '启用' : '禁用'}商家 ${merchant.name}`)
      } catch (error) {
        this.$message.error('状态更新失败')
      }
    }
  }
}
</script>

<style scoped>
/* ============================================================
   赛博霓虹科技风 · 用户管理
   Dark grid + 粒子 + 磨砂玻璃 + 粉紫青霓虹发光
   ============================================================ */

/* ---------- 基础布局 ---------- */
.admin-user-management {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0718 0%, #120e24 40%, #1a1633 70%, #0f0c29 100%);
  position: relative;
  overflow-x: hidden;
}

/* ---------- 粒子背景 ---------- */
.particles-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

/* 网格 */
.grid-overlay {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(131, 56, 236, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(131, 56, 236, 0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  animation: gridMove 30s linear infinite;
}
@keyframes gridMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(40px, 40px); }
}

/* 粒子 */
.particle {
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  animation: particleDrift 12s linear infinite;
}
.p1 { top: 10%; left: 15%; background: #ff006e; box-shadow: 0 0 6px #ff006e; animation-delay: 0s; }
.p2 { top: 25%; right: 20%; background: #00f5d4; box-shadow: 0 0 6px #00f5d4; animation-delay: 2s; }
.p3 { top: 50%; left: 8%; background: #8338ec; box-shadow: 0 0 6px #8338ec; animation-delay: 4s; }
.p4 { bottom: 30%; right: 12%; background: #ffbe0b; box-shadow: 0 0 6px #ffbe0b; animation-delay: 6s; }
.p5 { top: 70%; left: 40%; background: #ff006e; box-shadow: 0 0 6px #ff006e; animation-delay: 3s; }
.p6 { top: 15%; left: 60%; background: #00f5d4; box-shadow: 0 0 6px #00f5d4; animation-delay: 5s; }
.p7 { bottom: 15%; left: 25%; background: #8338ec; box-shadow: 0 0 6px #8338ec; animation-delay: 7s; }
.p8 { top: 80%; right: 35%; background: #ffbe0b; box-shadow: 0 0 6px #ffbe0b; animation-delay: 1s; }

@keyframes particleDrift {
  0% { transform: translate(0, 0) scale(1); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 0.8; }
  100% { transform: translate(30px, -50px) scale(0); opacity: 0; }
}

/* 霓虹光晕 */
.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.25;
  animation: orbPulse 6s ease-in-out infinite alternate;
}
.glow-1 { top: 5%; left: 10%; width: 400px; height: 400px; background: rgba(255, 0, 110, 0.15); animation-delay: 0s; }
.glow-2 { bottom: 5%; right: 10%; width: 350px; height: 350px; background: rgba(131, 56, 236, 0.12); animation-delay: 2s; }
.glow-3 { top: 50%; left: 50%; width: 300px; height: 300px; background: rgba(0, 245, 212, 0.08); animation-delay: 4s; }

@keyframes orbPulse {
  0% { transform: scale(1); opacity: 0.2; }
  100% { transform: scale(1.2); opacity: 0.35; }
}

/* 扫描线 */
.scanline {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(255, 255, 255, 0.008) 2px,
    rgba(255, 255, 255, 0.008) 4px
  );
  animation: scanlineMove 8s linear infinite;
}
@keyframes scanlineMove {
  0% { background-position: 0 0; }
  100% { background-position: 0 8px; }
}

/* ---------- 主内容 ---------- */
.content {
  position: relative;
  z-index: 1;
  padding: 24px 40px;
  width: 100%;
  box-sizing: border-box;
}
@media (min-width: 1920px) {
  .content { padding: 24px 60px; }
}
@media (max-width: 768px) {
  .content { padding: 16px 16px; }
}

/* ========== 顶部标题区 ========== */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px 24px;
  background: rgba(35, 32, 55, 0.55);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  box-shadow:
    0 4px 24px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.03);
  transition: all 0.3s ease;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.header-icon {
  width: 48px;
  height: 48px;
  background: rgba(30, 30, 60, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.page-header h2 {
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 700;
  background: linear-gradient(135deg, #d4c0f0, #b8a0e0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 2px;
  text-shadow: 0 0 30px rgba(180, 140, 240, 0.15);
}
.header-sub {
  margin: 0;
  font-size: 13px;
  color: #7a6e9a;
  display: flex;
  align-items: center;
  gap: 8px;
}
.status-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #00f5d4;
  box-shadow: 0 0 10px #00f5d4, 0 0 20px rgba(0, 245, 212, 0.3);
  animation: dotPulse 1.5s ease-in-out infinite;
}
@keyframes dotPulse {
  0%, 100% { opacity: 1; box-shadow: 0 0 6px #00f5d4, 0 0 12px rgba(0,245,212,0.3); }
  50% { opacity: 0.5; box-shadow: 0 0 3px #00f5d4; }
}
.time-display {
  font-size: 13px;
  color: #6b5e8a;
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
}
@media (max-width: 640px) {
  .page-header { flex-direction: column; align-items: flex-start; gap: 12px; }
}

/* ========== 霓虹标签页 ========== */
.admin-user-management :deep(.neon-tabs.el-tabs__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
  margin-bottom: 20px;
}
.admin-user-management :deep(.neon-tabs .el-tabs__item) {
  color: #6b5e8a !important;
  font-weight: 600 !important;
  font-size: 15px !important;
  padding: 0 20px !important;
  height: 44px !important;
  line-height: 44px !important;
  transition: all 0.3s !important;
  letter-spacing: 1px;
}
.admin-user-management :deep(.neon-tabs .el-tabs__item:hover) {
  color: #b0a0c8 !important;
}
.admin-user-management :deep(.neon-tabs .el-tabs__item.is-active) {
  color: #d4c0f0 !important;
}
.admin-user-management :deep(.neon-tabs .el-tabs__active-bar) {
  height: 3px !important;
  background: linear-gradient(90deg, #ff006e, #8338ec) !important;
  border-radius: 2px !important;
  box-shadow: 0 0 12px rgba(255, 0, 110, 0.5), 0 0 24px rgba(131, 56, 236, 0.3) !important;
}
.admin-user-management :deep(.neon-tabs .el-tabs__nav-wrap::after) {
  background: rgba(255, 255, 255, 0.04) !important;
  height: 1px !important;
}

/* ========== 表格卡片 ========== */
.table-card {
  position: relative;
  background: rgba(25, 22, 48, 0.65);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 20px 24px;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow:
    0 0 20px rgba(255, 0, 110, 0.03),
    0 0 40px rgba(0, 245, 212, 0.02),
    inset 0 0 20px rgba(0, 245, 212, 0.01);
  overflow: hidden;
}
.table-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg,
    transparent,
    rgba(255, 0, 110, 0.2) 15%,
    rgba(131, 56, 236, 0.4) 50%,
    rgba(0, 245, 212, 0.2) 85%,
    transparent
  );
  box-shadow:
    0 0 8px rgba(255, 0, 110, 0.08),
    0 0 16px rgba(131, 56, 236, 0.06);
  pointer-events: none;
}
.table-card:hover {
  border-color: rgba(131, 56, 236, 0.2);
  box-shadow:
    0 8px 32px rgba(131, 56, 236, 0.06),
    0 0 20px rgba(255, 0, 110, 0.05);
}

/* ========== 搜索区域 ========== */
.search-section {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.search-input-wrap {
  position: relative;
  width: 300px;
}
.search-input-wrap .search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  color: #5c4f7a;
  font-size: 15px;
}
.admin-user-management :deep(.neon-input .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 10px !important;
  height: 40px !important;
  color: #c4b8dc !important;
  font-size: 13px !important;
  padding-left: 38px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
}
.admin-user-management :deep(.neon-input .el-input__inner:focus) {
  border-color: rgba(131, 56, 236, 0.5) !important;
  box-shadow: 0 0 15px rgba(131, 56, 236, 0.08) !important;
  background: rgba(255, 255, 255, 0.06) !important;
}
.admin-user-management :deep(.neon-input .el-input__inner::placeholder) {
  color: #5c4f7a !important;
  font-size: 13px;
}

/* 霓虹下拉选择器 */
.admin-user-management :deep(.neon-select) {
  width: 140px;
}
.admin-user-management :deep(.neon-select .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 10px !important;
  height: 40px !important;
  color: #b8acd0 !important;
  font-size: 13px !important;
  transition: all 0.3s !important;
}
.admin-user-management :deep(.neon-select .el-input__inner:focus) {
  border-color: rgba(131, 56, 236, 0.5) !important;
  box-shadow: 0 0 15px rgba(131, 56, 236, 0.08) !important;
}
.admin-user-management :deep(.neon-select .el-input__suffix) {
  color: #5c4f7a;
}
.admin-user-management :deep(.neon-select .el-select__caret) {
  color: #5c4f7a !important;
  font-size: 14px !important;
}

/* 霓虹搜索按钮 */
.neon-btn-primary {
  height: 40px;
  padding: 0 22px;
  border: none !important;
  border-radius: 10px !important;
  background: linear-gradient(135deg, #ff006e, #8338ec) !important;
  color: #e0d4f0 !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  letter-spacing: 1px;
  box-shadow: 0 4px 16px rgba(255, 0, 110, 0.25) !important;
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
  white-space: nowrap;
}
.neon-btn-primary:hover {
  box-shadow: 0 6px 28px rgba(255, 0, 110, 0.4) !important;
  transform: translateY(-2px);
}
.neon-btn-primary:active {
  transform: translateY(0) scale(0.98);
}
.neon-btn-primary i {
  font-size: 15px;
}

/* ========== 霓虹表格 - 浮动卡片行 ========== */
.admin-user-management :deep(.neon-table) {
  background: transparent !important;
  color: #c4b8dc !important;
  border-radius: 12px;
  overflow: visible;
}
.admin-user-management :deep(.neon-table .el-table__header-wrapper) {
  margin-bottom: 0;
  border-radius: 10px 10px 0 0;
  overflow: hidden;
}
.admin-user-management :deep(.neon-table .el-table__body) {
  border-collapse: separate;
  border-spacing: 0 8px;
}
.admin-user-management :deep(.neon-table th.el-table__cell) {
  background: rgba(42, 38, 62, 0.7) !important;
  color: #d0c4e8 !important;
  font-weight: 600 !important;
  font-size: 13px !important;
  border-bottom: none !important;
  letter-spacing: 0.5px;
  padding: 14px 16px !important;
  position: relative !important;
  backdrop-filter: blur(4px);
  transition: background 0.25s ease;
}
.admin-user-management :deep(.neon-table th.el-table__cell:first-child) {
  padding-left: 20px !important;
}
/* 表头底部一条细亮线 */
.admin-user-management :deep(.neon-table thead) {
  position: relative;
}
.admin-user-management :deep(.neon-table thead::after) {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: rgba(131, 56, 236, 0.25);
  pointer-events: none;
  z-index: 2;
}
/* 数据单元格：纯透明，直接透出外层磨砂玻璃底色 */
.admin-user-management :deep(.neon-table td.el-table__cell) {
  background: transparent !important;
  color: #b8acd0 !important;
  border-bottom: none !important;
  font-size: 13px !important;
  padding: 16px 16px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.admin-user-management :deep(.neon-table td.el-table__cell:first-child) {
  padding-left: 20px !important;
}
/* 行容器：行间8px间距，透出外层磨砂玻璃底色 */
.admin-user-management :deep(.neon-table .el-table__body tr.el-table__row) {
  background: transparent;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.02);
}
.admin-user-management :deep(.neon-table .el-table__body tr.el-table__row td.el-table__cell) {
  background: transparent !important;
}
/* 行 hover：轻微上浮 + 淡紫色柔和霓虹光晕 */
.admin-user-management :deep(.neon-table .el-table__body tr.el-table__row:hover) {
  transform: translateY(-2px);
  box-shadow:
    0 4px 20px rgba(131, 56, 236, 0.10),
    0 0 40px rgba(131, 56, 236, 0.04),
    0 0 0 1px rgba(131, 56, 236, 0.08);
}
.admin-user-management :deep(.neon-table .el-table__body tr.el-table__row:hover td.el-table__cell) {
  background: rgba(131, 56, 236, 0.03) !important;
  cursor: pointer;
}
/* 首尾单元格圆角 — 让行看起来像独立卡片 */
.admin-user-management :deep(.neon-table .el-table__body tr.el-table__row td.el-table__cell:first-child) {
  border-radius: 10px 0 0 10px;
}
.admin-user-management :deep(.neon-table .el-table__body tr.el-table__row td.el-table__cell:last-child) {
  border-radius: 0 10px 10px 0;
}
.admin-user-management :deep(.neon-table .el-table__body tr.el-table__row--striped td) {
  background: transparent !important;
}
.admin-user-management :deep(.neon-table::before) {
  background: transparent !important;
}
/* ========== 固定列（状态/操作）修复 ========== */
/* 固定列外层容器 — 盖掉 Element Plus 默认的白色背景和阴影 */
.admin-user-management :deep(.neon-table .el-table__fixed-right),
.admin-user-management :deep(.neon-table .el-table__fixed) {
  background-color: transparent !important;
  box-shadow: none !important;
}
.admin-user-management :deep(.neon-table .el-table__fixed-right::before),
.admin-user-management :deep(.neon-table .el-table__fixed::before) {
  background-color: transparent !important;
}
/* 固定列内部各级 wrapper */
.admin-user-management :deep(.neon-table .el-table__fixed-right .el-table__fixed-body-wrapper),
.admin-user-management :deep(.neon-table .el-table__fixed .el-table__fixed-body-wrapper),
.admin-user-management :deep(.neon-table .el-table__fixed-right .el-table__fixed-header-wrapper),
.admin-user-management :deep(.neon-table .el-table__fixed .el-table__fixed-header-wrapper) {
  background-color: transparent !important;
}
/* 固定列内 table / tbody / tr — 所有层级透明 */
.admin-user-management :deep(.neon-table .el-table__fixed-right table),
.admin-user-management :deep(.neon-table .el-table__fixed table),
.admin-user-management :deep(.neon-table .el-table__fixed-right tbody),
.admin-user-management :deep(.neon-table .el-table__fixed tbody),
.admin-user-management :deep(.neon-table .el-table__fixed-right tr),
.admin-user-management :deep(.neon-table .el-table__fixed tr) {
  background-color: transparent !important;
}
/* 固定列表头背景 */
.admin-user-management :deep(.neon-table .el-table__fixed-right th.el-table__cell),
.admin-user-management :deep(.neon-table .el-table__fixed th.el-table__cell) {
  background-color: rgba(42, 38, 62, 0.7) !important;
  backdrop-filter: blur(4px);
}
/* 固定列 body 行间距 — 与主表同步 */
.admin-user-management :deep(.neon-table .el-table__fixed-right .el-table__body),
.admin-user-management :deep(.neon-table .el-table__fixed .el-table__body) {
  border-collapse: separate;
  border-spacing: 0 8px;
  background-color: transparent !important;
}
/* 固定列数据单元格 */
.admin-user-management :deep(.neon-table .el-table__fixed-right td.el-table__cell),
.admin-user-management :deep(.neon-table .el-table__fixed td.el-table__cell) {
  background-color: transparent !important;
  border-bottom: none !important;
}
.admin-user-management :deep(.neon-table .el-table__fixed-right .el-table__body tr.el-table__row:hover td.el-table__cell),
.admin-user-management :deep(.neon-table .el-table__fixed .el-table__body tr.el-table__row:hover td.el-table__cell) {
  background-color: rgba(131, 56, 236, 0.03) !important;
}
.admin-user-management :deep(.neon-table .el-table__fixed-right tr.el-table__row td.el-table__cell:first-child),
.admin-user-management :deep(.neon-table .el-table__fixed tr.el-table__row td.el-table__cell:first-child) {
  border-radius: 10px 0 0 10px;
}
.admin-user-management :deep(.neon-table .el-table__fixed-right tr.el-table__row td.el-table__cell:last-child),
.admin-user-management :deep(.neon-table .el-table__fixed tr.el-table__row td.el-table__cell:last-child) {
  border-radius: 0 10px 10px 0;
}

.admin-user-management :deep(.neon-table .el-table__empty-text) {
  color: #5c4f7a !important;
}
.admin-user-management :deep(.neon-table .el-table__body-wrapper) {
  scrollbar-width: thin;
  scrollbar-color: rgba(131, 56, 236, 0.15) transparent;
  margin-top: 0;
  overflow-x: auto !important;
}
.admin-user-management :deep(.neon-table .el-table__body-wrapper::-webkit-scrollbar) {
  width: 4px;
  height: 4px;
}
.admin-user-management :deep(.neon-table .el-table__body-wrapper::-webkit-scrollbar-track) {
  background: transparent;
}
.admin-user-management :deep(.neon-table .el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(131, 56, 236, 0.2);
  border-radius: 4px;
}
.admin-user-management :deep(.neon-table .cell) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

/* ========== 状态标签 ========== */
.status-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.3px;
}
.status-dot-inner {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.status-active {
  background: rgba(0, 245, 212, 0.08);
  color: #00f5d4;
  border: 1px solid rgba(0, 245, 212, 0.2);
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.08);
}
.status-active .status-dot-inner {
  background: #00f5d4;
  box-shadow: 0 0 8px #00f5d4;
}
.status-disabled {
  background: rgba(255, 140, 66, 0.08);
  color: #ff8c42;
  border: 1px solid rgba(255, 140, 66, 0.2);
  box-shadow: 0 0 12px rgba(255, 140, 66, 0.08);
}
.status-disabled .status-dot-inner {
  background: #ff8c42;
  box-shadow: 0 0 8px #ff8c42;
}
.status-warning {
  background: rgba(255, 190, 11, 0.08);
  color: #ffbe0b;
  border: 1px solid rgba(255, 190, 11, 0.2);
  box-shadow: 0 0 12px rgba(255, 190, 11, 0.08);
}
.status-warning .status-dot-inner {
  background: #ffbe0b;
  box-shadow: 0 0 8px #ffbe0b;
}
.status-info {
  background: rgba(255, 255, 255, 0.04);
  color: #6b5e8a;
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: none;
}
.status-info .status-dot-inner {
  background: rgba(255, 255, 255, 0.25);
}

/* ========== 操作按钮 ========== */
.action-buttons {
  display: flex;
  gap: 8px;
}
.neon-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 14px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.neon-action-btn i {
  font-size: 14px;
}
.detail-btn {
  background: rgba(131, 56, 236, 0.15);
  color: #e0d0ff;
  border: 1px solid rgba(131, 56, 236, 0.35);
  text-shadow: 0 0 8px rgba(200, 170, 255, 0.2);
}
.detail-btn:hover {
  background: rgba(131, 56, 236, 0.25);
  border-color: rgba(131, 56, 236, 0.6);
  box-shadow: 0 0 20px rgba(131, 56, 236, 0.3);
  transform: translateY(-1px);
  color: #f0e6ff;
}
.warn-btn {
  background: rgba(255, 140, 66, 0.12);
  color: #ffa366;
  border: 1px solid rgba(255, 140, 66, 0.25);
}
.warn-btn:hover {
  background: rgba(255, 140, 66, 0.22);
  border-color: rgba(255, 140, 66, 0.5);
  box-shadow: 0 0 16px rgba(255, 140, 66, 0.2);
  transform: translateY(-1px);
}
.success-btn {
  background: rgba(0, 245, 212, 0.12);
  color: #26ffdd;
  border: 1px solid rgba(0, 245, 212, 0.25);
}
.success-btn:hover {
  background: rgba(0, 245, 212, 0.22);
  border-color: rgba(0, 245, 212, 0.5);
  box-shadow: 0 0 16px rgba(0, 245, 212, 0.2);
  transform: translateY(-1px);
}

/* ========== 分页 ========== */
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.03);
}
.admin-user-management :deep(.neon-pagination) {
  font-weight: 400 !important;
  background: rgba(5, 3, 12, 0.5) !important;
  backdrop-filter: blur(8px) !important;
  padding: 6px 16px !important;
  border-radius: 10px !important;
  border: 1px solid rgba(40, 25, 65, 0.3) !important;
  display: inline-flex !important;
  align-items: center !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.03) !important;
}
.admin-user-management :deep(.neon-pagination .el-pagination__total) {
  color: #6b5e8a !important;
  font-size: 12px !important;
  margin-right: 12px !important;
}
.admin-user-management :deep(.neon-pagination button),
.admin-user-management :deep(.neon-pagination .el-pager li) {
  background: transparent !important;
  color: #6b5e8a !important;
  border: none !important;
  font-size: 13px !important;
  min-width: 30px !important;
  height: 30px !important;
  line-height: 30px !important;
  border-radius: 6px !important;
  transition: all 0.3s ease !important;
}
.admin-user-management :deep(.neon-pagination .el-pager li:hover) {
  color: #b0a0c8 !important;
  background: rgba(30, 20, 50, 0.4) !important;
}
.admin-user-management :deep(.neon-pagination .el-pager li.active) {
  color: #00f5d4 !important;
  font-weight: 700 !important;
  background: rgba(0, 245, 212, 0.05) !important;
  box-shadow: 0 0 14px rgba(0, 245, 212, 0.12), 0 0 30px rgba(0, 245, 212, 0.04) !important;
  text-shadow: 0 0 10px rgba(0, 245, 212, 0.3) !important;
}
.admin-user-management :deep(.neon-pagination .el-pagination__jump) {
  color: #5c4f7a !important;
  margin-left: 8px !important;
  font-size: 12px !important;
}
.admin-user-management :deep(.neon-pagination .el-input__inner) {
  background: rgba(5, 3, 12, 0.5) !important;
  border: 1px solid rgba(40, 25, 65, 0.3) !important;
  color: #8a7fb5 !important;
  height: 26px !important;
  border-radius: 6px !important;
}
.admin-user-management :deep(.neon-pagination .el-input__inner:focus) {
  border-color: rgba(0, 245, 212, 0.3) !important;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.06) !important;
}
.admin-user-management :deep(.neon-pagination .btn-prev),
.admin-user-management :deep(.neon-pagination .btn-next) {
  color: #5c4f7a !important;
}
.admin-user-management :deep(.neon-pagination .btn-prev:hover),
.admin-user-management :deep(.neon-pagination .btn-next:hover) {
  color: #b0a0c8 !important;
}

/* ========== 弹窗 ========== */
.admin-user-management :deep(.el-dialog) {
  background: rgba(15, 15, 25, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  border-radius: 16px !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5) !important;
}
.admin-user-management :deep(.el-dialog__title) {
  color: #fff !important;
}
.admin-user-management :deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-user-management :deep(.el-dialog__body) {
  color: rgba(255, 255, 255, 0.7) !important;
}
.admin-user-management :deep(.el-dialog__footer) {
  border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
}

/* ========== 详情弹窗样式 ========== */
.job-detail-content {
  max-height: 60vh;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 20px;
}
.detail-section:last-child {
  margin-bottom: 0;
}

.section-title {
  margin: 0 0 12px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 16px;
  color: #fff;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.detail-item {
  display: flex;
  align-items: flex-start;
}

.detail-item.full-width {
  grid-column: 1 / -1;
}

.detail-item .label {
  color: rgba(255, 255, 255, 0.5);
  min-width: 80px;
  flex-shrink: 0;
}

.detail-item .value {
  color: rgba(255, 255, 255, 0.8);
  word-break: break-word;
}

.detail-item .value.salary {
  color: #ff006e;
  font-weight: bold;
}

.detail-text {
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.8;
}

.detail-text p {
  margin: 0 0 8px 0;
}

.text-content {
  padding: 10px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 6px;
  white-space: pre-wrap;
  margin-bottom: 16px;
  border: 1px solid rgba(255, 255, 255, 0.04);
}

.empty-tip {
  text-align: center;
  color: rgba(255, 255, 255, 0.4);
  padding: 40px 0;
}

/* ========== 加载动画覆盖 ========== */
.admin-user-management :deep(.el-loading-mask) {
  background: rgba(16, 15, 31, 0.85) !important;
}
.admin-user-management :deep(.el-loading-spinner .circular) {
  animation: loadingSpin 1s linear infinite;
}
@keyframes loadingSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.admin-user-management :deep(.el-loading-spinner .path) {
  stroke: #8338ec !important;
  stroke-width: 3 !important;
}
.admin-user-management :deep(.el-loading-spinner .el-loading-text) {
  color: #7a6e9a !important;
  font-size: 13px !important;
  letter-spacing: 1px;
}

/* ========== 下拉选项菜单 ========== */
.admin-user-management :deep(.el-select-dropdown) {
  background: rgba(15, 15, 25, 0.97) !important;
  border: 1px solid rgba(255, 255, 255, 0.06) !important;
  border-radius: 12px !important;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5) !important;
}
.admin-user-management :deep(.el-select-dropdown .el-select-dropdown__item) {
  color: #8a7fb5 !important;
  font-size: 13px !important;
  padding: 6px 16px !important;
  transition: all 0.2s !important;
}
.admin-user-management :deep(.el-select-dropdown .el-select-dropdown__item:hover) {
  background: rgba(131, 56, 236, 0.1) !important;
  color: #d4c0f0 !important;
}
.admin-user-management :deep(.el-select-dropdown .el-select-dropdown__item.selected) {
  color: #00f5d4 !important;
  font-weight: 600 !important;
  background: rgba(0, 245, 212, 0.04) !important;
}
.admin-user-management :deep(.el-select-dropdown .el-popper__arrow::before) {
  background: rgba(15, 15, 25, 0.97) !important;
  border-color: rgba(255, 255, 255, 0.06) !important;
}

/* ========== 消息提示覆盖 ========== */
.admin-user-management :deep(.el-message) {
  background: rgba(15, 15, 25, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.06) !important;
  border-radius: 12px !important;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5) !important;
  backdrop-filter: blur(20px);
}
.admin-user-management :deep(.el-message .el-message__content) {
  color: #c4b8dc !important;
}

/* ========== 响应式 ========== */
@media (max-width: 1024px) {
  .search-input-wrap {
    width: 240px;
  }
  .detail-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}
@media (max-width: 768px) {
  .content {
    padding: 16px;
  }
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .search-section {
    flex-direction: column;
    align-items: stretch;
  }
  .search-input-wrap {
    width: 100%;
  }
  .admin-user-management :deep(.neon-select) {
    width: 100%;
  }
  .action-buttons {
    flex-direction: column;
    gap: 6px;
  }
  .table-card {
    padding: 14px 16px;
  }
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .admin-user-management :deep(.neon-table) {
    overflow-x: auto !important;
  }
}
@media (max-width: 480px) {
  .admin-user-management :deep(.el-dialog) {
    width: 95% !important;
    border-radius: 16px !important;
  }
  .admin-user-management :deep(.el-dialog__body) {
    padding: 16px 20px !important;
  }
}
</style>
