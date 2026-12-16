<script setup>
import { ref, reactive, computed, watch } from 'vue';
import { Receipt, Save, Wallet, User, Users, Coins, Calendar, AlertCircle, CheckCircle2, FolderKanban } from 'lucide-vue-next';
import { parseNumericValue, formatNumberInput, formatNumber } from '@/utils/formatters';
import { showAlert } from '@/utils/alert';
import BaseModal from '@/components/common/BaseModal.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import BaseSelect from '@/components/common/BaseSelect.vue';
import KhmerCalendar from '@/components/common/KhmerCalendar.vue';

const props = defineProps({
    isOpen: { type: Boolean, default: false },
    expense: { type: Object, default: null },
    groups: { type: Array, default: () => [] },
    users: { type: Array, default: () => [] },
    walletsMap: { type: Object, default: () => ({}) },
    defaultScope: { type: String, default: 'all' },
    currentUserId: { type: String, default: '' },
    submitting: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'submit', 'request-wallet']);

const expenseCategory = ref('PERSONAL'); // "PERSONAL" | "GROUP"
const selectedGroupId = ref('');
const description = ref('');
const amountDisplay = ref('');
const paidAt = ref('');
const paymentSource = ref('WALLET'); // "WALLET" | "MEMBER"
const paidBy = ref('');
const splitType = ref('EQUAL'); // "EQUAL" | "CUSTOM"

// ID of selected participants for personal expenses
const selectedPersonalParticipantIds = ref([]);

const splitStates = reactive({});

const isEditMode = computed(() => Boolean(props.expense?.id));

const groupOptions = computed(() =>
    (props.groups || []).map((g) => ({
        id: String(g.id || g._id || ''),
        name: g.name || 'Unnamed Group',
        memberCount: `${(g.members || []).length} សមាជិក`,
        raw: g,
    })),
);

const allUserOptions = computed(() =>
    (props.users || [])
        .map((u) => ({
            id: String(u.id || u._id || ''),
            username: u.username || 'Unknown',
            email: u.email || '',
        }))
        .filter((u) => u.id !== '' && u.id !== 'undefined'),
);

const selectedGroupObj = computed(() => {
    if (!selectedGroupId.value) return null;
    return groupOptions.value.find((g) => g.id === String(selectedGroupId.value))?.raw || null;
});

const groupMemberOptions = computed(() => {
    const members = selectedGroupObj.value?.members || [];
    return members
        .map((m) => {
            const rawUser = m.user || m;
            const id = String(rawUser.id || rawUser._id || m.user_id || m.id || '');
            return {
                id,
                username: rawUser.username || m.username || 'Unknown',
                email: rawUser.email || m.email || '',
                role: m.role || 'MEMBER',
            };
        })
        .filter((m) => m.id !== '' && m.id !== 'undefined');
});

// Active participants for splitting (Group Members or Personal Selected Participants)
const activeSplitCandidates = computed(() => {
    if (expenseCategory.value === 'GROUP') {
        return groupMemberOptions.value;
    }

    const chosenSet = new Set(selectedPersonalParticipantIds.value.map(String));
    return allUserOptions.value.filter((u) => chosenSet.has(u.id));
});

// For personal expenses: payer can only be selected from active participants
const personalPayerOptions = computed(() => activeSplitCandidates.value);

const currentGroupWallet = computed(() => {
    if (!selectedGroupId.value) return null;
    return props.walletsMap[String(selectedGroupId.value)] || null;
});

const canUseWallet = computed(() => Boolean(currentGroupWallet.value?.id && currentGroupWallet.value?.is_enabled));

const numericTotal = computed(() => Number(parseNumericValue(amountDisplay.value).toFixed(2)));

const maxAvailableWalletBalance = computed(() => {
    if (!currentGroupWallet.value) return 0;
    let available = Number(currentGroupWallet.value.remaining_balance || 0);
    if (isEditMode.value && props.expense?.wallet_id && String(props.expense.wallet_id) === String(currentGroupWallet.value.id)) {
        available += Number(props.expense.total_amount || 0);
    }
    return Number(available.toFixed(2));
});

const isWalletBalanceInsufficient = computed(() => {
    if (expenseCategory.value !== 'GROUP' || paymentSource.value !== 'WALLET') {
        return false;
    }
    return numericTotal.value > maxAvailableWalletBalance.value;
});

const getSplitRow = (userId) => {
    if (!splitStates[userId]) {
        splitStates[userId] = {
            included: true,
            amountDisplay: '',
        };
    }
    return splitStates[userId];
};

const equalShareMap = computed(() => {
    const participants = activeSplitCandidates.value.filter((u) => (expenseCategory.value === 'GROUP' ? getSplitRow(u.id).included : true));
    const count = participants.length;
    const map = {};

    if (count === 0 || numericTotal.value <= 0) {
        return map;
    }

    const baseShare = Math.floor((numericTotal.value / count) * 100) / 100;
    const remainder = Number((numericTotal.value - baseShare * count).toFixed(2));

    participants.forEach((u, index) => {
        map[u.id] = index === count - 1 ? Number((baseShare + remainder).toFixed(2)) : baseShare;
    });

    return map;
});

const customSplitSum = computed(() => {
    const sum = activeSplitCandidates.value.reduce((acc, u) => {
        const row = getSplitRow(u.id);
        if (expenseCategory.value === 'GROUP' && !row.included) return acc;
        return acc + parseNumericValue(row.amountDisplay);
    }, 0);
    return Number(sum.toFixed(2));
});

const customSplitDiff = computed(() => Number((numericTotal.value - customSplitSum.value).toFixed(2)));

const onTotalInput = (event) => {
    const formatted = formatNumberInput(event.target.value);
    amountDisplay.value = formatted;
    event.target.value = formatted;
};

const onCustomSplitInput = (userId, event) => {
    const row = getSplitRow(userId);
    const formatted = formatNumberInput(event.target.value);
    row.amountDisplay = formatted;
    row.included = parseNumericValue(formatted) > 0;
    event.target.value = formatted;
};

const formatDateInput = (rawIso) => {
    if (!rawIso) return new Date().toISOString().slice(0, 10);
    const d = new Date(rawIso);
    return Number.isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
};

// When participant selection changes for personal expenses:
// Ensure paidBy is always one of the selected participants
watch(
    selectedPersonalParticipantIds,
    (newIds) => {
        if (expenseCategory.value !== 'PERSONAL') return;

        const normalizedIds = (newIds || []).map(String);
        if (normalizedIds.length === 0) {
            paidBy.value = '';
            return;
        }

        if (!normalizedIds.includes(String(paidBy.value))) {
            const currentUid = String(props.currentUserId || '');
            paidBy.value = normalizedIds.includes(currentUid) ? currentUid : normalizedIds[0];
        }
    },
    { deep: true },
);

watch(selectedGroupId, (newGid) => {
    if (!newGid || expenseCategory.value !== 'GROUP') return;

    emit('request-wallet', newGid);

    if (!isEditMode.value) {
        Object.keys(splitStates).forEach((k) => delete splitStates[k]);
        groupMemberOptions.value.forEach((m) => {
            splitStates[m.id] = { included: true, amountDisplay: '' };
        });
        paidBy.value = String(props.currentUserId || groupMemberOptions.value[0]?.id || '');
    }
});

watch(canUseWallet, (available) => {
    if (!isEditMode.value && expenseCategory.value === 'GROUP') {
        paymentSource.value = available ? 'WALLET' : 'MEMBER';
    }
});

watch(
    [() => props.isOpen, () => props.expense],
    ([open]) => {
        if (!open) return;

        Object.keys(splitStates).forEach((k) => delete splitStates[k]);

        if (props.expense) {
            const isGroup = Boolean(props.expense.group_id);
            expenseCategory.value = isGroup ? 'GROUP' : 'PERSONAL';
            selectedGroupId.value = isGroup ? String(props.expense.group_id) : '';

            description.value = props.expense.description || '';
            amountDisplay.value = formatNumberInput(props.expense.total_amount);
            paidAt.value = formatDateInput(props.expense.paid_at);
            splitType.value = props.expense.split_type || 'EQUAL';
            paidBy.value = String(props.expense.paid_by || props.currentUserId || '');

            const existingSplitsMap = new Map();
            for (const s of props.expense.splits || []) {
                existingSplitsMap.set(String(s.user_id), Number(s.amount || 0));
            }

            if (isGroup) {
                emit('request-wallet', selectedGroupId.value);
                paymentSource.value = props.expense.wallet_id ? 'WALLET' : 'MEMBER';

                groupMemberOptions.value.forEach((m) => {
                    const hasExisting = existingSplitsMap.has(m.id);
                    const amt = existingSplitsMap.get(m.id) || 0;
                    splitStates[m.id] = {
                        included: hasExisting,
                        amountDisplay: hasExisting ? formatNumberInput(amt) : '',
                    };
                });
            } else {
                const participantIds = Array.from(existingSplitsMap.keys());
                if (paidBy.value && !participantIds.includes(paidBy.value)) {
                    participantIds.unshift(paidBy.value);
                }

                selectedPersonalParticipantIds.value = participantIds.length > 0 ? participantIds : paidBy.value ? [paidBy.value] : [];

                selectedPersonalParticipantIds.value.forEach((uid) => {
                    const amt = existingSplitsMap.get(uid) || 0;
                    splitStates[uid] = {
                        included: true,
                        amountDisplay: amt > 0 ? formatNumberInput(amt) : '',
                    };
                });
            }
        } else {
            expenseCategory.value = props.defaultScope === 'group' ? 'GROUP' : 'PERSONAL';
            selectedGroupId.value = expenseCategory.value === 'GROUP' ? groupOptions.value[0]?.id || '' : '';

            description.value = '';
            amountDisplay.value = '';
            paidAt.value = formatDateInput(null);
            splitType.value = 'EQUAL';

            const defaultUid = String(props.currentUserId || allUserOptions.value[0]?.id || '');
            paidBy.value = defaultUid;
            selectedPersonalParticipantIds.value = defaultUid ? [defaultUid] : [];

            if (selectedGroupId.value) {
                emit('request-wallet', selectedGroupId.value);
            }
        }
    },
    { immediate: true },
);

const handleSelectCategory = (cat) => {
    if (isEditMode.value) return;
    expenseCategory.value = cat;
    if (cat === 'GROUP' && !selectedGroupId.value) {
        selectedGroupId.value = groupOptions.value[0]?.id || '';
    }
};

const handleSubmit = () => {
    if (!description.value.trim()) {
        showAlert.toastError('សូមបញ្ចូលការពិពណ៌នាអំពីការចំណាយ!');
        return;
    }

    if (numericTotal.value <= 0) {
        showAlert.toastError('ចំនួនទឹកប្រាក់ចំណាយត្រូវតែធំជាង 0!');
        return;
    }

    // 1. Personal expenses
    if (expenseCategory.value === 'PERSONAL') {
        const participants = activeSplitCandidates.value;
        if (participants.length === 0) {
            showAlert.toastError('សូមជ្រើសរើសអ្នកចូលរួមយ៉ាងហោចណាស់ ១ នាក់!');
            return;
        }

        if (!paidBy.value || !participants.some((u) => u.id === String(paidBy.value))) {
            showAlert.toastError('សូមជ្រើសរើសអ្នកចំណាយពីក្នុងចំណោមអ្នកចូលរួម!');
            return;
        }

        let personalSplits = [];
        if (splitType.value === 'EQUAL') {
            personalSplits = participants.map((u) => ({
                user_id: u.id,
                amount: equalShareMap.value[u.id] || 0,
            }));
        } else {
            if (Math.abs(customSplitDiff.value) > 0.01) {
                showAlert.toastError(
                    `ផលបូកនៃការបែងចែក (${formatNumber(customSplitSum.value)} ៛) មិនស្មើនឹងចំនួនទឹកប្រាក់សរុប (${formatNumber(
                        numericTotal.value,
                    )} ៛) ទេ!`,
                );
                return;
            }
            personalSplits = participants.map((u) => ({
                user_id: u.id,
                amount: Number(parseNumericValue(getSplitRow(u.id).amountDisplay).toFixed(2)),
            }));
        }

        emit('submit', {
            group_id: null,
            wallet_id: null,
            paid_by: String(paidBy.value),
            description: description.value.trim(),
            currency: 'KHR',
            total_amount: numericTotal.value,
            paid_at: paidAt.value || null,
            is_settled: false,
            split_type: splitType.value,
            splits: personalSplits,
        });
        return;
    }

    // 2. Group expenses
    if (!selectedGroupId.value) {
        showAlert.toastError('សូមជ្រើសរើសក្រុម (Group) សម្រាប់ការចំណាយនេះ!');
        return;
    }

    if (paymentSource.value === 'WALLET') {
        if (!canUseWallet.value) {
            showAlert.toastError('ក្រុមនេះមិនមានកាបូបលុយរួមដែលកំពុងដំណើរការទេ!');
            return;
        }
        if (isWalletBalanceInsufficient.value) {
            showAlert.toastError(`សមតុល្យក្នុងកាបូបលុយរួមមិនគ្រប់គ្រាន់ទេ (នៅសល់ ${formatNumber(maxAvailableWalletBalance.value)} ៛)!`);
            return;
        }
    } else if (!paidBy.value) {
        showAlert.toastError('សូមជ្រើសរើសសមាជិកដែលជាអ្នកចេញប្រាក់!');
        return;
    }

    const selectedMembers = groupMemberOptions.value.filter((m) => getSplitRow(m.id).included);
    if (selectedMembers.length === 0) {
        showAlert.toastError('សូមជ្រើសរើសសមាជិកយ៉ាងហោចណាស់ ១ នាក់ក្នុងការបែងចែកចំណាយ!');
        return;
    }

    let groupSplits = [];
    if (splitType.value === 'EQUAL') {
        groupSplits = selectedMembers.map((m) => ({
            user_id: m.id,
            amount: equalShareMap.value[m.id] || 0,
        }));
    } else {
        if (Math.abs(customSplitDiff.value) > 0.01) {
            showAlert.toastError(
                `ផលបូកនៃការបែងចែក (${formatNumber(customSplitSum.value)} ៛) មិនស្មើនឹងចំនួនទឹកប្រាក់សរុប (${formatNumber(numericTotal.value)} ៛) ទេ!`,
            );
            return;
        }
        groupSplits = selectedMembers.map((m) => ({
            user_id: m.id,
            amount: Number(parseNumericValue(getSplitRow(m.id).amountDisplay).toFixed(2)),
        }));
    }

    const useWallet = paymentSource.value === 'WALLET';

    emit('submit', {
        group_id: String(selectedGroupId.value),
        wallet_id: useWallet ? String(currentGroupWallet.value.id) : null,
        paid_by: useWallet ? String(props.currentUserId || currentGroupWallet.value?.holder?.id || paidBy.value) : String(paidBy.value),
        description: description.value.trim(),
        currency: 'KHR',
        total_amount: numericTotal.value,
        paid_at: paidAt.value || null,
        is_settled: useWallet ? true : false,
        split_type: splitType.value,
        splits: groupSplits,
    });
};
</script>

<template>
    <BaseModal
        :show="isOpen"
        :title="isEditMode ? 'កែប្រែកំណត់ត្រាចំណាយ (Edit Expense)' : 'បន្ថែមចំណាយថ្មី (Add Expense)'"
        maxWidth="max-w-2xl"
        subtitle="កត់ត្រាការចំណាយជាប្រាក់រៀល (KHR)"
        @close="emit('close')"
    >
        <form @submit.prevent="handleSubmit" class="space-y-4">
            <!-- 1. Expense type (personal vs group) -->
            <div>
                <label class="mb-1.5 block text-sm font-bold text-slate-700"> ប្រភេទចំណាយ (Expense Type) </label>

                <div class="grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        :disabled="isEditMode"
                        @click="handleSelectCategory('PERSONAL')"
                        class="flex items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-bold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                        :class="
                            expenseCategory === 'PERSONAL'
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        "
                    >
                        <User class="h-4 w-4" />
                        <span>ចំណាយផ្ទាល់ខ្លួន</span>
                    </button>

                    <button
                        type="button"
                        :disabled="isEditMode"
                        @click="handleSelectCategory('GROUP')"
                        class="flex items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-bold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                        :class="
                            expenseCategory === 'GROUP'
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        "
                    >
                        <Users class="h-4 w-4" />
                        <span>ចំណាយជាក្រុម (Group)</span>
                    </button>
                </div>
            </div>

            <!-- 2. Select group (shown only when GROUP is selected) -->
            <div v-if="expenseCategory === 'GROUP'" class="relative z-40">
                <label class="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-700">
                    <FolderKanban class="h-3.5 w-3.5 text-emerald-600" />
                    <span>ជ្រើសរើសក្រុម (Select Group)</span>
                    <span class="text-rose-500">*</span>
                </label>

                <BaseSelect
                    v-model="selectedGroupId"
                    :options="groupOptions"
                    :multiple="false"
                    :disabled="isEditMode"
                    value-key="id"
                    label-key="name"
                    sub-label-key="memberCount"
                    placeholder="ជ្រើសរើសក្រុម..."
                />
            </div>

            <!-- 3. Description -->
            <div>
                <label class="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-700">
                    <Receipt class="h-3.5 w-3.5 text-indigo-600" />
                    <span>ការពិពណ៌នាចំណាយ (Description)</span>
                    <span class="text-rose-500">*</span>
                </label>
                <input
                    v-model="description"
                    type="text"
                    maxlength="255"
                    placeholder="ឧ. ថ្លៃអាហារថ្ងៃត្រង់, ថ្លៃកាហ្វេ, ថ្លៃសាំង..."
                    class="w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
            </div>

            <!-- 4. Amount (KHR) & Date (KhmerCalendar) -->
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div class="sm:col-span-6">
                    <label class="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-700">
                        <Coins class="h-3.5 w-3.5 text-emerald-600" />
                        <span>ចំនួនទឹកប្រាក់ (ប្រាក់រៀល)</span>
                        <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <input
                            :value="amountDisplay"
                            type="text"
                            inputmode="decimal"
                            placeholder="0"
                            @input="onTotalInput"
                            class="w-full rounded-lg border border-slate-200 py-2.5 pr-12 pl-3.5 text-right text-sm font-bold text-slate-800 focus:border-indigo-500 focus:outline-none"
                        />
                        <span class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-slate-400"> ៛ KHR </span>
                    </div>
                </div>

                <div class="relative z-30 sm:col-span-6">
                    <label class="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-700">
                        <Calendar class="h-3.5 w-3.5 text-slate-400" />
                        <span>កាលបរិច្ឆេទចំណាយ</span>
                    </label>
                    <KhmerCalendar v-model="paidAt" />
                </div>
            </div>

            <!-- 5A. Personal expense: Select participants (show count only in BaseSelect) -> Select payer from participants -->
            <template v-if="expenseCategory === 'PERSONAL'">
                <!-- Select participants (show count only in BaseSelect) -->
                <div class="relative">
                    <label class="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-700">
                        <Users class="h-3.5 w-3.5 text-emerald-600" />
                        <span>អ្នកចូលរួម (Participants)</span>
                        <span class="text-rose-500">*</span>
                    </label>
                    <BaseSelect
                        v-model="selectedPersonalParticipantIds"
                        :options="allUserOptions"
                        :multiple="true"
                        :show-count-only="true"
                        count-label="នាក់បានជ្រើសរើស"
                        value-key="id"
                        label-key="username"
                        sub-label-key="email"
                        placeholder="ជ្រើសរើសអ្នកចូលរួម..."
                    />
                </div>
                <!-- Payer (select from participants only) -->
                <div class="relative">
                    <label class="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-700">
                        <User class="h-3.5 w-3.5 text-indigo-600" />
                        <span>អ្នកចំណាយ (Paid By)</span>
                        <span class="text-rose-500">*</span>
                    </label>
                    <BaseSelect
                        v-model="paidBy"
                        :options="personalPayerOptions"
                        :multiple="false"
                        :disabled="personalPayerOptions.length === 0"
                        value-key="id"
                        label-key="username"
                        sub-label-key="email"
                        placeholder="ជ្រើសរើសអ្នកចំណាយ..."
                    />
                </div>
            </template>

            <!-- Payment Source (Group Wallet vs Member Paid) -->
            <template v-if="expenseCategory === 'GROUP' && selectedGroupId">
                <div class="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <label class="block text-sm font-bold text-slate-700"> ប្រភពសម្រាប់ទូទាត់ </label>

                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <button
                            type="button"
                            :disabled="!canUseWallet"
                            @click="paymentSource = 'WALLET'"
                            class="flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                            :class="
                                paymentSource === 'WALLET'
                                    ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500/30'
                                    : 'border-slate-200 bg-white hover:border-slate-300'
                            "
                        >
                            <Wallet class="mt-0.5 h-4 w-4 shrink-0" :class="paymentSource === 'WALLET' ? 'text-emerald-600' : 'text-slate-400'" />
                            <div class="min-w-0">
                                <p class="text-xs font-bold text-slate-800">កាបូបលុយរួម (Group Wallet)</p>
                                <p v-if="canUseWallet" class="mt-0.5 text-[11px] font-semibold text-emerald-700">
                                    នៅសល់៖
                                    {{ formatNumber(maxAvailableWalletBalance) }}
                                    ៛
                                </p>
                                <p v-else class="mt-0.5 text-[10px] text-slate-400">ក្រុមនេះមិនទាន់មាន ឬបានបិទ Wallet</p>
                            </div>
                        </button>

                        <button
                            type="button"
                            @click="paymentSource = 'MEMBER'"
                            class="flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-all cursor-pointer"
                            :class="
                                paymentSource === 'MEMBER'
                                    ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/30'
                                    : 'border-slate-200 bg-white hover:border-slate-300'
                            "
                        >
                            <User class="mt-0.5 h-4 w-4 shrink-0" :class="paymentSource === 'MEMBER' ? 'text-indigo-600' : 'text-slate-400'" />
                            <div>
                                <p class="text-xs font-bold text-slate-800">សមាជិកចេញប្រាក់ផ្ទាល់</p>
                                <p class="mt-0.5 text-[11px] text-slate-500">ជ្រើសរើសអ្នកចេញប្រាក់មុន</p>
                            </div>
                        </button>
                    </div>

                    <div
                        v-if="isWalletBalanceInsufficient"
                        class="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700"
                    >
                        <AlertCircle class="h-4 w-4 shrink-0 text-rose-600" />
                        <span>
                            សមតុល្យក្នុងកាបូបលុយរួមមិនគ្រប់គ្រាន់ទេ (នៅសល់
                            <strong>{{ formatNumber(maxAvailableWalletBalance) }} ៛</strong>)!
                        </span>
                    </div>

                    <div v-if="paymentSource === 'MEMBER'" class="relative z-30 pt-1">
                        <BaseSelect
                            v-model="paidBy"
                            :options="groupMemberOptions"
                            :multiple="false"
                            value-key="id"
                            label-key="username"
                            sub-label-key="email"
                            placeholder="ជ្រើសរើសសមាជិកដែលជាអ្នកបង់ប្រាក់..."
                        />
                    </div>
                </div>
            </template>

            <!-- Split Distribution (EQUAL vs CUSTOM) -->
            <div v-if="activeSplitCandidates.length > 0" class="space-y-2.5 border-t border-slate-100 pt-3">
                <div class="flex items-center justify-between">
                    <span class="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                        <Users class="h-3.5 w-3.5 text-indigo-600" />
                        <span>
                            បែងចែកចំណាយ ({{ activeSplitCandidates.length }}
                            នាក់)
                        </span>
                    </span>

                    <div class="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold">
                        <button
                            type="button"
                            @click="splitType = 'EQUAL'"
                            class="rounded-md px-2.5 py-1 transition-colors cursor-pointer"
                            :class="splitType === 'EQUAL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'"
                        >
                            ចេញស្មើគ្នា (EQUAL)
                        </button>
                        <button
                            type="button"
                            @click="splitType = 'CUSTOM'"
                            class="rounded-md px-2.5 py-1 transition-colors cursor-pointer"
                            :class="splitType === 'CUSTOM' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'"
                        >
                            កំណត់ផ្ទាល់ (CUSTOM)
                        </button>
                    </div>
                </div>

                <div class="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-2.5 sm:grid-cols-2">
                    <div
                        v-for="u in activeSplitCandidates"
                        :key="u.id"
                        class="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-2"
                        :class="{
                            'border-indigo-300 bg-indigo-50/20': expenseCategory === 'PERSONAL' || getSplitRow(u.id).included,
                        }"
                    >
                        <label
                            class="flex min-w-0 items-center gap-2"
                            :class="{
                                'cursor-pointer': expenseCategory === 'GROUP',
                            }"
                        >
                            <input
                                v-if="expenseCategory === 'GROUP'"
                                v-model="getSplitRow(u.id).included"
                                type="checkbox"
                                class="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span class="truncate text-xs font-semibold text-slate-800"> @{{ u.username }} </span>
                        </label>

                        <span v-if="splitType === 'EQUAL'" class="shrink-0 text-xs font-bold text-slate-700">
                            {{ expenseCategory === 'PERSONAL' || getSplitRow(u.id).included ? `${formatNumber(equalShareMap[u.id] || 0)} ៛` : '0 ៛' }}
                        </span>

                        <input
                            v-else
                            :value="getSplitRow(u.id).amountDisplay"
                            type="text"
                            inputmode="decimal"
                            placeholder="0"
                            @input="onCustomSplitInput(u.id, $event)"
                            class="w-24 shrink-0 rounded-md border border-slate-200 px-2 py-1 text-right text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                        />
                    </div>
                </div>

                <div
                    v-if="splitType === 'CUSTOM'"
                    class="flex items-center justify-between rounded-md px-3 py-1.5 text-[11px] font-semibold"
                    :class="Math.abs(customSplitDiff) <= 0.01 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'"
                >
                    <span class="flex items-center gap-1">
                        <CheckCircle2 v-if="Math.abs(customSplitDiff) <= 0.01" class="h-3.5 w-3.5" />
                        <AlertCircle v-else class="h-3.5 w-3.5" />
                        <span>សរុបការបែងចែក៖ {{ formatNumber(customSplitSum) }} ៛</span>
                    </span>
                    <span v-if="Math.abs(customSplitDiff) > 0.01"> នៅខ្វះ/លើស៖ {{ formatNumber(customSplitDiff) }} ៛ </span>
                </div>
            </div>

            <!-- Footer Buttons -->
            <div class="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <BaseButton type="button" variant="secondary" :disabled="submitting" @click="emit('close')"> បោះបង់ </BaseButton>

                <BaseButton
                    type="submit"
                    variant="primary"
                    :icon="isEditMode ? Save : Receipt"
                    :loading="submitting"
                    :disabled="isWalletBalanceInsufficient"
                >
                    {{ isEditMode ? 'រក្សាទុកការកែប្រែ' : 'កត់ត្រាចំណាយ' }}
                </BaseButton>
            </div>
        </form>
    </BaseModal>
</template>
