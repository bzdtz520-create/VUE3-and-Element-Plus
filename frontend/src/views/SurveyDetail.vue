<template>
  <div class="survey-detail-container">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated />
    </div>
    
    <div v-else-if="survey" class="survey-detail">
      <el-card>
        <template #header>
          <div class="survey-header">
            <h1>{{ survey.title }}</h1>
            <el-tag :type="survey.status === 'active' ? 'success' : 'info'">
              {{ survey.status === 'active' ? '进行中' : '已结束' }}
            </el-tag>
          </div>
        </template>
        
        <div class="survey-info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="问卷描述">
              {{ survey.description || '暂无描述' }}
            </el-descriptions-item>
            <el-descriptions-item label="创建者">
              {{ survey.creator_name }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ formatDate(survey.created_at) }}
            </el-descriptions-item>
            <el-descriptions-item label="题目数量">
              {{ survey.questions ? survey.questions.length : 0 }} 题
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="questions-preview" v-if="survey.questions">
          <h3>题目预览</h3>
          <div 
            v-for="(question, index) in survey.questions" 
            :key="question.id"
            class="question-item"
          >
            <div class="question-header">
              <span class="question-number">{{ index + 1 }}.</span>
              <span class="question-text">{{ question.question_text }}</span>
              <div class="question-tags">
                <el-tag 
                  :type="getQuestionTypeTagType(question.question_type)" 
                  size="small"
                  class="question-type-tag"
                >
                  {{ getQuestionTypeText(question.question_type) }}
                </el-tag>
                <el-tag v-if="question.is_required" type="danger" size="small">必答</el-tag>
              </div>
            </div>
            
            <div v-if="question.question_type === 'single_choice'" class="question-options">
              <div 
                v-for="option in question.options" 
                :key="option.id"
                class="option-item"
              >
                <el-radio :label="option.id" disabled>
                  {{ option.option_text }}
                </el-radio>
              </div>
            </div>
            <div v-else-if="question.question_type === 'multiple_choice'" class="question-options">
              <div 
                v-for="option in question.options" 
                :key="option.id"
                class="option-item"
              >
                <el-checkbox :label="option.id" disabled>
                  {{ option.option_text }}
                </el-checkbox>
              </div>
            </div>
            <div v-else class="question-options">
              <el-input type="textarea" :rows="2" disabled placeholder="问答题（填写时显示输入框）" />
            </div>
          </div>
        </div>
        
        <div class="action-buttons">
          <el-button 
            type="primary" 
            size="large"
            @click="startSurvey"
            :disabled="survey.status !== 'active'"
          >
            {{ survey.status === 'active' ? '开始填写' : '问卷已结束' }}
          </el-button>
    
          <el-button @click="$router.go(-1)">
            返回
          </el-button>
        </div>
      </el-card>
    </div>
    
    <div v-else class="error-container">
      <el-result
        icon="error"
        title="问卷不存在"
        sub-title="该问卷可能已被删除或不存在"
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
import { Loading } from '@element-plus/icons-vue'
import api from '@/api'

export default {
  name: 'SurveyDetail',
  components: {
    Loading
  },
  data() {
    return {
      survey: null,
      loading: true,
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
    
    async loadSurvey() {
      try {
        this.loading = true
        const surveyId = this.$route.params.id
        this.survey = await this.fetchSurveyById(surveyId)
      } catch (error) {
        console.error('加载问卷详情失败:', error)
        this.$message.error('加载问卷详情失败')
      } finally {
        this.loading = false
      }
    },
    
    startSurvey() {
      if (this.survey && this.survey.status === 'active') {
        this.$router.push(`/surveys/${this.survey.id}/take`)
      }
    },
    

    
  },
  
  async mounted() {
    await this.loadSurvey()
  },
  
  watch: {
 
  }
}
</script>

<style scoped>
.survey-detail-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.survey-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.survey-header h1 {
  margin: 0;
  color: #333;
}

.survey-info {
  margin-bottom: 30px;
}

.questions-preview {
  margin-bottom: 30px;
}

.questions-preview h3 {
  color: #333;
  margin-bottom: 20px;
}

.question-item {
  margin-bottom: 25px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.question-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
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
  color: #409eff;
  margin-right: 10px;
}

.question-text {
  font-size: 16px;
  color: #333;
  flex: 1;
}

.question-options {
  margin-left: 20px;
}

.option-item {
  margin-bottom: 8px;
}

.action-buttons {
  text-align: center;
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
  .survey-detail-container {
    padding: 10px;
  }
  
  .survey-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .survey-header h1 {
    margin-bottom: 10px;
  }
  
  .question-options {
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

/* 二维码弹窗样式 */
.qrcode-container {
  text-align: center;
}

.qrcode-info h3 {
  color: #333;
  margin-bottom: 10px;
}

.qrcode-info p {
  color: #666;
  margin-bottom: 20px;
}

.qrcode-image {
  margin: 20px 0;
}

.qrcode-image img {
  max-width: 100%;
  height: auto;
  border: 1px solid #eee;
  border-radius: 8px;
}

.qrcode-url {
  margin-top: 20px;
}

.qrcode-loading {
  text-align: center;
  padding: 40px 0;
}

.qrcode-loading .el-icon {
  font-size: 24px;
  margin-bottom: 10px;
}

.qrcode-loading p {
  color: #666;
  margin: 0;
}

/* 移动端二维码优化 */
@media (max-width: 768px) {
  .qrcode-container {
    padding: 10px;
  }
  
  .qrcode-info h3 {
    font-size: 18px;
  }
  
  .qrcode-image {
    margin: 15px 0;
  }
  
  .qrcode-image img {
    max-width: 250px;
  }
  
  .qrcode-url {
    margin-top: 15px;
  }
  
  .qrcode-url .el-input {
    font-size: 12px;
  }
}
</style> 