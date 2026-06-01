<template>
  <div class="admin-survey-responses">
    <div class="page-header">
      <h1>问卷回答统计</h1>
      <el-button @click="$router.go(-1)">
        返回
      </el-button>
    </div>
    
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated />
    </div>
    
    <div v-else-if="survey" class="responses-content">
      <el-card class="survey-info">
        <div class="survey-header">
          <h2>{{ survey.title }}</h2>
          <el-tag :type="survey.status === 'active' ? 'success' : 'info'">
            {{ survey.status === 'active' ? '进行中' : '已结束' }}
          </el-tag>
        </div>
        <p v-if="survey.description">{{ survey.description }}</p>
        
        <div class="stats-summary">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ totalResponses }}</div>
                <div class="stat-label">总回答数</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ survey.questions ? survey.questions.length : 0 }}</div>
                <div class="stat-label">题目数量</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ formatDate(survey.created_at) }}</div>
                <div class="stat-label">创建时间</div>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-card>
      
      <el-card class="responses-analysis" v-if="survey.questions && survey.questions.length > 0">
        <template #header>
          <h3>题目分析</h3>
        </template>
        
        <div v-if="totalResponses === 0" class="no-data-message">
          <el-empty description="暂无回答数据" />
        </div>
        
        <div v-else>
          <div 
            v-for="(question, index) in survey.questions" 
            :key="question.id"
            class="question-analysis"
          >
            <div class="question-header">
              <h4>{{ index + 1 }}. {{ question.question_text }}</h4>
              <el-tag type="info" size="small">
                {{ question.question_type === 'text' ? '问答题' : question.question_type === 'multiple_choice' ? '多选题' : '单选题' }}
              </el-tag>
            </div>
            
            <!-- 单选题和多选题统计 -->
            <div v-if="question.question_type === 'single_choice' || question.question_type === 'multiple_choice'" class="options-stats">
              <div 
                v-for="(option, optionIndex) in question.options" 
                :key="option.id"
                class="option-stat"
              >
                <div class="option-info">
                  <span class="option-label">{{ String.fromCharCode(65 + optionIndex) }}.</span>
                  <span class="option-text">{{ option.option_text }}</span>
                </div>
                <div class="option-data">
                  <div class="option-count">{{ getOptionCount(question.id, option.id) }} 票</div>
                  <div class="option-percentage">
                    {{ getOptionPercentage(question.id, option.id) }}%
                  </div>
                </div>
                <div class="option-bar">
                  <div 
                    class="bar-fill" 
                    :style="{ width: getOptionPercentage(question.id, option.id) + '%' }"
                  ></div>
                </div>
              </div>
            </div>
            
            <!-- 问答题统计：显示有效回答数 -->
            <div v-else class="text-stats">
              <el-alert 
                :title="`有效文本回答：${getTextCount(question.id)} 条`" 
                type="info" 
                :closable="false"/>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="responses-list" v-if="totalResponses > 0">
        <template #header>
          <div class="responses-header">
            <h3>回答详情</h3>
          
          </div>
        </template>
        
        <el-table 
          :data="paginatedResponses" 
          stripe
          style="width: 100%"
        >
          <el-table-column prop="username" label="用户名" width="150" />
          <el-table-column prop="email" label="邮箱" width="200" />
          <el-table-column prop="completed_at" label="完成时间" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.completed_at) }}
            </template>
          </el-table-column>
          <el-table-column label="回答详情" min-width="300">
            <template #default="scope">
              <div class="answer-summary">
                <div 
                  v-for="(answer, index) in scope.row.answers" 
                  :key="index"
                  class="answer-item"
                >
                  <span class="question-num">Q{{ index + 1 }}:</span>
                  <span class="answer-text">{{ answer }}</span>
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination">
          <el-pagination
            :current-page="currentPage"
            :page-size="pageSize"
            :total="responses.length"
            layout="total, prev, pager, next"
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
      
      <el-card v-else-if="totalResponses === 0 && !loading" class="no-responses-card">
        <el-empty description="该问卷暂无回答数据">
          <template #description>
            <p>该问卷暂无回答数据</p>
            <p>用户完成问卷后，数据将在此处显示</p>
          </template>
          <template #extra>
            <el-button type="primary" @click="$router.push('/admin/surveys')">
              返回问卷列表
            </el-button>
          </template>
        </el-empty>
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
  name: 'AdminSurveyResponses',
  data() {
    return {
      survey: null,
      responses: [],
      loading: true,
      currentPage: 1,
      pageSize: 10,
      totalResponses: 0,
      questionStats: {},
      textQuestionCounts: {}
    }
  },
  computed: {
    paginatedResponses() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.responses.slice(start, end)
    }
  },
  methods: {
    ...mapActions('surveys', ['fetchSurveyById', 'getSurveyResponses']),
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleString('zh-CN')
    },
    
    async loadSurveyData() {
      try {
        this.loading = true
        const surveyId = this.$route.params.id
        
        // 获取问卷详情
        this.survey = await this.fetchSurveyById(surveyId)
        
        // 获取真实的回答数据
        await this.loadRealResponses(surveyId)
        
        // 获取真实的统计数据
        await this.loadRealStatistics(surveyId)
        
      } catch (error) {
        console.error('加载问卷数据失败:', error)
        this.$message.error('加载问卷数据失败')
      } finally {
        this.loading = false
      }
    },
    
    async loadRealResponses(surveyId) {
      try {
        const response = await api.get(`/surveys/${surveyId}/responses`)
        const rawResponses = response.data
        
        // 处理回答数据，按用户分组
        const userResponses = {}
        rawResponses.forEach(item => {
          if (!userResponses[item.username]) {
            userResponses[item.username] = {
              username: item.username,
              email: item.email,
              completed_at: item.completed_at,
              answers: {}
            }
          }
          // 根据题型存储文本或选项
          if (item.question_type === 'text') {
            userResponses[item.username].answers[item.question_id] = item.text_answer || '未回答'
          } else if (item.question_type === 'multiple_choice') {
            // 多选题：收集所有选中的选项
            if (!userResponses[item.username].answers[item.question_id]) {
              userResponses[item.username].answers[item.question_id] = []
            }
            if (item.option_text) {
              userResponses[item.username].answers[item.question_id].push(item.option_text)
            }
          } else {
            // 单选题
            userResponses[item.username].answers[item.question_id] = item.option_text || '未回答'
          }
        })
        
        // 转换为数组格式并确保所有问题都有答案
        this.responses = Object.values(userResponses).map(user => ({
          ...user,
          answers: this.survey.questions.map(question => {
            const answer = user.answers[question.id]
            if (!answer) return '未回答'
            if (Array.isArray(answer)) {
              return answer.length > 0 ? answer.join(', ') : '未回答'
            }
            return answer
          })
        }))
        
        this.totalResponses = this.responses.length
        console.log('获取真实回答数据:', this.responses)
      } catch (error) {
        console.error('获取回答数据失败:', error)
        this.responses = []
        this.totalResponses = 0
      }
    },
    
    async loadRealStatistics(surveyId) {
      try {
        const response = await api.get(`/surveys/${surveyId}/statistics`)
        const data = response.data
        
        // 处理统计数据
        this.questionStats = {}
        this.textQuestionCounts = {}
        
        // 单选题统计
        if (data.choice_question_stats && Array.isArray(data.choice_question_stats)) {
          data.choice_question_stats.forEach(stat => {
            if (!this.questionStats[stat.question_id]) {
              this.questionStats[stat.question_id] = {}
            }
            this.questionStats[stat.question_id][stat.option_id] = stat.count
          })
        }
        // 问答题计数
        if (data.text_question_stats && Array.isArray(data.text_question_stats)) {
          data.text_question_stats.forEach(stat => {
            this.textQuestionCounts[stat.question_id] = stat.response_count || 0
          })
        }
        
        console.log('获取真实统计数据:', this.questionStats)
      } catch (error) {
        console.error('获取统计数据失败:', error)
        this.questionStats = {}
        this.textQuestionCounts = {}
      }
    },
    
    getOptionCount(questionId, optionId) {
      return this.questionStats[questionId]?.[optionId] || 0
    },
    
    getOptionPercentage(questionId, optionId) {
      const count = this.getOptionCount(questionId, optionId)
      const total = Object.values(this.questionStats[questionId] || {}).reduce((sum, val) => sum + val, 0)
      return total > 0 ? Math.round((count / total) * 100) : 0
    },

    getTextCount(questionId) {
      return this.textQuestionCounts[questionId] || 0
    },
    
    handlePageChange(page) {
      this.currentPage = page
    },
    
    exportResponses() {
      // 导出功能的模拟实现
      this.$message.info('导出功能开发中...')
    }
  },
  
  async mounted() {
    await this.loadSurveyData()
  }
}
</script>

<style scoped>
.admin-survey-responses {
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

.stats-summary {
  margin-top: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

.responses-analysis {
  margin-bottom: 20px;
}

.question-analysis {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.question-analysis:last-child {
  border-bottom: none;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.question-header h4 {
  margin: 0;
  color: #333;
}

.options-stats {
  margin-left: 20px;
}

.option-stat {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px;
  background: #f9f9f9;
  border-radius: 4px;
}

.option-info {
  flex: 1;
  display: flex;
  align-items: center;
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

.option-data {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-right: 15px;
}

.option-count {
  font-weight: bold;
  color: #409eff;
}

.option-percentage {
  font-size: 14px;
  color: #666;
}

.option-bar {
  width: 100px;
  height: 20px;
  background: #e6e6e6;
  border-radius: 10px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: #409eff;
  transition: width 0.3s ease;
}

.responses-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.responses-header h3 {
  margin: 0;
  color: #333;
}

.answer-summary {
  max-height: 150px;
  overflow-y: auto;
}

.answer-item {
  display: flex;
  margin-bottom: 5px;
  font-size: 14px;
}

.question-num {
  font-weight: bold;
  color: #409eff;
  margin-right: 8px;
  min-width: 30px;
}

.answer-text {
  color: #333;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.loading-container,
.error-container {
  background: white;
  border-radius: 10px;
  padding: 40px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.no-data-message {
  padding: 40px;
  text-align: center;
  background: #fafafa;
  border-radius: 8px;
}

.no-responses-card {
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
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
  
  .question-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .question-header .el-tag {
    margin-top: 10px;
  }
  
  .option-stat {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .option-data {
    margin: 10px 0;
  }
  
  .option-bar {
    width: 100%;
  }
  
  .responses-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .responses-header .el-button {
    margin-top: 10px;
  }
}
</style> 