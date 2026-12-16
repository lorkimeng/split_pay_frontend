<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import MainLayout from "@/components/layout/MainLayout.vue";

const route = useRoute();

// ពិនិត្យមើលថាតើទំព័របច្ចុប្បន្នជាទំព័រ Login / Register ឬអត់
const isGuestPage = computed(() => {
    return (
        route.meta?.guestOnly === true ||
        route.path === "/login" ||
        route.path === "/register"
    );
});
</script>

<template>
    <!-- បង្ហាញពេញអេក្រង់ដោយគ្មាន Sidebar/Header សម្រាប់ Login & Register -->
    <router-view v-if="isGuestPage" />

    <!-- បង្ហាញជាមួយ MainLayout សម្រាប់ទំព័រខាងក្នុងផ្សេងទៀត -->
    <MainLayout v-else>
        <router-view />
    </MainLayout>
</template>
