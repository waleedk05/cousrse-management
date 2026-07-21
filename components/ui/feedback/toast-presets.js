"use client";

import { toast } from "sonner";

export function showSuccessToast(message, description) {
  toast.success(message, { description });
}

export function showWarningToast(message, description) {
  toast.warning(message, { description });
}

export function showErrorToast(message, description) {
  toast.error(message, { description });
}

export function showInfoToast(message, description) {
  toast.info(message, { description });
}

export function showLoadingToast(message) {
  return toast.loading(message);
}

export function showUndoToast(message, onUndo) {
  toast(message, {
    action: {
      label: "Undo",
      onClick: onUndo,
    },
  });
}
