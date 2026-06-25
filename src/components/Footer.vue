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
  background: linear-gradient(180deg, #f0fdf4 0%, #ecfdf5 40%, #d1fae5 100%);
  color: #475569;
  padding: 40px 0 20px;
  margin-top: 40px;
  border-top: 3px solid #a7f3d0;
}

.footer-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 28px;
  margin-bottom: 28px;
}

.footer-section h3 {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 14px;
  color: #0f766e;
  position: relative;
  padding-bottom: 8px;
}
.footer-section h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 30px;
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(90deg, #34d399, #fbbf24);
}

.footer-section p {
  line-height: 1.8;
  margin-bottom: 8px;
  font-size: 13px;
  color: #64748b;
}

.footer-section p i {
  margin-right: 6px;
  color: #34d399;
}

.footer-section ul {
  list-style: none;
  padding: 0;
}

.footer-section ul li {
  margin-bottom: 8px;
}

.footer-section ul li a {
  color: #64748b;
  text-decoration: none;
  transition: all 0.2s;
  font-size: 13px;
  padding: 3px 0;
  display: inline-block;
}

.footer-section ul li a:hover {
  color: #0f766e;
  transform: translateX(4px);
}

.social-links {
  display: flex;
  gap: 12px;
}

.social-link {
  width: 38px;
  height: 38px;
  background: #d1fae5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0f766e;
  text-decoration: none;
  transition: all 0.3s;
  font-size: 18px;
}

.social-link:hover {
  background: #34d399;
  color: #fff;
  transform: translateY(-3px);
}

.footer-bottom {
  text-align: center;
  padding-top: 18px;
  border-top: 1px solid #a7f3d0;
  font-size: 13px;
  color: #94a3b8;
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