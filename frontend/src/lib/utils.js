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

export function getNepalMaxBookingDate(months = 2) {
    const nepal = new Date(Date.now() + NEPAL_OFFSET_MS);
    const year = nepal.getUTCFullYear();
    const month = nepal.getUTCMonth();
    const day = nepal.getUTCDate();
    const target = new Date(Date.UTC(year, month + months, 1));
    const maxDayInTarget = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    const clampedDay = Math.min(day, maxDayInTarget);
    const ty = target.getUTCFullYear();
    const tm = String(target.getUTCMonth() + 1).padStart(2, "0");
    const td = String(clampedDay).padStart(2, "0");
    return `${ty}-${tm}-${td}`;
}

export function formatDoctorName(name, fallback = "Specialist") {
    const trimmed = (name || "").trim();
    if (!trimmed) return `Dr. ${fallback}`;
    return /^dr\.?\s+/i.test(trimmed) ? trimmed : `Dr. ${trimmed}`;
}
