import React from 'react';
import Modal from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'default';
}

export default function ConfirmDialog({
  isOpen, onClose, onConfirm, title, message,
  confirmText = 'Confirm', cancelText = 'Cancel', variant = 'default'
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <p className="text-warmGray-600 mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button onClick={onClose} className="btn-secondary">{cancelText}</button>
        <button
          onClick={() => { onConfirm(); onClose(); }}
          className={variant === 'danger'
            ? 'px-6 py-3 bg-status-danger text-white rounded-calm font-medium hover:opacity-90 transition-opacity'
            : 'btn-primary'}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
