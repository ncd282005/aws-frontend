import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function Snackbar({ message, type = "success", open, onClose, duration = 4000 }) {
  useEffect(() => {
    if (open && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [open, duration, onClose]);

  if (!open) return null;

  const bgColor = type === "error" ? "bg-red-50" : "bg-green-50";
  const borderColor = type === "error" ? "border-red-200" : "border-green-200";
  const textColor = type === "error" ? "text-red-800" : "text-green-800";
  const iconBgColor = type === "error" ? "bg-red-500" : "bg-green-500";

  return createPortal(
    <div
      className={`fixed top-4 right-4 z-[9999] min-w-[300px] max-w-[500px] rounded-lg border ${borderColor} ${bgColor} shadow-lg p-4`}
      style={{
        animation: "slideInRight 0.3s ease-out",
      }}
    >
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 w-6 h-6 rounded-full ${iconBgColor} flex items-center justify-center`}>
          {type === "error" ? (
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </div>
        <div className="flex-1">
          <p className={`text-sm font-medium ${textColor}`}>{message}</p>
        </div>
        <button
          onClick={onClose}
          className={`flex-shrink-0 ml-2 transition-colors ${
            type === "error" 
              ? "text-red-600 hover:text-red-800" 
              : "text-green-600 hover:text-green-800"
          }`}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>,
    document.body
  );
}

