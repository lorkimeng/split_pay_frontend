<script setup>
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import { useDashboard } from "@/composables/useDashboard";
import DashboardWelcomeBanner from "@/components/dashboard/DashboardWelcomeBanner.vue";
import DashboardStatCards from "@/components/dashboard/DashboardStatCards.vue";
import DashboardRecentExpenses from "@/components/dashboard/DashboardRecentExpenses.vue";
import DashboardTopGroups from "@/components/dashboard/DashboardTopGroups.vue";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton.vue";

const router = useRouter();
const authStore = useAuthStore();

const displayUser = computed(() => {
    const name =
        authStore.user?.full_name || authStore.user?.username || "username";
    return name.toUpperCase();
});

const {
    loading,
    error,
    currentMonthLabel,
    stats,
    recentExpenses,
    topGroups,
    fetchDashboard,
} = useDashboard();

onMounted(() => {
    fetchDashboard();
});
</script>

<template>
    <div class="space-y-6">
        <!-- Welcome Banner -->
        <DashboardWelcomeBanner
            :display-user="displayUser"
            :month-label="currentMonthLabel"
            @create-group="router.push('/groups')"
            @create-expense="router.push('/expenses')"
        />

        <!-- Error Alert -->
        <div
            v-if="error"
            class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
            {{ error }}
        </div>

        <!-- Skeleton Loading -->
        <DashboardSkeleton v-if="loading" />

        <template v-else>
            <!-- Dashboard Stat Cards -->
            <DashboardStatCards
                :stats="stats"
                :month-label="currentMonthLabel"
            />

            <!-- Recent Expenses and Top Groups -->
            <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <DashboardRecentExpenses
                    :expenses="recentExpenses"
                    @view-all="router.push('/expenses')"
                />

                <DashboardTopGroups
                    :groups="topGroups"
                    @view-all="router.push('/groups')"
                    @select-group="(id) => router.push(`/groups/${id}`)"
                />
            </div>
        </template>
    </div>
</template>
