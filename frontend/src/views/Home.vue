<template>
  <div class="home-container">
    <!-- 欢迎横幅 -->
    <div class="hero-section">
      <div class="hero-content">
        <h1>欢迎使用在线问卷系统</h1>
        <p>简单易用的问卷调查平台，帮助您收集和分析用户反馈</p>
        <div class="hero-buttons" v-if="!isLoggedIn">
          <el-button type="primary" size="large" @click="$router.push('/register')">
            立即注册
          </el-button>
          <el-button size="large" @click="$router.push('/login')">
            用户登录
          </el-button>
        </div>
        <div class="hero-buttons" v-else>
          <el-button type="primary" size="large" @click="navigateToUserArea">
            进入{{ isAdmin ? '管理后台' : '问卷中心' }}
          </el-button>
          <el-tag :type="isAdmin ? 'success' : 'primary'" size="large" style="margin-left: 15px;">
            当前身份：{{ isAdmin ? '管理员' : '普通用户' }}
          </el-tag>
        </div>
      </div>
    </div>
    
    <!-- 功能介绍 -->
    <div class="features-section">
      <div class="container">
        <h2>系统功能</h2>
        <el-row :gutter="30">
          <el-col :span="12" :xs="24">
            <el-card class="feature-card">
              <div class="feature-icon">
                <el-icon size="40" color="#409eff">
                  <User />
                </el-icon>
              </div>
              <h3>普通用户功能</h3>
              <ul>
                <li>浏览活跃问卷</li>
                <li>填写问卷答案</li>
                <li>查看已完成问卷</li>
                <li>管理个人资料</li>
              </ul>
            </el-card>
          </el-col>
          <el-col :span="12" :xs="24">
            <el-card class="feature-card">
              <div class="feature-icon">
                <el-icon size="40" color="#67c23a">
                  <Setting />
                </el-icon>
              </div>
              <h3>管理员功能</h3>
              <ul>
                <li>创建和管理问卷</li>
                <li>查看问卷统计数据</li>
                <li>管理用户账户</li>
                <li>分析问卷回答</li>
              </ul>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>
    
    <!-- 使用说明 -->
    <div class="steps-section">
      <div class="container">
        <h2>如何使用</h2>
        <el-steps :active="3" finish-status="success" align-center>
          <el-step title="注册账号" description="创建您的专属账户"></el-step>
          <el-step title="登录系统" description="使用账号密码登录"></el-step>
          <el-step title="选择功能" description="根据身份使用相应功能"></el-step>
          <el-step title="开始使用" description="享受便捷的问卷服务"></el-step>
        </el-steps>
      </div>
    </div>
    
    
    <!-- 底部信息 -->
    <div class="footer-section">
      <div class="container">
        <div class="footer-content">
          <p>&copy; 2025 在线问卷系统. 保留所有权利.</p>
          <p>技术栈：Vue.js 3 + Node.js + MySQL</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters } from 'vuex'
import { User, Setting, UserFilled, Avatar } from '@element-plus/icons-vue'

export default {
  name: 'Home',
  components: {
    User,
    Setting,
    UserFilled,
    Avatar
  },
  computed: {
    ...mapState('auth', ['isLoggedIn']),
    ...mapGetters('auth', ['isAdmin'])
  },
  methods: {
    navigateToUserArea() {
      if (this.isAdmin) {
        this.$router.push('/admin')
      } else {
        this.$router.push('/surveys')
      }
    }
  }
}
</script>

<style scoped>
.home-container {
  min-height: 100vh;
}

.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 80px 0;
  text-align: center;
}

.hero-content h1 {
  font-size: 3rem;
  margin-bottom: 20px;
  font-weight: 300;
}

.hero-content p {
  font-size: 1.2rem;
  margin-bottom: 30px;
  opacity: 0.9;
}

.hero-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.features-section {
  padding: 80px 0;
  background: #f8f9fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.container h2 {
  text-align: center;
  color: #333;
  margin-bottom: 50px;
  font-size: 2.5rem;
}

.feature-card {
  text-align: center;
  padding: 30px;
  height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.feature-icon {
  margin-bottom: 20px;
}

.feature-card h3 {
  color: #333;
  margin-bottom: 20px;
  font-size: 1.5rem;
}

.feature-card ul {
  list-style: none;
  padding: 0;
  text-align: left;
}

.feature-card li {
  padding: 8px 0;
  color: #666;
  border-bottom: 1px solid #eee;
}

.feature-card li:last-child {
  border-bottom: none;
}

.steps-section {
  padding: 80px 0;
  background: white;
}

.demo-section {
  padding: 80px 0;
  background: #f8f9fa;
}

.demo-card {
  text-align: center;
  padding: 30px;
  height: 250px;
}

.demo-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.demo-header h3 {
  color: #333;
  margin-top: 10px;
  font-size: 1.3rem;
}

.demo-info {
  text-align: left;
}

.demo-info p {
  margin: 10px 0;
  color: #666;
}

.footer-section {
  padding: 40px 0;
  background: #333;
  color: white;
}

.footer-content {
  text-align: center;
}

.footer-content p {
  margin: 10px 0;
  opacity: 0.8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hero-content h1 {
    font-size: 2rem;
  }
  
  .hero-buttons {
    flex-direction: column;
  }
  
  .container h2 {
    font-size: 2rem;
  }
  
  .feature-card,
  .demo-card {
    height: auto;
    margin-bottom: 20px;
  }
}
</style> 