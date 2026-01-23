import { createRouter, createWebHashHistory } from 'vue-router'
import MainLayout from '../layout/MainLayout.vue'
import TaskList from '../views/task/TaskList.vue'
import HistoryList from '../views/history/HistoryList.vue'

const routes = [
    {
        path: '/',
        component: MainLayout,
        redirect: '/tasks',
        children: [
            {
                path: 'tasks',
                name: 'TaskList',
                component: TaskList,
                meta: { title: '任务管理' }
            },
            {
                path: 'history',
                name: 'HistoryList',
                component: HistoryList,
                meta: { title: '探测历史' }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router
