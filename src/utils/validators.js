import { showAlert } from '@/utils/alert';

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_REGEX = /^\+?[0-9\s\-]{6,20}$/;
const ENGLISH_PASSWORD_REGEX = /^[\x21-\x7E]+$/;

export const validateUsername = (username) => {
    const val = (username || '').trim();
    if (!val) {
        showAlert.toastError('សូមបញ្ចូលឈ្មោះអ្នកប្រើប្រាស់ (Username)!');
        return false;
    }
    if (val.length < 3 || val.length > 30) {
        showAlert.toastError('ឈ្មោះអ្នកប្រើប្រាស់ត្រូវមានចាប់ពី ៣ ដល់ ៣០ តួអក្សរ!');
        return false;
    }
    if (!USERNAME_REGEX.test(val)) {
        showAlert.toastError('ឈ្មោះអ្នកប្រើប្រាស់អាចប្រើបានតែអក្សរអង់គ្លេស (A-Z, a-z), លេខ និងសញ្ញា _ ប៉ុណ្ណោះ!');
        return false;
    }
    return true;
};

export const validateEmail = (email) => {
    const val = (email || '').trim();
    if (!val) {
        showAlert.toastError('សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែល!');
        return false;
    }
    if (!EMAIL_REGEX.test(val)) {
        showAlert.toastError('ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ (ឧទាហរណ៍៖ name@gmail.com)!');
        return false;
    }
    return true;
};

export const validateContact = (contact) => {
    const val = (contact || '').trim();
    if (!val) {
        showAlert.toastError('សូមបញ្ចូលលេខទូរស័ព្ទទំនាក់ទំនង!');
        return false;
    }
    if (!CONTACT_REGEX.test(val)) {
        showAlert.toastError('ទម្រង់លេខទូរស័ព្ទមិនត្រឹមត្រូវទេ (ឧទាហរណ៍៖ 012 345 678)!');
        return false;
    }
    return true;
};

export const validatePassword = (password, label = 'ពាក្យសម្ងាត់') => {
    const val = password || '';
    if (!val) {
        showAlert.toastError(`សូមបញ្ចូល${label}!`);
        return false;
    }
    if (!ENGLISH_PASSWORD_REGEX.test(val)) {
        showAlert.toastError(`${label}អនុញ្ញាតតែតួអក្សរអង់គ្លេស លេខ និងនិមិត្តសញ្ញាប៉ុណ្ណោះ (ហាមដកឃ្លា ឬអក្សរខ្មែរ)!`);
        return false;
    }
    if (val.length < 6) {
        showAlert.toastError(`${label}ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!`);
        return false;
    }
    return true;
};
