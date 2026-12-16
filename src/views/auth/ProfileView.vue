<script setup>
import { onMounted } from "vue";
import { useProfile } from "@/composables/useProfile";
import ProfileSummaryCard from "@/components/profile/ProfileSummaryCard.vue";
import ProfileInfoFormCard from "@/components/profile/ProfileInfoFormCard.vue";
import ProfilePasswordFormCard from "@/components/profile/ProfilePasswordFormCard.vue";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton.vue";

const {
    loading,
    isSavingProfile,
    isSavingPassword,
    userProfile,
    profileForm,
    passwordForm,
    fetchProfile,
    handleUpdateProfile,
    handleChangePassword,
} = useProfile();

onMounted(() => {
    fetchProfile();
});
</script>

<template>
    <div class="space-y-6">
        <!-- Skeleton Loading -->
        <ProfileSkeleton v-if="loading" />

        <div v-else class="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <!-- Left side: Profile Summary Card (4 Columns) -->
            <div class="space-y-6 lg:col-span-4">
                <ProfileSummaryCard :user-profile="userProfile" />
            </div>

            <!-- Right side: Profile Info & Password Forms (8 Columns) -->
            <div class="space-y-6 lg:col-span-8">
                <ProfileInfoFormCard
                    :form="profileForm"
                    :loading="isSavingProfile"
                    @submit="handleUpdateProfile"
                />

                <ProfilePasswordFormCard
                    :form="passwordForm"
                    :loading="isSavingPassword"
                    @submit="handleChangePassword"
                />
            </div>
        </div>
    </div>
</template>
