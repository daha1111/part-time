<template>
  <div class="merchant-manage-jobs">
    <MerchantNavbar />
    
    <div class="manage-jobs-container">
      <div class="manage-jobs-header">
        <h2>管理兼职</h2>
        <p>查看和管理您发布的兼职岗位</p>
        <div class="status-tips">
          <span class="tip"><el-tag type="warning" size="small">待审核</el-tag> 等待管理员审核</span>
          <span class="tip"><el-tag type="success" size="small">已通过</el-tag> 已通过审核，学生可见</span>
          <span class="tip"><el-tag type="danger" size="small">已拒绝</el-tag> 审核未通过，可查看拒绝原因</span>
          <span class="tip"><el-tag type="info" size="small">已强制下架</el-tag> 被管理员强制下架，学生不可见</span>
        </div>
      </div>
      
      <div class="manage-jobs-content">
        <div class="job-filter">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索兼职名称"
            prefix-icon="el-icon-search"
            size="large"
            style="width: 300px;"
            @keyup.enter.native="handleSearch"
          />
          <el-button type="primary" size="large" @click="handleSearch">
            搜索
          </el-button>
          <el-button type="success" size="large" @click="goToPublishJob">
            发布新兼职
          </el-button>
        </div>
        
        <el-table :data="filteredJobList" style="width: 100%" v-loading="loading">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="title" label="兼职名称" min-width="200" />
          <el-table-column prop="categoryName" label="分类" width="100" />
          <el-table-column prop="salary" label="薪资" width="120">
            <template slot-scope="scope">
              {{ scope.row.salary }}{{ scope.row.salaryType === 1 ? '元/小时' : scope.row.salaryType === 2 ? '元/天' : '元/月' }}
            </template>
          </el-table-column>
          <el-table-column prop="location" label="地点" width="150" />
          <el-table-column prop="recruitCount" label="招聘人数" width="100" />
          <el-table-column prop="applyCount" label="已报名" width="100" />
          <el-table-column prop="status" label="审核状态" width="120">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.status === 0" type="warning">待审核</el-tag>
              <el-tag v-else-if="scope.row.status === 1" type="success">已通过</el-tag>
              <el-tag v-else-if="scope.row.status === 2" type="danger">已拒绝</el-tag>
              <el-tag v-else-if="scope.row.status === 3" type="danger">已强制下架</el-tag>
              <el-tag v-else type="info">未知</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="rejectReason" label="拒绝/下架原因" width="200">
            <template slot-scope="scope">
              <span v-if="scope.row.status === 3" class="offline-reason">
                管理员强制下架
              </span>
              <span v-else-if="scope.row.status === 2 && scope.row.rejectReason" class="reject-reason">
                {{ scope.row.rejectReason }}
              </span>
              <span v-else-if="scope.row.status === 2 && !scope.row.rejectReason" class="reject-reason">
                信息不符合要求
              </span>
              <span v-else class="no-reason">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="发布时间" width="150">
            <template slot-scope="scope">
              {{ formatTime(scope.row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template slot-scope="scope">
              <el-button type="primary" size="small" @click="editJob(scope.row)">
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="deleteJob(scope.row.id)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination">
          <el-pagination
            :current-page="pageNum"
            :page-size="pageSize"
            :total="total"
            layout="total, prev, pager, next, jumper"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
    
    <!-- 编辑兼职对话框 -->
    <el-dialog
      :title="'编辑兼职'"
      :visible.sync="dialogVisible"
      width="600px"
    >
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="兼职名称">
          <el-input v-model="editForm.title" placeholder="请输入兼职名称"></el-input>
        </el-form-item>
        <el-form-item label="薪资">
          <el-input-number v-model="editForm.salary" :min="0" :precision="2"></el-input-number>
        </el-form-item>
        <el-form-item label="地点">
          <el-input v-model="editForm.location" placeholder="请输入工作地点"></el-input>
        </el-form-item>
        <el-form-item label="招聘人数">
          <el-input-number v-model="editForm.recruitCount" :min="1" :max="100"></el-input-number>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import MerchantNavbar from '@/components/MerchantNavbar.vue'
import { jobApi } from '@/api'

export default {
  name: 'MerchantManageJobs',
  components: {
    MerchantNavbar
  },
  data() {
    return {
      loading: false,
      jobList: [],
      total: 0,
      pageNum: 1,
      pageSize: 10,
      searchKeyword: '',
      dialogVisible: false,
      editForm: {},
      currentJob: null
    }
  },
  computed: {
    filteredJobList() {
      let list = this.jobList
      if (this.searchKeyword) {
        const keyword = this.searchKeyword.toLowerCase()
        list = list.filter(job => 
          job.title && job.title.toLowerCase().includes(keyword)
        )
      }
      return list.slice((this.pageNum - 1) * this.pageSize, this.pageNum * this.pageSize)
    }
  },
  created() {
    this.loadJobList()
  },
  methods: {
    async loadJobList() {
      this.loading = true
      
      try {
        // 调用 getMyJobs 获取商家自己发布的兼职
        const res = await jobApi.getMyJobs()
        this.jobList = res.data || []
        this.total = this.jobList.length
      } catch (error) {
        console.error('获取兼职列表失败:', error)
        this.$message.error('获取兼职列表失败')
      } finally {
        this.loading = false
      }
    },
    handleSearch() {
      this.pageNum = 1
    },
    handlePageChange(page) {
      this.pageNum = page
    },
    goToPublishJob() {
      this.$router.push('/merchant/publish-job')
    },
    editJob(job) {
      this.currentJob = job
      this.editForm = {
        id: job.id,
        title: job.title,
        salary: job.salary,
        location: job.location,
        recruitCount: job.recruitCount
      }
      this.dialogVisible = true
    },
    async saveEdit() {
      try {
        await jobApi.updateJob(this.editForm)
        this.$message.success('编辑成功')
        this.dialogVisible = false
        this.loadJobList()
      } catch (error) {
        this.$message.error('编辑失败')
      }
    },
    async deleteJob(id) {
      this.$confirm('确定要删除这个兼职吗？', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await jobApi.deleteJob(id)
          this.$message.success('删除成功')
          this.loadJobList()
        } catch (error) {
          this.$message.error('删除失败')
        }
      }).catch(() => {})
    },
    formatTime(time) {
      if (!time) return ''
      const date = new Date(time)
      return date.toLocaleString('zh-CN')
    }
  }
}
</script>

<style scoped>
.merchant-manage-jobs {
  min-height: 100vh;
  background: #f5f7fa;
}

.manage-jobs-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.manage-jobs-header {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.manage-jobs-header h2 {
  margin: 0 0 10px 0;
  color: #2c3e50;
}

.manage-jobs-header p {
  margin: 0 0 10px 0;
  color: #606266;
}

.status-tips {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  margin-top: 10px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.status-tips .tip {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #606266;
}

.manage-jobs-content {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.job-filter {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  align-items: center;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.reject-reason {
  color: #f56c6c;
  font-size: 12px;
}

.offline-reason {
  color: #f56c6c;
  font-size: 12px;
  font-weight: bold;
}

.no-reason {
  color: #c0c4cc;
}

@media (max-width: 768px) {
  .manage-jobs-container {
    padding: 10px;
  }
  
  .manage-jobs-content {
    padding: 15px;
  }
  
  .job-filter {
    flex-direction: column;
    align-items: stretch;
  }
  
  .job-filter .el-input {
    width: 100% !important;
  }
}
</style>