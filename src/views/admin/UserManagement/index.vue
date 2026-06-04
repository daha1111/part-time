<template>
  <div class="admin-user-management">
    <AdminNavbar />
    <div class="content">
      <div class="page-header">
        <h2>用户管理</h2>
      </div>
      
      <!-- 标签页 -->
      <el-tabs v-model="activeTab">
        <el-tab-pane label="学生管理" name="student">
          <!-- 搜索和筛选 -->
          <div class="search-section">
            <el-input
              v-model="studentSearchQuery"
              placeholder="搜索学号、姓名或手机号"
              prefix-icon="el-icon-search"
              style="width: 300px; margin-right: 10px;"
            />
            <el-select v-model="studentStatus" placeholder="状态" style="width: 120px; margin-right: 10px;">
              <el-option label="全部" value="" />
              <el-option label="正常" value="active" />
              <el-option label="禁用" value="disabled" />
            </el-select>
            <el-button type="primary" @click="searchStudents">搜索</el-button>
          </div>
          
          <!-- 学生列表 -->
          <el-table :data="students" style="width: 100%; margin-top: 20px;">
            <el-table-column prop="studentId" label="学号" width="120" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="phone" label="手机号" width="150" />
            <el-table-column prop="registerTime" label="注册时间" />
            <el-table-column prop="status" label="状态" width="80">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                  {{ scope.row.status === 'active' ? '正常' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="16" fixed="right">
              <template slot-scope="scope">
                <div class="action-buttons">
                  <el-button size="small" @click="viewStudentDetail(scope.row)">查看详情</el-button>
                  <el-button size="small" type="warning" @click="toggleStudentStatus(scope.row)">
                    {{ scope.row.status === 'active' ? '禁用' : '启用' }}
                  </el-button>
                  <el-button size="small" type="danger" @click="deleteStudent(scope.row)">删除</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页 -->
          <div class="pagination" style="margin-top: 20px;">
            <el-pagination
              layout="prev, pager, next"
              :total="studentTotal"
              :page-size="10"
              @current-change="handleStudentPageChange"
            />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="商家管理" name="merchant">
          <!-- 搜索和筛选 -->
          <div class="search-section">
            <el-input
              v-model="merchantSearchQuery"
              placeholder="搜索商家名称、联系人或手机号"
              prefix-icon="el-icon-search"
              style="width: 300px; margin-right: 10px;"
            />
            <el-select v-model="merchantStatus" placeholder="状态" style="width: 120px; margin-right: 10px;">
              <el-option label="全部" value="" />
              <el-option label="正常" value="active" />
              <el-option label="禁用" value="disabled" />
            </el-select>
            <el-button type="primary" @click="searchMerchants">搜索</el-button>
          </div>
          
          <!-- 商家列表 -->
          <el-table :data="merchants" style="width: 100%; margin-top: 20px;">
            <el-table-column prop="merchantId" label="商家账号" width="120" />
            <el-table-column prop="name" label="商家名称" width="150" />
            <el-table-column prop="contactPerson" label="联系人" width="100" />
            <el-table-column prop="phone" label="手机号" width="150" />
            <el-table-column prop="status" label="状态" width="80">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
                  {{ scope.row.status === 'active' ? '正常' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="200" fixed="right">
              <template slot-scope="scope">
                <div class="action-buttons">
                  <el-button size="small" @click="viewMerchantDetail(scope.row)">查看详情</el-button>
                  <el-button size="small" type="warning" @click="toggleMerchantStatus(scope.row)">
                    {{ scope.row.status === 'active' ? '禁用' : '启用' }}
                  </el-button>
                  <el-button size="small" type="danger" @click="deleteMerchant(scope.row)">删除</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页 -->
          <div class="pagination" style="margin-top: 20px;">
            <el-pagination
              layout="prev, pager, next"
              :total="merchantTotal"
              :page-size="10"
              @current-change="handleMerchantPageChange"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 学生详情弹窗 -->
    <el-dialog
      :visible.sync="studentDetailVisible"
      title="学生详情"
      width="900px"
      :close-on-click-modal="false"
    >
      <div v-loading="studentDetailLoading">
        <!-- 基本信息 -->
        <div class="detail-section">
          <h3 class="section-title">基本信息</h3>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="info-item">
                <span class="label">学号：</span>
                <span class="value">{{ studentDetail.studentId || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">姓名：</span>
                <span class="value">{{ studentDetail.name || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">手机号：</span>
                <span class="value">{{ studentDetail.phone || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="label">注册时间：</span>
                <span class="value">{{ studentDetail.registerTime || '-' }}</span>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 简历信息 -->
        <div class="detail-section">
          <h3 class="section-title">简历信息</h3>
          <div v-if="studentResume" class="resume-content">
            <el-row :gutter="20">
              <el-col :span="8">
                <div class="info-item">
                  <span class="label">性别：</span>
                  <span class="value">{{ getGenderText(studentResume.gender) }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="info-item">
                  <span class="label">学校：</span>
                  <span class="value">{{ studentResume.school || '-' }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="info-item">
                  <span class="label">专业：</span>
                  <span class="value">{{ studentResume.major || '-' }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="info-item">
                  <span class="label">学历：</span>
                  <span class="value">{{ studentResume.education || '-' }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="info-item">
                  <span class="label">毕业年份：</span>
                  <span class="value">{{ studentResume.graduationYear || '-' }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="info-item">
                  <span class="label">邮箱：</span>
                  <span class="value">{{ studentResume.email || '-' }}</span>
                </div>
              </el-col>
            </el-row>
            <div class="resume-field">
              <span class="label">技能特长：</span>
              <p>{{ studentResume.skills || '暂无' }}</p>
            </div>
            <div class="resume-field">
              <span class="label">经历：</span>
              <p>{{ studentResume.experience || '暂无' }}</p>
            </div>
            <div class="resume-field">
              <span class="label">自我介绍：</span>
              <p>{{ studentResume.selfIntroduction || '暂无' }}</p>
            </div>
          </div>
          <div v-else class="empty-tip">
            <i class="el-icon-document"></i>
            <span>暂无简历</span>
          </div>
        </div>

        <!-- 申请记录 -->
        <div class="detail-section">
          <h3 class="section-title">申请记录</h3>
          <div v-if="studentApplications.length > 0" class="application-list">
            <el-table :data="studentApplications" border size="small">
              <el-table-column prop="jobTitle" label="兼职岗位" min-width="150" />
              <el-table-column prop="merchantName" label="商家" min-width="120" />
              <el-table-column prop="salary" label="薪资" width="100" />
              <el-table-column prop="applyTime" label="申请时间" width="160" />
              <el-table-column label="状态" width="100">
                <template slot-scope="scope">
                  <el-tag :type="getApplicationStatusType(scope.row.status)" size="small">
                    {{ getApplicationStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div v-else class="empty-tip">
            <i class="el-icon-document"></i>
            <span>暂无申请记录</span>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="studentDetailVisible = false">关闭</el-button>
      </span>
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
      studentSearchQuery: '',
      studentStatus: '',
      students: [],
      studentTotal: 0,
      studentPage: 1,
      merchantSearchQuery: '',
      merchantStatus: '',
      merchants: [],
      merchantTotal: 0,
      merchantPage: 1,
      // 学生详情弹窗
      studentDetailVisible: false,
      studentDetailLoading: false,
      studentDetail: {},
      studentResume: null,
      studentApplications: []
    }
  },
  mounted() {
    this.fetchStudents()
    this.fetchMerchants()
  },
  methods: {
    async fetchStudents() {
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
      }
    },
    async fetchMerchants() {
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
            status: user.status === 1 ? 'active' : 'disabled'
          }))
          this.merchantTotal = res.data.total
        }
      } catch (error) {
        console.error('获取商家列表失败:', error)
        this.$message.error('获取商家列表失败')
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
        2: 'success',
        3: 'danger',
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
    async deleteStudent(student) {
      try {
        await this.$confirm('确定要删除这个学生吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await adminApi.deleteUser(student.id)
        const index = this.students.indexOf(student)
        if (index > -1) {
          this.students.splice(index, 1)
          this.studentTotal--
        }
        this.$message.success('删除成功')
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败')
        }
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
    viewMerchantDetail(merchant) {
      this.$message.info(`查看商家 ${merchant.name} 的详情`)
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
    },
    async deleteMerchant(merchant) {
      try {
        await this.$confirm('确定要删除这个商家吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await adminApi.deleteUser(merchant.id)
        const index = this.merchants.indexOf(merchant)
        if (index > -1) {
          this.merchants.splice(index, 1)
          this.merchantTotal--
        }
        this.$message.success('删除成功')
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败')
        }
      }
    }
  }
}
</script>

<style scoped>
.admin-user-management {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.content {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.search-section {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.pagination {
  display: flex;
  justify-content: flex-end;
}

.action-buttons {
  display: flex;
  flex-wrap: nowrap;
  white-space: nowrap;
}

.action-buttons .el-button {
  flex-shrink: 0;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 16px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.info-item {
  margin-bottom: 12px;
}

.info-item .label {
  color: #909399;
  font-size: 14px;
}

.info-item .value {
  color: #303133;
  font-size: 14px;
}

.resume-content {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
}

.resume-field {
  margin-top: 12px;
}

.resume-field .label {
  color: #909399;
  font-size: 14px;
}

.resume-field p {
  margin: 6px 0 0 0;
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.empty-tip {
  text-align: center;
  padding: 40px 20px;
  color: #909399;
  background: #f5f7fa;
  border-radius: 8px;
}

.empty-tip i {
  font-size: 40px;
  margin-bottom: 10px;
  display: block;
}

.empty-tip span {
  font-size: 14px;
}

.application-list {
  margin-top: 10px;
}

@media (max-width: 768px) {
  .admin-user-management {
    flex-direction: column;
  }
  
  .content {
    margin-left: 0;
  }
  
  .search-section {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search-section .el-input,
  .search-section .el-select {
    margin-bottom: 10px;
    margin-right: 0;
  }
}
</style>