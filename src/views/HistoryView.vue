<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input v-model="listQuery.taskId" placeholder="任务ID" style="width: 150px;" class="filter-item" />
      <el-select v-model="listQuery.status" placeholder="结果" clearable style="width: 120px" class="filter-item">
        <el-option label="全部" :value="-1" />
        <el-option label="成功" :value="1" />
        <el-option label="失败" :value="0" />
      </el-select>
      <el-date-picker
        v-model="dateRange"
        type="datetimerange"
        range-separator="To"
        start-placeholder="Start date"
        end-placeholder="End date"
        class="filter-item"
        style="width: 380px"
      />
      <el-button class="filter-item" type="primary" :icon="Search" @click="handleFilter">查询</el-button>
    </div>

    <el-table :data="list" v-loading="listLoading" border style="width: 100%">
      <el-table-column type="expand">
        <template #default="{ row }">
          <div class="expand-container">
            <p><strong>Trace Details:</strong></p>
            <pre>{{ formatTrace(row.traceDetails) }}</pre>
            <div v-if="row.errorMsg" class="error-msg">
              <strong>Error:</strong> {{ row.errorMsg }}
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="时间" width="180">
        <template #default="{ row }">
          {{ formatTime(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column prop="taskName" label="任务名称" min-width="150" />
      <el-table-column prop="statusCode" label="状态码" width="100">
        <template #default="{ row }">
          <el-tag :type="row.statusCode >= 200 && row.statusCode < 300 ? 'success' : 'danger'">{{ row.statusCode }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="latencyMs" label="耗时(ms)" width="100">
        <template #default="{ row }">
          {{ row.latencyMs }} ms
        </template>
      </el-table-column>
      <el-table-column label="结果" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.isSuccess ? 'success' : 'danger'">{{ row.isSuccess ? 'Success' : 'Fail' }}</el-tag>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="listQuery.page"
      v-model:page-size="listQuery.pageSize"
      :total="total"
      layout="total, sizes, prev, pager, next"
      @size-change="fetchData"
      @current-change="fetchData"
      style="margin-top: 20px"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { getProbeHistory, type ProbeHistoryRecord } from '../api/manager'

const list = ref<ProbeHistoryRecord[]>([])
const total = ref(0)
const listLoading = ref(true)
const dateRange = ref<[Date, Date]>()

const listQuery = reactive({
  page: 1,
  pageSize: 20,
  taskId: undefined,
  status: -1
})

const fetchData = async () => {
  listLoading.value = true
  try {
    const params: any = { ...listQuery }
    if (dateRange.value) {
      params.startTime = dateRange.value[0].toISOString()
      params.endTime = dateRange.value[1].toISOString()
    }
    const { data } = await getProbeHistory(params)
    list.value = data.records || []
    total.value = parseInt(data.total || '0')
  } finally {
    listLoading.value = false
  }
}

const handleFilter = () => {
  listQuery.page = 1
  fetchData()
}

const formatTime = (isoStr: string) => {
  if (!isoStr) return ''
  // Simple format, can use dayjs
  return new Date(isoStr).toLocaleString()
}

const formatTrace = (jsonStr: string) => {
  try {
    return JSON.stringify(JSON.parse(jsonStr), null, 2)
  } catch (e) {
    return jsonStr
  }
}

onMounted(() => {
  fetchData()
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
.expand-container {
  padding: 10px 20px;
  background-color: #fafafa;
}
.error-msg {
  color: red;
  margin-top: 10px;
}
</style>
