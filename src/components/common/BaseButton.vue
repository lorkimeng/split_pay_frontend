<script setup>
import { computed } from "vue";
import { Loader2 } from "lucide-vue-next";

const props = defineProps({
    variant: {
        type: String,
        default: "primary", // 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost'
    },
    size: {
        type: String,
        default: "md", // 'sm' | 'md' | 'lg'
    },
    type: {
        type: String,
        default: "button", // 'button' | 'submit' | 'reset'
    },
    icon: {
        type: [Object, Function],
        default: null,
    },
    loading: {
        type: Boolean,
        default: false,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    block: {
        type: Boolean,
        default: false,
    },
});

const variantClasses = computed(() => {
    switch (props.variant) {
        case "secondary":
            return "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs";
        case "outline":
            return "border border-emerald-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-100/70";
        case "danger":
            return "bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-600/20";
        case "ghost":
            return "text-slate-600 hover:bg-slate-100 hover:text-slate-900";
        case "primary":
        default:
            return "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20";
    }
});

const sizeClasses = computed(() => {
    switch (props.size) {
        case "sm":
            return "px-3 py-1.5 text-xs rounded-lg gap-1.5";
        case "lg":
            return "px-5 py-3 text-sm rounded-lg gap-2";
        case "md":
        default:
            return "px-4 py-2 text-xs sm:text-sm rounded-lg gap-2";
    }
});
</script>

<template>
    <button
        :type="type"
        :disabled="disabled || loading"
        :class="[
            'inline-flex items-center justify-center transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer',
            variantClasses,
            sizeClasses,
            block ? 'w-full' : '',
        ]"
    >
        <Loader2 v-if="loading" class="h-4 w-4 shrink-0 animate-spin" />
        <component :is="icon" v-else-if="icon" class="h-4 w-4 shrink-0" />
        <slot />
    </button>
</template>
