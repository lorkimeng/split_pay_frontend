<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { formatCurrency } from '@/utils/formatters';
import { showAlert } from '@/utils/alert';
import { useSettlements } from '@/composables/useSettlements';
import SettlementFilterBar from '@/components/settlements/SettlementFilterBar.vue';
import SettlementListCard from '@/components/settlements/SettlementListCard.vue';
import SettlementSkeleton from '@/components/settlements/SettlementSkeleton.vue';

const authStore = useAuthStore();

const currentUser = computed(() => {
    const u = authStore.user || {};
    return {
        id: String(u._id?.$oid || u._id || u.id || ''),
        username: u.username || u.name || 'ខ្ញុំ',
    };
});

const { loading, submitting, settlingId, error, stats, activeTab, searchQuery, pagination, filteredSettlements, fetchSettlements, markAsPaid } =
    useSettlements(currentUser);

const initialLoading = ref(true);
const isFetching = computed(() => initialLoading.value || loading.value);

// (Mark as Paid) with SweetAlert2
const handleMarkAsPaid = async (item) => {
    const isOwedToMe = item.direction === 'owed_to_me';
    const actionDescription = isOwedToMe
        ? `បញ្ជាក់ថា ${item.from_user.username} បានសងប្រាក់ចំនួន ${formatCurrency(item.amount, item.currency)} មកឱ្យអ្នករួចរាល់ហើយ?`
        : `បញ្ជាក់ថាអ្នកបានសងប្រាក់ចំនួន ${formatCurrency(item.amount, item.currency)} ទៅឱ្យ ${item.to_user.username} រួចរាល់ហើយ?`;

    const confirmed = await showAlert.confirm({
        title: 'បញ្ជាក់ការទូទាត់សង',
        text: actionDescription,
        confirmText: 'ទូទាត់ឥឡូវនេះ',
    });

    if (confirmed) {
        await markAsPaid(item);
    }
};

const handlePageChange = async (newPage) => {
    await fetchSettlements({ page: newPage });
};

onMounted(async () => {
    initialLoading.value = true;
    try {
        await fetchSettlements({ page: 1 });
    } finally {
        initialLoading.value = false;
    }
});
</script>

<template>
    <div class="space-y-6">
        <!-- Error Alert -->
        <div v-if="error" class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {{ error }}
        </div>

        <!-- Skeleton Loading -->
        <SettlementSkeleton v-if="isFetching" />

        <template v-else>
            <!-- Filter Tabs and Search -->
            <SettlementFilterBar v-model:active-tab="activeTab" v-model:search-query="searchQuery" :stats="stats" :submitting="submitting" />

            <!-- Table rows of settlements -->
            <SettlementListCard
                :items="filteredSettlements"
                :active-tab="activeTab"
                :current-user="currentUser"
                :pagination="pagination"
                :submitting="submitting"
                :settling-id="settlingId"
                @settle="handleMarkAsPaid"
                @page-change="handlePageChange"
            />
        </template>
    </div>
</template>
