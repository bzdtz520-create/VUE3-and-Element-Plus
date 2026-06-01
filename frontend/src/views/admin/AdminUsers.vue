<template>
  <div class="admin-users">
    <div class="page-header">
      <h1>用户管理</h1>
    </div>
    
    <el-card>
      <div class="table-controls">
        <el-input
          v-model="searchQuery"
          placeholder="搜索用户名或邮箱..."
          style="width: 300px;"
          clearable
        />
      </div>
      
      <el-table 
        :data="filteredUsers" 
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="150" />
        <el-table-column prop="email" label="邮箱" min-width="200" />
        <el-table-column prop="created_at" label="注册时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small"
              @click="editUser(scope.row)"
            >
              编辑
            </el-button>
            <el-button 
              type="danger" 
              size="small"
              @click="deleteUser(scope.row)"
              :disabled="scope.row.is_admin"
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
    
    <!-- 编辑用户对话框 -->
    <el-dialog 
      v-model="editDialogVisible" 
      title="编辑用户"
      width="500px"
    >
      <el-form 
        ref="editForm" 
        :model="editForm" 
        :rules="rules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="editForm.username" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="editForm.email" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="updateUser">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { mapActions } from 'vuex'
import api from '@/api'

export default {
  name: 'AdminUsers',
  data() {
    return {
      users: [],
      loading: false,
      searchQuery: '',
      currentPage: 1,
      pageSize: 10,
      total: 0,
      editDialogVisible: false,
      editForm: {
        id: null,
        username: '',
        email: ''
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    filteredUsers() {
      let filtered = this.users
      
      // 搜索过滤
      if (this.searchQuery) {
        filtered = filtered.filter(user => 
          user.username.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(this.searchQuery.toLowerCase())
        )
      }
      
      this.total = filtered.length
      
      // 分页
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return filtered.slice(start, end)
    }
  },
  methods: {
    formatDate(dateString) {
      return new Date(dateString).toLocaleString('zh-CN')
    },
    
    async fetchUsers() {
      try {
        this.loading = true
        const response = await api.get('/users')
        // 只获取普通用户，过滤掉管理员
        this.users = response.data.filter(user => !user.is_admin)
        console.log('获取普通用户列表成功:', this.users)
      } catch (error) {
        console.error('获取用户列表失败:', error)
        if (error.response) {
          console.error('错误响应:', error.response.data)
          this.$message.error(`获取用户列表失败: ${error.response.data.message}`)
        } else {
          this.$message.error('获取用户列表失败：网络错误')
        }
      } finally {
        this.loading = false
      }
    },
    
    editUser(user) {
      this.editForm = {
        id: user.id,
        username: user.username,
        email: user.email
      }
      this.editDialogVisible = true
    },
    
    async updateUser() {
      try {
        const valid = await this.$refs.editForm.validate()
        if (!valid) return
        
        await api.put(`/users/${this.editForm.id}`, {
          username: this.editForm.username,
          email: this.editForm.email,
          is_admin: false // 普通用户保持is_admin为false
        })
        
        this.$message.success('用户信息更新成功')
        this.editDialogVisible = false
        await this.fetchUsers()
      } catch (error) {
        console.error('更新用户信息失败:', error)
        this.$message.error('更新用户信息失败')
      }
    },
    
    async deleteUser(user) {
      try {
        await this.$confirm('确定要删除这个用户吗？删除后无法恢复！', '确认删除', {
          confirmButtonText: '删除',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        await api.delete(`/users/${user.id}`)
        
        this.$message.success('用户删除成功')
        await this.fetchUsers()
      } catch (error) {
        if (error !== 'cancel') {
          console.error('删除用户失败:', error)
          this.$message.error('删除用户失败')
        }
      }
    },
    
    handleSizeChange(newSize) {
      this.pageSize = newSize
      this.currentPage = 1
    },
    
    handleCurrentChange(newPage) {
      this.currentPage = newPage
    }
  },
  
  async mounted() {
    await this.fetchUsers()
  }
}
</script>

<style scoped>
.admin-users {
  padding: 20px;
}

.page-header {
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
  .table-controls {
    flex-direction: column;
  }
  
  .table-controls .el-input,
  .table-controls .el-select {
    width: 100% !important;
  }
}
</style> 