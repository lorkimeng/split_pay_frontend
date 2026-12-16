export function formatCurrency(amount, currency = "KHR") {
    const num = Number(amount || 0);
    if (currency === "USD") {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 2,
        }).format(num);
    }
    return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(num)} ៛`;
}

export const parseValidDate = (rawDate) => {
    if (!rawDate) return null;

    if (rawDate instanceof Date) {
        return Number.isNaN(rawDate.getTime()) ? null : rawDate;
    }

    // Support MongoDB Extended JSON: { $date: { $numberLong: "..." } } or { $date: "..." }
    if (typeof rawDate === "object" && rawDate.$date !== undefined) {
        const inner =
            typeof rawDate.$date === "object" && rawDate.$date !== null
                ? rawDate.$date.$numberLong || rawDate.$date.$date
                : rawDate.$date;

        const asNumber = Number(inner);
        const parsed = Number.isNaN(asNumber)
            ? new Date(inner)
            : new Date(asNumber);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    // Support ISO String or Unix Timestamp (number)
    const parsed = new Date(rawDate);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Format date for UI display (Ex: "13 Dec 2026" or "13 Dec 2026, 06:44 PM")
 */
export const formatShortDate = (rawDate, includeTime = false) => {
    const date = parseValidDate(rawDate);
    if (!date) return "—";

    const options = {
        day: "2-digit",
        month: "short",
        year: "numeric",
    };

    if (includeTime) {
        options.hour = "2-digit";
        options.minute = "2-digit";
    }

    return date.toLocaleDateString("en-GB", options);
};

export const parseNumericValue = (formattedVal) => {
    if (
        formattedVal === null ||
        formattedVal === undefined ||
        formattedVal === ""
    ) {
        return 0;
    }
    const cleaned = String(formattedVal).replace(/,/g, "").trim();
    const num = Number(cleaned);
    return Number.isNaN(num) ? 0 : num;
};

export const formatNumberInput = (rawVal, maxDecimals = 2) => {
    if (rawVal === null || rawVal === undefined || rawVal === "") return "";

    const cleaned = String(rawVal).replace(/[^0-9.]/g, "");
    if (!cleaned) return "";

    const parts = cleaned.split(".");
    let integerPart = parts[0] || "";
    const decimalPart =
        parts.length > 1 ? parts[1].slice(0, maxDecimals) : null;

    integerPart = integerPart.replace(/^0+(?=\d)/, "");
    if (integerPart === "" && decimalPart !== null) {
        integerPart = "0";
    }

    const formattedInt = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    return decimalPart !== null
        ? `${formattedInt}.${decimalPart}`
        : formattedInt;
};

export const formatNumber = (amount, maxDecimals = 2) => {
    const num = Number(amount || 0);
    if (Number.isNaN(num) || num === 0) return "0";
    return num.toLocaleString("en-US", {
        minimumFractionDigits: num % 1 === 0 ? 0 : maxDecimals,
        maximumFractionDigits: maxDecimals,
    });
};
