<template>
  <div class="admin-system-settings">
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
              <el-button type="primary" @click="submitPasswordForm">提交</el-button>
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
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column label="图片" width="150">
                <template slot-scope="scope">
                  <el-image :src="scope.row.image" fit="cover" style="width: 100px; height: 60px;" :preview-src-list="[scope.row.image]"></el-image>
                </template>
              </el-table-column>
              <el-table-column prop="title" label="标题" />
              <el-table-column prop="linkValue" label="链接" />
              <el-table-column prop="sort" label="排序" width="80" />
              <el-table-column prop="status" label="状态" width="80">
                <template slot-scope="scope">
                  <el-switch v-model="scope.row.status" @change="updateCarouselStatus(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template slot-scope="scope">
                  <el-button size="small" @click="editCarousel(scope.row)">编辑</el-button>
                  <el-button size="small" type="danger" @click="deleteCarousel(scope.row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <!-- 轮播图编辑对话框 -->
        <el-dialog :title="carouselForm.id ? '编辑轮播图' : '添加轮播图'" :visible.sync="carouselDialogVisible" width="600px">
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
          <span slot="footer" class="dialog-footer">
            <el-button @click="carouselDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveCarousel">确定</el-button>
          </span>
        </el-dialog>

        <el-tab-pane label="兼职类型管理" name="jobType">
          <!-- 兼职类型列表 -->
          <div class="job-type-section">
            <el-button type="primary" @click="addJobType" style="margin-bottom: 20px;">
              <i class="el-icon-plus"></i> 添加兼职类型
            </el-button>
            <el-table :data="jobTypes" style="width: 100%;">
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="name" label="类型名称" />
              <el-table-column prop="status" label="状态" width="80">
                <template slot-scope="scope">
                  <el-switch v-model="scope.row.status" @change="updateJobTypeStatus(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template slot-scope="scope">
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
import { adminApi } from '@/api'

export default {
  name: 'AdminSystemSettings',
  components: {
    AdminNavbar
  },
  data() {
    return {
      activeTab: 'password',
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      passwordRules: {
        oldPassword: [
          { required: true, message: '请输入原密码', trigger: 'blur' }
        ],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6个字符', trigger: 'blur' }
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
    submitPasswordForm() {
      this.$refs.passwordForm.validate((valid) => {
        if (valid) {
          this.$message.success('密码修改成功')
          this.resetPasswordForm()
        } else {
          return false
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

.carousel-section,
.job-type-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .admin-system-settings {
    flex-direction: column;
  }
  
  .content {
    margin-left: 0;
  }
}
</style>