<script setup>
defineProps({
    title: {
        type: String,
        default: "",
    },
    subtitle: {
        type: String,
        default: "",
    },
    noPadding: {
        type: Boolean,
        default: false, // ដាក់ true នៅពេលខាងក្នុងជា List ដែលមានបន្ទាត់ divide-y ពេញទទឹង
    },
});
</script>

<template>
    <div
        class="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs"
    >
        <!-- Optional Header -->
        <div
            v-if="title || $slots.header || $slots.action"
            class="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4"
        >
            <slot name="header">
                <div class="min-w-0">
                    <h3 class="truncate text-base font-bold text-slate-900">
                        {{ title }}
                    </h3>
                    <p
                        v-if="subtitle"
                        class="mt-0.5 truncate text-xs text-slate-500"
                    >
                        {{ subtitle }}
                    </p>
                </div>
            </slot>

            <div v-if="$slots.action" class="shrink-0">
                <slot name="action" />
            </div>
        </div>

        <!-- Card Body -->
        <div :class="noPadding ? '' : 'p-5'">
            <slot />
        </div>
    </div>
</template>
