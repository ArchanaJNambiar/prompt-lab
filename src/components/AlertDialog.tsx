import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface AlertDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  closeText?: string;
  onClose: () => void;
}

export const AlertDialog: React.FC<AlertDialogProps> = ({
  isOpen,
  title,
  message,
  closeText = 'Acknowledge',
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Dialog body */}
      <div className="relative w-full max-w-sm bg-stone-950 border border-stone-800 border-t-4 border-t-amber-500 rounded p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex gap-3 items-start">
          <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={18} />
          <div className="flex flex-col gap-1.5">
            <h3 className="font-serif text-sm font-bold text-stone-100 tracking-wide uppercase">
              {title}
            </h3>
            <p className="text-stone-300 text-xs leading-relaxed font-sans font-light">
              {message}
            </p>
          </div>
        </div>

        {/* Buttons tray */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-stone-900 border border-stone-800 hover:border-stone-600 text-stone-300 text-[10px] font-bold uppercase tracking-wider rounded cursor-pointer transition-all"
          >
            {closeText}
          </button>
        </div>
      </div>
    </div>
  );
};
