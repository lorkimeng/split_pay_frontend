<script setup>
import { FileSpreadsheet, Printer } from 'lucide-vue-next';
import BaseButton from '@/components/common/BaseButton.vue';

defineProps({
    disabled: { type: Boolean, default: false },
});

const emit = defineEmits(['export-pdf', 'print']);
</script>

<template>
    <div class="flex flex-wrap items-center justify-end gap-3 border-b border-slate-200 pb-3 print:hidden">
        <div class="flex items-center gap-2">
            <BaseButton variant="outline" size="md" :icon="FileSpreadsheet" :disabled="disabled" @click="emit('export-pdf')"> ទាញយក PDF </BaseButton>
            <!-- <BaseButton variant="primary" size="md" :icon="Printer" :disabled="disabled" @click="emit('print')"> បោះពុម្ពតារាង </BaseButton> -->
        </div>
    </div>
</template>
