import request from './request'

export interface Task {
    id: number
    name: string
    url: string
    method: string
    cron_spec: string
    keyword_check: string
    timeout_sec: number
    status: number
}

export interface ProbeRecord {
    id: number
    status_code: number
    latency_ms: number
    error_msg: string
    created_at: string
    trace_details?: string
}

export function listTasks() {
    return request({
        url: '/manager/v1/tasks',
        method: 'get'
    })
}

export function createTask(data: any) {
    return request({
        url: '/manager/v1/tasks',
        method: 'post',
        data
    })
}

export function deleteTask(id: number) {
    return request({
        url: `/manager/v1/tasks/${id}`,
        method: 'delete'
    })
}

export function getProbeHistory(taskId: number) {
    return request({
        url: '/manager/v1/history',
        method: 'get',
        params: { task_id: taskId }
    })
}
