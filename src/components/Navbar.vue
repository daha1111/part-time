<template>
  <div class="navbar">
    <div class="navbar-container">
      <div class="navbar-left">
        <div class="logo" @click="goHome">
          <span class="logo-icon">🎓</span>
          <span>校园兼职</span>
        </div>
      </div>
      
      <div class="navbar-center">
        <div class="search-wrapper">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索兼职..."
            :prefix-icon="Search"
            class="search-input"
            @keyup.enter.native="handleSearch"
            @focus="showSuggestions = true"
            @blur="handleBlur"
          >
            <template #append><el-button :icon="Search" @click="handleSearch">搜索</el-button></template>
          </el-input>
          
          <div v-if="showSuggestions && searchKeyword.trim()" class="search-suggestions">
            <div class="suggestion-item keyword" @click="handleSearchKeyword">
              <el-icon><Search /></el-icon>
              <span class="suggestion-text">搜索 "{{ searchKeyword }}"</span>
            </div>
            <div
              v-for="job in filteredJobs"
              :key="job.id"
              class="suggestion-item job"
              @click="goToJobDetail(job.id)"
            >
              <el-icon><Briefcase /></el-icon>
              <span class="suggestion-text">{{ job.title }}</span>
              <span class="suggestion-salary">{{ job.salary }}</span>
            </div>
            <div v-if="filteredJobs.length === 0" class="suggestion-empty">
              暂无相关兼职
            </div>
          </div>
        </div>
      </div>
      
      <div class="navbar-right">
        <template v-if="isLogin">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-icon><User /></el-icon>
              {{ userInfo.name }}
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown><el-dropdown-menu>
              <el-dropdown-item command="personal">个人中心</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu></template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button type="primary" @click="goLogin">登录</el-button>
          <el-button type="primary" @click="goRegister">注册</el-button>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
/* eslint-disable vue/multi-word-component-names */
import { mapGetters } from 'vuex'
import { jobApi } from '@/api'
import { Search, Briefcase, User, ArrowDown } from '@element-plus/icons-vue'

export default {
  name: 'Navbar',
  components: {
    Search,
    Briefcase,
    User,
    ArrowDown
  },
  data() {
    return {
      searchKeyword: '',
      showSuggestions: false,
      allJobs: [],
      jobsLoaded: false
    }
  },
  computed: {
    ...mapGetters('user', ['isLogin', 'userInfo']),
    filteredJobs() {
      if (!this.searchKeyword.trim() || !this.jobsLoaded) {
        return []
      }
      const keyword = this.searchKeyword.toLowerCase()
      return this.allJobs
        .filter(job => job.title.toLowerCase().includes(keyword))
        .slice(0, 5)
    }
  },
  created() {
    this.loadAllJobs()
  },
  methods: {
    async loadAllJobs() {
      try {
        const res = await jobApi.getJobList({ pageNum: 1, pageSize: 100 })
        this.allJobs = res.data?.list || res.data?.records || res.data || []
        this.jobsLoaded = true
      } catch (error) {
        console.error('加载兼职列表失败', error)
      }
    },
    goHome() {
      // 根据用户角色跳转到对应首页
      let targetPath = '/home'
      if (this.isLogin) {
        const userType = this.$store.getters['user/userType']
        if (userType === 'student') {
          targetPath = '/student/jobs'
        } else if (userType === 'merchant') {
          targetPath = '/merchant/dashboard'
        } else if (userType === 'admin') {
          targetPath = '/admin/dashboard'
        }
      }
      if (this.$route.path !== targetPath) {
        this.$router.push(targetPath)
      }
    },
    handleSearch() {
      if (this.searchKeyword.trim()) {
        this.showSuggestions = false
        const currentKeyword = this.$route.query.keyword
        
        if (this.$route.path === '/home' && currentKeyword === this.searchKeyword) {
          return
        }
        
        if (this.$route.path === '/home') {
          this.$router.replace({
            path: '/home',
            query: { keyword: this.searchKeyword }
          })
        } else {
          this.$router.push({
            path: '/home',
            query: { keyword: this.searchKeyword }
          })
        }
      }
    },
    handleSearchKeyword() {
      this.showSuggestions = false
      const currentKeyword = this.$route.query.keyword
      
      if (this.$route.path === '/home' && currentKeyword === this.searchKeyword) {
        return
      }
      
      if (this.$route.path === '/home') {
        this.$router.replace({
          path: '/home',
          query: { keyword: this.searchKeyword }
        })
      } else {
        this.$router.push({
          path: '/home',
          query: { keyword: this.searchKeyword }
        })
      }
    },
    goToJobDetail(id) {
      this.showSuggestions = false
      this.$router.push(`/job-detail/${id}`)
    },
    handleBlur() {
      setTimeout(() => {
        this.showSuggestions = false
      }, 200)
    },
    goLogin() {
      this.$router.push('/login')
    },
    goRegister() {
      this.$router.push('/register')
    },
    handleCommand(command) {
      if (command === 'personal') {
        // 避免重复导航到当前页面
        if (this.$route.path !== '/personal-center') {
          this.$router.push('/personal-center')
        }
      } else if (command === 'logout') {
        this.$confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$store.commit('user/CLEAR_USER')
          this.$message.success('已退出登录')
          this.$router.push('/login')
        }).catch(() => {})
      }
    }
  }
}
</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, #67d2b5 0%, #4cc9a0 50%, #34d399 100%);
  box-shadow: 0 2px 16px rgba(103, 210, 181, 0.2);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.navbar-left .logo {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 160px;
  letter-spacing: 1px;
}
.logo-icon {
  font-size: 22px;
}

.navbar-center {
  flex: 1;
  max-width: 600px;
  margin: 0 40px;
}

.search-wrapper {
  position: relative;
}

.search-input {
  width: 100%;
}

.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
  margin-top: 6px;
  max-height: 400px;
  overflow-y: auto;
  z-index: 1001;
}

.suggestion-item {
  padding: 12px 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: background-color 0.2s;
  border-bottom: 1px solid #f0f0f0;
  color: #475569;
  font-size: 14px;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item:hover {
  background-color: #f0fdf4;
}

.suggestion-item.keyword {
  background-color: #ecfdf5;
  color: #0f766e;
}

.suggestion-item.keyword:hover {
  background-color: #d1fae5;
}

.suggestion-item .el-icon {
  font-size: 15px;
  color: #94a3b8;
}

.suggestion-item.keyword .el-icon {
  color: #0f766e;
}

.suggestion-item.job .el-icon {
  color: #34d399;
}

.suggestion-text {
  flex: 1;
  font-size: 14px;
  color: #475569;
}

.suggestion-salary {
  font-size: 13px;
  color: #f59e0b;
  font-weight: 600;
}

.suggestion-empty {
  padding: 20px;
  text-align: center;
  color: #94a3b8;
  font-size: 14px;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 180px;
  justify-content: flex-end;
}

.user-info {
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 14px;
  padding: 6px 12px;
  border-radius: 20px;
  transition: background-color 0.3s;
  font-weight: 500;
}

.user-info:hover {
  background-color: rgba(255, 255, 255, 0.15);
}

@media (max-width: 768px) {
  .navbar-container {
    padding: 0 10px;
  }
  
  .navbar-left .logo {
    font-size: 16px;
    min-width: 100px;
  }
  
  .navbar-center {
    margin: 0 10px;
  }
  
  .navbar-right {
    min-width: 120px;
  }
}
</style>
