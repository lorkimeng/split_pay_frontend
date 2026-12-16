<template>
    <div class="animate-pulse space-y-6">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div
                v-for="n in 4"
                :key="n"
                class="h-28 rounded-xl bg-slate-200/70"
            ></div>
        </div>
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div class="h-96 rounded-xl bg-slate-200/70 lg:col-span-7"></div>
            <div class="h-96 rounded-xl bg-slate-200/70 lg:col-span-5"></div>
        </div>
    </div>
</template>
