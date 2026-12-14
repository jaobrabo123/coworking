import deburr from "lodash.deburr";

export function normalizeString(strings: string[]): string[];
export function normalizeString(string: string): string;
export function normalizeString(strings: string | string[]) {
    if (Array.isArray(strings)) return strings.map(st => deburr(st.trim().toLowerCase()));
    return deburr(strings.trim().toLowerCase());
}

export function toArray<T>(value: T | T[]): T[] {
    return Array.isArray(value) ? value : [value];
}

export function nameFromEmail(email: string, maxLength?: number): string {
    const name = email.split("@")[0];
    return maxLength === undefined ? name : name.slice(0, maxLength);
}
