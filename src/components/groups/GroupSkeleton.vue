<template>
    <div
        class="grid animate-pulse grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
        <div
            v-for="n in 6"
            :key="n"
            class="h-48 rounded-2xl bg-slate-200/70"
        ></div>
    </div>
</template>
