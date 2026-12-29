"use client";

import { useEffect, useId, useRef } from "react";

/** Event handler for anything inside a Modal that should close it. */
export function closeModal(e: React.SyntheticEvent<HTMLElement>) {
  e.currentTarget.closest("dialog")?.close();
}

/**
 * Modal dialog, open while mounted. Close it with `closeModal`, so the browser
 * returns focus to the button that opened it.
 * Set `keepOpen` on forms, so a stray click outside does not lose typed text.
 */
export default function Modal({
  title,
  subtitle,
  keepOpen = false,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  keepOpen?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => !keepOpen && e.target === e.currentTarget && closeModal(e)}
      aria-labelledby={titleId}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl p-0 backdrop:bg-ink/50"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
          </div>
          <button type="button" onClick={closeModal} className="btn">
            Close
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
