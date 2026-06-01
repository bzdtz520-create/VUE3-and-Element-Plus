<template>
  <div class="chart-container">
    <h3>选择题选项统计</h3>
    <div v-if="!chartData || !chartData.options || chartData.options.length === 0" class="no-data">
      暂无选择题数据
    </div>
    <div v-else>
      <h4 class="question-title">{{ chartData.question_text }}</h4>
      <v-chart 
        class="chart" 
        :option="chartOption" 
        autoresize
        @click="handleChartClick"
      />
    </div>
    
    <!-- 用户列表弹窗 -->
    <el-dialog
      v-model="showUserDialog"
      :title="`选择「${selectedOptionName}」的用户列表`"
      width="600px"
      :before-close="handleClose"
    >
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="5" animated />
      </div>
      <div v-else>
        <el-table :data="users" stripe>
          <el-table-column prop="username" label="用户名" width="150" />
          <el-table-column prop="email" label="邮箱" width="200" />
          <el-table-column prop="answered_at" label="回答时间" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.answered_at) }}
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination-container" v-if="totalPages > 1">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="total"
            layout="total, prev, pager, next"
            @current-change="loadUsers"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, LineChart, BarChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import api from '../../api'
import { ElMessage } from 'element-plus'

use([
  CanvasRenderer,
  PieChart,
  LineChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent
])

export default {
  name: 'QuestionOptionChart',
  components: {
    VChart
  },
  props: {
    chartData: {
      type: Object,
      default: () => ({ question_text: '', options: [] })
    },
    surveyId: {
      type: [String, Number],
      required: true
    },
    questionId: {
      type: [String, Number],
      required: true
    },
    chartType: {
      type: String,
      default: 'pie'
    }
  },
  data() {
    return {
      showUserDialog: false,
      selectedOptionId: null,
      selectedOptionName: '',
      users: [],
      loading: false,
      currentPage: 1,
      pageSize: 10,
      total: 0,
      totalPages: 0
    }
  },
  computed: {
    chartOption() {
      if (!this.chartData || !this.chartData.options || this.chartData.options.length === 0) {
        return {}
      }

      const colors = [
        '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de',
        '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc', '#ff9f7f'
      ]

      const data = this.chartData.options.map((option, index) => ({
        value: option.value,
        name: option.name,
        itemStyle: {
          color: colors[index % colors.length]
        }
      }))

      if (this.chartType === 'pie') {
        return {
          title: {
            text: '选项分布',
            left: 'center',
            textStyle: {
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} ({d}%)'
          },
          legend: {
            orient: 'vertical',
            left: 'left',
            top: 'middle',
            textStyle: {
              fontSize: 12
            }
          },
          series: [
            {
              name: '选择人数',
              type: 'pie',
              radius: ['30%', '60%'],
              center: ['60%', '50%'],
              avoidLabelOverlap: false,
              itemStyle: {
                borderRadius: 8,
                borderColor: '#fff',
                borderWidth: 2
              },
              label: {
                show: true,
                position: 'outside',
                formatter: '{b}: {c}'
              },
              emphasis: {
                label: {
                  show: true,
                  fontSize: '14',
                  fontWeight: 'bold'
                }
              },
              data: data
            }
          ]
        }
      } else if (this.chartType === 'line') {
        return {
          title: {
            text: '选项分布',
            left: 'center',
            textStyle: {
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          tooltip: {
            trigger: 'axis',
            formatter: '{b}: {c}人'
          },
          legend: {
            data: ['选择人数'],
            bottom: '0%',
            textStyle: {
              fontSize: 12
            }
          },
          xAxis: {
            type: 'category',
            data: this.chartData.options.map(option => option.name),
            axisLabel: {
              rotate: 45,
              fontSize: 12
            }
          },
          yAxis: {
            type: 'value',
            name: '选择人数',
            axisLabel: {
              formatter: '{value}人'
            }
          },
          series: [
            {
              name: '选择人数',
              type: 'line',
              data: this.chartData.options.map(option => option.value),
              itemStyle: {
                color: colors[0]
              },
              lineStyle: {
                width: 3
              },
              symbol: 'circle',
              symbolSize: 8
            }
          ]
        }
      } else if (this.chartType === 'bar') {
        return {
          title: {
            text: '选项分布',
            left: 'center',
            textStyle: {
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          tooltip: {
            trigger: 'axis',
            formatter: '{b}: {c}人'
          },
          legend: {
            data: ['选择人数'],
            bottom: '0%',
            textStyle: {
              fontSize: 12
            }
          },
          xAxis: {
            type: 'category',
            data: this.chartData.options.map(option => option.name),
            axisLabel: {
              rotate: 45,
              fontSize: 12
            }
          },
          yAxis: {
            type: 'value',
            name: '选择人数',
            axisLabel: {
              formatter: '{value}人'
            }
          },
          series: [
            {
              name: '选择人数',
              type: 'bar',
              data: this.chartData.options.map((option, index) => ({
                value: option.value,
                itemStyle: {
                  color: colors[index % colors.length]
                }
              })),
              barWidth: '60%'
            }
          ]
        }
      }
    }
  },
  methods: {
    handleChartClick(params) {
      if (params.componentType === 'series' && params.data) {
        // 找到对应的选项ID
        const optionName = params.data.name
        const option = this.chartData.options.find(opt => opt.name === optionName)
        if (option) {
          this.selectedOptionId = option.optionId || option.id
          this.selectedOptionName = optionName
          this.showUserDialog = true
          this.currentPage = 1
          this.loadUsers()
        }
      }
    },
    
    async loadUsers() {
      if (!this.selectedOptionId || !this.surveyId || !this.questionId) {
        console.error('缺少必要参数')
        return
      }
      
      try {
        this.loading = true
        const response = await api.get(
          `/surveys/${this.surveyId}/questions/${this.questionId}/options/${this.selectedOptionId}/users`,
          {
            params: {
              page: this.currentPage,
              pageSize: this.pageSize
            }
          }
        )
        
        this.users = response.data.users || []
        this.total = response.data.total || 0
        this.totalPages = response.data.totalPages || 0
      } catch (error) {
        console.error('获取用户列表失败:', error)
        ElMessage.error('获取用户列表失败')
      } finally {
        this.loading = false
      }
    },
    
    handleClose() {
      this.showUserDialog = false
      this.users = []
      this.selectedOptionId = null
      this.selectedOptionName = ''
    },
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleString('zh-CN')
    }
  }
}
</script>

<style scoped>
.chart-container {
  width: 100%;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.question-chart {
  margin-bottom: 40px;
}

.question-chart:last-child {
  margin-bottom: 0;
}

.question-title {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 6px;
  border-left: 4px solid #409eff;
}

.chart {
  height: 300px;
  width: 100%;
}

h3 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 18px;
  font-weight: 600;
}

.no-data {
  text-align: center;
  color: #999;
  font-size: 16px;
  padding: 40px;
}

.loading-container {
  padding: 20px;
}

.pagination-container {
  margin-top: 20px;
  text-align: center;
}
</style>
