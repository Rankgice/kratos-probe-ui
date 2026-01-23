<template>
  <div class="history-list-container">
    <el-card>
      <template #header>
        <div class="header-actions">
          <span>探测历史</span>
          <div class="filters">
             <el-select v-model="selectedTaskId" placeholder="选择任务" @change="fetchHistory" clearable>
                <el-option v-for="task in tasks" :key="task.id" :label="task.name" :value="task.id" />
             </el-select>
             <el-button type="primary" @click="fetchHistory" :disabled="!selectedTaskId">查询</el-button>
          </div>
        </div>
      </template>

      <el-table :data="records" v-loading="loading" style="width: 100%">
        <el-table-column prop="created_at" label="时间">
           <template #default="{ row }">
             {{ formatTime(row.created_at) }}
           </template>
        </el-table-column>
        <el-table-column prop="status_code" label="状态码" width="100">
          <template #default="{ row }">
             <el-tag :type="row.status_code === 200 ? 'success' : 'danger'">
               {{ row.status_code }}
             </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="latency_ms" label="耗时 (ms)" width="120" />
        <el-table-column prop="error_msg" label="错误信息" />
        <el-table-column type="expand">
          <template #default="{ row }">
             <div style="padding: 10px; background: #fafafa">
               <p><strong>Trace Details:</strong></p>
               <pre>{{ formatTrace(row.trace_details) }}</pre>
             </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { listTasks, getProbeHistory, type Task, type ProbeRecord } from '../../api/manager'

const loading = ref(false)
const tasks = ref<Task[]>([])
const selectedTaskId = ref<number | undefined>(undefined)
const records = ref<ProbeRecord[]>([])

const fetchTasks = async () => {
  const res = await listTasks()
  tasks.value = res.tasks || []
}

const fetchHistory = async () => {
  if (!selectedTaskId.value) return
  loading.value = true
  try {
    const res = await getProbeHistory(selectedTaskId.value)
    records.value = res.records || []
  } finally {
    loading.value = false
  }
}

const formatTime = (ts: any) => {
  // Simple check for proto timestamp or string
  if (typeof ts === 'string') return new Date(ts).toLocaleString()
  if (ts && ts.seconds) return new Date(Number(ts.seconds) * 1000).toLocaleString()
  return ts
}

const formatTrace = (details: string) => {
  try {
    return JSON.stringify(JSON.parse(details), null, 2)
  } catch (e) {
    return details
  }
}

onMounted(fetchTasks)
</script>

<style scoped>
.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.filters {
  display: flex;
  gap: 10px;
}
</style>
