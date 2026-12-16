<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import AppSidebar from "./AppSidebar.vue";
import AppHeader from "./AppHeader.vue";
import AppBottomNav from "./AppBottomNav.vue";
import AppFooter from "./AppFooter.vue";
import { showAlert } from "@/utils/alert";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const isSidebarOpen = ref(false);

const currentUsername = computed(() => {
    return authStore.user?.username || "អ្នកប្រើប្រាស់";
});

const pageTitle = computed(() => route.meta?.title || "ផ្ទាំងគ្រប់គ្រង");

const handleLogout = async () => {
    const confirmed = await showAlert.confirm({
        title: "ចាកចេញពីប្រព័ន្ធ?",
        text: "តើអ្នកពិតជាចង់ចាកចេញពីគណនី SplitPay មែនទេ?",
        confirmText: "ចាកចេញ",
        isDanger: true,
    });

    if (confirmed) {
        await authStore.logout();
        showAlert.toastSuccess("បានចាកចេញពីប្រព័ន្ធរួចរាល់!");
        router.push("/login");
    }
};

const handleQuickAdd = () => {
    router.push("/expenses");
};
</script>

<template>
    <div
        class="flex h-screen overflow-hidden bg-slate-50 print:h-auto print:overflow-visible"
    >
        <!-- Left Sidebar (Fixed) -->
        <AppSidebar
            :is-open="isSidebarOpen"
            @close="isSidebarOpen = false"
            @logout="handleLogout"
        />

        <!-- Right Content Wrapper -->
        <div
            class="flex min-w-0 flex-1 flex-col overflow-hidden print:overflow-visible"
        >
            <!-- Top Header (Fixed) -->
            <AppHeader
                class="shrink-0 print:hidden"
                :title="pageTitle"
                :username="currentUsername"
                @toggle-sidebar="isSidebarOpen = !isSidebarOpen"
                @quick-add="handleQuickAdd"
            />

            <!-- Main Page Content (Scrollable Area) -->
            <main
                class="flex-1 overflow-y-auto p-2 pb-20 sm:p-4 lg:p-6 print:overflow-visible print:p-0"
            >
                <div class="mx-auto w-full max-w-7xl">
                    <slot />
                </div>
            </main>

            <!-- Desktop Footer (Fixed at bottom) -->
            <AppFooter class="hidden shrink-0 lg:block print:hidden" />
        </div>

        <!-- Mobile Bottom Bar (Fixed at bottom on mobile) -->
        <AppBottomNav class="print:hidden" />
    </div>
</template>
