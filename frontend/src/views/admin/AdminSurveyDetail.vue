<template>
  <div class="admin-survey-detail">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated />
    </div>
    
    <div v-else-if="survey" class="survey-detail">
      <div class="page-header">
        <h1>问卷详情</h1>
        <div class="header-actions">
          <el-button @click="$router.go(-1)">返回</el-button>
          <el-button 
            type="primary" 
            @click="viewResponses"
          >
            查看回答
          </el-button>
        </div>
      </div>
      
      <el-card>
        <div class="survey-info">
          <el-descriptions title="基本信息" :column="2" border>
            <el-descriptions-item label="问卷标题">
              {{ survey.title }}
            </el-descriptions-item>
            <el-descriptions-item label="问卷状态">
              <el-tag :type="survey.status === 'active' ? 'success' : 'info'">
                {{ survey.status === 'active' ? '进行中' : '已结束' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="问卷描述" :span="2">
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
            <el-descriptions-item label="回答数量">
              {{ responseCount }} 份
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="questions-section" v-if="survey.questions">
          <h3>问卷题目</h3>
          <div 
            v-for="(question, index) in survey.questions" 
            :key="question.id"
            class="question-item"
          >
            <div class="question-header">
              <span class="question-number">{{ index + 1 }}.</span>
              <span class="question-text">{{ question.question_text }}</span>
              <div class="question-meta">
                <el-tag v-if="question.is_required" type="danger" size="small">必答</el-tag>
                <el-tag type="info" size="small">
                  {{ question.question_type === 'text' ? '问答题' : question.question_type === 'multiple_choice' ? '多选题' : '单选题' }}
                </el-tag>
              </div>
            </div>
            
            <div v-if="question.question_type === 'single_choice'" class="question-options">
              <div 
                v-for="(option, optionIndex) in question.options" 
                :key="option.id"
                class="option-item"
              >
                <span class="option-label">{{ String.fromCharCode(65 + optionIndex) }}.</span>
                <span class="option-text">{{ option.option_text }}</span>
              </div>
            </div>
            <div v-else-if="question.question_type === 'multiple_choice'" class="question-options">
              <div 
                v-for="(option, optionIndex) in question.options" 
                :key="option.id"
                class="option-item"
              >
                <span class="option-label">{{ String.fromCharCode(65 + optionIndex) }}.</span>
                <span class="option-text">{{ option.option_text }}</span>
              </div>
            </div>
            <div v-else class="question-options">
              <em>问答题，无选项</em>
            </div>
          </div>
        </div>
        
        <div class="actions-section">
          <el-button 
            :type="survey.status === 'active' ? 'warning' : 'success'"
            @click="toggleStatus"
          >
            {{ survey.status === 'active' ? '停用问卷' : '启用问卷' }}
          </el-button>
          <el-button 
            type="danger" 
            @click="deleteSurveyAction"
          >
            删除问卷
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
          <el-button type="primary" @click="$router.push('/admin/surveys')">
            返回问卷列表
          </el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'
import api from '@/api' 
export default {
  name: 'AdminSurveyDetail',
  data() {
    return {
      survey: null,
      loading: true,
      responseCount: 0
    }
  },
  methods: {
    ...mapActions('surveys', ['fetchSurveyById', 'updateSurveyStatus', 'deleteSurvey']),
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleString('zh-CN')
    },
    
    async loadSurvey() {
      try {
        this.loading = true
        const surveyId = this.$route.params.id
        this.survey = await this.fetchSurveyById(surveyId)
        
        // 获取真实的回答数量
        try {
          const statsResponse = await api.get(`/surveys/${surveyId}/statistics`)
          this.responseCount = statsResponse.data.total_responses || 0
        } catch (error) {
          console.error('获取问卷统计失败:', error)
          this.responseCount = 0
        }
      } catch (error) {
        console.error('加载问卷详情失败:', error)
        this.$message.error('加载问卷详情失败')
      } finally {
        this.loading = false
      }
    },
    
    viewResponses() {
      this.$router.push(`/admin/surveys/${this.survey.id}/responses`)
    },
    
    async toggleStatus() {
      try {
        const newStatus = this.survey.status === 'active' ? 'inactive' : 'active'
        const result = await this.updateSurveyStatus({ 
          id: this.survey.id, 
          status: newStatus 
        })
        
        if (result.success) {
          this.$message.success('状态更新成功')
          this.survey.status = newStatus
        } else {
          this.$message.error(result.message)
        }
      } catch (error) {
        console.error('更新状态失败:', error)
        this.$message.error('更新状态失败')
      }
    },
    
    async deleteSurveyAction() {
      try {
        await this.$confirm('确定要删除这个问卷吗？删除后无法恢复！', '确认删除', {
          confirmButtonText: '删除',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const result = await this.deleteSurvey(this.survey.id)
        
        if (result.success) {
          this.$message.success('问卷删除成功')
          this.$router.push('/admin/surveys')
        } else {
          this.$message.error(result.message)
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('删除问卷失败:', error)
          this.$message.error('删除问卷失败')
        }
      }
    }
  },
  
  async mounted() {
    await this.loadSurvey()
  }
}
</script>

<style scoped>
.admin-survey-detail {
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

.header-actions {
  display: flex;
  gap: 10px;
}

.survey-info {
  margin-bottom: 30px;
}

.questions-section {
  margin-bottom: 30px;
}

.questions-section h3 {
  color: #333;
  margin-bottom: 20px;
}

.question-item {
  margin-bottom: 25px;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.question-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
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

.question-meta {
  display: flex;
  gap: 5px;
}

.question-options {
  margin-left: 20px;
}

.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  padding: 8px;
  background: white;
  border-radius: 4px;
}

.option-label {
  font-weight: bold;
  color: #666;
  margin-right: 10px;
  min-width: 20px;
}

.option-text {
  color: #333;
}

.actions-section {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.actions-section .el-button {
  margin: 0 10px;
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
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-actions {
    margin-top: 10px;
  }
  
  .question-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .question-meta {
    margin-top: 10px;
  }
  
  .question-options {
    margin-left: 0;
  }
  
  .actions-section .el-button {
    margin: 5px;
  }
}
</style> 