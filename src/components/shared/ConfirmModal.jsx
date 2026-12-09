import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

// A proper in-app confirm popup (replaces the browser's window.confirm dialog).
// Usage:
//   <ConfirmModal
//     open={confirm !== null}
//     title="Delete user?"
//     message={`Are you sure you want to delete "${name}"? This action cannot be undone.`}
//     confirmLabel="Delete"
//     danger
//     loading={actionLoading}
//     onCancel={() => setConfirm(null)}
//     onConfirm={runConfirmedAction}
//   />
export default function ConfirmModal({
    open,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    danger = false,
    loading = false,
    onCancel,
    onConfirm,
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => {
            if (e.key === "Escape") onCancel?.();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onCancel]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60"
            onClick={onCancel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <div
                className="card w-full max-w-md bg-base-100 border border-base-300 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="card-body">
                    <div className="flex items-start gap-3">
                        {danger && (
                            <span className="flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-error/15 text-error">
                                <AlertTriangle className="w-5 h-5" />
                            </span>
                        )}
                        <div className="min-w-0">
                            <h3 className="font-bold text-lg leading-snug">{title}</h3>
                            {message && (
                                <p className="text-sm text-base-content/70 mt-1 break-words">{message}</p>
                            )}
                        </div>
                    </div>
                    <div className="card-actions justify-end mt-5 gap-2">
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            {cancelLabel}
                        </button>
                        <button
                            type="button"
                            className={`btn ${danger ? "btn-error" : "btn-primary"}`}
                            onClick={onConfirm}
                            disabled={loading}
                        >
                            {loading && <span className="loading loading-spinner loading-xs"></span>}
                            {confirmLabel}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
