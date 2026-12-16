<script setup>
import { Users, PlusCircle } from "lucide-vue-next";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseButton from "@/components/common/BaseButton.vue";

defineProps({
    displayUser: { type: String, required: true },
    monthLabel: { type: String, default: "" },
});

const emit = defineEmits(["create-group", "create-expense"]);
</script>

<template>
    <BaseCard>
        <div
            class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
            <div>
                <h2 class="text-lg font-bold text-slate-900 sm:text-xl">
                    សួស្តី, {{ displayUser }}! 👋
                </h2>
                <p class="mt-1 text-xs text-slate-500 sm:text-sm">
                    នេះជាទិដ្ឋភាពសង្ខេបនៃក្រុម ការចំណាយ និងសមតុល្យបំណុលរបស់អ្នក
                    <span
                        v-if="monthLabel"
                        class="font-semibold text-emerald-700"
                    >
                        ({{ monthLabel }})
                    </span>
                </p>
            </div>
            <div class="flex items-center gap-2.5">
                <BaseButton
                    variant="secondary"
                    :icon="Users"
                    @click="emit('create-group')"
                >
                    បង្កើតក្រុមថ្មី
                </BaseButton>
                <BaseButton
                    variant="primary"
                    :icon="PlusCircle"
                    @click="emit('create-expense')"
                >
                    កត់ត្រាចំណាយ
                </BaseButton>
            </div>
        </div>
    </BaseCard>
</template>
