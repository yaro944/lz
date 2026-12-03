import React, { useState } from 'react';
import { AlertTriangle, ExternalLink, Info, PhoneCall, X } from 'lucide-react';
import { SAFETY_DATA, SITE_META } from '../data/guideData';

interface FooterBarProps {
  compact?: boolean;
  onOpenSafety: () => void;
}

export const FooterBar: React.FC<FooterBarProps> = ({ compact = false, onOpenSafety }) => {
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  if (compact) {
    return (
      <>
        <footer className="relative z-10 shrink-0 border-t border-[var(--border)] bg-[var(--surface)]/80 pb-20 backdrop-blur-md md:pb-0">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2.5 text-[11px] text-[var(--ink-muted)] lg:h-11 lg:flex-nowrap lg:px-8 lg:py-0">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-num font-semibold text-[var(--ink-secondary)]">
                NCWU × UrFU
              </span>
              <span className="opacity-30">/</span>
              <span className="hidden sm:inline">由李智维护 · 华水学长共建</span>
            </div>

            <div className="hidden items-center gap-1.5 text-[var(--ink-secondary)] xl:flex">
              <AlertTriangle className="h-3.5 w-3.5 text-[var(--urfu)]" />
              <span>部分流程与费用具时效性，办理前请在微信群核实最新通知</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenSafety}
                className="font-mono-num inline-flex items-center gap-1 font-semibold text-[var(--urfu)] transition hover:underline"
              >
                <PhoneCall className="h-3 w-3" />
                <span>叶卡领保 {SAFETY_DATA.yekaterinburg.phoneDisplay}</span>
              </button>
              <span className="opacity-30">|</span>
              <button
                type="button"
                onClick={() => setShowDisclaimer(true)}
                className="inline-flex items-center gap-1 transition hover:text-[var(--ink)]"
              >
                <Info className="h-3 w-3" />
                <span>免责声明</span>
              </button>
              <a
                href={SITE_META.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1 transition hover:text-[var(--ink)] sm:inline-flex"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </footer>

        {showDisclaimer && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setShowDisclaimer(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-bold text-[var(--ink)]">时效提醒与免责声明</h3>
                <button
                  type="button"
                  onClick={() => setShowDisclaimer(false)}
                  aria-label="关闭免责声明"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                <p className="rounded-xl border border-[var(--border)] bg-[var(--urfu-soft)] p-3 text-xs text-[var(--ink)]">
                  <strong className="mr-1 text-[var(--urfu)]">⚠ 时效提醒：</strong>
                  {SITE_META.freshnessNotice}
                </p>
                {SITE_META.disclaimerLines.map((line, i) => (
                  <p key={i} className="text-xs leading-6">
                    · {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  /* Expanded Footer.design architectural footer for scrollable views (/market) */
  return (
    <footer className="mt-12 border-t border-[var(--border)] bg-[var(--bg-elevated)]/70">
      <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 overflow-hidden rounded-md border border-[var(--border-strong)]">
                <span className="h-full w-1/2 bg-[var(--ncwu-solid)]" />
                <span className="h-full w-1/2 bg-[var(--urfu-solid)]" />
              </span>
              <span className="text-sm font-extrabold tracking-tight text-[var(--ink)]">
                NCWU × UrFU 留学门户
              </span>
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-[var(--ink-secondary)]">
              {SITE_META.heroDescription}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              交易红线与免责
            </p>
            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <li>· 本平台仅作信息展示与校内撮合，不提供在线支付与担保</li>
              <li>· 严禁发布私下换汇、违禁物品及任何违反俄中法律的内容</li>
              <li>· 请优先选择乌大校内/宿舍楼下面交验货，谨防远程转账诈骗</li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              叶卡捷琳堡领事保护
            </p>
            <div className="mt-3 space-y-1.5 text-xs text-[var(--ink-secondary)]">
              <p>{SAFETY_DATA.yekaterinburg.addressZh}</p>
              <p className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                {SAFETY_DATA.yekaterinburg.addressRu}
              </p>
              <a
                href={SAFETY_DATA.yekaterinburg.phoneHref}
                className="font-mono-num mt-2 inline-flex items-center gap-1.5 font-bold text-[var(--urfu)] hover:underline"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {SAFETY_DATA.yekaterinburg.phoneDisplay}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5 text-[11px] text-[var(--ink-muted)]">
          <span>© 2026 NCWU × UrFU 留学指南 · 由李智与华水学长共同维护 · 仅供学习与生活参考</span>
          <a
            href={SITE_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[var(--ink)]"
          >
            <span>github.com/yaro944/lz</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
};
