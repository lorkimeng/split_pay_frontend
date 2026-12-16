import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import DashboardView from "@/views/DashboardView.vue";
import LoginView from "@/views/auth/LoginView.vue";
import RegisterView from "@/views/auth/RegisterView.vue";
import ProfileView from "@/views/auth/ProfileView.vue";
import GroupsView from "@/views/groups/GroupsView.vue";
import GroupDetailView from "@/views/groups/GroupDetailView.vue";
import ExpensesView from "@/views/expenses/ExpensesView.vue";
import SettlementsView from "@/views/settlements/SettlementsView.vue";
import SummaryReportView from "@/views/reports/SummaryReportView.vue";
import DetailReportView from "@/views/reports/DetailReportView.vue";

const routes = [
    {
        path: "/login",
        name: "login",
        component: LoginView,
        meta: { title: "ចូលប្រើប្រាស់", guestOnly: true },
    },
    {
        path: "/register",
        name: "register",
        component: RegisterView,
        meta: { title: "បង្កើតគណនីថ្មី", guestOnly: true },
    },
    {
        path: "/profile",
        name: "profile",
        component: ProfileView,
        meta: { title: "ព័ត៌មានផ្ទាល់ខ្លួន", requiresAuth: true },
    },
    {
        path: "/",
        name: "dashboard",
        component: DashboardView,
        meta: { title: "ផ្ទាំងគ្រប់គ្រង", requiresAuth: true },
    },
    {
        path: "/groups",
        name: "groups",
        component: GroupsView,
        meta: { title: "ការគ្រប់គ្រងក្រុម", requiresAuth: true },
    },
    {
        path: "/groups/:id",
        name: "group-detail",
        component: GroupDetailView,
        meta: { title: "ព័ត៌មានលម្អិតក្រុម", requiresAuth: true },
    },
    {
        path: "/expenses",
        name: "expenses",
        component: ExpensesView,
        meta: { title: "ការគ្រប់គ្រងចំណាយ", requiresAuth: true },
    },
    {
        path: "/settlements",
        name: "settlements",
        component: SettlementsView,
        meta: { title: "ការទូទាត់", requiresAuth: true },
    },
    {
        path: "/reports/summary",
        name: "report-summary",
        component: SummaryReportView,
        meta: { title: "របាយការណ៍សង្ខេប", requiresAuth: true },
    },
    {
        path: "/reports/details",
        name: "report-details",
        component: DetailReportView,
        meta: { title: "របាយការណ៍លម្អិត", requiresAuth: true },
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

// Navigation Guard
router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore();

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        return next({
            name: "login",
        });
    }

    if (to.meta.requiresAuth && authStore.isAuthenticated && !authStore.user) {
        try {
            await authStore.fetchMe();
        } catch {
            return next({ name: "login" });
        }
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
        return next({ name: "dashboard" });
    }

    next();
});

export default router;
