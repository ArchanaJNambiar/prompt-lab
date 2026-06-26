import React from 'react';

interface ConfirmationDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Execute Change',
  cancelText = 'Keep Previous',
  onConfirm,
  onCancel
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm transition-opacity"
        onClick={onCancel}
      />
      
      {/* Elegant Obsidian Card container */}
      <div className="relative w-full max-w-md bg-stone-900 border border-stone-800 border-t-4 border-t-rose-600 rounded p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex flex-col gap-3">
          <h3 className="font-serif text-lg font-bold text-stone-100 tracking-wide uppercase">
            {title}
          </h3>
          <p className="text-stone-300 text-xs leading-relaxed font-sans font-light">
            {message}
          </p>
        </div>

        {/* Buttons tray */}
        <div className="mt-6 flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 bg-stone-950 border border-stone-850 hover:border-stone-600 hover:text-stone-200 text-stone-400 text-[11px] font-bold uppercase tracking-wider rounded cursor-pointer transition-all"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
            }}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-stone-950 text-[11px] font-bold uppercase tracking-wider rounded border border-rose-600 cursor-pointer shadow-[2px_2px_0px_rgba(254,244,244,0.9)] transition-all"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
