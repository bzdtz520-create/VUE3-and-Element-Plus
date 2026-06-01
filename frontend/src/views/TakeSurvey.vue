<template>
  <div class="take-survey-container">
    <div class="survey-header" v-if="survey">
      <h1>{{ survey.title }}</h1>
      <p v-if="survey.description">{{ survey.description }}</p>
      <el-progress 
        :percentage="progressPercentage" 
        :stroke-width="8"
        :text-inside="true"
        status="success"
      />
    </div>
    
    <div class="survey-content" v-if="survey && !completed">
      <el-form ref="surveyForm" :model="answers" label-width="0">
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
          
          <!-- 单选题 -->
          <div class="question-options" v-if="question.question_type === 'single_choice'">
            <el-radio-group v-model="answers[question.id]">
              <el-radio 
                v-for="option in question.options" 
                :key="option.id"
                :label="option.id"
                class="option-item"
              >
                {{ option.option_text }}
              </el-radio>
            </el-radio-group>
          </div>

          <!-- 多选题 -->
          <div class="question-options" v-else-if="question.question_type === 'multiple_choice'">
            <el-checkbox-group v-model="answers[question.id]">
              <el-checkbox 
                v-for="option in question.options" 
                :key="option.id"
                :label="option.id"
                class="option-item"
              >
                {{ option.option_text }}
              </el-checkbox>
            </el-checkbox-group>
          </div>

          <!-- 问答题 -->
          <div class="question-options" v-else-if="question.question_type === 'text'">
            <el-input
              v-model="answers[question.id]"
              type="textarea"
              :rows="3"
              placeholder="请输入您的回答"
              maxlength="1000"
              show-word-limit
            />
          </div>
        </div>
        
        <div class="submit-section">
          <el-button 
            type="primary" 
            size="large" 
            :loading="submitting"
            @click="submitSurvey"
          >
            {{ submitting ? '提交中...' : '提交问卷' }}
          </el-button>
        </div>
      </el-form>
    </div>
    
    <!-- 完成提示 -->
    <div v-if="completed" class="completion-message">
      <el-result
        icon="success"
        title="问卷提交成功"
        sub-title="感谢您的参与！"
      >
        <template #extra>
          <el-button type="primary" @click="$router.push('/surveys')">
            返回问卷列表
          </el-button>
        </template>
      </el-result>
    </div>
    
    <!-- 已完成提示 -->
    <div v-if="alreadyCompleted" class="already-completed">
      <el-result
        icon="info"
        title="您已完成过此问卷"
        sub-title="每个问卷只能填写一次"
      >
        <template #extra>
          <el-button type="primary" @click="$router.push('/surveys')">
            返回问卷列表
          </el-button>
        </template>
      </el-result>
    </div>
    
    <!-- 加载中 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated />
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex'

export default {
  name: 'TakeSurvey',
  data() {
    return {
      survey: null,
      answers: {},
      submitting: false,
      completed: false,
      alreadyCompleted: false,
      loading: true
    }
  },
  computed: {
    ...mapState('surveys', ['currentSurvey']),
    
    progressPercentage() {
      if (!this.survey) return 0
      
      const totalQuestions = this.survey.questions.length
      const answeredQuestions = Object.keys(this.answers).filter(key => {
        const answer = this.answers[key]
        return answer !== null && answer !== undefined && answer !== ''
      }).length
      
      return Math.round((answeredQuestions / totalQuestions) * 100)
    }
  },
  
  async mounted() {
    await this.loadSurvey()
  },
  
  methods: {
    ...mapActions('surveys', [
      'fetchSurveyById', 
      'startSurvey', 
      'submitAnswer', 
      'completeSurvey',
      'checkSurveyCompletion'
    ]),
    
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
    
    async clearQuestionAnswers(surveyId, questionId) {
      try {
        await this.$http.delete(`/answers/${surveyId}/questions/${questionId}`)
      } catch (error) {
        console.error('清空问题答案失败:', error)
      }
    },
    
    async loadSurvey() {
      try {
        this.loading = true
        const surveyId = this.$route.params.id
        
        // 检查是否已完成
        const hasCompleted = await this.checkSurveyCompletion(surveyId)
        if (hasCompleted) {
          this.alreadyCompleted = true
          return
        }
        
        // 获取问卷详情
        this.survey = await this.fetchSurveyById(surveyId)
        
        // 初始化答案对象
        this.initAnswers()
        
        // 开始问卷
        await this.startSurvey(surveyId)
        
      } catch (error) {
        console.error('加载问卷失败:', error)
        this.$message.error('加载问卷失败')
        this.$router.push('/surveys')
      } finally {
        this.loading = false
      }
    },
    
    initAnswers() {
      if (!this.survey) return
      
      // 为每个问题初始化答案
      this.survey.questions.forEach(question => {
        if (question.question_type === 'single_choice') {
          this.answers[question.id] = null
        } else if (question.question_type === 'multiple_choice') {
          this.answers[question.id] = []
        } else if (question.question_type === 'text') {
          this.answers[question.id] = ''
        }
      })
    },
    
    async submitSurvey() {
      try {
        // 验证必答题
        const unansweredRequired = this.survey.questions.filter(question => {
          if (!question.is_required) return false
          
          const answer = this.answers[question.id]
          if (question.question_type === 'multiple_choice') {
            return !answer || answer.length === 0
          }
          return !answer
        })
        
        if (unansweredRequired.length > 0) {
          this.$message.error('请回答所有必答题')
          return
        }
        
        this.submitting = true
        
        // 提交所有答案
        for (const question of this.survey.questions) {
          const answer = this.answers[question.id]
          if (!answer || (question.question_type === 'multiple_choice' && answer.length === 0)) continue
          
          if (question.question_type === 'multiple_choice') {
            // 多选题：先清空该问题的所有答案，然后为每个选中的选项提交一个答案
            await this.clearQuestionAnswers(this.survey.id, question.id)
            for (const optionId of answer) {
              await this.submitAnswer({
                surveyId: this.survey.id,
                questionId: question.id,
                optionId: optionId,
                is_multiple_choice: true
              })
            }
          } else {
            // 单选题和问答题
            await this.submitAnswer({
              surveyId: this.survey.id,
              questionId: question.id,
              optionId: question.question_type === 'single_choice' ? answer : undefined,
              textAnswer: question.question_type === 'text' ? answer : undefined
            })
          }
        }
        
        // 完成问卷
        await this.completeSurvey(this.survey.id)
        
        this.completed = true
        this.$message.success('问卷提交成功')
        
      } catch (error) {
        console.error('提交问卷失败:', error)
        this.$message.error('提交问卷失败')
      } finally {
        this.submitting = false
      }
    }
  }
}
</script>

<style scoped>
.take-survey-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.survey-header {
  text-align: center;
  margin-bottom: 30px;
}

.survey-header h1 {
  color: #333;
  margin-bottom: 10px;
}

.survey-header p {
  color: #666;
  margin-bottom: 20px;
}

.survey-content {
  background: white;
  border-radius: 10px;
  padding: 30px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.question-item {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.question-item:last-child {
  border-bottom: none;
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
  color: #409eff;
  margin-right: 10px;
}

.question-text {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  flex: 1;
}

.question-options {
  margin-left: 20px;
}

.option-item {
  display: block;
  margin-bottom: 10px;
  padding: 8px 0;
}

.submit-section {
  text-align: center;
  margin-top: 30px;
}

.completion-message,
.already-completed {
  background: white;
  border-radius: 10px;
  padding: 40px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.loading-container {
  background: white;
  border-radius: 10px;
  padding: 30px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .take-survey-container {
    padding: 10px;
  }
  
  .survey-content {
    padding: 20px;
  }
  
  .question-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .question-number {
    margin-bottom: 5px;
  }
  
  .question-tags {
    margin-top: 8px;
    flex-wrap: wrap;
  }
  
  .question-options {
    margin-left: 0;
  }
}
</style> 