import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../../utils/cn";

const SIZES = {
  md: "max-w-lg",
  xl: "max-w-5xl",
};

const EXIT_MS = 150;

/**
 * Overlay + dialog panel.
 * - Click on the overlay closes (clicks inside the panel do not).
 * - Esc closes. Body scroll is locked while mounted.
 * - Fades/scales in and out. onClose runs after the exit animation.
 * `children` may be a function receiving `close` so inner buttons animate too.
 */
export default function Modal({ onClose, size = "md", labelledBy, className, children }) {
  const [closing, setClosing] = useState(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const close = useCallback(() => setClosing(true), []);

  // Let the exit animation play, then tell the parent.
  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => onCloseRef.current(), EXIT_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      onClick={close}
      data-closing={closing}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-[2px] animate-fade-in data-[closing=true]:animate-fade-out sm:items-center sm:p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        data-closing={closing}
        className={cn(
          "flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl animate-modal-in data-[closing=true]:animate-modal-out sm:max-h-[90vh] sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900",
          SIZES[size],
          className,
        )}
      >
        {typeof children === "function" ? children(close) : children}
      </div>
    </div>
  );
}
