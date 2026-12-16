import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
    timeout: 15000,
});

// ភ្ជាប់ Bearer Token ដោយស្វ័យប្រវត្តិមុនពេលផ្ញើ Request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("auth_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

// ពិនិត្យ Response៖ ប្រសិនបើ Token ផុតកំណត់ (401) ត្រូវលុបទិន្នន័យ និងបញ្ជូនទៅ /login
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("auth_token");
            localStorage.removeItem("auth_user");

            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    },
);

// =========================================================================
// ទប់ស្កាត់ GET Request ស្ទួន (In-Flight + 1s Cooldown Deduplication)
// =========================================================================
const inflightGetRequests = new Map();
const recentGetCache = new Map();
const DEDUPE_WINDOW_MS = 1000; // ការពារការហៅ URL ដដែលផ្ទួនៗក្នុងចន្លោះ 1 វិនាទី

const originalGet = api.get.bind(api);

api.get = function (url, config = {}) {
    // បើបញ្ជូន { force: true } ក្នុង config ឱ្យហៅទៅ Server ផ្ទាល់
    if (config?.force) {
        return originalGet(url, config);
    }

    const key = `${url}::${JSON.stringify(config?.params || {})}`;

    // ១. បើ Request នេះកំពុងរត់ទៅ Server ស្រាប់ ឱ្យរង់ចាំយកលទ្ធផលពី Request តែមួយ
    if (inflightGetRequests.has(key)) {
        return inflightGetRequests.get(key);
    }

    // ២. បើ Request នេះទើបតែទទួលបានលទ្ធផលមិនដល់ 1 វិនាទីមុន (ករណី Component Mount ២ ដងផ្ទួនគ្នា)
    const cached = recentGetCache.get(key);
    if (cached && Date.now() - cached.timestamp < DEDUPE_WINDOW_MS) {
        return Promise.resolve(cached.response);
    }

    const requestPromise = originalGet(url, config)
        .then((response) => {
            recentGetCache.set(key, {
                response,
                timestamp: Date.now(),
            });
            return response;
        })
        .finally(() => {
            inflightGetRequests.delete(key);
        });

    inflightGetRequests.set(key, requestPromise);
    return requestPromise;
};

// ពេលមាន POST / PUT / PATCH / DELETE ឱ្យសម្អាត Cache ភ្លាម ដើម្បីឱ្យទិន្នន័យថ្មីជានិច្ច
["post", "put", "patch", "delete"].forEach((method) => {
    const originalMethod = api[method].bind(api);
    api[method] = function (...args) {
        recentGetCache.clear();
        return originalMethod(...args);
    };
});

export default api;
