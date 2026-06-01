<template>
  <div class="admin-dashboard">
    <div class="dashboard-header">
      <h1>管理员仪表板</h1>
      <p>欢迎来到管理员控制台</p>
    </div>
    
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#409eff">
                <Document />
              </el-icon>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalSurveys }}</h3>
              <p>问卷总数</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#67c23a">
                <User />
              </el-icon>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalUsers }}</h3>
              <p>普通用户</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#e6a23c">
                <EditPen />
              </el-icon>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalResponses }}</h3>
              <p>回答总数</p>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#f56c6c">
                <Clock />
              </el-icon>
            </div>
            <div class="stat-info">
              <h3>{{ stats.activeSurveys }}</h3>
              <p>活跃问卷</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <h3>快速操作</h3>
          </template>
          <div class="quick-actions">
            <el-button 
              type="primary" 
              @click="$router.push('/admin/surveys/create')"
              icon="Plus"
            >
              创建问卷
            </el-button>
            <el-button 
              type="success" 
              @click="$router.push('/admin/surveys')"
              icon="Document"
            >
              管理问卷
            </el-button>
            <el-button 
              type="warning" 
              @click="$router.push('/admin/users')"
              icon="User"
            >
              管理用户
            </el-button>
            <el-button 
              type="info" 
              @click="$router.push('/admin/visualization')"
              icon="DataAnalysis"
            >
              数据统计
            </el-button>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card>
          <template #header>
            <h3>最近问卷</h3>
          </template>
          <div class="recent-surveys">
            <div 
              v-for="survey in recentSurveys" 
              :key="survey.id"
              class="recent-item"
            >
              <div class="recent-info">
                <h4>{{ survey.title }}</h4>
                <p>{{ formatDate(survey.created_at) }}</p>
              </div>
              <el-tag :type="survey.status === 'active' ? 'success' : 'info'">
                {{ survey.status === 'active' ? '进行中' : '已结束' }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { mapActions } from 'vuex'
import { Document, User, EditPen, Clock, DataAnalysis } from '@element-plus/icons-vue'
import api from '@/api' 

export default {
  name: 'AdminDashboard',
  components: {
    Document,
    User,
    EditPen,
    Clock,
    DataAnalysis
  },
  data() {
    return {
      stats: {
        totalSurveys: 0,
        totalUsers: 0,
        totalResponses: 0,
        activeSurveys: 0
      },
      recentSurveys: []
    }
  },
  methods: {
    ...mapActions('surveys', ['fetchSurveys']),
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('zh-CN')
    },
    
    async loadDashboardData() {
      try {
        // 获取仪表盘统计数据
        const statsResponse = await api.get('/surveys/dashboard/stats')
        this.stats = statsResponse.data
        
        // 获取最近的问卷数据
        await this.fetchSurveys(true)
        const surveys = this.$store.state.surveys.surveys
        
        // 获取最近的问卷
        this.recentSurveys = surveys.slice(0, 3).map(survey => ({
          id: survey.id,
          title: survey.title,
          created_at: survey.created_at,
          status: survey.status
        }))
        
        console.log('仪表盘统计数据:', this.stats)
      } catch (error) {
        console.error('加载仪表板数据失败:', error)
        this.$message.error('加载仪表板数据失败')
        
        // 如果API失败，显示默认值
        this.stats = {
          totalSurveys: 0,
          totalUsers: 0,
          totalResponses: 0,
          activeSurveys: 0
        }
      }
    }
  },
  
  async mounted() {
    await this.loadDashboardData()
  }
}
</script>

<style scoped>
.admin-dashboard {
  padding: 20px;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 30px;
}

.dashboard-header h1 {
  color: #333;
  margin-bottom: 10px;
}

.dashboard-header p {
  color: #666;
}

.stat-card {
  height: 120px;
}

.stat-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  margin-right: 20px;
}

.stat-info h3 {
  margin: 0;
  font-size: 28px;
  color: #333;
}

.stat-info p {
  margin: 5px 0 0 0;
  color: #666;
}

.quick-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.recent-surveys {
  max-height: 300px;
  overflow-y: auto;
}

.recent-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.recent-item:last-child {
  border-bottom: none;
}

.recent-info h4 {
  margin: 0;
  color: #333;
}

.recent-info p {
  margin: 5px 0 0 0;
  color: #999;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .quick-actions {
    flex-direction: column;
  }
  
  .recent-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .recent-item .el-tag {
    margin-top: 10px;
  }
}
</style> 