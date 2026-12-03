import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, PhoneCall } from 'lucide-react';
import { GuideCategoryId, SAFETY_DATA, SITE_META } from '../data/guideData';
import type { MarketListing } from '../types/market';
import { assetUrl } from '../utils/assetUrl';

interface HomePortalProps {
  listings: MarketListing[];
  onOpenGuide: (category: GuideCategoryId) => void;
  onOpenMarket: (itemId?: string) => void;
}

function formatZoneTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export const HomePortal: React.FC<HomePortalProps> = ({
  listings,
  onOpenGuide,
  onOpenMarket,
}) => {
  const [times, setTimes] = useState(() => ({
    zz: formatZoneTime('Asia/Shanghai'),
    ekb: formatZoneTime('Asia/Yekaterinburg'),
  }));
  const [hoveredIdx, setHoveredIdx] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimes({
        zz: formatZoneTime('Asia/Shanghai'),
        ekb: formatZoneTime('Asia/Yekaterinburg'),
      });
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const activeListings = listings.filter((item) => item.status !== 'sold');
  const latestItem = activeListings[0];

  const directoryItems = [
    {
      index: '01',
      title: '校园二手集市',
      desc: latestItem
        ? `出售与求购 · ₽/¥ 双币面交 · 最新：${latestItem.title.slice(0, 18)}${latestItem.title.length > 18 ? '…' : ''}`
        : '出售与求购 · ₽/¥ 双币 · 宿舍面交 · 微信群海报',
      meta: `${activeListings.length} 件活跃`,
      accentMeta: true,
      action: () => onOpenMarket(),
    },
    {
      index: '02',
      title: '行前培训',
      desc: '驻俄使馆行前提醒全文 · 签证护照 · 入境与换汇安全',
      meta: '5 章',
      accentMeta: false,
      action: () => onOpenGuide('predeparture'),
    },
    {
      index: '03',
      title: '俄区必备 App',
      desc: 'Telegram · 2ГИС · Yandex Go · Ozon · Wildberries · Госуслуги',
      meta: '11 款',
      accentMeta: false,
      action: () => onOpenGuide('apps'),
    },
    {
      index: '04',
      title: '来叶卡办理手续',
      desc: '移民局指纹卡 · 延签原件复印清单 · 校医院与艾检 109 路线',
      meta: '3 项',
      accentMeta: false,
      action: () => onOpenGuide('procedures'),
    },
    {
      index: '05',
      title: '实用资料与认证',
      desc: '毕业档案存放 · 《专业认证.pdf》 · УрФУ 软著专利 · 博客',
      meta: '4 项',
      accentMeta: false,
      action: () => onOpenGuide('resources'),
    },
    {
      index: '06',
      title: '升学与科研',
      desc: 'CSC 研修计划写法 · 申博 9 步准备 · 博联 · VAK 期刊列表',
      meta: '4 项',
      accentMeta: false,
      action: () => onOpenGuide('academic'),
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:min-h-0 lg:overflow-hidden">
      <div className="grid flex-1 grid-cols-1 divide-y divide-[var(--line)] lg:min-h-0 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* LEFT PANE — Editorial Hero Typography + Real UrFU Architectural Photography */}
        <section className="flex flex-col justify-between gap-6 px-5 py-6 sm:px-8 lg:col-span-6 lg:min-h-0 lg:gap-4 lg:px-10 lg:py-6 xl:px-14 xl:py-9">
          {/* Top Archival Coordinates & Dual Clock */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.12em] uppercase text-[var(--ink-muted)]"
          >
            <span className="font-mono-num">YEKATERINBURG · 56°50′N 60°36′E</span>
            <span className="font-mono-num flex items-center gap-2 text-[var(--ink-secondary)]">
              <span>郑州 {times.zz}</span>
              <span className="opacity-35">/</span>
              <span>叶卡 {times.ekb}</span>
            </span>
          </motion.div>

          {/* Monumental Editorial Display Typography */}
          <div className="my-auto py-1 lg:py-2">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="text-[clamp(1.85rem,3.6vw,3.55rem)] font-semibold leading-[1.15] tracking-[-0.04em] text-[var(--ink)]"
            >
              把走过的路，
              <br />
              留给<span className="text-[var(--accent)]">后来出发的人</span>。
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3.5 max-w-md text-[14px] leading-relaxed text-[var(--ink-secondary)]"
            >
              {SITE_META.heroDescription}
            </motion.p>

            {/* Restrained Action Row */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 flex flex-wrap items-center gap-6 xl:mt-6"
            >
              <button
                type="button"
                onClick={() => onOpenMarket()}
                className="btn-gallery group h-10 gap-2.5 rounded-full px-5 text-[13px] font-medium"
              >
                <span>进入二手集市</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => onOpenGuide('predeparture')}
                className="link-editorial gap-1 text-[13px] font-medium text-[var(--ink)]"
              >
                <span>翻阅留学指南</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              </button>
            </motion.div>
          </div>

          {/* Monumental Architectural Photograph of UrFU Main Building (Mira 19) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="group relative aspect-[16/7.2] w-full shrink-0 overflow-hidden rounded-sm border border-[var(--line)] bg-[var(--bg-subtle)] lg:max-h-[220px] xl:max-h-[268px]"
          >
            <img
              src={assetUrl('images/urfu-main.jpg')}
              alt="乌拉尔联邦大学主楼建筑立面"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </motion.div>
        </section>

        {/* RIGHT PANE — Swiss Hairline Interactive Directory Index (Minimal.gallery / Recent) */}
        <section className="flex flex-col justify-between lg:col-span-6 lg:min-h-0">
          {/* Index Section Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] px-5 py-3 text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] sm:px-8 lg:px-10">
            <span className="font-mono-num">INDEX · 导航目录</span>
            <span className="font-mono-num">01 — 06</span>
          </div>

          {/* 6 Full-Bleed Hairline Rows */}
          <div className="flex flex-1 flex-col divide-y divide-[var(--line)] lg:min-h-0">
            {directoryItems.map((item, idx) => {
              const isDimmed = hoveredIdx !== null && hoveredIdx !== item.index;
              return (
                <motion.button
                  key={item.index}
                  type="button"
                  onClick={item.action}
                  onMouseEnter={() => setHoveredIdx(item.index)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, delay: 0.06 + idx * 0.04 }}
                  className={`index-row group flex flex-1 items-center justify-between gap-4 px-5 py-4 text-left sm:px-8 lg:px-10 lg:py-2 ${
                    isDimmed ? 'opacity-55' : 'opacity-100'
                  }`}
                >
                  <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                    <span className="font-mono-num shrink-0 text-[12px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent)]">
                      {item.index}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[18px]">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 truncate text-[12.5px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink-secondary)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`font-mono-num text-[12px] ${
                        item.accentMeta
                          ? 'font-semibold text-[var(--accent)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {item.meta}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Bottom Anchored Consular Hotline Strip */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--bg-subtle)]/65 px-5 py-3.5 sm:flex-nowrap sm:px-8 lg:px-10">
            <button
              type="button"
              onClick={() => onOpenGuide('safety')}
              className="min-w-0 text-left group"
            >
              <p className="truncate text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                {SAFETY_DATA.yekaterinburg.title}
              </p>
              <p className="truncate text-[11px] text-[var(--ink-muted)]">
                {SAFETY_DATA.yekaterinburg.addressZh} · {SAFETY_DATA.yekaterinburg.addressRu}
              </p>
            </button>

            <div className="flex shrink-0 items-center gap-3">
              <a
                href={SAFETY_DATA.yekaterinburg.phoneHref}
                className="font-mono-num inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] transition hover:underline"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>{SAFETY_DATA.yekaterinburg.phoneDisplay}</span>
              </a>
              <button
                type="button"
                onClick={() => onOpenGuide('safety')}
                className="hidden text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] sm:inline"
              >
                102 / 103 →
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
