<script setup>
import { Loader2 } from "lucide-vue-next";

defineProps({
    text: {
        type: String,
        default: "កំពុងទាញយកទិន្នន័យ...",
    },
    subText: {
        type: String,
        default: "សូមរង់ចាំមួយភ្លែត...",
    },
    // 'fullscreen' (ពេញអេក្រង់) | 'card' (ប្រអប់កណ្តាល) | 'overlay' (បាំងលើតំបន់) | 'inline'
    variant: {
        type: String,
        default: "card",
    },
    size: {
        type: String,
        default: "md", // 'sm' | 'md' | 'lg'
    },
});

const iconSizes = {
    sm: "h-5 w-5",
    md: "h-8 w-8",
    lg: "h-11 w-11",
};
</script>

<template>
    <!-- ១. ទម្រង់ Full-Screen Hold Page (បាំងពេញអេក្រង់ទាំងមូល មិនឱ្យចុចអ្វីបាន) -->
    <Teleport to="body" v-if="variant === 'fullscreen'">
        <div
            class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/35 px-4 backdrop-blur-xs transition-opacity"
            role="status"
            aria-live="polite"
        >
            <div
                class="flex w-full max-w-xs flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-6 py-7 text-center shadow-xl"
            >
                <div
                    class="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"
                >
                    <Loader2 :class="[iconSizes[size], 'animate-spin']" />
                </div>
                <p v-if="text" class="mt-4 text-sm font-bold text-slate-900">
                    {{ text }}
                </p>
                <p v-if="subText" class="mt-1 text-xs text-slate-500">
                    {{ subText }}
                </p>
            </div>
        </div>
    </Teleport>

    <!-- ២. ទម្រង់ Overlay (បាំងពីលើផ្នែកទិន្នន័យចាស់) -->
    <div
        v-else-if="variant === 'overlay'"
        class="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-white/75 backdrop-blur-[1px] transition-opacity"
    >
        <Loader2 :class="[iconSizes[size], 'animate-spin text-emerald-600']" />
        <p
            v-if="text"
            class="mt-2.5 text-xs font-semibold text-slate-600 sm:text-sm"
        >
            {{ text }}
        </p>
    </div>

    <!-- ៣. ទម្រង់ Inline (សម្រាប់ក្នុង Modal ឬផ្នែកតូចៗ) -->
    <div
        v-else-if="variant === 'inline'"
        class="flex items-center justify-center gap-2.5 py-6 text-slate-500"
    >
        <Loader2 :class="[iconSizes[size], 'animate-spin text-emerald-600']" />
        <span v-if="text" class="text-xs font-medium sm:text-sm">{{
            text
        }}</span>
    </div>

    <!-- ៤. ទម្រង់ Card (លំនាំដើម) -->
    <div
        v-else
        class="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white py-16 text-slate-500 shadow-2xs"
    >
        <Loader2 :class="[iconSizes[size], 'animate-spin text-emerald-600']" />
        <p v-if="text" class="mt-3 text-sm font-medium text-slate-600">
            {{ text }}
        </p>
    </div>
</template>
