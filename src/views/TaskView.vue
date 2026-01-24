<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input v-model="listQuery.name" placeholder="任务名称" style="width: 200px;" class="filter-item" @keyup.enter="handleFilter" />
      <el-select v-model="listQuery.status" placeholder="状态" clearable style="width: 120px" class="filter-item">
        <el-option label="全部" :value="-1" />
        <el-option label="启用" :value="1" />
        <el-option label="停用" :value="0" />
      </el-select>
      <el-button class="filter-item" type="primary" :icon="Search" @click="handleFilter">搜索</el-button>
      <el-button class="filter-item" type="success" :icon="Plus" @click="handleCreate">新建任务</el-button>
    </div>

    <el-table :data="list" v-loading="listLoading" border fit highlight-current-row style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="name" label="任务名称" min-width="150" />
      <el-table-column prop="url" label="URL" min-width="200" show-overflow-tooltip />
      <el-table-column prop="method" label="Method" width="100" align="center">
        <template #default="{ row }">
          <el-tag>{{ row.method }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="cronSpec" label="Cron" width="120" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="250" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleUpdate(row)">编辑</el-button>
          <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          <el-button type="warning" size="small" @click="handleAlertRules(row)">告警配置</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 任务表单 Dialog -->
    <el-dialog :title="dialogStatus === 'create' ? '新建任务' : '编辑任务'" v-model="dialogFormVisible">
      <el-form ref="dataFormRef" :model="temp" :rules="rules" label-position="left" label-width="100px" style="width: 400px; margin-left:50px;">
        <el-form-item label="任务名称" prop="name">
          <el-input v-model="temp.name" />
        </el-form-item>
        <el-form-item label="URL" prop="url">
          <el-input v-model="temp.url" />
        </el-form-item>
        <el-form-item label="请求方法" prop="method">
          <el-select v-model="temp.method" placeholder="Select">
            <el-option v-for="item in ['GET', 'POST', 'TCP', 'ICMP']" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>
        <el-form-item label="Cron表达式" prop="cronSpec">
          <el-input v-model="temp.cronSpec" placeholder="*/1 * * * *" />
        </el-form-item>
        <el-form-item label="关键字检查" prop="keywordCheck">
          <el-input v-model="temp.keywordCheck" />
        </el-form-item>
        <el-form-item label="超时(秒)" prop="timeoutSec">
          <el-input-number v-model="temp.timeoutSec" :min="1" />
        </el-form-item>
        <el-form-item label="状态" prop="status" v-if="dialogStatus === 'update'">
          <el-switch v-model="temp.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取消</el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">确认</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 告警规则 Dialog -->
    <el-dialog title="告警规则配置" v-model="alertRuleVisible" width="70%">
      <div style="margin-bottom: 15px;">
        <el-button type="primary" :icon="Plus" @click="handleAddRule">添加规则</el-button>
      </div>
      <el-table :data="alertRules" border style="width: 100%">
        <el-table-column prop="conditionType" label="条件类型" />
        <el-table-column prop="threshold" label="阈值" />
        <el-table-column prop="channelType" label="通知方式" />
        <el-table-column prop="channelConfig" label="配置" show-overflow-tooltip />
        <el-table-column prop="isEnabled" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.isEnabled ? 'success' : 'info'">{{ row.isEnabled ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="text" @click="handleEditRule(row)">编辑</el-button>
            <el-button type="text" style="color: red" @click="handleDeleteRule(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 告警规则编辑 Form Dialog -->
    <el-dialog :title="ruleDialogStatus === 'create' ? '添加规则' : '编辑规则'" v-model="ruleFormVisible" width="500px">
      <el-form :model="tempRule" label-width="100px">
        <el-form-item label="条件类型">
          <el-select v-model="tempRule.conditionType">
            <el-option label="失败率" value="failure_rate" />
            <el-option label="平均延迟" value="latency_avg" />
            <el-option label="证书过期" value="ssl_expiry" />
          </el-select>
        </el-form-item>
        <el-form-item label="阈值">
          <el-input-number v-model="tempRule.threshold" />
        </el-form-item>
        <el-form-item label="通知方式">
          <el-select v-model="tempRule.channelType">
            <el-option label="Webhook" value="webhook" />
            <el-option label="Email" value="email" />
          </el-select>
        </el-form-item>
        
        <!-- 动态配置表单 -->
        <template v-if="tempRule.channelType === 'webhook'">
          <el-form-item label="URL">
            <el-input v-model="webhookConfig.url" />
          </el-form-item>
          <el-form-item label="Secret">
            <el-input v-model="webhookConfig.secret" />
          </el-form-item>
        </template>
        
        <template v-else-if="tempRule.channelType === 'email'">
          <el-form-item label="收件人">
            <el-select
              v-model="emailConfig.to"
              multiple
              filterable
              allow-create
              default-first-option
              placeholder="输入邮箱并回车"
            />
          </el-form-item>
        </template>

        <el-form-item label="启用">
          <el-switch v-model="tempRule.isEnabled" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ruleFormVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRule">确认</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { Search, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listTasks, createTask, updateTask, deleteTask, listAlertRules, createAlertRule, updateAlertRule, deleteAlertRule, type Task, type AlertRule } from '../api/manager'

// Task Logic
const list = ref<Task[]>([])
const listLoading = ref(true)
const listQuery = reactive({
  page: 1,
  pageSize: 20,
  name: undefined,
  status: -1
})

const fetchTasks = async () => {
  listLoading.value = true
  try {
    const { data } = await listTasks(listQuery)
    list.value = data.tasks || []
  } finally {
    listLoading.value = false
  }
}

const handleFilter = () => {
  listQuery.page = 1
  fetchTasks()
}

// Task Form
const dialogFormVisible = ref(false)
const dialogStatus = ref('create')
const temp = reactive<Task>({
  name: '',
  url: '',
  method: 'GET',
  cronSpec: '*/1 * * * *',
  keywordCheck: '',
  timeoutSec: 5,
  status: 1
})

const resetTemp = () => {
  temp.id = undefined
  temp.name = ''
  temp.url = ''
  temp.method = 'GET'
  temp.cronSpec = '*/1 * * * *'
  temp.keywordCheck = ''
  temp.timeoutSec = 5
  temp.status = 1
}

const handleCreate = () => {
  resetTemp()
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
}

const createData = async () => {
  await createTask(temp)
  dialogFormVisible.value = false
  ElMessage.success('创建成功')
  fetchTasks()
}

const handleUpdate = (row: Task) => {
  Object.assign(temp, row)
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
}

const updateData = async () => {
  if (temp.id) {
    await updateTask(temp.id, temp)
    dialogFormVisible.value = false
    ElMessage.success('更新成功')
    fetchTasks()
  }
}

const handleDelete = (row: Task) => {
  ElMessageBox.confirm('确认删除该任务?', 'Warning', {
    confirmButtonText: 'Confirm',
    cancelButtonText: 'Cancel',
    type: 'warning',
  }).then(async () => {
    if (row.id) {
      await deleteTask(row.id)
      ElMessage.success('删除成功')
      fetchTasks()
    }
  })
}

// Alert Rule Logic
const alertRuleVisible = ref(false)
const currentTaskId = ref<string>('')
const alertRules = ref<AlertRule[]>([])
const ruleFormVisible = ref(false)
const ruleDialogStatus = ref('create')
const tempRule = reactive<AlertRule>({
  taskId: '',
  conditionType: 'failure_rate',
  threshold: 0,
  channelType: 'webhook',
  channelConfig: '{}',
  isEnabled: 1
})

// Dynamic Config State
const webhookConfig = reactive({
  url: '',
  secret: ''
})
const emailConfig = reactive({
  to: [] as string[]
})

// 解析配置到临时对象
const parseConfig = () => {
  try {
    const config = JSON.parse(tempRule.channelConfig || '{}')
    if (tempRule.channelType === 'webhook') {
      webhookConfig.url = config.url || ''
      webhookConfig.secret = config.secret || ''
    } else if (tempRule.channelType === 'email') {
      emailConfig.to = config.to || []
    }
  } catch (e) {
    console.error('Parse config failed', e)
  }
}

watch(() => tempRule.channelType, () => {
  // 切换类型时清空或重置
  // 这里简化处理，不保留切换前的数据
})

const handleAlertRules = async (row: Task) => {
  if (!row.id) return
  currentTaskId.value = row.id
  alertRuleVisible.value = true
  fetchRules()
}

const fetchRules = async () => {
  const { data } = await listAlertRules(currentTaskId.value)
  alertRules.value = data.rules || []
}

const handleAddRule = () => {
  tempRule.id = undefined
  tempRule.taskId = currentTaskId.value
  tempRule.conditionType = 'failure_rate'
  tempRule.threshold = 0
  tempRule.channelType = 'webhook'
  tempRule.channelConfig = '{}'
  tempRule.isEnabled = 1
  
  // Reset dynamic config
  webhookConfig.url = ''
  webhookConfig.secret = ''
  emailConfig.to = []

  ruleDialogStatus.value = 'create'
  ruleFormVisible.value = true
}

const handleEditRule = (row: AlertRule) => {
  Object.assign(tempRule, row)
  parseConfig() // 解析已有配置
  ruleDialogStatus.value = 'update'
  ruleFormVisible.value = true
}

const submitRule = async () => {
  // 组装 Config
  if (tempRule.channelType === 'webhook') {
    tempRule.channelConfig = JSON.stringify(webhookConfig)
  } else if (tempRule.channelType === 'email') {
    tempRule.channelConfig = JSON.stringify(emailConfig)
  }

  if (ruleDialogStatus.value === 'create') {
    await createAlertRule(tempRule)
  } else {
    if (tempRule.id) {
      await updateAlertRule(tempRule.id, tempRule)
    }
  }
  ruleFormVisible.value = false
  fetchRules()
  ElMessage.success('操作成功')
}

const handleDeleteRule = async (row: AlertRule) => {
  if (row.id) {
    await deleteAlertRule(row.id)
    fetchRules()
    ElMessage.success('删除成功')
  }
}

// Validation rules
const rules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  url: [{ required: true, message: 'URL is required', trigger: 'blur' }],
  cronSpec: [{ required: true, message: 'Cron is required', trigger: 'blur' }]
}

onMounted(() => {
  fetchTasks()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}
.filter-container {
  padding-bottom: 20px;
}
.filter-item {
  margin-right: 10px;
}
</style>
