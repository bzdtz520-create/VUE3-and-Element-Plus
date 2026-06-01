<template>
  <div id="app">
    <el-container>
      <!-- 顶部导航 -->
      <el-header class="app-header">
        <div class="header-content">
          <div class="logo">
            <h2>在线问卷系统</h2>
          </div>
          <div class="nav-menu" v-if="!isMobile">
            <el-menu
              :default-active="activeIndex"
              mode="horizontal"
              :ellipsis="false"
              @select="handleSelect"
            >
              <el-menu-item index="home" v-if="!isLoggedIn">
                <el-icon><House /></el-icon>
                <span>首页</span>
              </el-menu-item>
              
              <!-- 管理员菜单 -->
              <template v-if="isLoggedIn && isAdmin">
                <el-menu-item index="admin">
                  <el-icon><Setting /></el-icon>
                  <span>管理后台</span>
                </el-menu-item>
                <el-menu-item index="admin-surveys">
                  <el-icon><Document /></el-icon>
                  <span>问卷管理</span>
                </el-menu-item>
                <el-menu-item index="admin-users">
                  <el-icon><User /></el-icon>
                  <span>用户管理</span>
                </el-menu-item>
              </template>
              
              <!-- 普通用户菜单 -->
              <template v-if="isLoggedIn && !isAdmin">
                <el-menu-item index="surveys">
                  <el-icon><Document /></el-icon>
                  <span>问卷列表</span>
                </el-menu-item>
                <el-menu-item index="my-surveys">
                  <el-icon><Folder /></el-icon>
                  <span>我的问卷</span>
                </el-menu-item>
              </template>
            </el-menu>
          </div>
          <div class="mobile-menu" v-else>
            <el-button class="mobile-menu-btn" circle @click="showMobileMenu = true">
              <el-icon><Menu /></el-icon>
            </el-button>
            <el-drawer v-model="showMobileMenu" direction="ltr" :with-header="false" size="75%">
              <div class="mobile-drawer">
                <div class="mobile-user">
                  <div v-if="!isInitialized">
                    <el-button loading disabled>加载中...</el-button>
                  </div>
                  <div v-else-if="!isLoggedIn">
                    <el-button type="primary" block @click="$router.push('/login'); showMobileMenu=false">登录</el-button>
                    <el-button block @click="$router.push('/register'); showMobileMenu=false">注册</el-button>
                  </div>
                  <div v-else>
                    <div class="mobile-username">{{ currentUser.username }}（{{ isAdmin ? '管理员' : '用户' }}）</div>
                    <el-divider />
                  </div>
                </div>
                <el-menu :default-active="activeIndex" @select="key => { handleSelect(key); showMobileMenu = false }">
                  <el-menu-item index="home">首页</el-menu-item>
                  <template v-if="isLoggedIn && isAdmin">
                    <el-menu-item index="admin">管理后台</el-menu-item>
                    <el-menu-item index="admin-surveys">问卷管理</el-menu-item>
                    <el-menu-item index="admin-users">用户管理</el-menu-item>
                  </template>
                  <template v-if="isLoggedIn && !isAdmin">
                    <el-menu-item index="surveys">问卷列表</el-menu-item>
                    <el-menu-item index="my-surveys">我的问卷</el-menu-item>
                  </template>
                  <el-menu-item v-if="isLoggedIn" index="profile">个人资料</el-menu-item>
                  <el-menu-item v-if="isLoggedIn" index="logout">退出登录</el-menu-item>
                </el-menu>
              </div>
            </el-drawer>
          </div>
          
          <div class="user-info">
            <div v-if="!isInitialized">
              <el-button loading disabled>加载中...</el-button>
            </div>
            <div v-else-if="!isLoggedIn">
              <el-button @click="$router.push('/login')">登录</el-button>
              <el-button type="primary" @click="$router.push('/register')">注册</el-button>
            </div>
            <div v-else>
              <el-dropdown @command="handleCommand">
                <span class="el-dropdown-link">
                  {{ currentUser.username }}
                  <el-tag :type="isAdmin ? 'success' : 'primary'" size="small" style="margin-left: 8px;">
                    {{ isAdmin ? '管理员' : '用户' }}
                  </el-tag>
                  <el-icon class="el-icon--right">
                    <arrow-down />
                  </el-icon>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                    <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </div>
      </el-header>
      
      <!-- 主要内容区域 -->
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import { House, Document, Folder, Setting, ArrowDown, User, Menu } from '@element-plus/icons-vue'

export default {
  name: 'App',
  components: {
    House,
    Document,
    Folder,
    Setting,
    ArrowDown,
    User,
    Menu
  },
  data() {
    return {
      activeIndex: 'home',
      showMobileMenu: false,
      windowWidth: typeof window !== 'undefined' ? window.innerWidth : 1024
    }
  },
  computed: {
    ...mapState('auth', ['isLoggedIn', 'currentUser', 'isInitialized']),
    isAdmin() {
      return this.$store.getters['auth/isAdmin']
    },
    isMobile() {
      return this.windowWidth <= 768
    }
  },
  methods: {
    ...mapActions('auth', ['logout']),
    
    handleSelect(key) {
      this.activeIndex = key
      
      switch (key) {
        case 'home':
          this.$router.push('/')
          break
        case 'surveys':
          this.$router.push('/surveys')
          break
        case 'my-surveys':
          this.$router.push('/my-surveys')
          break
        case 'admin':
          this.$router.push('/admin')
          break
        case 'admin-surveys':
          this.$router.push('/admin/surveys')
          break
        case 'admin-users':
          this.$router.push('/admin/users')
          break
        case 'profile':
          this.$router.push('/profile')
          break
        case 'logout':
          this.logout()
          this.$router.push('/')
          this.$message.success('已退出登录')
          break
      }
    },
    
    handleCommand(command) {
      switch (command) {
        case 'profile':
          this.$router.push('/profile')
          break
        case 'logout':
          this.logout()
          this.$router.push('/')
          this.$message.success('已退出登录')
          break
      }
    }
  },
  
  watch: {
    '$route'() {
      // 根据路由更新活动菜单项
      const path = this.$route.path
      if (path === '/') {
        this.activeIndex = 'home'
      } else if (path === '/surveys') {
        this.activeIndex = 'surveys'
      } else if (path === '/my-surveys') {
        this.activeIndex = 'my-surveys'
      } else if (path === '/admin') {
        this.activeIndex = 'admin'
      } else if (path === '/admin/surveys') {
        this.activeIndex = 'admin-surveys'
      } else if (path === '/admin/users') {
        this.activeIndex = 'admin-users'
      }
    }
  },
  
  mounted() {
    // 初始化时检查登录状态
    this.$store.dispatch('auth/checkAuth')
    // 监听窗口变化以切换移动端菜单
    if (typeof window !== 'undefined') {
      this._onResize = () => { this.windowWidth = window.innerWidth }
      window.addEventListener('resize', this._onResize)
    }
  },
  beforeUnmount() {
    if (this._onResize && typeof window !== 'undefined') {
      window.removeEventListener('resize', this._onResize)
    }
  }
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}

.app-header {
  padding: 0;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 20px;
}

.logo h2 {
  margin: 0;
  color: #409eff;
}

.nav-menu {
  flex: 1;
  max-width: 600px;
  margin: 0 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.el-dropdown-link {
  cursor: pointer;
  color: #409eff;
  display: flex;
  align-items: center;
}

.el-dropdown-link:hover {
  color: #66b1ff;
}

.el-main {
  padding: 20px;
  min-height: calc(100vh - 60px);
  background-color: #f5f5f5;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .nav-menu {
    max-width: none;
    margin: 0 10px;
  }
  .el-main {
    padding: 10px;
  }
  .header-content {
    padding: 0 10px;
  }
  .logo h2 {
    font-size: 18px;
  }
  .mobile-menu-btn {
    border: none;
  }
}

.mobile-drawer {
  padding: 10px;
}

.mobile-username {
  color: #333;
  margin-bottom: 10px;
}
</style> 