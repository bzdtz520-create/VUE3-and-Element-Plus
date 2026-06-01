<template>
  <div class="surveys-container">
    <div class="page-header">
      <h1>问卷列表</h1>
      <p>选择您感兴趣的问卷进行填写</p>
    </div>
    
    <div class="surveys-content">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="surveys.length === 0" class="empty-container">
        <el-empty description="暂无可用问卷" />
      </div>
      
      <div v-else class="surveys-grid">
        <div 
          v-for="survey in surveys" 
          :key="survey.id"
          class="survey-card"
        >
          <el-card shadow="hover">
            <div class="survey-header">
              <h3>{{ survey.title }}</h3>
              <div class="survey-status">
                <el-tag 
                  :type="survey.status === 'active' ? 'success' : 'info'"
                  size="small"
                >
                  {{ survey.status === 'active' ? '进行中' : '已结束' }}
                </el-tag>
                <el-tag 
                  v-if="survey.userCompleted"
                  type="warning"
                  size="small"
                  style="margin-left: 5px;"
                >
                  已完成
                </el-tag>
              </div>
            </div>
            
            <div class="survey-description">
              <p>{{ survey.description || '暂无描述' }}</p>
            </div>
            
            <div class="survey-meta">
              <div class="meta-item">
                <el-icon><User /></el-icon>
                <span>创建者: {{ survey.creator_name }}</span>
              </div>
              <div class="meta-item">
                <el-icon><Calendar /></el-icon>
                <span>创建时间: {{ formatDate(survey.created_at) }}</span>
              </div>
            </div>
            
            <div class="survey-actions">
              <el-button 
                type="primary" 
                @click="viewSurvey(survey.id)"
                :disabled="survey.status !== 'active'"
              >
                查看详情
              </el-button>
              <el-button 
                v-if="!survey.userCompleted"
                type="success" 
                @click="takeSurvey(survey.id)"
                :disabled="survey.status !== 'active'"
              >
                开始填写
              </el-button>
              <el-button 
                v-else
                type="info" 
                @click="viewMyAnswer(survey.id)"
                plain
              >
                查看我的回答
              </el-button>
              <el-button 
                type="warning" 
                @click="showQRCode(survey)"
                :disabled="survey.status !== 'active'"
                plain
              >
                生成二维码
              </el-button>
            </div>
          </el-card>
        </div>
      </div>
    </div>
    
    <!-- 二维码弹窗 -->
    <el-dialog 
      v-model="showQRCodeDialog" 
      title="问卷二维码" 
      width="400px"
      center
    >
      <div class="qrcode-container" v-if="qrCodeData">
        <div class="qrcode-info">
          <h3>{{ qrCodeData.surveyTitle }}</h3>
          <p>扫描下方二维码即可填写问卷</p>
        </div>
        <div class="qrcode-image">
          <img :src="qrCodeData.qrCode" alt="问卷二维码" />
        </div>
        <div class="qrcode-url">
          <el-input 
            v-model="qrCodeData.surveyUrl" 
            readonly 
            size="small"
          >
            <template #append>
              <el-button @click="copyUrl">复制</el-button>
            </template>
          </el-input>
        </div>
      </div>
      <div v-else class="qrcode-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <p>正在生成二维码...</p>
      </div>
      <template #footer>
        <el-button @click="showQRCodeDialog = false">关闭</el-button>
        <el-button type="primary" @click="downloadQRCode" :disabled="!qrCodeData">
          下载二维码
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex'
import { User, Calendar, Loading } from '@element-plus/icons-vue'
import api from '@/api'

export default {
  name: 'Surveys',
  components: {
    User,
    Calendar,
    Loading
  },
  data() {
    return {
      showQRCodeDialog: false,
      qrCodeData: null,
      currentSurvey: null
    }
  },
  computed: {
    ...mapState('surveys', ['surveys', 'loading'])
  },
  methods: {
    ...mapActions('surveys', ['fetchSurveys', 'checkUserSurveyStatus']),
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('zh-CN')
    },
    
    viewSurvey(surveyId) {
      this.$router.push(`/surveys/${surveyId}`)
    },
    
    takeSurvey(surveyId) {
      this.$router.push(`/surveys/${surveyId}/take`)
    },
    
    viewMyAnswer(surveyId) {
      this.$router.push(`/surveys/${surveyId}/my-answer`)
    },
    
    async checkSurveysCompletionStatus() {
      // 检查所有问卷的完成状态
      for (const survey of this.surveys) {
        try {
          const hasCompleted = await this.checkUserSurveyStatus(survey.id)
          // Vue 3中直接赋值
          survey.userCompleted = hasCompleted
        } catch (error) {
          console.error(`检查问卷 ${survey.id} 完成状态失败:`, error)
        }
      }
    },
    
    async showQRCode(survey) {
      this.currentSurvey = survey
      this.showQRCodeDialog = true
      this.qrCodeData = null
      
      try {
        const response = await api.get(`/surveys/${survey.id}/qrcode`)
        this.qrCodeData = response.data
      } catch (error) {
        console.error('生成二维码失败:', error)
        this.$message.error('生成二维码失败')
      }
    },
    
    copyUrl() {
      if (this.qrCodeData) {
        navigator.clipboard.writeText(this.qrCodeData.surveyUrl).then(() => {
          this.$message.success('链接已复制到剪贴板')
        }).catch(() => {
          this.$message.error('复制失败')
        })
      }
    },
    
    downloadQRCode() {
      if (this.qrCodeData) {
        const link = document.createElement('a')
        link.download = `问卷二维码_${this.qrCodeData.surveyTitle}.png`
        link.href = this.qrCodeData.qrCode
        link.click()
      }
    }
  },
  
  async mounted() {
    await this.fetchSurveys()
    // 检查每个问卷的完成状态
    await this.checkSurveysCompletionStatus()
  },
  
  async beforeRouteUpdate(to, from, next) {
    if (from.path.includes('/take/')) {
      // 从填写页面返回，重新加载状态
      await this.fetchSurveys()
      await this.checkSurveysCompletionStatus()
    }
    next()
  }
}
</script>

<style scoped>
.surveys-container {
  max-width: 1200px;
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

.surveys-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.survey-card {
  height: 100%;
}

/* 让卡片内容撑满高度，并将按钮固定在底部，保证对齐 */
:deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.survey-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.survey-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.survey-status {
  display: flex;
  align-items: center;
}

.survey-description {
  margin-bottom: 15px;
  min-height: 48px; /* 统一描述高度，保证卡片内容一致 */
}

.survey-description p {
  color: #666;
  line-height: 1.5;
  margin: 0;
}

.survey-meta {
  margin-bottom: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  color: #999;
  font-size: 14px;
  margin-bottom: 8px;
}

.meta-item .el-icon {
  margin-right: 5px;
}

.survey-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: auto;
  width: 100%;
  align-items: center; /* 垂直居中对齐 */
}

.survey-actions :deep(.el-button) {
  height: 32px; /* 统一桌面端按钮高度 */
  font-size: 14px; /* 统一字体大小 */
  padding: 8px 16px; /* 统一内边距 */
  min-width: 100px; /* 设置最小宽度，确保按钮宽度一致 */
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .surveys-container {
    padding: 15px;
  }
  
  .surveys-grid {
    grid-template-columns: 1fr;
  }
  
  .survey-actions {
    flex-direction: column;
    justify-content: flex-start;
    align-items: stretch;
    gap: 8px; /* 使用gap代替margin-bottom，确保间距一致 */
  }
  
  .survey-actions :deep(.el-button) {
    width: 100% !important; /* 强制全宽 */
    height: 40px !important; /* 强制统一高度 */
    padding: 0 15px !important; /* 统一内边距，覆盖plain按钮差异 */
    font-size: 14px; /* 统一字体 */
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box; /* 防止padding影响宽度 */
    margin: 0 !important; /* 移除所有默认margin */
  }
  
  .survey-actions :deep(.el-button:last-child) {
    margin-bottom: 0;
  }
  /* 移动端统一标题/状态行高度，避免按钮上下位置不一致 */
  .survey-header {
    min-height: 28px;
  }
  .survey-description {
    min-height: 54px;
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