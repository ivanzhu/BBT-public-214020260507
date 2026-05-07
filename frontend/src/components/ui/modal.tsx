import React from "react";
import { Button } from "./button";

interface ModalProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ open, title, onClose, children }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl ring-1 ring-black/10">
        <div className="flex items-center justify-between px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 hover:cursor-pointer"
          >
            X
          </Button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  );
};
