// Tiny class-name joiner (no dependency).
export const cn = (...parts) => parts.filter(Boolean).join(" ");
