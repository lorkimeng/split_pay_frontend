<script setup>
import { computed } from "vue";

const props = defineProps({
    label: {
        type: String,
        required: true,
    },
    value: {
        type: [String, Number],
        required: true,
    },
    unit: {
        type: String,
        default: "",
    },
    icon: {
        type: [Object, Function],
        required: true,
    },
    tone: {
        type: String,
        default: "slate", // 'slate' | 'indigo' | 'amber' | 'emerald' | 'rose'
    },
});

const styles = computed(() => {
    switch (props.tone) {
        case "indigo":
            return {
                border: "border-slate-200/80",
                iconBox: "bg-indigo-50 text-indigo-600",
                valueText: "text-slate-900",
            };
        case "amber":
            return {
                border: "border-slate-200/80",
                iconBox: "bg-amber-50 text-amber-600",
                valueText: "text-slate-900",
            };
        case "emerald":
            return {
                border: "border-emerald-100",
                iconBox: "bg-emerald-50 text-emerald-600",
                valueText: "text-emerald-600",
            };
        case "rose":
            return {
                border: "border-rose-100",
                iconBox: "bg-rose-50 text-rose-600",
                valueText: "text-rose-600",
            };
        default:
            return {
                border: "border-slate-200/80",
                iconBox: "bg-slate-100 text-slate-600",
                valueText: "text-slate-900",
            };
    }
});
</script>

<template>
    <div
        :class="[
            'rounded-2xl border bg-white p-5 shadow-2xs transition-shadow hover:shadow-md',
            styles.border,
        ]"
    >
        <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-slate-500 sm:text-sm">{{
                label
            }}</span>
            <div
                :class="[
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    styles.iconBox,
                ]"
            >
                <component :is="icon" class="h-5 w-5" />
            </div>
        </div>

        <p :class="['mt-3 text-2xl font-bold tabular-nums', styles.valueText]">
            {{ value }}
            <span v-if="unit" class="text-sm font-medium text-slate-500">{{
                unit
            }}</span>
        </p>

        <div v-if="$slots.footer" class="mt-1.5 text-xs text-slate-500">
            <slot name="footer" />
        </div>
    </div>
</template>
