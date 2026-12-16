import Swal from "sweetalert2";

// កំណត់ Theme រួមឱ្យស៊ីជាមួយ Tailwind CSS (Emerald & Rose)
const baseSwal = Swal.mixin({
    customClass: {
        popup: "rounded-3xl border border-slate-100 shadow-2xl font-sans",
        title: "text-lg font-bold text-slate-900",
        htmlContainer: "text-sm text-slate-600",
        confirmButton:
            "rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 focus:outline-none mx-1.5 cursor-pointer",
        cancelButton:
            "rounded-md bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 focus:outline-none mx-1.5 cursor-pointer",
    },
    buttonsStyling: false,
});

// កំណត់ Toast Notification (លោតនៅជ្រុងខាងលើស្តាំ រួចបាត់ទៅវិញស្វ័យប្រវត្តិ)
const toastSwal = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
    customClass: {
        popup: "rounded-2xl border border-slate-100 shadow-lg font-sans",
        title: "text-xs font-semibold text-slate-800",
    },
    didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
    },
});

export const showAlert = {
    // ១. សារជោគជ័យ (Modal)
    success(title, text = "") {
        return baseSwal.fire({
            icon: "success",
            title,
            text,
            confirmButtonText: "យល់ព្រម",
        });
    },

    // ២. សារកំហុស (Modal)
    error(title, text = "") {
        return baseSwal.fire({
            icon: "error",
            title,
            text,
            confirmButtonText: "បិទ",
            customClass: {
                popup: "rounded-3xl border border-slate-100 shadow-2xl font-sans",
                title: "text-lg font-bold text-slate-900",
                htmlContainer: "text-sm text-slate-600",
                confirmButton:
                    "rounded-md bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 focus:outline-none cursor-pointer",
            },
        });
    },

    // ៣. Toast តូចនៅជ្រុងខាងលើ (សម្រាប់សកម្មភាពរហ័ស ដូចជា Login ជោគជ័យ ឬ Copy Link)
    toastSuccess(title) {
        return toastSwal.fire({
            icon: "success",
            title,
        });
    },

    toastError(title) {
        return toastSwal.fire({
            icon: "error",
            title,
        });
    },

    // ៤. ផ្ទាំងសួរបញ្ជាក់មុនពេលធ្វើសកម្មភាពសំខាន់ៗ (ឧ. សម្គាល់ថាបានសង ឬ លុបទិន្នន័យ)
    async confirm({
        title = "តើអ្នកប្រាកដដែរឬទេ?",
        text = "",
        confirmText = "បាទ/ចាស",
        cancelText = "បោះបង់",
        isDanger = false,
    }) {
        const result = await baseSwal.fire({
            icon: isDanger ? "warning" : "question",
            title,
            text,
            showCancelButton: true,
            confirmButtonText: confirmText,
            cancelButtonText: cancelText,
            reverseButtons: true,
            customClass: {
                popup: "rounded-3xl border border-slate-100 shadow-2xl font-sans",
                title: "text-lg font-bold text-slate-900",
                htmlContainer: "text-sm text-slate-600",
                confirmButton: isDanger
                    ? "rounded-md bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 mx-1.5 cursor-pointer"
                    : "rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 mx-1.5 cursor-pointer",
                cancelButton:
                    "rounded-md bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 mx-1.5 cursor-pointer",
            },
        });

        return result.isConfirmed;
    },
};
