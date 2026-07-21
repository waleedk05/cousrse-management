"use client";

import { useEffect } from "react";

export function useUnsavedChanges(
  isDirty,
  message = "You have unsaved changes. Leave this page?",
) {
  useEffect(() => {
    if (!isDirty) return;

    function onBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = message;
      return message;
    }

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty, message]);
}
