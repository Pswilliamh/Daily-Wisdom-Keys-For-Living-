import React, { useState } from 'react';
import { Check, Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'primary';
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'default',
  label = 'Install App',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#14532D] dark:text-[#86EFAC] whitespace-nowrap shrink-0">
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Installed</span>
      </span>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'primary'
      ? 'inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5F2EC] dark:text-[#11100F] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border border-[#D6CEBE] dark:border-[#36322E] text-[#1C1917] dark:text-[#F5F2EC] hover:bg-[#EBE6DF] dark:hover:bg-[#24211E] transition-colors whitespace-nowrap shrink-0';

  return (
    <>
      <button type="button" onClick={() => void handleClick()} className={buttonClass}>
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Wisdom Keys App"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md bg-[#FBF9F5] dark:bg-[#1A1816] border border-[#D6CEBE] dark:border-[#2C2926] p-6 space-y-5 text-[#1C1917] dark:text-[#F5F2EC]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#E5DFD5] dark:border-[#2B2825]">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs text-[#9A3412] dark:text-[#E09F5A]">
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Works Offline on Phone &amp; Desktop</span>
                </div>
                <h3 className="text-xl font-serif font-semibold">
                  Install Wisdom Keys
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="p-1.5 text-[#78716C] hover:text-[#1C1917] dark:hover:text-[#F5F2EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-[#44403C] dark:text-[#D6D3D1]">
              {isIOS ? (
                <div className="space-y-2">
                  <p className="font-medium text-[#1C1917] dark:text-[#F5F2EC]">
                    On iPhone or iPad (Safari):
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed">
                    <li>
                      Tap the <strong>Share</strong> icon in Safari’s bottom toolbar.
                    </li>
                    <li>
                      Scroll down and tap <strong>Add to Home Screen</strong>.
                    </li>
                    <li>
                      Tap <strong>Add</strong> to launch Wisdom Keys like a native app with offline access.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3 text-xs leading-relaxed">
                  <div>
                    <p className="font-medium text-[#1C1917] dark:text-[#F5F2EC] mb-1">
                      On Android (Chrome):
                    </p>
                    <p>
                      Tap the <strong>menu (⋮)</strong> in the top-right corner and select{' '}
                      <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#E5DFD5] dark:border-[#2B2825]">
                    <p className="font-medium text-[#1C1917] dark:text-[#F5F2EC] mb-1">
                      On iPhone / iPad (Safari):
                    </p>
                    <p>
                      Tap <strong>Share</strong> in Safari, then choose{' '}
                      <strong>Add to Home Screen</strong>.
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#E5DFD5] dark:border-[#2B2825]">
                    <p className="font-medium text-[#1C1917] dark:text-[#F5F2EC] mb-1">
                      On Desktop (Chrome / Edge):
                    </p>
                    <p>
                      Click the <strong>Install icon</strong> on the right side of your browser’s address bar (or open the app outside the embedded preview).
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-xs font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5F2EC] dark:text-[#11100F] hover:opacity-90"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
