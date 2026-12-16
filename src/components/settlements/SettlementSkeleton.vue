<template>
    <div class="animate-pulse space-y-6">
        <div class="h-16 rounded-xl bg-slate-200/70"></div>
        <div class="space-y-3 rounded-xl border border-slate-100 bg-white p-5">
            <div class="h-6 w-48 rounded bg-slate-200/70"></div>
            <div
                v-for="n in 4"
                :key="n"
                class="h-16 rounded-lg bg-slate-100"
            ></div>
        </div>
    </div>
</template>
