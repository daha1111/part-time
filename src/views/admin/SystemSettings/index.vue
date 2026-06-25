<template>
  <div class="admin-system-settings">
    <div class="particles-bg">
      <div class="grid-overlay"></div>
      <div class="particle p1"></div>
      <div class="particle p2"></div>
      <div class="particle p3"></div>
      <div class="particle p4"></div>
      <div class="particle p5"></div>
      <div class="particle p6"></div>
      <div class="glow-orb glow-1"></div>
      <div class="glow-orb glow-2"></div>
      <div class="glow-orb glow-3"></div>
      <div class="scanline"></div>
    </div>
    <AdminNavbar />
    <div class="content">
      <div class="page-header">
        <h2>系统设置</h2>
      </div>
      
      <!-- 标签页 -->
      <el-tabs v-model="activeTab">
        <el-tab-pane label="修改密码" name="password">
          <!-- 修改密码表单 -->
          <el-form :model="passwordForm" :rules="passwordRules" ref="passwordForm" label-width="100px" style="max-width: 500px; margin-top: 20px;">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input v-model="passwordForm.oldPassword" type="password" placeholder="请输入原密码" />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请确认新密码" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="passwordLoading" @click="submitPasswordForm">提交</el-button>
              <el-button @click="resetPasswordForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="轮播图管理" name="carousel">
          <!-- 轮播图列表 -->
          <div class="carousel-section">
            <el-button type="primary" @click="addCarousel" style="margin-bottom: 20px;">
              <i class="el-icon-plus"></i> 添加轮播图
            </el-button>
            <el-table :data="carousels" v-loading="carouselLoading" style="width: 100%;">
              <el-table-column prop="id" label="ID" />
              <el-table-column label="图片">
                <template v-slot="scope">
                  <el-image :src="scope.row.image" fit="cover" style="width: 100px; height: 60px;" :preview-src-list="[scope.row.image]"></el-image>
                </template>
              </el-table-column>
              <el-table-column prop="title" label="标题" />
              <el-table-column prop="linkValue" label="链接" />
              <el-table-column prop="sort" label="排序" />
              <el-table-column prop="status" label="状态">
                <template v-slot="scope">
                  <el-switch v-model="scope.row.status" @change="updateCarouselStatus(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="操作">
                <template v-slot="scope">
                  <el-button size="small" @click="editCarousel(scope.row)">编辑</el-button>
                  <el-button size="small" type="danger" @click="deleteCarousel(scope.row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <!-- 轮播图编辑对话框 -->
        <el-dialog :title="carouselForm.id ? '编辑轮播图' : '添加轮播图'" v-model="carouselDialogVisible" width="600px">
          <el-form :model="carouselForm" :rules="carouselRules" ref="carouselFormRef" label-width="100px">
            <el-form-item label="标题" prop="title">
              <el-input v-model="carouselForm.title" placeholder="请输入轮播图标题" />
            </el-form-item>
            <el-form-item label="图片URL" prop="image">
              <el-input v-model="carouselForm.image" placeholder="请输入图片URL" />
            </el-form-item>
            <el-form-item label="链接类型" prop="linkType">
              <el-select v-model="carouselForm.linkType" placeholder="请选择链接类型">
                <el-option label="外部链接" value="url" />
                <el-option label="兼职详情" value="job" />
              </el-select>
            </el-form-item>
            <el-form-item label="链接地址" prop="linkValue">
              <el-input v-model="carouselForm.linkValue" placeholder="点击轮播图跳转的链接" />
            </el-form-item>
            <el-form-item label="排序号" prop="sort">
              <el-input-number v-model="carouselForm.sort" :min="0" :max="999" />
              <span style="margin-left: 10px; color: #909399;">数字越小越靠前</span>
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-switch v-model="carouselForm.status" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-form>
          <template #footer><span class="dialog-footer">
            <el-button @click="carouselDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveCarousel">确定</el-button>
          </span></template>
        </el-dialog>

        <el-tab-pane label="兼职类型管理" name="jobType">
          <!-- 兼职类型列表 -->
          <div class="job-type-section">
            <el-button type="primary" @click="addJobType" style="margin-bottom: 20px;">
              <i class="el-icon-plus"></i> 添加兼职类型
            </el-button>
            <el-table :data="jobTypes" style="width: 100%;">
              <el-table-column prop="id" label="ID" />
              <el-table-column prop="name" label="类型名称" />
              <el-table-column prop="status" label="状态">
                <template v-slot="scope">
                  <el-switch v-model="scope.row.status" @change="updateJobTypeStatus(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="操作">
                <template v-slot="scope">
                  <el-button size="small" @click="editJobType(scope.row)">编辑</el-button>
                  <el-button size="small" type="danger" @click="deleteJobType(scope.row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import AdminNavbar from '@/components/AdminNavbar.vue'
import { adminApi, userApi } from '@/api'
import { mapGetters } from 'vuex'

export default {
  name: 'AdminSystemSettings',
  components: {
    AdminNavbar
  },
  computed: {
    ...mapGetters('user', ['userInfo', 'userType'])
  },
  data() {
    const validateOldPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入原密码'))
      } else {
        callback()
      }
    }
    const validateNewPassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入新密码'))
      } else if (value.length < 6) {
        callback(new Error('密码长度不能少于6个字符'))
      } else if (value === this.passwordForm.oldPassword) {
        callback(new Error('新密码不能与旧密码相同'))
      } else {
        callback()
      }
    }

    return {
      activeTab: 'password',
      passwordLoading: false,
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      passwordRules: {
        oldPassword: [
          { validator: validateOldPassword, trigger: 'blur' }
        ],
        newPassword: [
          { validator: validateNewPassword, trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请确认新密码', trigger: 'blur' },
          { validator: this.validateConfirmPassword, trigger: 'blur' }
        ]
      },
      carousels: [],
      carouselLoading: false,
      carouselDialogVisible: false,
      carouselForm: {
        id: null,
        title: '',
        image: '',
        linkType: 'url',
        linkValue: '',
        sort: 0,
        status: 1
      },
      carouselRules: {
        title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
        image: [{ required: true, message: '请输入图片URL', trigger: 'blur' }]
      },
      jobTypes: [
        { id: 1, name: '家教', status: true },
        { id: 2, name: '促销', status: true },
        { id: 3, name: '派单', status: true },
        { id: 4, name: '餐饮', status: true },
        { id: 5, name: '其他', status: true }
      ]
    }
  },
  watch: {
    activeTab(val) {
      if (val === 'carousel') {
        this.loadCarousels()
      }
    }
  },
  methods: {
    validateConfirmPassword(rule, value, callback) {
      if (value !== this.passwordForm.newPassword) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    },
    async submitPasswordForm() {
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
    resetPasswordForm() {
      this.$refs.passwordForm.resetFields()
    },
    async loadCarousels() {
      this.carouselLoading = true
      try {
        const res = await adminApi.getCarousels({ pageSize: 100 })
        if (res.code === 200) {
          this.carousels = res.data.list.map(item => ({
            ...item,
            status: item.status === 1
          }))
        }
      } catch (error) {
        console.error('加载轮播图失败:', error)
      } finally {
        this.carouselLoading = false
      }
    },
    addCarousel() {
      this.carouselForm = {
        id: null,
        title: '',
        image: '',
        linkType: 'url',
        linkValue: '',
        sort: 0,
        status: 1
      }
      this.carouselDialogVisible = true
    },
    editCarousel(carousel) {
      this.carouselForm = {
        id: carousel.id,
        title: carousel.title,
        image: carousel.image,
        linkType: carousel.linkType || 'url',
        linkValue: carousel.linkValue || '',
        sort: carousel.sort || 0,
        status: carousel.status ? 1 : 0
      }
      this.carouselDialogVisible = true
    },
    async saveCarousel() {
      try {
        const data = {
          ...this.carouselForm,
          status: this.carouselForm.status ? 1 : 0
        }
        if (this.carouselForm.id) {
          await adminApi.updateCarousel(this.carouselForm.id, data)
          this.$message.success('更新成功')
        } else {
          await adminApi.addCarousel(data)
          this.$message.success('添加成功')
        }
        this.carouselDialogVisible = false
        this.loadCarousels()
      } catch (error) {
        this.$message.error('保存失败')
      }
    },
    deleteCarousel(carousel) {
      this.$confirm('确定要删除这个轮播图吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await adminApi.deleteCarousel(carousel.id)
          this.$message.success('删除成功')
          this.loadCarousels()
        } catch (error) {
          this.$message.error('删除失败')
        }
      }).catch(() => {})
    },
    async updateCarouselStatus(carousel) {
      try {
        await adminApi.updateCarouselStatus(carousel.id, carousel.status ? 1 : 0)
        this.$message.success('状态更新成功')
      } catch (error) {
        this.$message.error('状态更新失败')
        carousel.status = !carousel.status
      }
    },
    addJobType() {
      // 添加兼职类型
      this.$prompt('请输入兼职类型名称', '添加兼职类型', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '请输入兼职类型名称'
      }).then(({ value }) => {
        const newJobType = {
          id: this.jobTypes.length + 1,
          name: value,
          status: true
        }
        this.jobTypes.push(newJobType)
        this.$message.success('添加成功')
      }).catch(() => {
        // 取消添加
      })
    },
    editJobType(jobType) {
      // 编辑兼职类型
      this.$prompt('请输入兼职类型名称', '编辑兼职类型', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '请输入兼职类型名称',
        inputValue: jobType.name
      }).then(({ value }) => {
        jobType.name = value
        this.$message.success('编辑成功')
      }).catch(() => {
        // 取消编辑
      })
    },
    deleteJobType(jobType) {
      // 删除兼职类型
      this.$confirm('确定要删除这个兼职类型吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const index = this.jobTypes.indexOf(jobType)
        if (index > -1) {
          this.jobTypes.splice(index, 1)
          this.$message.success('删除成功')
        }
      }).catch(() => {
        // 取消删除
      })
    },
    updateJobTypeStatus(jobType) {
      // 更新兼职类型状态
      this.$message.success(`兼职类型 ${jobType.name} 状态已更新`)
    }
  }
}
</script>

<style scoped>
.admin-system-settings {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0718 0%, #120e24 40%, #1a1633 70%, #0f0c29 100%);
  position: relative;
  overflow-x: hidden;
}
.particles-bg {
  position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden;
}
.grid-overlay {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(131,56,236,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(131,56,236,0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  animation: gridMove 30s linear infinite;
}
@keyframes gridMove { 0% { transform: translate(0,0); } 100% { transform: translate(40px,40px); } }
.particle {
  position: absolute; width: 3px; height: 3px; border-radius: 50%;
  animation: particleDrift 12s linear infinite;
}
.p1 { top: 10%; left: 15%; background: #ff006e; box-shadow: 0 0 6px #ff006e; }
.p2 { top: 25%; right: 20%; background: #00f5d4; box-shadow: 0 0 6px #00f5d4; animation-delay: 2s; }
.p3 { top: 50%; left: 8%; background: #8338ec; box-shadow: 0 0 6px #8338ec; animation-delay: 4s; }
.p4 { bottom: 30%; right: 12%; background: #ffbe0b; box-shadow: 0 0 6px #ffbe0b; animation-delay: 6s; }
.p5 { top: 70%; left: 40%; background: #ff006e; box-shadow: 0 0 6px #ff006e; animation-delay: 3s; }
.p6 { top: 15%; left: 60%; background: #00f5d4; box-shadow: 0 0 6px #00f5d4; animation-delay: 5s; }
@keyframes particleDrift {
  0% { transform: translate(0,0) scale(1); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 0.8; }
  100% { transform: translate(30px,-50px) scale(0); opacity: 0; }
}
.glow-orb {
  position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.25;
  animation: orbPulse 6s ease-in-out infinite alternate;
}
.glow-1 { top: 5%; left: 10%; width: 400px; height: 400px; background: rgba(255,0,110,0.15); }
.glow-2 { bottom: 5%; right: 10%; width: 350px; height: 350px; background: rgba(131,56,236,0.12); animation-delay: 2s; }
.glow-3 { top: 50%; left: 50%; width: 300px; height: 300px; background: rgba(0,245,212,0.08); animation-delay: 4s; }
@keyframes orbPulse { 0% { transform: scale(1); opacity: 0.2; } 100% { transform: scale(1.2); opacity: 0.35; } }

.scanline {
  position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.008) 2px, rgba(255,255,255,0.008) 4px);
  animation: scanlineMove 8s linear infinite;
}
@keyframes scanlineMove { 0% { background-position: 0 0; } 100% { background-position: 0 8px; } }

.content {
  padding: 24px 32px;
  position: relative;
  z-index: 1;
}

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
}
.page-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  background: linear-gradient(135deg, #d4c0f0, #b8a0e0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 2px;
  text-shadow: 0 0 30px rgba(180, 140, 240, 0.15);
}

.carousel-section,
.job-type-section {
  position: relative;
  background: rgba(25, 22, 48, 0.65);
  backdrop-filter: blur(24px);
  padding: 20px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  transition: all 0.3s;
  overflow: hidden;
  box-shadow:
    0 0 20px rgba(255, 0, 110, 0.03),
    0 0 40px rgba(0, 245, 212, 0.02),
    inset 0 0 20px rgba(0, 245, 212, 0.01);
}
.carousel-section::before,
.job-type-section::before {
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
.carousel-section:hover,
.job-type-section:hover {
  border-color: rgba(131, 56, 236, 0.25);
  box-shadow:
    0 8px 32px rgba(131, 56, 236, 0.06),
    0 0 20px rgba(255, 0, 110, 0.05);
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .admin-system-settings {
    flex-direction: column;
  }

  .content {
    margin-left: 0;
  }
}

/* ========== 霓虹风格 Element UI 覆盖 ========== */
.admin-system-settings :deep(.el-button--primary) {
  background: linear-gradient(135deg, #ff006e, #8338ec) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.2) !important;
  transition: all 0.3s !important;
}
.admin-system-settings :deep(.el-button--primary:hover) {
  box-shadow: 0 0 35px rgba(255, 0, 110, 0.4) !important;
  transform: translateY(-2px);
}
.admin-system-settings :deep(.el-button--default) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: rgba(255, 255, 255, 0.6) !important;
  transition: all 0.3s !important;
}
.admin-system-settings :deep(.el-button--default:hover) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  color: #fff !important;
}
.admin-system-settings :deep(.el-button--danger) {
  background: linear-gradient(135deg, #ff006e, #dc2626) !important;
  border: none !important;
  border-radius: 8px !important;
  color: #fff !important;
  font-weight: 600 !important;
  box-shadow: 0 0 20px rgba(255, 0, 110, 0.2) !important;
}
.admin-system-settings :deep(.el-button--danger:hover) {
  box-shadow: 0 0 35px rgba(255, 0, 110, 0.4) !important;
}
.admin-system-settings :deep(.el-table) {
  background: transparent !important;
  color: #c4b8dc !important;
  border-radius: 12px;
  overflow: visible;
}
.admin-system-settings :deep(.el-table th.el-table__cell) {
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
.admin-system-settings :deep(.el-table thead) {
  position: relative;
}
.admin-system-settings :deep(.el-table thead::after) {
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
.admin-system-settings :deep(.el-table td.el-table__cell) {
  background: transparent !important;
  color: #b8acd0 !important;
  border-bottom: none !important;
  font-size: 13px !important;
  padding: 16px 16px !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.admin-system-settings :deep(.el-table td.el-table__cell:first-child) {
  padding-left: 20px !important;
}
.admin-system-settings :deep(.el-table .el-table__body) {
  border-collapse: separate;
  border-spacing: 0 8px;
}
.admin-system-settings :deep(.el-table .el-table__body tr.el-table__row) {
  background: transparent;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.02);
}
.admin-system-settings :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell) {
  background: transparent !important;
}
.admin-system-settings :deep(.el-table .el-table__body tr.el-table__row:hover) {
  transform: translateY(-2px);
  box-shadow:
    0 4px 20px rgba(131, 56, 236, 0.10),
    0 0 40px rgba(131, 56, 236, 0.04),
    0 0 0 1px rgba(131, 56, 236, 0.08);
}
.admin-system-settings :deep(.el-table .el-table__body tr.el-table__row:hover td.el-table__cell) {
  background: rgba(131, 56, 236, 0.03) !important;
  cursor: pointer;
}
.admin-system-settings :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell:first-child) {
  border-radius: 10px 0 0 10px;
}
.admin-system-settings :deep(.el-table .el-table__body tr.el-table__row td.el-table__cell:last-child) {
  border-radius: 0 10px 10px 0;
}
.admin-system-settings :deep(.el-table .el-table__body tr.el-table__row--striped td) {
  background: transparent !important;
}
.admin-system-settings :deep(.el-table::before) {
  background: transparent !important;
}
.admin-system-settings :deep(.el-table__empty-text) {
  color: #5c4f7a !important;
}
.admin-system-settings :deep(.el-table__body-wrapper) {
  scrollbar-width: thin;
  scrollbar-color: rgba(131, 56, 236, 0.15) transparent;
  margin-top: 0;
}
.admin-system-settings :deep(.el-table__body-wrapper::-webkit-scrollbar) {
  width: 4px;
  height: 4px;
}
.admin-system-settings :deep(.el-table__body-wrapper::-webkit-scrollbar-track) {
  background: transparent;
}
.admin-system-settings :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(131, 56, 236, 0.2);
  border-radius: 4px;
}
.admin-system-settings :deep(.el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-system-settings :deep(.el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: #fff !important;
}
.admin-system-settings :deep(.el-input__inner:focus) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.08) !important;
}
.admin-system-settings :deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-system-settings :deep(.el-textarea__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 8px !important;
  color: #fff !important;
}
.admin-system-settings :deep(.el-textarea__inner:focus) {
  border-color: rgba(255, 0, 110, 0.4) !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.08) !important;
}
.admin-system-settings :deep(.el-textarea__inner::placeholder) {
  color: rgba(255, 255, 255, 0.2) !important;
}
.admin-system-settings :deep(.el-select .el-input__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}
.admin-system-settings :deep(.el-select .el-input__inner) {
  background: rgba(255, 255, 255, 0.04) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}
.admin-system-settings :deep(.el-dialog) {
  background: rgba(15, 15, 25, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  border-radius: 16px !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5) !important;
}
.admin-system-settings :deep(.el-dialog__title) {
  color: #fff !important;
}
.admin-system-settings :deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-system-settings :deep(.el-dialog__body) {
  color: rgba(255, 255, 255, 0.7) !important;
}
.admin-system-settings :deep(.el-dialog__footer) {
  border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-system-settings :deep(.el-tabs__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
}
.admin-system-settings :deep(.el-tabs__item) {
  color: rgba(255, 255, 255, 0.4) !important;
  font-weight: 500 !important;
}
.admin-system-settings :deep(.el-tabs__item:hover) {
  color: rgba(255, 255, 255, 0.7) !important;
}
.admin-system-settings :deep(.el-tabs__item.is-active) {
  color: #fff !important;
}
.admin-system-settings :deep(.el-tabs__active-bar) {
  background: linear-gradient(90deg, #ff006e, #8338ec) !important;
  height: 2px !important;
}
.admin-system-settings :deep(.el-switch__core) {
  border-color: rgba(255, 255, 255, 0.15) !important;
  background-color: rgba(255, 255, 255, 0.15) !important;
}
.admin-system-settings :deep(.el-switch.is-checked .el-switch__core) {
  border-color: #00f5d4 !important;
  background-color: #00f5d4 !important;
}
.admin-system-settings :deep(.el-form-item__label) {
  color: rgba(255, 255, 255, 0.6) !important;
}
.admin-system-settings :deep(.el-pagination) {
  font-weight: 400 !important;
  background: rgba(5, 3, 12, 0.5) !important;
  backdrop-filter: blur(8px) !important;
  padding: 6px 12px !important;
  border-radius: 10px !important;
  border: 1px solid rgba(40, 25, 65, 0.3) !important;
  display: inline-flex !important;
  align-items: center !important;
  box-shadow: 0 0 15px rgba(255, 0, 110, 0.03) !important;
}
.admin-system-settings :deep(.el-pagination button),
.admin-system-settings :deep(.el-pager li) {
  background: transparent !important;
  color: rgba(255, 255, 255, 0.35) !important;
  border: none !important;
  font-size: 13px !important;
  min-width: 28px !important;
  height: 28px !important;
  line-height: 28px !important;
  border-radius: 6px !important;
  transition: all 0.3s ease !important;
}
.admin-system-settings :deep(.el-pager li:hover) {
  color: rgba(255, 255, 255, 0.7) !important;
  background: rgba(30, 20, 50, 0.4) !important;
}
.admin-system-settings :deep(.el-pager li.active) {
  color: #00f5d4 !important;
  font-weight: 600 !important;
  background: rgba(0, 245, 212, 0.04) !important;
  box-shadow: 0 0 14px rgba(0, 245, 212, 0.12), 0 0 30px rgba(0, 245, 212, 0.04) !important;
  text-shadow: 0 0 10px rgba(0, 245, 212, 0.3) !important;
}
.admin-system-settings :deep(.el-pagination .el-input__inner) {
  background: rgba(5, 3, 12, 0.5) !important;
  border: 1px solid rgba(40, 25, 65, 0.3) !important;
  color: rgba(255, 255, 255, 0.6) !important;
  height: 26px !important;
  border-radius: 6px !important;
}
.admin-system-settings :deep(.el-pagination .el-input__inner:focus) {
  border-color: rgba(0, 245, 212, 0.3) !important;
  box-shadow: 0 0 12px rgba(0, 245, 212, 0.06) !important;
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .admin-system-settings {
    flex-direction: column;
  }
  .content {
    padding: 16px;
  }
  .carousel-section,
  .job-type-section {
    padding: 14px 16px;
    overflow-x: auto;
  }
  .admin-system-settings :deep(.el-table) {
    overflow-x: auto !important;
  }
}
</style>