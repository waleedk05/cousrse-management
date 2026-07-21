"use client";

import { AlertTriangle, CheckCircle2, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/buttons/button-system";

function ActionFooter({ confirmLabel, onConfirm, onCancel, danger = false }) {
  return (
    <>
      <Button variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
      <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </>
  );
}

export function ConfirmDialog({ open, onOpenChange, title, message, onConfirm }) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={
        <ActionFooter
          confirmLabel="Confirm"
          onConfirm={onConfirm}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      {message}
    </Modal>
  );
}

export function DeleteDialog({
  open,
  onOpenChange,
  title = "Delete Item",
  message,
  onDelete,
}) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={
        <ActionFooter
          confirmLabel="Delete"
          danger
          onConfirm={onDelete}
          onCancel={() => onOpenChange(false)}
        />
      }
    >
      <div className="flex items-start gap-3">
        <Trash2 className="mt-0.5 h-4 w-4 text-danger" aria-hidden="true" />
        <p>{message}</p>
      </div>
    </Modal>
  );
}

export function AlertDialog({ open, onOpenChange, title = "Alert", message }) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={<Button onClick={() => onOpenChange(false)}>Understood</Button>}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 text-warning" aria-hidden="true" />
        <p>{message}</p>
      </div>
    </Modal>
  );
}

export function SuccessDialog({ open, onOpenChange, title = "Success", message }) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={<Button onClick={() => onOpenChange(false)}>Continue</Button>}
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-4 w-4 text-success" aria-hidden="true" />
        <p>{message}</p>
      </div>
    </Modal>
  );
}
