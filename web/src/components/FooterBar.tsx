import React, { useState } from 'react';
import { ArrowUpRight, PhoneCall, X } from 'lucide-react';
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
        <footer className="relative z-10 shrink-0 border-t border-[var(--line)] bg-[var(--bg)] pb-16 md:pb-0">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2.5 text-[11px] text-[var(--ink-muted)] lg:h-10 lg:flex-nowrap lg:px-10 lg:py-0">
            <span className="font-mono-num tracking-wide text-[var(--ink-secondary)]">
              NCWU / UrFU · YEKATERINBURG
            </span>

            <span className="hidden lg:inline">
              部分办理流程与费用具时效性，办理前请在微信群核实最新通知
            </span>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onOpenSafety}
                className="font-mono-num text-[var(--ink-secondary)] transition hover:text-[var(--accent)]"
              >
                领保 {SAFETY_DATA.yekaterinburg.phoneDisplay}
              </button>
              <button
                type="button"
                onClick={() => setShowDisclaimer(true)}
                className="transition hover:text-[var(--ink)]"
              >
                免责与鸣谢
              </button>
              <a
                href={SITE_META.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 transition hover:text-[var(--ink)]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3" />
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
              className="w-full max-w-md rounded-md border border-[var(--line-strong)] bg-[var(--surface)] p-6"
              style={{ boxShadow: 'var(--modal-shadow)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between border-b border-[var(--line)] pb-3">
                <h3 className="text-sm font-semibold tracking-tight text-[var(--ink)]">
                  时效提醒、免责声明与图片鸣谢
                </h3>
                <button
                  type="button"
                  onClick={() => setShowDisclaimer(false)}
                  aria-label="关闭免责声明"
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2.5 text-xs leading-6 text-[var(--ink-secondary)]">
                <p className="border-l-2 border-[var(--accent)] pl-3 text-[var(--ink)]">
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
  }

  /* Expanded Footer.design Architectural Footer for scrollable Marketplace */
  return (
    <footer className="mt-16 border-t border-[var(--line)] bg-[var(--bg-subtle)]/50 pb-16 md:pb-0">
      <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              NCWU / UrFU · YEKATERINBURG
            </p>
            <p className="mt-3 text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
              把走过的路，留给后来出发的人。
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[var(--ink-secondary)]">
              {SITE_META.heroDescription}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              交易规范与免责
            </p>
            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <li>· 本平台仅作信息展示与校内撮合，不提供在线支付与担保</li>
              <li>· 严禁发布私下换汇、违禁物品及任何违反法律的内容</li>
              <li>· 请优先选择乌大校内/宿舍楼下面交验货，谨防远程转账诈骗</li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              叶卡捷琳堡领事保护
            </p>
            <div className="mt-3 space-y-1 text-xs text-[var(--ink-secondary)]">
              <p>{SAFETY_DATA.yekaterinburg.addressZh}</p>
              <p className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                {SAFETY_DATA.yekaterinburg.addressRu}
              </p>
              <a
                href={SAFETY_DATA.yekaterinburg.phoneHref}
                className="font-mono-num mt-2 inline-flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {SAFETY_DATA.yekaterinburg.phoneDisplay}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5 text-[11px] text-[var(--ink-muted)]">
          <span>NCWU × UrFU 留学指南与校园二手集市 · 仅供学习与生活参考</span>
          <a
            href={SITE_META.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[var(--ink)]"
          >
            <span>github.com/yaro944/lz</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
};
