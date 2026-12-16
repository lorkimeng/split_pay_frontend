<script setup>
const currentYear = new Date().getFullYear();
</script>

<template>
    <footer
        class="mt-auto border-t border-slate-200/70 bg-white px-4 py-4 pb-20 text-center text-xs text-slate-400 sm:px-6 lg:pb-4 lg:text-left"
    >
        <div
            class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row"
        >
            <p>
                © {{ currentYear }} SplitPay — ប្រព័ន្ធគ្រប់គ្រងចំណាយ
                និងទូទាត់ប្រាក់រួមគ្នា
            </p>
            <p class="text-[11px] text-slate-400">
                រចនាឡើងសម្រាប់ភាពងាយស្រួល និងតម្លាភាពហិរញ្ញវត្ថុ
            </p>
        </div>
    </footer>
</template>
