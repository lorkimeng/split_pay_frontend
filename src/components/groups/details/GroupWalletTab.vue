<script setup>
import { onMounted, computed } from "vue";
import {
    Wallet,
    PlusCircle,
    UserCheck,
    ArrowDownCircle,
    ArrowUpCircle,
    PiggyBank,
    CheckCircle2,
    XCircle,
    Users,
    History,
    RefreshCw,
    Settings2,
    Power,
    Pencil,
    Trash2,
} from "lucide-vue-next";
import { useGroupWallet } from "@/composables/useGroupWallet";
import { formatCurrency, formatNumber } from "@/utils/formatters";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseButton from "@/components/common/BaseButton.vue";
import WalletCreateModal from "@/components/groups/wallets/WalletCreateModal.vue";
import WalletSettingsModal from "@/components/groups/wallets/WalletSettingsModal.vue";
import WalletDepositModal from "@/components/groups/wallets/WalletDepositModal.vue";

const props = defineProps({
    groupId: { type: String, required: true },
    members: { type: Array, default: () => [] },
    canManage: { type: Boolean, default: false },
});

const {
    wallet,
    loading,
    submittingCreate,
    submittingUpdate,
    submittingDeposit,
    deletingDepositId,
    isCreateModalOpen,
    isSettingsModalOpen,
    isDepositModalOpen,
    editingDeposit,
    totalSpent,
    memberContributions,
    sortedDeposits,
    fetchGroupWallet,
    handleCreateWallet,
    handleUpdateWallet,
    handleToggleWalletStatus,
    openAddDepositModal,
    openEditDepositModal,
    closeDepositModal,
    handleSaveDeposit,
    handleDeleteDeposit,
} = useGroupWallet(props.groupId);

const canUpdateWallet = computed(() =>
    Boolean(props.canManage || wallet.value?.permissions?.can_update),
);

const canManageDeposits = computed(() =>
    Boolean(
        props.canManage ||
        wallet.value?.permissions?.can_add_deposit ||
        wallet.value?.permissions?.can_manage_deposits,
    ),
);

const canEditOrDeleteRows = computed(() =>
    Boolean(wallet.value?.is_enabled && canManageDeposits.value),
);

onMounted(() => {
    fetchGroupWallet();
});
</script>

<template>
    <div class="space-y-5">
        <!-- Skeleton Loading -->
        <div v-if="loading" class="animate-pulse space-y-4">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div class="h-28 rounded-2xl bg-slate-200/70"></div>
                <div class="h-28 rounded-2xl bg-slate-200/70"></div>
                <div class="h-28 rounded-2xl bg-slate-200/70"></div>
            </div>
            <div class="h-56 rounded-2xl bg-slate-200/70"></div>
        </div>

        <!-- If wallet exists -->
        <template v-else-if="wallet">
            <!-- Section 1: Wallet Info & Status -->
            <BaseCard>
                <div
                    class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                >
                    <div class="flex items-center gap-3.5">
                        <div
                            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"
                        >
                            <Wallet class="h-6 w-6" />
                        </div>

                        <div>
                            <div class="flex flex-wrap items-center gap-2">
                                <h3 class="text-sm font-bold text-slate-900">
                                    កាបូបលុយរួមរបស់ក្រុម
                                </h3>

                                <span
                                    v-if="wallet.is_enabled"
                                    class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                                >
                                    <CheckCircle2 class="h-3 w-3" />
                                    កំពុងដំណើរការ
                                </span>
                                <span
                                    v-else
                                    class="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700"
                                >
                                    <XCircle class="h-3 w-3" /> បានបិទ
                                    (Disabled)
                                </span>
                            </div>

                            <p
                                class="mt-1 flex items-center gap-1.5 text-xs text-slate-500"
                            >
                                <UserCheck class="h-3.5 w-3.5 text-slate-400" />
                                <span>អ្នកកាន់លុយរួម (Holder)៖</span>
                                <strong class="font-semibold text-slate-800">
                                    @{{
                                        wallet.holder?.username ||
                                        "មិនទាន់កំណត់"
                                    }}
                                </strong>
                                <span
                                    v-if="wallet.holder?.email"
                                    class="text-slate-400"
                                >
                                    ({{ wallet.holder.email }})
                                </span>
                            </p>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div
                        class="flex flex-wrap items-center gap-2 self-end sm:self-center"
                    >
                        <template v-if="canUpdateWallet">
                            <BaseButton
                                v-if="wallet.is_enabled && canManageDeposits"
                                variant="primary"
                                size="sm"
                                :icon="PlusCircle"
                                @click="openAddDepositModal"
                            >
                                ដាក់ប្រាក់បន្ថែម
                            </BaseButton>
                            <!-- Button Change Holder & Settings -->
                            <BaseButton
                                variant="secondary"
                                size="sm"
                                :icon="Settings2"
                                :disabled="submittingUpdate"
                                @click="isSettingsModalOpen = true"
                            >
                                ប្តូរអ្នកកាន់កាបូប
                            </BaseButton>

                            <!-- Button Toggle Wallet Status -->
                            <BaseButton
                                :variant="
                                    wallet.is_enabled ? 'danger' : 'primary'
                                "
                                size="sm"
                                :icon="Power"
                                :loading="submittingUpdate"
                                @click="handleToggleWalletStatus"
                            >
                                {{
                                    wallet.is_enabled ? "បិទកាបូប" : "បើកកាបូប"
                                }}
                            </BaseButton>
                        </template>

                        <BaseButton
                            variant="secondary"
                            size="sm"
                            :icon="RefreshCw"
                            :disabled="submittingUpdate"
                            @click="fetchGroupWallet(true)"
                        >
                            ផ្ទុកឡើងវិញ
                        </BaseButton>
                    </div>
                </div>
            </BaseCard>

            <!-- Section 2: Summary Cards -->
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <!-- Remaining Balance -->
                <BaseCard>
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-xs font-medium text-slate-500">
                                សមតុល្យនៅសល់ (Remaining)
                            </p>
                            <p
                                class="mt-1.5 text-xl font-bold text-emerald-600"
                            >
                                {{ formatCurrency(wallet.remaining_balance) }}
                            </p>
                        </div>
                        <div
                            class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"
                        >
                            <PiggyBank class="h-5 w-5" />
                        </div>
                    </div>
                </BaseCard>

                <!-- Total Deposited -->
                <BaseCard>
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-xs font-medium text-slate-500">
                                ដាក់ចូលសរុប (Total Deposited)
                            </p>
                            <p class="mt-1.5 text-xl font-bold text-slate-900">
                                {{ formatCurrency(wallet.total_deposited) }}
                            </p>
                        </div>
                        <div
                            class="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"
                        >
                            <ArrowDownCircle class="h-5 w-5" />
                        </div>
                    </div>
                </BaseCard>

                <!-- Total Spent -->
                <BaseCard>
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-xs font-medium text-slate-500">
                                បានចំណាយសរុប (Total Spent)
                            </p>
                            <p class="mt-1.5 text-xl font-bold text-amber-600">
                                {{ formatCurrency(totalSpent) }}
                            </p>
                        </div>
                        <div
                            class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"
                        >
                            <ArrowUpCircle class="h-5 w-5" />
                        </div>
                    </div>
                </BaseCard>
            </div>

            <!-- Section 3: Member Contributions & Deposit History -->
            <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <!-- Member Contributions Table -->
                <div class="lg:col-span-5">
                    <BaseCard
                        title="សរុបការដាក់ប្រាក់តាមសមាជិក"
                        subtitle="ចំនួនទឹកប្រាក់សរុបដែលសមាជិកម្នាក់ៗបានចូលរួម"
                    >
                        <div
                            v-if="memberContributions.length > 0"
                            class="divide-y divide-slate-100"
                        >
                            <div
                                v-for="item in memberContributions"
                                :key="item.user?.id"
                                class="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                            >
                                <div class="flex items-center gap-2.5">
                                    <div
                                        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700"
                                    >
                                        {{
                                            item.user?.username
                                                ?.charAt(0)
                                                ?.toUpperCase() || "U"
                                        }}
                                    </div>
                                    <div>
                                        <p
                                            class="text-xs font-bold text-slate-900"
                                        >
                                            @{{
                                                item.user?.username || "Unknown"
                                            }}
                                        </p>
                                        <p class="text-[11px] text-slate-400">
                                            ដាក់ប្រាក់ {{ item.count }} ដង
                                        </p>
                                    </div>
                                </div>

                                <span
                                    class="text-xs font-bold text-emerald-700"
                                >
                                    {{ formatCurrency(item.total_amount) }}
                                </span>
                            </div>
                        </div>

                        <div
                            v-else
                            class="flex flex-col items-center justify-center py-8 text-center text-xs text-slate-400"
                        >
                            <Users class="mb-2 h-6 w-6 text-slate-300" />
                            មិនទាន់មានទិន្នន័យចូលរួមនៅឡើយទេ
                        </div>
                    </BaseCard>
                </div>

                <!-- Deposit History Table -->
                <div class="lg:col-span-7">
                    <BaseCard
                        :title="`ប្រវត្តិនៃការដាក់ប្រាក់ (${sortedDeposits.length})`"
                        subtitle="កំណត់ត្រាការបញ្ចូលប្រាក់ទាំងអស់ទៅក្នុងកាបូបលុយរួម"
                    >
                        <div
                            v-if="sortedDeposits.length > 0"
                            class="overflow-x-auto"
                        >
                            <table class="w-full text-left text-sm">
                                <thead>
                                    <tr
                                        class="border-b border-slate-100 text-xs font-semibold text-slate-500"
                                    >
                                        <th class="pb-2.5 pr-3">សមាជិក</th>
                                        <th class="pb-2.5 px-3">
                                            ចំនួនទឹកប្រាក់
                                        </th>
                                        <th
                                            v-if="canEditOrDeleteRows"
                                            class="pb-2.5 pl-3 text-right"
                                        >
                                            សកម្មភាព
                                        </th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100">
                                    <tr
                                        v-for="(dep, idx) in sortedDeposits"
                                        :key="dep.id || idx"
                                        class="hover:bg-slate-50/70"
                                    >
                                        <td
                                            class="py-2.5 pr-3 text-xs font-semibold text-slate-800"
                                        >
                                            @{{
                                                dep.user?.username || "Unknown"
                                            }}
                                        </td>
                                        <td
                                            class="py-2.5 px-3 text-xs font-bold text-emerald-600"
                                        >
                                            +{{ formatNumber(dep.amount) }}
                                        </td>

                                        <!-- Buttons Edit & Delete -->
                                        <td
                                            v-if="canEditOrDeleteRows"
                                            class="py-2.5 pl-3 text-right"
                                        >
                                            <div
                                                class="inline-flex items-center justify-end gap-1"
                                            >
                                                <button
                                                    type="button"
                                                    title="កែប្រែប្រតិបត្តិការ"
                                                    :disabled="
                                                        deletingDepositId ===
                                                        dep.id
                                                    "
                                                    @click="
                                                        openEditDepositModal(
                                                            dep,
                                                        )
                                                    "
                                                    class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40 cursor-pointer"
                                                >
                                                    <Pencil
                                                        class="h-3.5 w-3.5"
                                                    />
                                                </button>

                                                <button
                                                    type="button"
                                                    title="លុបប្រតិបត្តិការ"
                                                    :disabled="
                                                        deletingDepositId ===
                                                        dep.id
                                                    "
                                                    @click="
                                                        handleDeleteDeposit(dep)
                                                    "
                                                    class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 cursor-pointer"
                                                >
                                                    <Trash2
                                                        class="h-3.5 w-3.5"
                                                    />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div
                            v-else
                            class="flex flex-col items-center justify-center py-8 text-center text-xs text-slate-400"
                        >
                            <History class="mb-2 h-6 w-6 text-slate-300" />
                            មិនទាន់មានប្រវត្តិដាក់ប្រាក់នៅឡើយទេ
                        </div>
                    </BaseCard>
                </div>
            </div>
        </template>

        <!-- If no wallet exists (Empty State) -->
        <BaseCard v-else>
            <div
                class="flex flex-col items-center justify-center py-12 text-center"
            >
                <div
                    class="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"
                >
                    <Wallet class="h-6 w-6" />
                </div>
                <h3 class="mt-3 text-sm font-bold text-slate-900">
                    ក្រុមនេះមិនទាន់មានកាបូបលុយរួម (Wallet) នៅឡើយទេ
                </h3>
                <p class="mt-1 max-w-md text-xs text-slate-500">
                    <template v-if="canManage">
                        អ្នកអាចបង្កើតកាបូបលុយរួម ដើម្បីប្រមូលថវិកាពីសមាជិក
                        និងគ្រប់គ្រងការចំណាយបានងាយស្រួល។
                    </template>
                    <template v-else>
                        សូមរង់ចាំអ្នកបង្កើតក្រុម ឬ ADMIN
                        បង្កើតកាបូបលុយរួមសម្រាប់ក្រុមនេះ។
                    </template>
                </p>

                <BaseButton
                    v-if="canManage"
                    class="mt-4"
                    variant="primary"
                    :icon="PlusCircle"
                    @click="isCreateModalOpen = true"
                >
                    បង្កើត Wallet
                </BaseButton>
            </div>
        </BaseCard>

        <!-- Modal Create Wallet -->
        <WalletCreateModal
            :show="isCreateModalOpen"
            :maxWidth="'max-w-2xl'"
            :members="members"
            :submitting="submittingCreate"
            @close="isCreateModalOpen = false"
            @submit="handleCreateWallet"
        />

        <!-- Modal Transfer/Change Wallet Holder & Settings -->
        <WalletSettingsModal
            :show="isSettingsModalOpen"
            :wallet="wallet"
            :members="members"
            :submitting="submittingUpdate"
            @close="isSettingsModalOpen = false"
            @submit="handleUpdateWallet"
        />

        <!-- Modal Deposit (Top-up) & Edit Deposit -->
        <WalletDepositModal
            :is-open="isDepositModalOpen"
            :deposit="editingDeposit"
            :members="members"
            :default-user-id="wallet?.holder?.id || ''"
            :submitting="submittingDeposit"
            @close="closeDepositModal"
            @submit="handleSaveDeposit"
        />
    </div>
</template>
