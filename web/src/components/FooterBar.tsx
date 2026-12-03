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
        className={`relative z-10 shrink-0 pb-20 md:pb-0 ${
          transparent ? 'bg-transparent' : 'border-t border-black/[0.09] bg-white'
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-5 gap-y-1.5 px-5 py-3 text-[13px] sm:px-8 lg:h-11 lg:flex-nowrap lg:px-12 lg:py-0 ${
            transparent
              ? 'font-medium text-[#2c3822] [text-shadow:0_1px_12px_rgba(238,240,228,0.9)]'
              : 'text-[#555553]'
          }`}
        >
          <span className="font-mono-num tracking-wide">
            NCWU × UrFU · YEKATERINBURG · МИРА 17
          </span>

          <span className="hidden xl:inline">
            部分流程与费用具时效性，办理前请在微信群核实最新通知
          </span>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenSafety}
              className="font-mono-num transition hover:opacity-70"
            >
              领保 {SAFETY_DATA.yekaterinburg.phoneDisplay}
            </button>
            <button
              type="button"
              onClick={() => setShowDisclaimer(true)}
              className="transition hover:opacity-70"
            >
              免责声明
            </button>
            <a
              href={SITE_META.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 transition hover:opacity-70"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </footer>

      {showDisclaimer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          onClick={() => setShowDisclaimer(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-black/15 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-black/10 pb-3">
              <h3 className="text-base font-semibold text-black">时效提醒与免责声明</h3>
              <button
                type="button"
                onClick={() => setShowDisclaimer(false)}
                aria-label="关闭免责声明"
                className="text-black/50 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm leading-7 text-black/75">
              <p className="border-l-2 border-black pl-3.5 font-medium text-black">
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
