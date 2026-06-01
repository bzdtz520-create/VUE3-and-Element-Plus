<template>
  <div class="my-surveys-container">
    <div class="page-header">
      <h1>我的问卷</h1>
      <p>查看您已完成的问卷记录</p>
    </div>
    
    <div class="surveys-content">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="mySurveys.length === 0" class="empty-container">
        <el-empty description="您还没有完成任何问卷">
          <template #image>
            <el-icon size="60" color="#cccccc">
              <Document />
            </el-icon>
          </template>
          <template #description>
            <p>您还没有完成任何问卷</p>
            <p>赶快去问卷列表填写问卷吧！</p>
          </template>
          <template #extra>
            <el-button type="primary" @click="$router.push('/surveys')">
              去填写问卷
            </el-button>
          </template>
        </el-empty>
      </div>
      
      <div v-else class="surveys-list">
        <div 
          v-for="survey in mySurveys" 
          :key="survey.id"
          class="survey-item"
        >
          <el-card shadow="hover">
            <div class="survey-content">
              <div class="survey-info">
                <h3>{{ survey.title }}</h3>
                <p class="survey-description">{{ survey.description || '暂无描述' }}</p>
                
                <div class="survey-meta">
                  <div class="meta-item">
                    <el-icon><Calendar /></el-icon>
                    <span>完成时间: {{ formatDate(survey.completed_at) }}</span>
                  </div>
                  <div class="meta-item">
                    <el-icon><Clock /></el-icon>
                    <span>问卷创建: {{ formatDate(survey.survey_created_at) }}</span>
                  </div>
                </div>
              </div>
              
              <div class="survey-actions">
                <el-button 
                  type="primary" 
                  @click="viewSurveyDetail(survey.survey_id)"
                  plain
                >
                  查看详情
                </el-button>
                <el-button 
                  type="success" 
                  @click="viewMyAnswers(survey.survey_id)"
                  plain
                >
                  查看我的回答
                </el-button>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex'
import { Document, Calendar, Clock } from '@element-plus/icons-vue'

export default {
  name: 'MySurveys',
  components: {
    Document,
    Calendar,
    Clock
  },
  computed: {
    ...mapState('surveys', ['mySurveys', 'loading'])
  },
  methods: {
    ...mapActions('surveys', ['fetchMySurveys']),
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleString('zh-CN')
    },
    
    viewSurveyDetail(surveyId) {
      this.$router.push(`/surveys/${surveyId}`)
    },
    
    viewMyAnswers(surveyId) {
      this.$router.push(`/surveys/${surveyId}/my-answer`)
    }
  },
  
  async mounted() {
    await this.fetchMySurveys()
  }
}
</script>

<style scoped>
.my-surveys-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
}

.page-header h1 {
  color: #333;
  margin-bottom: 10px;
}

.page-header p {
  color: #666;
  font-size: 16px;
}

.surveys-content {
  min-height: 400px;
}

.loading-container {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.empty-container {
  background: white;
  padding: 40px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.surveys-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.survey-item {
  width: 100%;
}

.survey-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
}

.survey-info {
  flex: 1;
}

.survey-info h3 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 18px;
}

.survey-description {
  color: #666;
  margin-bottom: 15px;
  line-height: 1.5;
}

.survey-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  color: #999;
  font-size: 14px;
}

.meta-item .el-icon {
  margin-right: 5px;
}

.survey-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-left: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-surveys-container {
    padding: 15px;
  }
  
  .survey-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .survey-actions {
    margin-left: 0;
    margin-top: 15px;
    flex-direction: row;
    width: 100%;
  }
  
  .survey-actions .el-button {
    flex: 1;
  }
  
  .survey-meta {
    flex-direction: column;
    gap: 8px;
  }
}
</style> 