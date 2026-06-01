<template>
  <div class="my-answer-container">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="5" animated />
    </div>
    
    <div v-else-if="survey && answers.length > 0" class="answer-detail">
      <div class="page-header">
        <h1>我的回答</h1>
        <el-button @click="$router.go(-1)" type="primary">返回</el-button>
      </div>
      
      <el-card class="survey-info">
        <div class="survey-header">
          <h2>{{ survey.title }}</h2>
          <el-tag type="success">已完成</el-tag>
        </div>
        <p class="survey-description">{{ survey.description || '暂无描述' }}</p>
      </el-card>
      
      <el-card class="answers-section">
        <template #header>
          <h3>我的回答详情</h3>
        </template>
        
        <div 
          v-for="(answer, index) in answers" 
          :key="answer.question_id"
          class="answer-item"
        >
          <div class="question-header">
            <span class="question-number">{{ index + 1 }}.</span>
            <span class="question-text">{{ answer.question_text }}</span>
            <div class="question-tags">
              <el-tag 
                :type="getQuestionTypeTagType(answer.question_type)" 
                size="small"
                class="question-type-tag"
              >
                {{ getQuestionTypeText(answer.question_type) }}
              </el-tag>
            </div>
          </div>
          
          <div class="answer-content">
            <!-- 单选题答案 -->
            <div v-if="answer.question_type === 'single_choice'" class="selected-option">
              <el-icon><Check /></el-icon>
              <span>{{ answer.option_text }}</span>
            </div>

            <!-- 多选题答案 -->
            <div v-else-if="answer.question_type === 'multiple_choice'" class="selected-options">
              <div class="multiple-answer-label">已选择：</div>
              <div class="selected-options-list">
                <div v-for="option in answer.selected_options" :key="option.id" class="selected-option">
                  <el-icon><Check /></el-icon>
                  <span>{{ option.option_text }}</span>
                </div>
              </div>
            </div>

            <!-- 问答题答案 -->
            <div v-else class="text-answer">
              <div class="text-answer-label">回答：</div>
              <div class="text-answer-content">{{ answer.text_answer || '（未填写）' }}</div>
            </div>

            <div class="answer-time">
              <span class="time-label">回答时间：</span>
              <span>{{ formatDate(answer.answered_at) }}</span>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <div v-else class="error-container">
      <el-result
        icon="info"
        title="暂无答案"
        sub-title="您还没有回答过这个问卷"
      >
        <template #extra>
          <el-button type="primary" @click="$router.push('/surveys')">
            返回问卷列表
          </el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'
import { Check } from '@element-plus/icons-vue'
import api from '../api'

export default {
  name: 'MyAnswer',
  components: {
    Check
  },
  data() {
    return {
      survey: null,
      answers: [],
      loading: true
    }
  },
  methods: {
    ...mapActions('surveys', ['fetchSurveyById']),
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleString('zh-CN')
    },
    
    getQuestionTypeText(type) {
      const typeMap = {
        'single_choice': '单选题',
        'multiple_choice': '多选题', 
        'text': '问答题'
      }
      return typeMap[type] || '未知类型'
    },
    
    getQuestionTypeTagType(type) {
      const typeMap = {
        'single_choice': 'primary',
        'multiple_choice': 'success',
        'text': 'warning'
      }
      return typeMap[type] || 'info'
    },
    
    async loadSurveyAndAnswers() {
      try {
        this.loading = true
        const surveyId = this.$route.params.id
        
        // 获取问卷详情
        this.survey = await this.fetchSurveyById(surveyId)
        
        // 获取用户答案
        const response = await api.get(`/answers/${surveyId}/user-answers`)
        this.answers = response.data
        
        console.log('用户答案:', this.answers)
      } catch (error) {
        console.error('加载问卷答案失败:', error)
        this.$message.error('加载问卷答案失败')
      } finally {
        this.loading = false
      }
    }
  },
  
  async mounted() {
    await this.loadSurveyAndAnswers()
  }
}
</script>

<style scoped>
.my-answer-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  color: #333;
}

.survey-info {
  margin-bottom: 20px;
}

.survey-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.survey-header h2 {
  margin: 0;
  color: #333;
}

.survey-description {
  color: #666;
  line-height: 1.5;
  margin: 0;
}

.answers-section {
  margin-bottom: 20px;
}

.answer-item {
  margin-bottom: 25px;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
  border-left: 4px solid #67c23a;
}

.question-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  flex-wrap: wrap;
  gap: 10px;
}

.question-tags {
  display: flex;
  gap: 8px;
  align-items: center;
}

.question-type-tag {
  font-weight: 500;
}

.question-number {
  font-weight: bold;
  color: #67c23a;
  margin-right: 10px;
}

.question-text {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.answer-content {
  margin-left: 20px;
}

.selected-option {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px;
  background: #f0f9ff;
  border-radius: 4px;
  border: 1px solid #67c23a;
}

.selected-option .el-icon {
  color: #67c23a;
  margin-right: 8px;
}

.selected-option span {
  color: #333;
  font-weight: 500;
}

.selected-options {
  margin-bottom: 10px;
}

.multiple-answer-label {
  font-weight: 600;
  color: #67c23a;
  margin-bottom: 8px;
}

.selected-options-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.text-answer {
  padding: 10px;
  background: #fff7e6;
  border: 1px solid #e6a23c;
  border-radius: 4px;
  margin-bottom: 10px;
}

.text-answer-label {
  font-weight: 600;
  color: #e6a23c;
  margin-bottom: 6px;
}

.text-answer-content {
  white-space: pre-wrap;
  word-break: break-word;
  color: #333;
}

.answer-time {
  font-size: 14px;
  color: #999;
}

.time-label {
  font-weight: 500;
}

.loading-container,
.error-container {
  background: white;
  border-radius: 10px;
  padding: 40px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-answer-container {
    padding: 15px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .page-header .el-button {
    margin-top: 10px;
  }
  
  .survey-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .survey-header .el-tag {
    margin-top: 10px;
  }
  
  .answer-content {
    margin-left: 0;
  }
  
  .question-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .question-tags {
    margin-top: 8px;
    flex-wrap: wrap;
  }
}
</style> 