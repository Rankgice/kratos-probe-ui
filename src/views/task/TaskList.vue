<template>
  <div class="task-list-container">
    <el-card>
      <template #header>
        <div class="header-actions">
          <span>任务列表</span>
          <el-button type="primary" @click="dialogVisible = true">新建任务</el-button>
        </div>
      </template>

      <el-table :data="tasks" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="任务名称" />
        <el-table-column prop="url" label="URL" />
        <el-table-column prop="method" label="Method" width="100" />
        <el-table-column prop="cron_spec" label="Cron" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? 'Active' : 'Stopped' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="新建任务" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="任务名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="URL">
          <el-input v-model="form.url" />
        </el-form-item>
        <el-form-item label="Method">
          <el-select v-model="form.method">
            <el-option label="GET" value="GET" />
            <el-option label="POST" value="POST" />
            <el-option label="TCP" value="TCP" />
          </el-select>
        </el-form-item>
        <el-form-item label="Cron">
          <el-input v-model="form.cron_spec" placeholder="*/1 * * * *" />
        </el-form-item>
        <el-form-item label="超时(秒)">
          <el-input-number v-model="form.timeout_sec" :min="1" />
        </el-form-item>
         <el-form-item label="关键字检查">
          <el-input v-model="form.keyword_check" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleCreate">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { listTasks, createTask, deleteTask } from '../../api/manager'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const tasks = ref([])
const dialogVisible = ref(false)

const form = reactive({
  name: '',
  url: '',
  method: 'GET',
  cron_spec: '*/1 * * * *',
  timeout_sec: 5,
  keyword_check: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const res = await listTasks()
    tasks.value = res.tasks || []
  } catch (e) {
    // handled by interceptor
  } finally {
    loading.value = false
  }
}

const handleCreate = async () => {
  try {
    await createTask(form)
    ElMessage.success('创建成功')
    dialogVisible.value = false
    fetchData()
  } catch (e) {
    // error
  }
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确认删除该任务?', '提示', {
    type: 'warning'
  }).then(async () => {
    await deleteTask(row.id)
    ElMessage.success('删除成功')
    fetchData()
  })
}

onMounted(fetchData)
</script>

<style scoped>
.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
