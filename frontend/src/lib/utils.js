import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const NEPAL_OFFSET_MS = (5 * 60 + 45) * 60 * 1000;

export function getNepalToday() {
    const nepal = new Date(Date.now() + NEPAL_OFFSET_MS);
    const year = nepal.getUTCFullYear();
    const month = String(nepal.getUTCMonth() + 1).padStart(2, "0");
    const day = String(nepal.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

export function formatDoctorName(name, fallback = "Specialist") {
    const trimmed = (name || "").trim();
    if (!trimmed) return `Dr. ${fallback}`;
    return /^dr\.?\s+/i.test(trimmed) ? trimmed : `Dr. ${trimmed}`;
}
