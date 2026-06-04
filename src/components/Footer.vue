<template>
  <div class="footer">
    <div class="footer-container">
      <div class="footer-content">
        <div class="footer-section">
          <h3>关于我们</h3>
          <p>校园兼职平台致力于为大学生提供安全、可靠的兼职信息，帮助学生积累工作经验，提升社会实践能力。</p>
        </div>
        
        <div class="footer-section">
          <h3>联系方式</h3>
          <p><i class="el-icon-phone"></i> 电话：010-12345678</p>
          <p><i class="el-icon-message"></i> 邮箱：contact@campus-job.com</p>
          <p><i class="el-icon-location"></i> 地址：北京市海淀区</p>
        </div>
        
        <div class="footer-section">
          <h3>快速链接</h3>
          <ul>
            <li><router-link to="/home">首页</router-link></li>
            <li><router-link to="/personal-center">个人中心</router-link></li>
            <li><a href="#" @click.prevent>帮助中心</a></li>
            <li><a href="#" @click.prevent>用户协议</a></li>
          </ul>
        </div>
        
        <div class="footer-section">
          <h3>关注我们</h3>
          <div class="social-links">
            <a href="#" class="social-link"><i class="el-icon-chat-line-round"></i></a>
            <a href="#" class="social-link"><i class="el-icon-picture-outline"></i></a>
            <a href="#" class="social-link"><i class="el-icon-share"></i></a>
          </div>
        </div>
      </div>
      
      <div class="footer-bottom">
        <p>&copy; 2026 校园兼职平台 版权所有</p>
      </div>
    </div>
  </div>
</template>

<script>
/* eslint-disable vue/multi-word-component-names */
export default {
  name: 'Footer'
}
</script>

<style scoped>
.footer {
  background: #2c3e50;
  color: #ecf0f1;
  padding: 40px 0 20px;
  margin-top: 40px;
}

.footer-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
  margin-bottom: 30px;
}

.footer-section h3 {
  font-size: 18px;
  margin-bottom: 15px;
  color: #3498db;
}

.footer-section p {
  line-height: 1.8;
  margin-bottom: 10px;
  font-size: 14px;
}

.footer-section p i {
  margin-right: 8px;
}

.footer-section ul {
  list-style: none;
  padding: 0;
}

.footer-section ul li {
  margin-bottom: 10px;
}

.footer-section ul li a {
  color: #ecf0f1;
  text-decoration: none;
  transition: color 0.3s;
}

.footer-section ul li a:hover {
  color: #3498db;
}

.social-links {
  display: flex;
  gap: 15px;
}

.social-link {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ecf0f1;
  text-decoration: none;
  transition: all 0.3s;
  font-size: 20px;
}

.social-link:hover {
  background: #3498db;
  transform: translateY(-3px);
}

.footer-bottom {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 14px;
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .footer-container {
    padding: 0 15px;
  }
}
</style>