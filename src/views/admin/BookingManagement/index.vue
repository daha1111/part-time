<template>
  <div class="admin-booking-management">
    <AdminNavbar />
    <div class="content">
      <div class="page-header">
        <h2>预约管理</h2>
      </div>
      
      <!-- 搜索和筛选 -->
      <div class="search-section">
        <el-input
          v-model="searchQuery"
          placeholder="搜索学生姓名或兼职标题"
          prefix-icon="el-icon-search"
          style="width: 300px; margin-right: 10px;"
        />
        <el-select v-model="bookingStatus" placeholder="预约状态" style="width: 120px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="待确认" value="pending" />
          <el-option label="已确认" value="confirmed" />
          <el-option label="已完成" value="completed" />
          <el-option label="已取消" value="cancelled" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="margin-right: 10px;"
        />
        <el-button type="primary" @click="searchBookings">搜索</el-button>
      </div>
      
      <!-- 预约列表 -->
      <el-table :data="bookings" style="width: 100%; margin-top: 20px;">
        <el-table-column prop="studentName" label="学生姓名" width="100" />
        <el-table-column prop="studentPhone" label="学生手机号" width="150" />
        <el-table-column prop="jobTitle" label="兼职标题" width="300" />
        <el-table-column prop="merchantName" label="商家名称" width="150" />
        <el-table-column prop="bookingTime" label="预约时间" />
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getBookingStatusType(scope.row.status)">
              {{ getBookingStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="16" fixed="right">
          <template slot-scope="scope">
            <div class="action-buttons">
              <el-button size="small" @click="viewBookingDetail(scope.row)">查看详情</el-button>
              <el-button size="small" type="danger" @click="cancelBooking(scope.row)" v-if="scope.row.status !== 'cancelled'">
                取消预约
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination" style="margin-top: 20px;">
        <el-pagination
          layout="prev, pager, next"
          :total="bookingTotal"
          :page-size="10"
          @current-change="handlePageChange"
        />
      </div>

      <!-- 详情弹窗 -->
      <el-dialog title="预约详情" :visible.sync="detailDialogVisible" width="800px">
        <div v-loading="detailLoading">
          <el-tabs v-if="!detailLoading" type="border-card">
            <!-- 学生简历信息 -->
            <el-tab-pane label="学生简历">
              <div v-if="studentResume" class="resume-info">
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="姓名">{{ studentResume.realName || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="性别">{{ studentResume.gender === 1 ? '男' : studentResume.gender === 0 ? '女' : '-' }}</el-descriptions-item>
                  <el-descriptions-item label="手机号">{{ studentResume.phone || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="年龄">{{ studentResume.age || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="学校">{{ studentResume.school || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="专业">{{ studentResume.major || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="学历" :span="2">{{ studentResume.education || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="个人简介" :span="2">
                    <div style="white-space: pre-wrap;">{{ studentResume.introduction || '暂无简介' }}</div>
                  </el-descriptions-item>
                  <el-descriptions-item label="工作经历" :span="2">
                    <div style="white-space: pre-wrap;">{{ studentResume.experience || '暂无工作经历' }}</div>
                  </el-descriptions-item>
                  <el-descriptions-item label="技能特长" :span="2">
                    <div style="white-space: pre-wrap;">{{ studentResume.skills || '暂无技能特长' }}</div>
                  </el-descriptions-item>
                </el-descriptions>
              </div>
              <div v-else class="no-data">
                <el-empty description="暂无简历信息"></el-empty>
              </div>
            </el-tab-pane>

            <!-- 兼职信息 -->
            <el-tab-pane label="兼职详情">
              <div v-if="jobDetail" class="job-info">
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="兼职标题">{{ jobDetail.title || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="商家名称">{{ jobDetail.merchantName || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="薪资">{{ jobDetail.salary ? jobDetail.salary + '/小时' : '-' }}</el-descriptions-item>
                  <el-descriptions-item label="工作地点">{{ jobDetail.location || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="兼职类型">{{ jobDetail.type || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="招聘人数">{{ jobDetail.recruitCount || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="开始日期">{{ jobDetail.startDate || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="结束日期">{{ jobDetail.endDate || '-' }}</el-descriptions-item>
                  <el-descriptions-item label="工作描述" :span="2">
                    <div style="white-space: pre-wrap;">{{ jobDetail.description || '-' }}</div>
                  </el-descriptions-item>
                  <el-descriptions-item label="职位要求" :span="2">
                    <div style="white-space: pre-wrap;">{{ jobDetail.requirements || '-' }}</div>
                  </el-descriptions-item>
                </el-descriptions>
              </div>
              <div v-else class="no-data">
                <el-empty description="暂无兼职信息"></el-empty>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
        <div slot="footer" class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import AdminNavbar from '@/components/AdminNavbar.vue'
import { adminApi } from '@/api/index.js'

export default {
  name: 'AdminBookingManagement',
  components: {
    AdminNavbar
  },
  data() {
    return {
      searchQuery: '',
      bookingStatus: '',
      dateRange: [],
      bookings: [],
      bookingTotal: 0,
      bookingPage: 1,
      detailDialogVisible: false,
      detailLoading: false,
      studentResume: null,
      jobDetail: null,
      currentBooking: null
    }
  },
  mounted() {
    this.fetchBookings()
  },
  methods: {
    async fetchBookings() {
      try {
        // 将前端状态映射到后端状态
        let status = undefined
        if (this.bookingStatus === 'pending') status = 0
        else if (this.bookingStatus === 'confirmed') status = 1
        else if (this.bookingStatus === 'completed') status = 2
        else if (this.bookingStatus === 'cancelled') status = 3
        
        const res = await adminApi.getApplications({
          pageNum: this.bookingPage,
          pageSize: 10,
          status: status
        })
        
        if (res.code === 200) {
          this.bookings = res.data.list.map(app => ({
            id: app.id,
            studentId: app.studentId || app.userId,
            jobId: app.jobId,
            studentName: app.realName || app.studentName || '-',
            studentPhone: app.phone || app.studentPhone || '-',
            jobTitle: app.jobTitle || '-',
            merchantName: app.merchantName || '-',
            bookingTime: app.createdAt,
            status: this.getBookingStatus(app.status)
          }))
          this.bookingTotal = res.data.total
        }
      } catch (error) {
        console.error('获取预约列表失败:', error)
        this.$message.error('获取预约列表失败')
      }
    },
    getBookingStatus(code) {
      switch (code) {
        case 0:
          return 'pending'
        case 1:
          return 'confirmed'
        case 2:
          return 'completed'
        case 3:
          return 'cancelled'
        default:
          return 'pending'
      }
    },
    searchBookings() {
      this.bookingPage = 1
      this.fetchBookings()
    },
    handlePageChange(page) {
      this.bookingPage = page
      this.fetchBookings()
    },
    getBookingStatusType(status) {
      switch (status) {
        case 'pending':
          return 'warning'
        case 'confirmed':
          return 'success'
        case 'completed':
          return 'info'
        case 'cancelled':
          return 'danger'
        default:
          return ''
      }
    },
    getBookingStatusText(status) {
      switch (status) {
        case 'pending':
          return '待确认'
        case 'confirmed':
          return '已确认'
        case 'completed':
          return '已完成'
        case 'cancelled':
          return '已取消'
        default:
          return ''
      }
    },
    async viewBookingDetail(booking) {
      this.currentBooking = booking
      this.detailDialogVisible = true
      this.detailLoading = true
      this.studentResume = null
      this.jobDetail = null

      try {
        // 并行获取学生简历和兼职详情
        const [resumeRes, jobRes] = await Promise.all([
          booking.studentId ? adminApi.getUserResume(booking.studentId) : Promise.resolve({ code: 404 }),
          booking.jobId ? adminApi.getJobDetail(booking.jobId) : Promise.resolve({ code: 404 })
        ])

        if (resumeRes.code === 200 && resumeRes.data) {
          this.studentResume = resumeRes.data
        }
        if (jobRes.code === 200 && jobRes.data) {
          this.jobDetail = jobRes.data
        }
      } catch (error) {
        console.error('获取详情失败:', error)
      } finally {
        this.detailLoading = false
      }
    },
    async cancelBooking(booking) {
      try {
        await this.$confirm('确定要取消这个预约吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        await adminApi.updateApplicationStatus(booking.id, 3)
        booking.status = 'cancelled'
        this.$message.success('已取消预约')
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('取消失败')
        }
      }
    }
  }
}
</script>

<style scoped>
.admin-booking-management {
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
  flex-wrap: wrap;
  gap: 10px;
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

@media (max-width: 768px) {
  .admin-booking-management {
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
  .search-section .el-select,
  .search-section .el-date-picker {
    margin-bottom: 10px;
    margin-right: 0;
  }
}

.resume-info,
.job-info {
  padding: 10px 0;
}

.resume-info .el-descriptions,
.job-info .el-descriptions {
  font-size: 14px;
}

.no-data {
  padding: 40px 0;
  text-align: center;
}

:deep(.el-dialog__body) {
  padding: 20px;
}
</style>