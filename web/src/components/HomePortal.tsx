import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, PhoneCall } from 'lucide-react';
import { GuideCategoryId, SAFETY_DATA } from '../data/guideData';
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

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimes({
        zz: formatZoneTime('Asia/Shanghai'),
        ekb: formatZoneTime('Asia/Yekaterinburg'),
      });
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const activeListings = listings.filter((x) => x.status !== 'sold');
  const latestItem = activeListings[0];

  return (
    <main className="mindora-stage relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col items-center justify-between px-4 pt-3 pb-24 sm:px-8 md:pb-5 lg:min-h-0 lg:justify-evenly lg:overflow-hidden lg:py-2">
      {/* Centered Serene Hero Copy (Mindora Layout) */}
      <div className="flex max-w-2xl flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-editorial text-[clamp(2rem,3.6vw,3.35rem)] font-medium leading-[1.18] tracking-[-0.02em] text-[var(--sage-ink)]"
        >
          把走过的路，
          <br />
          留给后来出发的人
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-[var(--sage-ink-soft)] sm:text-[14.5px]"
        >
          华北水利水电大学赴乌拉尔联邦大学（叶卡捷琳堡）
          <br className="hidden sm:inline" />
          行前准备、抵俄手续、科研资料与校内二手互助。
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 flex flex-wrap items-center justify-center gap-4 lg:mt-4 xl:mt-5"
        >
          <button
            type="button"
            onClick={() => onOpenMarket()}
            className="btn-moss h-11 px-6 text-[13.5px] font-medium"
          >
            <span>进入二手集市</span>
            <ArrowUpRight className="btn-arrow h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onOpenGuide('predeparture')}
            className="inline-flex h-11 items-center gap-1 rounded-full border border-[var(--sage-line-strong)] bg-white/55 px-5 text-[13px] font-medium text-[var(--sage-ink)] backdrop-blur-md transition hover:bg-white/85"
          >
            <span>查阅留学指南</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--sage-ink-soft)]" />
          </button>
        </motion.div>
      </div>

      {/* Three Frosted-Glass Photo Cards Along the Bottom (120ms Stagger, Mindora Aesthetic) */}
      <section
        aria-label="核心功能入口"
        className="mt-7 grid w-full max-w-[1060px] grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3 lg:mt-4 lg:gap-7"
      >
        {/* CARD 1: 抵俄与行前指南 */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
          role="button"
          tabIndex={0}
          onClick={() => onOpenGuide('procedures')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenGuide('procedures');
            }
          }}
          className="glass-photo-card group h-[310px] cursor-pointer text-left sm:h-[325px] lg:h-[300px] xl:h-[345px]"
        >
          <div className="glass-inner-frame">
            <img
              src={assetUrl('images/card-guide.webp')}
              alt="叶卡捷琳堡校园建筑晨光"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1e2618]/45 via-[#1e2618]/18 to-[#192214]/76" />

            <div className="absolute inset-0 flex flex-col justify-between p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-[17px] font-medium tracking-[-0.01em] drop-shadow-xs">
                  抵俄与行前
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>

              {/* Clean Translucent Shortcut Pills inside Card */}
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('predeparture');
                    }}
                    className="rounded-full border border-white/35 bg-white/18 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-white/32"
                  >
                    行前培训 · 5章
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('apps');
                    }}
                    className="rounded-full border border-white/35 bg-white/18 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-white/32"
                  >
                    必备 App · 11款
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('procedures');
                    }}
                    className="rounded-full border border-white/35 bg-white/18 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-white/32"
                  >
                    指纹 · 延签 · 体检 109
                  </button>
                </div>

                <div className="border-t border-white/25 pt-2.5 text-[11.5px] text-white/88">
                  <span className="font-mono-num">
                    郑州 {times.zz} → 叶卡 {times.ekb}（-3h）
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.article>

        {/* CARD 2: 乌大校园二手集市 (Center Focal Card, echoing Mindora Biomarkers glass chip) */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
          role="button"
          tabIndex={0}
          onClick={() => onOpenMarket()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenMarket();
            }
          }}
          className="glass-photo-card group h-[310px] cursor-pointer text-left sm:h-[325px] lg:h-[300px] xl:h-[345px]"
        >
          <div className="glass-inner-frame">
            <img
              src={assetUrl('images/card-market.webp')}
              alt="阳光下的校园书桌与闲置好物"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1e2618]/40 via-transparent to-[#192214]/78" />

            <div className="absolute inset-0 flex flex-col justify-between p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-[17px] font-medium tracking-[-0.01em] drop-shadow-xs">
                  校园二手集市
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>

              {/* Frosted Glass Metric Chip (Mindora Biomarkers signature) */}
              <div className="rounded-2xl border border-white/35 bg-white/18 p-3.5 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[22px] font-semibold leading-none tracking-tight text-white">
                    {activeListings.length}{' '}
                    <span className="text-xs font-normal text-white/85">件活跃</span>
                  </span>
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#28311f]">
                    ₽ / ¥ 双币面交
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/20 pt-2 text-[11px] text-white/90">
                  <span className="truncate">
                    {latestItem ? latestItem.title : '显示器 · 电饭锅 · 羽绒服'}
                  </span>
                  <span className="shrink-0 font-medium text-white">逛展厅 →</span>
                </div>
              </div>
            </div>
          </div>
        </motion.article>

        {/* CARD 3: 资料、升学与领保 */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.66, ease: [0.22, 1, 0.36, 1] }}
          role="button"
          tabIndex={0}
          onClick={() => onOpenGuide('resources')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenGuide('resources');
            }
          }}
          className="glass-photo-card group h-[310px] cursor-pointer text-left sm:h-[325px] lg:h-[300px] xl:h-[345px]"
        >
          <div className="glass-inner-frame">
            <img
              src={assetUrl('images/card-academic.webp')}
              alt="阳光洒入图书馆书桌与笔记本"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1e2618]/42 via-[#1e2618]/15 to-[#192214]/78" />

            <div className="absolute inset-0 flex flex-col justify-between p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-[17px] font-medium tracking-[-0.01em] drop-shadow-xs">
                  资料、升学与领保
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('resources');
                    }}
                    className="rounded-full border border-white/35 bg-white/18 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-white/32"
                  >
                    档案 · 专业认证 PDF
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('academic');
                    }}
                    className="rounded-full border border-white/35 bg-white/18 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-white/32"
                  >
                    CSC · 申博 · VAK 期刊
                  </button>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenGuide('safety');
                  }}
                  className="flex w-full items-center justify-between border-t border-white/25 pt-2.5 text-[11.5px] text-white/90 hover:text-white"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <PhoneCall className="h-3 w-3" />
                    叶卡领保 {SAFETY_DATA.yekaterinburg.phoneDisplay}
                  </span>
                  <span>102 / 103 →</span>
                </button>
              </div>
            </div>
          </div>
        </motion.article>
      </section>
    </main>
  );
};
