import React, { useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { SAFETY_DATA, SITE_META } from '../data/guideData';

interface FooterBarProps {
  transparent?: boolean;
  onOpenSafety: () => void;
}

export const FooterBar: React.FC<FooterBarProps> = ({ transparent = false, onOpenSafety }) => {
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  return (
    <>
      <footer
        className={`relative z-10 shrink-0 pb-16 md:pb-0 ${
          transparent
            ? 'bg-transparent'
            : 'border-t border-[var(--sage-line)] bg-[#f4f5ee]'
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-[11px] sm:px-8 lg:h-10 lg:flex-nowrap lg:px-12 lg:py-0 ${
            transparent ? 'text-[#3c4830]' : 'text-[var(--sage-ink-muted)]'
          }`}
        >
          <span className="font-mono-num tracking-wide text-[var(--sage-ink-soft)]">
            NCWU × UrFU · YEKATERINBURG
          </span>

          <span className="hidden lg:inline">
            部分流程与费用具时效性，办理前请在微信群核实最新通知
          </span>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenSafety}
              className="font-mono-num text-[var(--sage-ink-soft)] transition hover:text-[var(--sage-ink)]"
            >
              领保 {SAFETY_DATA.yekaterinburg.phoneDisplay}
            </button>
            <button
              type="button"
              onClick={() => setShowDisclaimer(true)}
              className="transition hover:text-[var(--sage-ink)]"
            >
              免责声明
            </button>
            <a
              href={SITE_META.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 transition hover:text-[var(--sage-ink)]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>

      {showDisclaimer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setShowDisclaimer(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--sage-line-strong)] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--sage-line)] pb-3">
              <h3 className="text-sm font-semibold text-[var(--sage-ink)]">时效提醒与免责声明</h3>
              <button
                type="button"
                onClick={() => setShowDisclaimer(false)}
                aria-label="关闭免责声明"
                className="text-[var(--sage-ink-muted)] hover:text-[var(--sage-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs leading-6 text-[var(--sage-ink-soft)]">
              <p className="border-l-2 border-[var(--moss-btn)] pl-3 text-[var(--sage-ink)]">
                {SITE_META.freshnessNotice}
              </p>
              {SITE_META.disclaimerLines.map((line, i) => (
                <p key={i}>· {line}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
