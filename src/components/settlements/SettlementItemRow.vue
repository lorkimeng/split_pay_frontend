<script setup>
import {
    ArrowDownLeft,
    ArrowUpRight,
    CheckCircle2,
    Users,
    User,
    Calendar,
    ArrowRight,
} from "lucide-vue-next";
import { formatCurrency, formatShortDate } from "@/utils/formatters";
import BaseButton from "@/components/common/BaseButton.vue";

defineProps({
    item: { type: Object, required: true },
    currentUser: { type: Object, required: true },
    submitting: { type: Boolean, default: false },
    settlingId: { type: String, default: null },
});

const emit = defineEmits(["settle"]);
</script>

<template>
    <div
        class="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 md:flex-row md:items-center"
    >
        <!-- Left: Payer -> Receiver & Details -->
        <div class="flex min-w-0 items-start gap-3.5 sm:items-center">
            <div
                :class="[
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    item.status === 'paid'
                        ? 'bg-slate-100 text-slate-500'
                        : item.direction === 'owed_to_me'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-rose-50 text-rose-600',
                ]"
            >
                <CheckCircle2 v-if="item.status === 'paid'" class="h-5 w-5" />
                <ArrowDownLeft
                    v-else-if="item.direction === 'owed_to_me'"
                    class="h-5 w-5"
                />
                <ArrowUpRight v-else class="h-5 w-5" />
            </div>

            <div class="min-w-0">
                <!-- Payer -> Receiver -->
                <div
                    class="flex flex-wrap items-center gap-1.5 text-sm font-bold"
                >
                    <span
                        :class="
                            item.from_user.id === currentUser.id
                                ? 'text-rose-600'
                                : 'text-slate-900'
                        "
                    >
                        {{
                            item.from_user.id === currentUser.id
                                ? `ខ្ញុំ (${currentUser.username})`
                                : item.from_user.username
                        }}
                    </span>

                    <span
                        class="inline-flex items-center gap-1 text-xs font-normal text-slate-400"
                    >
                        ត្រូវទូទាត់ទៅ <ArrowRight class="h-3.5 w-3.5" />
                    </span>

                    <span
                        :class="
                            item.to_user.id === currentUser.id
                                ? 'text-emerald-600'
                                : 'text-slate-900'
                        "
                    >
                        {{
                            item.to_user.id === currentUser.id
                                ? `ខ្ញុំ (${currentUser.username})`
                                : item.to_user.username
                        }}
                    </span>
                </div>

                <!-- Description & Source -->
                <div
                    class="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500"
                >
                    <span
                        :class="[
                            'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold',
                            item.scope === 'group'
                                ? 'bg-sky-50 text-sky-700'
                                : 'bg-amber-50 text-amber-700',
                        ]"
                    >
                        <Users v-if="item.scope === 'group'" class="h-3 w-3" />
                        <User v-else class="h-3 w-3" />
                        {{ item.context_name }}
                    </span>

                    <span v-if="item.note">{{ item.note }}</span>
                    <span>•</span>
                    <span class="inline-flex items-center gap-1">
                        <Calendar class="h-3 w-3" />
                        {{
                            item.status === "paid"
                                ? `បានសងថ្ងៃ ${formatShortDate(item.paid_at)}`
                                : formatShortDate(item.created_at)
                        }}
                    </span>
                </div>
            </div>
        </div>

        <!-- Right: Amount & Action Button -->
        <div
            class="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 md:justify-end md:border-0 md:pt-0"
        >
            <div class="text-left md:text-right">
                <span
                    :class="[
                        'block text-[11px] font-semibold',
                        item.status === 'paid'
                            ? 'text-slate-400'
                            : item.direction === 'owed_to_me'
                              ? 'text-emerald-600'
                              : 'text-rose-600',
                    ]"
                >
                    {{
                        item.direction === "owed_to_me"
                            ? "ប្រាក់ត្រូវទទួល"
                            : "ប្រាក់ត្រូវសង"
                    }}
                </span>
                <span
                    :class="[
                        'text-base font-bold tabular-nums',
                        item.status === 'paid'
                            ? 'text-slate-500 line-through'
                            : item.direction === 'owed_to_me'
                              ? 'text-emerald-600'
                              : 'text-rose-600',
                    ]"
                >
                    {{ formatCurrency(item.amount, item.currency) }}
                </span>
            </div>

            <!-- Button for settling (Mark as paid) -->
            <div class="shrink-0">
                <BaseButton
                    v-if="item.status === 'pending'"
                    size="sm"
                    variant="primary"
                    :icon="CheckCircle2"
                    :loading="settlingId === item.id"
                    :disabled="submitting"
                    @click="emit('settle', item)"
                >
                    {{
                        settlingId === item.id
                            ? "កំពុងរក្សាទុក..."
                            : "ទូទាត់ឥឡូវ"
                    }}
                </BaseButton>

                <span
                    v-else
                    class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                >
                    <CheckCircle2 class="h-4 w-4" />
                    <span>បានទូទាត់រួច</span>
                </span>
            </div>
        </div>
    </div>
</template>
