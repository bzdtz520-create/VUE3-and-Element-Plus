<template>
  <div class="profile-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>个人设置</h2>
        </div>
      </template>
      
      <el-tabs v-model="activeTab">
        <!-- 个人资料标签页 -->
        <el-tab-pane label="个人资料" name="profile">
          <el-form 
            ref="profileForm" 
            :model="profileForm" 
            :rules="rules" 
            label-width="100px"
            v-loading="loading"
          >
            <el-form-item label="用户名" prop="username">
              <el-input 
                v-model="profileForm.username" 
                placeholder="请输入用户名"
                disabled
              />
            </el-form-item>
            
            <el-form-item label="邮箱" prop="email">
              <el-input 
                v-model="profileForm.email" 
                placeholder="请输入邮箱"
              />
            </el-form-item>
            
            <el-form-item label="用户类型">
              <el-tag :type="profileForm.isAdmin ? 'success' : 'primary'">
                {{ profileForm.isAdmin ? '管理员' : '普通用户' }}
              </el-tag>
            </el-form-item>
            
            <el-form-item label="注册时间">
              <span>{{ formatDate(profileForm.createdAt) }}</span>
            </el-form-item>
            
            <el-form-item>
              <div class="profile-buttons">
                <el-button 
                  type="primary" 
                  @click="handleUpdateProfile"
                  :loading="updating"
                >
                  更新资料
                </el-button>
                <el-button @click="resetForm">重置</el-button>
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <!-- 密码修改标签页 -->
        <el-tab-pane label="密码修改" name="password">
          <el-form 
            ref="passwordForm" 
            :model="passwordForm" 
            :rules="passwordRules" 
            label-width="100px"
          >
            <el-form-item label="原密码" prop="oldPassword">
              <el-input 
                v-model="passwordForm.oldPassword" 
                placeholder="请输入原密码"
                type="password"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="新密码" prop="newPassword">
              <el-input 
                v-model="passwordForm.newPassword" 
                placeholder="请输入新密码"
                type="password"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input 
                v-model="passwordForm.confirmPassword" 
                placeholder="请确认新密码"
                type="password"
                show-password
              />
            </el-form-item>
            
            <el-form-item>
              <div class="profile-buttons">
                <el-button 
                  type="primary" 
                  @click="handleUpdatePassword"
                  :loading="updatingPassword"
                >
                  修改密码
                </el-button>
                <el-button @click="resetPasswordForm">重置</el-button>
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <!-- 系统偏好设置标签页 -->
        <el-tab-pane label="系统偏好" name="preferences">
          <el-form 
            ref="preferencesForm" 
            :model="preferencesForm" 
            :rules="preferencesRules" 
            label-width="150px"
          >
            <el-form-item label="默认每页显示条数" prop="pageSize">
              <el-select v-model="preferencesForm.pageSize" placeholder="请选择">
                <el-option label="10条" value="10" />
                <el-option label="20条" value="20" />
                <el-option label="50条" value="50" />
                <el-option label="100条" value="100" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="主题颜色" prop="themeColor">
              <el-color-picker v-model="preferencesForm.themeColor" />
            </el-form-item>
            
            <el-form-item>
              <div class="profile-buttons">
                <el-button 
                  type="primary" 
                  @click="handleUpdatePreferences"
                  :loading="updatingPreferences"
                >
                  保存设置
                </el-button>
                <el-button @click="resetPreferencesForm">重置</el-button>
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'Profile',
  data() {
    return {
      activeTab: 'profile',
      profileForm: {
        username: '',
        email: '',
        isAdmin: false,
        createdAt: ''
      },
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      preferencesForm: {
        pageSize: '10',
        themeColor: '#409eff'
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
        ]
      },
      passwordRules: {
        oldPassword: [
          { required: true, message: '请输入原密码', trigger: 'blur' }
        ],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '新密码长度至少为6位', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请确认新密码', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (value !== this.passwordForm.newPassword) {
                callback(new Error('两次输入的密码不一致'))
              } else {
                callback()
              }
            },
            trigger: 'blur'
          }
        ]
      },
      preferencesRules: {
        pageSize: [
          { required: true, message: '请选择每页显示条数', trigger: 'change' }
        ]
      },
      loading: false,
      updating: false,
      updatingPassword: false,
      updatingPreferences: false
    }
  },
  computed: {
    ...mapState('auth', ['currentUser'])
  },
  methods: {
    ...mapActions('auth', ['updateProfile', 'updatePassword']),
    
    formatDate(dateString) {
      return dateString ? new Date(dateString).toLocaleString('zh-CN') : ''
    },
    
    loadProfile() {
      if (this.currentUser) {
        this.profileForm = {
          username: this.currentUser.username,
          email: this.currentUser.email,
          isAdmin: this.currentUser.isAdmin,
          createdAt: this.currentUser.createdAt || this.currentUser.created_at || ''
        }
      }
    },
    
    loadPreferences() {
      // 从本地存储加载偏好设置
      const savedPreferences = localStorage.getItem('userPreferences')
      if (savedPreferences) {
        this.preferencesForm = { ...this.preferencesForm, ...JSON.parse(savedPreferences) }
      }
    },
    
    async handleUpdateProfile() {
      try {
        const valid = await this.$refs.profileForm.validate()
        if (!valid) return
        
        this.updating = true
        const result = await this.updateProfile({
          username: this.profileForm.username,
          email: this.profileForm.email
        })
        
        if (result.success) {
          this.$message.success('资料更新成功')
        } else {
          this.$message.error(result.message)
        }
      } catch (error) {
        console.error('更新资料失败:', error)
        this.$message.error('更新资料失败')
      } finally {
        this.updating = false
      }
    },
    
    async handleUpdatePassword() {
      try {
        const valid = await this.$refs.passwordForm.validate()
        if (!valid) return
        
        this.updatingPassword = true
        const result = await this.updatePassword({
          oldPassword: this.passwordForm.oldPassword,
          newPassword: this.passwordForm.newPassword
        })
        
        if (result.success) {
          this.$message.success(result.message)
          this.resetPasswordForm()
        } else {
          this.$message.error(result.message)
        }
      } catch (error) {
        console.error('修改密码失败:', error)
        this.$message.error('修改密码失败')
      } finally {
        this.updatingPassword = false
      }
    },
    
    handleUpdatePreferences() {
      try {
        this.updatingPreferences = true
        // 保存到本地存储
        localStorage.setItem('userPreferences', JSON.stringify(this.preferencesForm))
        this.$message.success('设置保存成功')
      } catch (error) {
        console.error('保存设置失败:', error)
        this.$message.error('保存设置失败')
      } finally {
        this.updatingPreferences = false
      }
    },
    
    resetForm() {
      this.loadProfile()
    },
    
    resetPasswordForm() {
      this.passwordForm = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      }
      this.$refs.passwordForm.resetFields()
    },
    
    resetPreferencesForm() {
      this.preferencesForm = {
        pageSize: '10',
        themeColor: '#409eff'
      }
    }
  },
  
  mounted() {
    this.loadProfile()
    this.loadPreferences()
  }
}
</script>

<style scoped>
.profile-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.card-header {
  text-align: center;
}

.card-header h2 {
  margin: 0;
  color: #333;
}

/* 统一按钮样式 */
.profile-buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-start;
}

.profile-buttons .el-button {
  height: 40px; /* 统一高度 */
  min-width: 120px; /* 统一最小宽度 */
  font-size: 14px; /* 统一字体 */
  padding: 0 20px; /* 统一内边距 */
}

/* 移动端响应式 */
@media (max-width: 768px) {
  .profile-buttons {
    flex-direction: column;
    gap: 8px;
  }
  
  .profile-buttons .el-button {
    width: 100% !important; /* 强制全宽 */
    height: 40px !important; /* 统一高度 */
    padding: 0 15px !important; /* 统一内边距 */
    font-size: 14px; /* 统一字体 */
    box-sizing: border-box; /* 防止border影响 */
    border: 1px solid #dcdfe6 !important; /* 统一边框 */
    margin: 0 !important;
  }
  
  /* 覆盖primary按钮的特殊样式 */
  .profile-buttons .el-button.is-primary {
    border-color: #409eff !important;
  }
}
</style> 