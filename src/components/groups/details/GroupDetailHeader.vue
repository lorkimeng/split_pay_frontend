<script setup>
import {
    ArrowLeft,
    Crown,
    UserCheck,
    Users,
    Calendar,
    Pencil,
    Trash2,
} from "lucide-vue-next";
import { formatShortDate } from "@/utils/formatters";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseButton from "@/components/common/BaseButton.vue";

defineProps({
    group: { type: Object, required: true },
    canManage: { type: Boolean, default: false },
    isCreator: { type: Boolean, default: false },
});

const emit = defineEmits(["back", "edit", "delete"]);
</script>

<template>
    <BaseCard>
        <div
            class="flex flex-col justify-between gap-4 lg:flex-row lg:items-start"
        >
            <!-- Left side: Back button + group info -->
            <div class="flex items-start gap-3.5">
                <button
                    type="button"
                    title="ត្រឡប់ទៅបញ្ជីក្រុម"
                    @click="emit('back')"
                    class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                >
                    <ArrowLeft class="h-4 w-4" />
                </button>

                <div
                    class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-bold text-emerald-700"
                >
                    {{ group.name?.charAt(0)?.toUpperCase() || "G" }}
                </div>

                <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                        <h1 class="text-lg font-bold text-slate-900">
                            {{ group.name }}
                        </h1>

                        <span
                            v-if="group.is_creator"
                            class="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700"
                        >
                            <Crown class="h-3 w-3" /> អ្នកបង្កើត
                        </span>
                        <span
                            v-else-if="group.is_admin"
                            class="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700"
                        >
                            <UserCheck class="h-3 w-3" /> Admin
                        </span>
                        <span
                            v-else
                            class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                            <UserCheck class="h-3 w-3" /> សមាជិក
                        </span>
                    </div>

                    <p class="mt-1 text-xs text-slate-500">
                        {{
                            group.description ||
                            "មិនមានការពិពណ៌នាសម្រាប់ក្រុមនេះទេ។"
                        }}
                    </p>

                    <div
                        class="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500"
                    >
                        <span>
                            បង្កើតដោយ៖
                            <strong class="font-semibold text-slate-700">
                                @{{ group.creator?.username || "Unknown" }}
                            </strong>
                        </span>
                        <span class="inline-flex items-center gap-1">
                            <Users class="h-3.5 w-3.5 text-slate-400" />
                            {{ group.members_count || 0 }} សមាជិក
                        </span>
                        <span class="inline-flex items-center gap-1">
                            <Calendar class="h-3.5 w-3.5 text-slate-400" />
                            {{ formatShortDate(group.created_at) }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Right side: Edit & Delete buttons -->
            <div
                v-if="canManage || isCreator"
                class="flex shrink-0 items-center gap-2 self-end lg:self-start"
            >
                <BaseButton
                    v-if="canManage"
                    variant="secondary"
                    size="sm"
                    :icon="Pencil"
                    @click="emit('edit')"
                >
                    កែប្រែក្រុម
                </BaseButton>

                <BaseButton
                    v-if="isCreator"
                    variant="danger"
                    size="sm"
                    :icon="Trash2"
                    @click="emit('delete')"
                >
                    លុបក្រុម
                </BaseButton>
            </div>
        </div>
    </BaseCard>
</template>
