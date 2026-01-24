import { createRouter, createWebHashHistory } from 'vue-router'
import MainLayout from '../layout/MainLayout.vue'

const routes = [
    {
        path: '/',
        component: MainLayout,
        redirect: '/tasks',
        children: [
            {
                path: 'tasks',
                component: () => import('../views/TaskView.vue'),
                name: 'Tasks',
                meta: { title: '任务管理' }
            },
            {
                path: 'history',
                component: () => import('../views/HistoryView.vue'),
                name: 'History',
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
