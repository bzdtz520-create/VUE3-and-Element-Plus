<template>
  <div class="admin-survey-create">
    <div class="page-header">
      <h1>创建问卷</h1>
      <el-button @click="$router.push('/admin/surveys')">
        返回问卷列表
      </el-button>
    </div>
    
    <el-card>
      <el-form 
        ref="surveyForm" 
        :model="surveyForm" 
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="问卷标题" prop="title">
          <el-input 
            v-model="surveyForm.title" 
            placeholder="请输入问卷标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="问卷描述" prop="description">
          <el-input 
            v-model="surveyForm.description" 
            type="textarea"
            placeholder="请输入问卷描述"
            :rows="3"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="问卷状态" prop="status">
          <el-radio-group v-model="surveyForm.status">
            <el-radio label="active">立即发布</el-radio>
            <el-radio label="inactive">保存草稿</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-divider content-position="left">问卷题目</el-divider>
        
        <div class="questions-section">
          <div 
            v-for="(question, index) in surveyForm.questions" 
            :key="index"
            class="question-item"
          >
            <div class="question-header">
              <h4>第 {{ index + 1 }} 题</h4>
              <el-button 
                type="danger" 
                size="small"
                @click="removeQuestion(index)"
                :disabled="surveyForm.questions.length === 1"
              >
                删除
              </el-button>
            </div>
            
            <el-form-item 
              :prop="`questions.${index}.question_text`"
              :rules="{ required: true, message: '请输入问题内容', trigger: 'blur' }"
              label="问题内容"
            >
              <el-input 
                v-model="question.question_text" 
                placeholder="请输入问题内容"
                maxlength="200"
                show-word-limit
              />
            </el-form-item>
            
            <el-form-item label="问题类型">
              <el-select v-model="question.question_type" placeholder="请选择题型" style="width: 200px;" @change="() => onQuestionTypeChange(index)">
                <el-option label="单选题" value="single_choice" />
                <el-option label="多选题" value="multiple_choice" />
                <el-option label="问答题" value="text" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="是否必答">
              <el-switch v-model="question.is_required" />
            </el-form-item>
            
            <el-form-item label="选项设置" v-if="question.question_type === 'single_choice' || question.question_type === 'multiple_choice'">
              <div class="options-section">
                <div 
                  v-for="(option, optionIndex) in question.options" 
                  :key="optionIndex"
                  class="option-item"
                >
                  <el-input 
                    v-model="option.option_text" 
                    placeholder="请输入选项内容"
                    maxlength="100"
                    show-word-limit
                  />
                  <el-button 
                    type="danger" 
                    size="small"
                    @click="removeOption(index, optionIndex)"
                    :disabled="question.options.length === 2"
                  >
                    删除
                  </el-button>
                </div>
                
                <el-button 
                  type="primary" 
                  size="small"
                  @click="addOption(index)"
                  :disabled="question.options.length >= 6"
                >
                  添加选项
                </el-button>
              </div>
            </el-form-item>
          </div>
          
          <div class="question-actions">
            <el-button 
              type="primary" 
              @click="addQuestion"
              :disabled="surveyForm.questions.length >= 20"
            >
              添加题目
            </el-button>
          </div>
        </div>
        
        <el-form-item>
          <el-button 
            type="primary" 
            @click="submitSurvey"
            :loading="submitting"
            size="large"
          >
            {{ submitting ? '创建中...' : '创建问卷' }}
          </el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'AdminSurveyCreate',
  data() {
    return {
      surveyForm: {
        title: '',
        description: '',
        status: 'active',
        questions: [
          {
            question_text: '',
            question_type: 'single_choice',
            is_required: true,
            options: [
              { option_text: '' },
              { option_text: '' }
            ]
          }
        ]
      },
      rules: {
        title: [
          { required: true, message: '请输入问卷标题', trigger: 'blur' },
          { min: 2, max: 100, message: '标题长度在 2 到 100 个字符', trigger: 'blur' }
        ],
        description: [
          { max: 500, message: '描述长度不能超过 500 个字符', trigger: 'blur' }
        ]
      },
      submitting: false
    }
  },
  methods: {
    ...mapActions('surveys', ['createSurvey']),
    
    addQuestion() {
      this.surveyForm.questions.push({
        question_text: '',
        question_type: 'single_choice',
        is_required: true,
        options: [
          { option_text: '' },
          { option_text: '' }
        ]
      })
    },
    
    removeQuestion(index) {
      this.surveyForm.questions.splice(index, 1)
    },
    
    addOption(questionIndex) {
      this.surveyForm.questions[questionIndex].options.push({
        option_text: ''
      })
    },
    
    removeOption(questionIndex, optionIndex) {
      this.surveyForm.questions[questionIndex].options.splice(optionIndex, 1)
    },

    // 当题型切换为问答题时，清空选项；切回单选题或多选题时，给出两个空选项
    onQuestionTypeChange(index) {
      const q = this.surveyForm.questions[index]
      if (q.question_type === 'text') {
        q.options = []
      } else if ((q.question_type === 'single_choice' || q.question_type === 'multiple_choice') && (!q.options || q.options.length < 2)) {
        q.options = [{ option_text: '' }, { option_text: '' }]
      }
    },
    
    async submitSurvey() {
      try {
        const valid = await this.$refs.surveyForm.validate()
        if (!valid) return
        
        // 验证每个问题：
        // - 单选题和多选题需至少2个选项，且选项不能为空
        // - 问答题无需选项
        for (let i = 0; i < this.surveyForm.questions.length; i++) {
          const question = this.surveyForm.questions[i]
          if (question.question_type === 'single_choice' || question.question_type === 'multiple_choice') {
            if (!Array.isArray(question.options) || question.options.length < 2) {
              this.$message.error(`第 ${i + 1} 题需要至少 2 个选项`)
              return
            }
            const emptyOptions = question.options.filter(opt => !opt.option_text || !opt.option_text.trim())
            if (emptyOptions.length > 0) {
              this.$message.error(`第 ${i + 1} 题的选项不能为空`)
              return
            }
          }
        }
        
        this.submitting = true
        
        const result = await this.createSurvey(this.surveyForm)
        
        if (result.success) {
          this.$message.success('问卷创建成功')
          this.$router.push('/admin/surveys')
        } else {
          this.$message.error(result.message)
        }
      } catch (error) {
        console.error('创建问卷失败:', error)
        this.$message.error('创建问卷失败')
      } finally {
        this.submitting = false
      }
    },
    
    resetForm() {
      this.$refs.surveyForm.resetFields()
      this.surveyForm = {
        title: '',
        description: '',
        status: 'active',
        questions: [
          {
            question_text: '',
            question_type: 'single_choice',
            is_required: true,
            options: [
              { option_text: '' },
              { option_text: '' }
            ]
          }
        ]
      }
    }
  }
}
</script>

<style scoped>
.admin-survey-create {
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

.questions-section {
  margin-top: 20px;
}

.question-item {
  margin-bottom: 30px;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
  border-left: 4px solid #409eff;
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

.type-note {
  color: #999;
  font-size: 14px;
  margin-left: 10px;
}

.options-section {
  width: 100%;
}

.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  gap: 10px;
}

.option-item .el-input {
  flex: 1;
}

.question-actions {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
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
  
  .question-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .question-header .el-button {
    margin-top: 10px;
  }
  
  .option-item {
    flex-direction: column;
    align-items: stretch;
  }
  
  .option-item .el-button {
    margin-top: 10px;
  }
}
</style> 