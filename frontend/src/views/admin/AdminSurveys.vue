<template>
  <div class="admin-surveys">
    <div class="page-header">
      <h1>问卷管理</h1>
      <el-button 
        type="primary" 
        @click="$router.push('/admin/surveys/create')"
        icon="Plus"
      >
        创建问卷
      </el-button>
    </div>
    
    <el-card>
      <div class="table-controls">
        <el-input
          v-model="searchQuery"
          placeholder="搜索问卷标题..."
          style="width: 300px;"
          clearable
        />
        <el-select 
          v-model="statusFilter" 
          placeholder="筛选状态"
          style="width: 120px;"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option label="进行中" value="active" />
          <el-option label="已结束" value="inactive" />
        </el-select>
      </div>
      
      <el-table 
        :data="filteredSurveys" 
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="问卷标题" min-width="200" />
        <el-table-column prop="description" label="描述" min-width="200">
          <template #default="scope">
            {{ scope.row.description || '暂无描述' }}
          </template>
        </el-table-column>
        <el-table-column prop="creator_name" label="创建者" width="120" />
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">
              {{ scope.row.status === 'active' ? '进行中' : '已结束' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="350">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small"
              @click="viewSurvey(scope.row.id)"
            >
              查看
            </el-button>
            <el-button 
              type="info" 
              size="small"
              @click="shareSurvey(scope.row)"
              :disabled="scope.row.status !== 'active'"
            >
              分享
            </el-button>
            <el-button 
              type="success" 
              size="small"
              @click="viewResponses(scope.row.id)"
            >
              回答
            </el-button>
            <el-button 
              :type="scope.row.status === 'active' ? 'warning' : 'success'"
              size="small"
              @click="toggleStatus(scope.row)"
            >
              {{ scope.row.status === 'active' ? '停用' : '启用' }}
            </el-button>
            <el-button 
              type="danger" 
              size="small"
              @click="deleteSurveyAction(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 二维码弹窗 -->
    <el-dialog 
      v-model="showQRCodeDialog" 
      title="问卷二维码" 
      width="500px"
      center
    >
      <div class="poster-container" v-if="qrCodeData">
        <div class="poster-content">
          <div class="poster-header">
            <h2>问卷邀请</h2>
            <h3>{{ qrCodeData.surveyTitle }}</h3>
            <p>扫描下方二维码即可填写问卷</p>
          </div>
          <div class="poster-qr">
            <img :src="qrCodeData.qrCode" alt="问卷二维码" />
          </div>
          <div class="poster-footer">
            <p>感谢您的参与！</p>
          </div>
        </div>
        <div class="poster-url">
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
        <el-button type="success" @click="downloadPoster" :disabled="!qrCodeData">
          下载海报
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex'
import { Loading } from '@element-plus/icons-vue'
import api from '@/api'

export default {
  name: 'AdminSurveys',
  components: {
    Loading
  },
  data() {
    return {
      searchQuery: '',
      statusFilter: '',
      currentPage: 1,
      pageSize: 10,
      total: 0,
      showQRCodeDialog: false,
      qrCodeData: null,
      currentSurvey: null
    }
  },
  computed: {
    ...mapState('surveys', ['surveys', 'loading']),
    
    filteredSurveys() {
      let filtered = this.surveys
      
      // 搜索过滤
      if (this.searchQuery) {
        filtered = filtered.filter(survey => 
          survey.title.toLowerCase().includes(this.searchQuery.toLowerCase())
        )
      }
      
      // 状态过滤
      if (this.statusFilter) {
        filtered = filtered.filter(survey => survey.status === this.statusFilter)
      }
      
      this.total = filtered.length
      
      // 分页
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return filtered.slice(start, end)
    }
  },
  methods: {
    ...mapActions('surveys', ['fetchSurveys', 'updateSurveyStatus', 'deleteSurvey']),
    
    formatDate(dateString) {
      return new Date(dateString).toLocaleString('zh-CN')
    },
    
    viewSurvey(surveyId) {
      this.$router.push(`/admin/surveys/${surveyId}`)
    },
    
    viewResponses(surveyId) {
      this.$router.push(`/admin/surveys/${surveyId}/responses`)
    },
    
    async toggleStatus(survey) {
      try {
        const newStatus = survey.status === 'active' ? 'inactive' : 'active'
        console.log(`正在更新问卷 ${survey.id} 状态为: ${newStatus}`)
        const result = await this.updateSurveyStatus({ 
          id: survey.id, 
          status: newStatus 
        })
        
        if (result.success) {
          this.$message.success('状态更新成功')
          survey.status = newStatus
        } else {
          this.$message.error(result.message)
        }
      } catch (error) {
        console.error('更新状态失败:', error)
        this.$message.error('更新状态失败')
      }
    },
    
    async deleteSurveyAction(survey) {
      try {
        await this.$confirm('确定要删除这个问卷吗？删除后无法恢复！', '确认删除', {
          confirmButtonText: '删除',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const result = await this.deleteSurvey(survey.id)
        
        if (result.success) {
          this.$message.success('问卷删除成功')
          await this.fetchSurveys(true)
        } else {
          this.$message.error(result.message)
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('删除问卷失败:', error)
          this.$message.error('删除问卷失败')
        }
      }
    },
    
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.currentPage = 1
    },
    
    handleCurrentChange(newPage) {
      this.currentPage = newPage
    },
    
    async shareSurvey(survey) {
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
    },
    
    downloadPoster() {
      if (this.qrCodeData) {
        // 创建画布
        const canvas = document.createElement('canvas')
        canvas.width = 800
        canvas.height = 1000
        const ctx = canvas.getContext('2d')
        
        // 绘制渐变背景
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
        gradient.addColorStop(0, '#667eea')
        gradient.addColorStop(1, '#764ba2')
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        
        // 绘制标题
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 32px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('问卷邀请', canvas.width / 2, 120)
        
        // 绘制问卷标题（支持换行）
        ctx.fillStyle = '#ffffff'
        ctx.font = '24px Arial'
        const title = this.qrCodeData.surveyTitle
        const maxWidth = 700
        const lineHeight = 30
        let y = 180
        
        // 文本换行处理
        if (ctx.measureText(title).width > maxWidth) {
          const words = title.split(' ')
          let line = ''
          for (let i = 0; i < words.length; i++) {
            const testLine = line + words[i] + ' '
            const metrics = ctx.measureText(testLine)
            if (metrics.width > maxWidth && i > 0) {
              ctx.fillText(line, canvas.width / 2, y)
              line = words[i] + ' '
              y += lineHeight
            } else {
              line = testLine
            }
          }
          ctx.fillText(line, canvas.width / 2, y)
        } else {
          ctx.fillText(title, canvas.width / 2, y)
        }
        
        // 绘制提示文字
        ctx.fillStyle = '#ffffff'
        ctx.font = '18px Arial'
        ctx.fillText('扫描下方二维码即可填写问卷', canvas.width / 2, y + 40)
        
        // 加载二维码图片并绘制
        const qrCodeImg = new Image()
        qrCodeImg.crossOrigin = 'anonymous'
        qrCodeImg.onload = () => {
          // 计算二维码位置和大小（根据标题高度调整）
          const qrSize = 400
          const qrX = (canvas.width - qrSize) / 2
          const qrY = y + 80 // 在标题下方留出空间
          
          // 绘制二维码背景
          ctx.fillStyle = '#ffffff'
          ctx.beginPath()
          ctx.roundRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40, 10)
          ctx.fill()
          
          // 绘制二维码
          ctx.drawImage(qrCodeImg, qrX, qrY, qrSize, qrSize)
          
          // 绘制底部信息
          ctx.fillStyle = '#ffffff'
          ctx.font = '16px Arial'
          ctx.fillText('感谢您的参与！', canvas.width / 2, qrY + qrSize + 60)
          
          // 转换为图片并下载
          canvas.toBlob((blob) => {
            const link = document.createElement('a')
            link.download = `问卷海报_${this.qrCodeData.surveyTitle}.png`
            link.href = URL.createObjectURL(blob)
            link.click()
          })
        }
        qrCodeImg.src = this.qrCodeData.qrCode
      }
    }
  },
  
  async mounted() {
    await this.fetchSurveys(true)
  }
}
</script>

<style scoped>
.admin-surveys {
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

.table-controls {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.pagination {
  display: flex;
  justify-content: center;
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
  
  .table-controls {
    flex-direction: column;
  }
  
  .table-controls .el-input,
  .table-controls .el-select {
    width: 100% !important;
  }
}

/* 海报样式 */
.poster-container {
  width: 100%;
}

.poster-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  color: white;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.poster-header h2 {
  margin: 0 0 20px 0;
  font-size: 28px;
  font-weight: bold;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.poster-header h3 {
  margin: 0 0 15px 0;
  font-size: 20px;
  font-weight: 500;
  opacity: 0.9;
}

.poster-header p {
  margin: 0 0 30px 0;
  font-size: 16px;
  opacity: 0.8;
}

.poster-qr {
  background: white;
  padding: 20px;
  border-radius: 10px;
  display: inline-block;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
}

.poster-qr img {
  width: 200px;
  height: 200px;
  display: block;
}

.poster-footer p {
  margin: 0;
  font-size: 14px;
  opacity: 0.8;
}

.poster-url {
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

/* 移动端海报优化 */
@media (max-width: 768px) {
  .poster-content {
    padding: 30px 20px;
  }
  
  .poster-header h2 {
    font-size: 24px;
  }
  
  .poster-header h3 {
    font-size: 18px;
  }
  
  .poster-qr {
    padding: 15px;
  }
  
  .poster-qr img {
    width: 180px;
    height: 180px;
  }
  
  .poster-url {
    margin-top: 15px;
  }
  
  .poster-url .el-input {
    font-size: 12px;
  }
}
</style> 