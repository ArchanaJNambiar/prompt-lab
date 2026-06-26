import React, { useState } from 'react';
import { X, Volume2, HardDrive, ShieldCheck, Key } from 'lucide-react';
import { ConfirmationDialog } from './ConfirmationDialog';

interface SettingsModalProps {
  isOpen: boolean;
  soundEnabled: boolean;
  themeColor: string;
  apiKey: string;
  onClose: () => void;
  onToggleSound: (val: boolean) => void;
  onChangeTheme: (color: string) => void;
  onClearData: () => void;
  onSaveApiKey: (key: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  soundEnabled,
  themeColor,
  apiKey,
  onClose,
  onToggleSound,
  onChangeTheme,
  onClearData,
  onSaveApiKey,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [inputKey, setInputKey] = useState(apiKey);

  React.useEffect(() => {
    if (isOpen) {
      setInputKey(apiKey);
    }
  }, [isOpen, apiKey]);

  if (!isOpen) return null;

  // Theme configuration definitions
  const themes = [
    { key: 'amber-gold', bg: '#e11d48', label: 'Crimson Burgundy' },
    { key: 'coral-peach', bg: '#ff7a59', label: 'Vibrant Terracotta' },
    { key: 'sky-blue', bg: '#06b6d4', label: 'Cyan Blue' },
    { key: 'eucalyptus-mint', bg: '#10b981', label: 'Eucalyptus Mint' },
    { key: 'lavender-mist', bg: '#a855f7', label: 'Imperial Purple' },
    { key: 'terracotta', bg: '#f97316', label: 'Sienna Clay' },
    { key: 'sunshine-yellow', bg: '#f59e0b', label: 'Ochre Gold' },
    { key: 'forest-green', bg: '#22c55e', label: 'Sage Botanical' }
  ];

  const handleSave = () => {
    onSaveApiKey(inputKey);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all">
        <div className="w-full max-w-md bg-stone-900 border-2 border-stone-800 rounded p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transform scale-100 transition-transform">
          
          {/* Header */}
          <div className="flex justify-between items-center border-b-2 border-double border-stone-800 pb-3 mb-5">
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-lg font-bold text-stone-100">
                Configuration Settings
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-stone-400 hover:text-stone-100 p-1 rounded-full cursor-pointer transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Content Body */}
          <div className="flex flex-col gap-5">
            
            {/* Security Alert Banner */}
            <div className="flex gap-2.5 bg-emerald-950/20 border border-emerald-900/40 p-3 rounded text-[11px] text-emerald-400">
              <ShieldCheck size={16} className="shrink-0 text-emerald-400 mt-0.5" />
              <div className="flex flex-col">
                <span className="font-bold">Secured Runtime Sandbox</span>
                <span className="text-emerald-500 mt-0.5 leading-relaxed">
                  Gemini API instructions process securely on your server backend. Environment credentials are proxy-mapped from your local settings.
                </span>
              </div>
            </div>

            {/* Google AI Studio API Key input */}
            <div className="flex flex-col gap-1.5 bg-stone-950/30 border border-stone-850 p-3.5 rounded">
              <div className="flex items-center gap-2 mb-1">
                <Key size={14} className="text-stone-400" />
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                  Google AI Studio API Key
                </label>
              </div>
              <input
                type="password"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="Paste your AI Studio API key (AIzaSy...)"
                className="w-full px-3 py-2 bg-stone-950 border border-stone-850 hover:border-stone-700 focus:border-rose-500 text-stone-100 text-xs rounded outline-none transition-all font-mono"
              />
              <p className="text-[9px] text-stone-500 mt-1 leading-normal">
                Saves locally to your browser's <code className="text-stone-400 font-mono">localStorage</code> under the key <code className="text-stone-400 font-mono">catalyst_api_key</code>. Replaced with sandbox mode when empty.
              </p>
            </div>

            {/* Interface Swatches Theme */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-sans">
                Interface Styling Ink
              </label>
              <div className="grid grid-cols-4 gap-2.5 mt-1">
                {themes.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => onChangeTheme(t.key)}
                    className={`relative h-10 w-full rounded border cursor-pointer transition-all ${
                      themeColor === t.key
                        ? 'border-2 border-stone-100 scale-105 shadow-md'
                        : 'border-stone-800 hover:scale-103'
                    }`}
                    style={{ backgroundColor: t.bg }}
                    title={t.label}
                  />
                ))}
              </div>
            </div>

            {/* Audio Sounds settings */}
            <div className="flex items-center justify-between bg-stone-950/30 border border-stone-850 p-3.5 rounded mt-1">
              <div className="flex items-center gap-2.5">
                <Volume2 size={16} className="text-stone-400" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-stone-200">Micro Sound FX</span>
                  <span className="text-[10px] text-stone-500 mt-0.5">Tactile acoustic sound feedback</span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => onToggleSound(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-stone-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-stone-300 after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600 peer-checked:after:bg-stone-900" />
              </label>
            </div>

            {/* Wipe local state */}
            <div className="flex items-center justify-between bg-stone-950/30 border border-stone-850 p-3.5 rounded">
              <div className="flex items-center gap-2.5">
                <HardDrive size={16} className="text-stone-400" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-stone-200">Wipe Data Cache</span>
                  <span className="text-[10px] text-stone-500 mt-0.5">Purges registered benchmarks</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirm(true)}
                className="px-2.5 py-1.5 bg-transparent hover:bg-red-950/10 border border-red-900/60 hover:border-red-600 text-rose-500 hover:text-rose-400 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer transition-all"
              >
                Clear Local
              </button>
            </div>

          </div>

          {/* Action Footer */}
          <div className="mt-6 pt-4 border-t border-stone-850 flex justify-end">
            <button
              onClick={handleSave}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-stone-950 font-sans text-xs font-bold uppercase tracking-wider rounded border border-rose-600 shadow-[2px_2px_0px_rgba(254,244,244,0.9)] hover:translate-y-[-1px] active:translate-y-[1px] transition-all cursor-pointer font-extrabold"
            >
              Save Settings
            </button>
          </div>

        </div>
      </div>

      <ConfirmationDialog
        isOpen={showConfirm}
        title="Purge Data Cache?"
        message="Are you sure you want to clear all locally saved prompts, checkpoint registers, and benchmarks from your browser cache? This cannot be undone."
        confirmText="Confirm Purge"
        cancelText="Cancel"
        onConfirm={() => {
          onClearData();
          setShowConfirm(false);
        }}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
};
