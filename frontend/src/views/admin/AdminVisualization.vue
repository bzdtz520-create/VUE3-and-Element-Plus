<template>
  <div class="visualization-container">
    <el-page-header @back="goBack" content="数据统计">
      <template #extra>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="margin-right: 10px"
          @change="onDateRangeChange"
        />
        <el-button type="primary" @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </template>
    </el-page-header>

    <div class="content">
      <!-- 统计概览 -->
      <div class="overview-cards">
        <el-card class="overview-card">
          <div class="overview-item">
            <div class="overview-value">{{ totalSurveys }}</div>
            <div class="overview-label">问卷总数</div>
          </div>
        </el-card>
        <el-card class="overview-card">
          <div class="overview-item">
            <div class="overview-value">{{ totalResponses }}</div>
            <div class="overview-label">总回答数</div>
          </div>
        </el-card>
        <el-card class="overview-card">
          <div class="overview-item">
            <div class="overview-value">{{ totalUsers }}</div>
            <div class="overview-label">参与用户数</div>
          </div>
        </el-card>
        <el-card class="overview-card">
          <div class="overview-item">
            <div class="overview-value">{{ avgCompletionRate }}%</div>
            <div class="overview-label">平均完成率</div>
          </div>
        </el-card>
      </div>

      <!-- 问卷填写趋势图 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>问卷填写趋势图</span>
            <el-tag type="primary">折线图</el-tag>
          </div>
        </template>
        <SurveyTrendChart 
          v-if="trendChartData.length > 0"
          :chart-data="trendChartData" 
        />
        <el-empty v-else description="暂无数据" />
      </el-card>

      <!-- 题型分布图 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>题型分布图</span>
            <el-tag type="success">饼图</el-tag>
          </div>
        </template>
        <QuestionTypeChart 
          v-if="questionTypeData.length > 0"
          :chart-data="questionTypeData" 
        />
        <el-empty v-else description="暂无数据" />
      </el-card>

      <!-- 用户活跃度分析 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>用户活跃度分析</span>
            <el-tag type="warning">柱状图</el-tag>
          </div>
        </template>
        <UserActivityChart 
          v-if="activityChartData.length > 0"
          :chart-data="activityChartData" 
        />
        <el-empty v-else description="暂无数据" />
      </el-card>

      <!-- 问卷回答人数统计 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>问卷回答人数统计</span>
            <el-tag type="info">柱状图</el-tag>
          </div>
        </template>
        <SurveyResponseChart 
          v-if="responseChartData.length > 0"
          :chart-data="responseChartData" 
        />
        <el-empty v-else description="暂无数据" />
      </el-card>

      <!-- 选择题选项统计 -->
      <el-card class="chart-card">
        <template #header>
          <div class="card-header">
            <span>选择题选项统计</span>
            <div class="cascade-selectors">
              <el-select 
                v-model="selectedSurveyId" 
                placeholder="选择问卷"
                @change="onSurveyChange"
                style="width: 200px; margin-right: 10px"
                clearable
              >
                <el-option
                  v-for="survey in surveys"
                  :key="survey.id"
                  :label="survey.title"
                  :value="survey.id"
                />
              </el-select>
              <el-select 
                v-model="chartType" 
                placeholder="显示方式"
                style="width: 150px; margin-right: 10px"
                :disabled="!selectedSurveyId"
              >
                <el-option label="折线图" value="line" />
                <el-option label="饼图" value="pie" />
                <el-option label="柱状图" value="bar" />
              </el-select>
              <el-select 
                v-model="selectedQuestionId" 
                placeholder="选择选择题"
                @change="loadQuestionData"
                style="width: 250px"
                :disabled="!selectedSurveyId"
                clearable
              >
                <el-option
                  v-for="question in surveyQuestions"
                  :key="question.id"
                  :label="`${question.text} (${question.question_type === 'multiple_choice' ? '多选题' : '单选题'})`"
                  :value="question.id"
                />
              </el-select>
            </div>
          </div>
        </template>
        <QuestionOptionChart 
          v-if="questionData && questionData.options && questionData.options.length > 0"
          :chart-data="questionData"
          :survey-id="selectedSurveyId"
          :question-id="selectedQuestionId"
          :chart-type="chartType"
        />
        <el-empty v-else description="请选择问卷和选择题查看数据" />
      </el-card>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import SurveyResponseChart from '@/components/Charts/SurveyResponseChart.vue'
import QuestionOptionChart from '@/components/Charts/QuestionOptionChart.vue'
import SurveyTrendChart from '@/components/Charts/SurveyTrendChart.vue'
import QuestionTypeChart from '@/components/Charts/QuestionTypeChart.vue'
import UserActivityChart from '@/components/Charts/UserActivityChart.vue'
import api from '@/api'

export default {
  name: 'AdminVisualization',
  components: {
    SurveyResponseChart,
    QuestionOptionChart,
    SurveyTrendChart,
    QuestionTypeChart,
    UserActivityChart,
    Refresh
  },
  setup() {
    const router = useRouter()
    const responseChartData = ref([])
    const questionData = ref({ question_text: '', options: [] })
    const surveys = ref([])
    const surveyQuestions = ref([])
    const selectedSurveyId = ref('')
    const selectedQuestionId = ref('')
    const chartType = ref('pie') // 默认显示饼图
    const loading = ref(false)
    
    // 新添加的响应式数据
    const dateRange = ref([])
    const trendChartData = ref([])
    const questionTypeData = ref([])
    const activityChartData = ref([])
    const totalSurveys = ref(0)
    const totalResponses = ref(0)
    const totalUsers = ref(0)
    const avgCompletionRate = ref(0)

    // 获取问卷回答人数数据
    const loadResponseData = async () => {
      try {
        loading.value = true
        const params = dateRange.value.length ? {
          start_date: dateRange.value[0],
          end_date: dateRange.value[1]
        } : {}
        const response = await api.get('/surveys/charts/response-count', { params })
        responseChartData.value = response.data.chartData
      } catch (error) {
        console.error('获取回答人数数据失败:', error)
        ElMessage.error('获取数据失败')
      } finally {
        loading.value = false
      }
    }

    // 获取问卷填写趋势数据
    const loadTrendData = async () => {
      try {
        loading.value = true
        const params = dateRange.value.length ? {
          start_date: dateRange.value[0],
          end_date: dateRange.value[1]
        } : {}
        const response = await api.get('/surveys/charts/trend', { params })
        trendChartData.value = response.data.chartData
      } catch (error) {
        console.error('获取趋势数据失败:', error)
        ElMessage.error('获取数据失败')
      } finally {
        loading.value = false
      }
    }

    // 获取题型分布数据
    const loadQuestionTypeData = async () => {
      try {
        loading.value = true
        const params = dateRange.value.length ? {
          start_date: dateRange.value[0],
          end_date: dateRange.value[1]
        } : {}
        const response = await api.get('/surveys/charts/question-types', { params })
        questionTypeData.value = response.data.chartData
      } catch (error) {
        console.error('获取题型分布数据失败:', error)
        ElMessage.error('获取数据失败')
      } finally {
        loading.value = false
      }
    }

    // 获取用户活跃度数据
    const loadActivityData = async () => {
      try {
        loading.value = true
        const params = dateRange.value.length ? {
          start_date: dateRange.value[0],
          end_date: dateRange.value[1]
        } : {}
        const response = await api.get('/surveys/charts/user-activity', { params })
        activityChartData.value = response.data.chartData
      } catch (error) {
        console.error('获取用户活跃度数据失败:', error)
        ElMessage.error('获取数据失败')
      } finally {
        loading.value = false
      }
    }

    // 获取统计概览数据
    const loadOverviewData = async () => {
      try {
        loading.value = true
        const params = dateRange.value.length ? {
          start_date: dateRange.value[0],
          end_date: dateRange.value[1]
        } : {}
        const response = await api.get('/surveys/charts/overview', { params })
        totalSurveys.value = response.data.totalSurveys
        totalResponses.value = response.data.totalResponses
        totalUsers.value = response.data.totalUsers
        avgCompletionRate.value = response.data.avgCompletionRate
      } catch (error) {
        console.error('获取概览数据失败:', error)
        ElMessage.error('获取数据失败')
      } finally {
        loading.value = false
      }
    }

    // 获取问卷列表
    const loadSurveys = async () => {
      try {
        const response = await api.get('/surveys')
        surveys.value = response.data
      } catch (error) {
        console.error('获取问卷列表失败:', error)
        ElMessage.error('获取问卷列表失败')
      }
    }

    // 问卷选择变化时，加载该问卷的选择题列表
    const onSurveyChange = async () => {
      selectedQuestionId.value = ''
      questionData.value = { question_text: '', options: [] }
      
      if (!selectedSurveyId.value) {
        surveyQuestions.value = []
        return
      }
      
      try {
        loading.value = true
        const response = await api.get(`/surveys/${selectedSurveyId.value}/questions`)
        surveyQuestions.value = response.data.questions
      } catch (error) {
        console.error('获取问卷选择题列表失败:', error)
        ElMessage.error('获取问卷选择题列表失败')
        surveyQuestions.value = []
      } finally {
        loading.value = false
      }
    }

    // 获取选择题选项数据
    const loadQuestionData = async () => {
      if (!selectedSurveyId.value || !selectedQuestionId.value) {
        questionData.value = { question_text: '', options: [] }
        return
      }
      
      try {
        loading.value = true
        // 获取单个选择题数据
        const response = await api.get(`/surveys/${selectedSurveyId.value}/questions/${selectedQuestionId.value}/charts`)
        questionData.value = response.data.questionData
      } catch (error) {
        console.error('获取选择题数据失败:', error)
        ElMessage.error('获取选择题数据失败')
        questionData.value = { question_text: '', options: [] }
      } finally {
        loading.value = false
      }
    }

    // 刷新数据
    const refreshData = async () => {
      await Promise.all([
        loadResponseData(),
        loadTrendData(),
        loadQuestionTypeData(),
        loadActivityData(),
        loadOverviewData(),
        loadSurveys()
      ])
      if (selectedSurveyId.value) {
        await loadQuestionData()
      }
      ElMessage.success('数据刷新成功')
    }

    // 日期范围变化处理
    const onDateRangeChange = () => {
      refreshData()
    }

    // 返回上一页
    const goBack = () => {
      router.go(-1)
    }

    onMounted(() => {
      loadResponseData()
      loadTrendData()
      loadQuestionTypeData()
      loadActivityData()
      loadOverviewData()
      loadSurveys()
    })

    return {
      responseChartData,
      questionData,
      surveys,
      surveyQuestions,
      selectedSurveyId,
      selectedQuestionId,
      chartType,
      loading,
      onSurveyChange,
      loadQuestionData,
      refreshData,
      goBack,
      // 新添加的响应式数据和方法
      dateRange,
      trendChartData,
      questionTypeData,
      activityChartData,
      totalSurveys,
      totalResponses,
      totalUsers,
      avgCompletionRate,
      onDateRangeChange
    }
  }
}
</script>

<style scoped>
.visualization-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.content {
  margin-top: 20px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.overview-card {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.overview-item {
  text-align: center;
  padding: 20px 0;
}

.overview-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.overview-label {
  font-size: 14px;
  color: #606266;
}

.chart-card {
  margin-bottom: 20px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart-card:last-child {
  margin-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.cascade-selectors {
  display: flex;
  align-items: center;
  gap: 10px;
}

:deep(.el-card__body) {
  padding: 20px;
}

:deep(.el-empty) {
  padding: 40px 0;
}

:deep(.el-date-picker) {
  width: 300px;
}

@media (max-width: 768px) {
  .overview-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .cascade-selectors {
    flex-direction: column;
    align-items: flex-start;
  }
  
  :deep(.el-select) {
    width: 100% !important;
    margin-right: 0 !important;
    margin-bottom: 10px;
  }
  
  :deep(.el-date-picker) {
    width: 100%;
  }
}
</style>
