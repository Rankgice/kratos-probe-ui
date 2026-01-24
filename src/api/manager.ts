import axios from 'axios'

const apiClient = axios.create({
    baseURL: '/', // Proxy will handle /manager requests
    timeout: 10000,
})

// Types
export interface Task {
    id?: string
    name: string
    url: string
    method: string
    cronSpec: string
    keywordCheck?: string
    timeoutSec: number
    status?: number
    createdAt?: string
}

export interface ProbeHistoryRecord {
    id: string
    taskId: string
    taskName: string
    statusCode: number
    latencyMs: string
    errorMsg: string
    isSuccess: number
    traceDetails: string
    createdAt: string
}

export interface AlertRule {
    id?: string
    taskId: string
    conditionType: string
    threshold: number
    channelType: string
    channelConfig: string
    isEnabled?: number
}

// API Methods

// Tasks
export const listTasks = (params: { page?: number; pageSize?: number; name?: string; status?: number }) => {
    return apiClient.get('/manager/v1/tasks', { params })
}

export const createTask = (data: Task) => {
    return apiClient.post('/manager/v1/tasks', data)
}

export const updateTask = (id: string, data: Task) => {
    return apiClient.put(`/manager/v1/tasks/${id}`, data)
}

export const deleteTask = (id: string) => {
    return apiClient.delete(`/manager/v1/tasks/${id}`)
}

// History
export const getProbeHistory = (params: {
    taskId?: string
    status?: number
    page?: number
    pageSize?: number
    startTime?: string
    endTime?: string
}) => {
    return apiClient.get('/manager/v1/history', { params })
}

// Alert Rules
export const createAlertRule = (data: AlertRule) => {
    return apiClient.post('/manager/v1/alert-rules', data)
}

export const updateAlertRule = (id: string, data: AlertRule) => {
    return apiClient.put(`/manager/v1/alert-rules/${id}`, data)
}

export const deleteAlertRule = (id: string) => {
    return apiClient.delete(`/manager/v1/alert-rules/${id}`)
}

export const listAlertRules = (taskId: string) => {
    return apiClient.get('/manager/v1/alert-rules', { params: { taskId } })
}
