<script setup>
import { ChevronRight, Crown, UserCheck, Users } from "lucide-vue-next";
import { formatCurrency } from "@/utils/formatters";
import BaseButton from "@/components/common/BaseButton.vue";
import BaseCard from "@/components/common/BaseCard.vue";

defineProps({
    groups: { type: Array, default: () => [] },
});

const emit = defineEmits(["view-all", "select-group"]);
</script>

<template>
    <BaseCard
        title="ក្រុមរបស់ខ្ញុំ (៥ ក្រុមចុងក្រោយ)"
        subtitle="ស្ថានភាពសមតុល្យក្នុងក្រុមនីមួយៗ"
        no-padding
        class="lg:col-span-5"
    >
        <template #action>
            <BaseButton variant="ghost" size="sm" @click="emit('view-all')">
                <span>ទាំងអស់</span>
                <ChevronRight class="h-4 w-4" />
            </BaseButton>
        </template>

        <div v-if="groups.length > 0" class="divide-y divide-slate-100">
            <div
                v-for="group in groups.slice(0, 5)"
                :key="group.id"
                @click="emit('select-group', group.id)"
                class="flex cursor-pointer items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/80"
            >
                <div class="flex min-w-0 items-center gap-3">
                    <div
                        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-bold text-slate-700"
                    >
                        {{ group.name?.charAt(0) || "G" }}
                    </div>
                    <div class="min-w-0">
                        <p
                            class="truncate text-sm font-semibold text-slate-900"
                        >
                            {{ group.name }}
                        </p>
                        <div
                            class="mt-0.5 flex items-center gap-2 text-xs text-slate-500"
                        >
                            <span>{{ group.members_count }} សមាជិក</span>
                            <span>•</span>
                            <span
                                v-if="group.is_creator"
                                class="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600"
                            >
                                <Crown class="h-3 w-3" /> អ្នកបង្កើត
                            </span>
                            <span
                                v-else
                                class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500"
                            >
                                <UserCheck class="h-3 w-3" /> សមាជិក
                            </span>
                        </div>
                    </div>
                </div>

                <div class="flex shrink-0 items-center gap-2">
                    <div class="text-right">
                        <template v-if="group.my_balance > 0">
                            <span
                                class="block text-[11px] font-medium text-emerald-600"
                            >
                                គេជំពាក់
                            </span>
                            <span
                                class="text-xs font-bold text-emerald-600 tabular-nums sm:text-sm"
                            >
                                +{{ formatCurrency(group.my_balance) }}
                            </span>
                        </template>
                        <template v-else-if="group.my_balance < 0">
                            <span
                                class="block text-[11px] font-medium text-rose-600"
                            >
                                ជំពាក់គេ
                            </span>
                            <span
                                class="text-xs font-bold text-rose-600 tabular-nums sm:text-sm"
                            >
                                -{{
                                    formatCurrency(Math.abs(group.my_balance))
                                }}
                            </span>
                        </template>
                        <template v-else>
                            <span
                                class="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500"
                            >
                                ទូទាត់រួច
                            </span>
                        </template>
                    </div>
                    <ChevronRight class="h-4 w-4 text-slate-300" />
                </div>
            </div>
        </div>

        <div
            v-else
            class="flex flex-col items-center justify-center py-12 text-center"
        >
            <div
                class="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400"
            >
                <Users class="h-5 w-5" />
            </div>
            <p class="mt-2.5 text-xs font-semibold text-slate-600">
                អ្នកមិនទាន់មានក្រុមណាមួយនៅឡើយទេ
            </p>
        </div>
    </BaseCard>
</template>
