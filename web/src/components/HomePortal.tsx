import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, PhoneCall } from 'lucide-react';
import { GuideCategoryId, SAFETY_DATA } from '../data/guideData';
import type { MarketListing } from '../types/market';
import { assetUrl } from '../utils/assetUrl';

interface HomePortalProps {
  listings: MarketListing[];
  onOpenGuideIndex: () => void;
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
  onOpenGuideIndex,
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
    <main className="mindora-stage relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col items-center justify-between px-4 pt-4 pb-24 sm:px-8 md:pb-6 lg:min-h-0 lg:justify-evenly lg:overflow-hidden lg:px-10 lg:py-2">
      {/* Centered Serene Hero Copy — Single Primary Guide CTA */}
      <div className="flex max-w-3xl flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="font-editorial text-[clamp(2.35rem,4.2vw,3.9rem)] font-semibold leading-[1.16] tracking-[-0.02em] text-[var(--sage-ink)] [text-shadow:0_2px_24px_rgba(238,240,228,0.85)]"
        >
          把走过的路，
          <br />
          留给后来出发的人
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3.5 max-w-2xl text-[16px] leading-[1.65] font-medium text-[#37432d] sm:text-[18px] lg:text-[19px] [text-shadow:0_1px_18px_rgba(238,240,228,0.95)]"
        >
          华北水利水电大学赴乌拉尔联邦大学（叶卡捷琳堡 · Мира 17）
          <br className="hidden sm:inline" />
          行前准备、抵俄手续、科研资料与校内二手互助。
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 flex items-center justify-center lg:mt-4 xl:mt-5"
        >
          <button
            type="button"
            onClick={onOpenGuideIndex}
            className="btn-moss h-[52px] px-9 text-[17px] font-medium"
          >
            <span>查阅留学指南</span>
            <ArrowUpRight className="btn-arrow h-5 w-5" />
          </button>
        </motion.div>
      </div>

      {/* Three Large Frosted-Glass Photo Cards Along the Bottom */}
      <section
        aria-label="核心功能入口"
        className="mt-8 grid w-full max-w-[1320px] grid-cols-1 gap-6 md:grid-cols-3 lg:mt-4 lg:gap-7"
      >
        {/* CARD 1: 抵俄与行前指南 */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          role="button"
          tabIndex={0}
          onClick={() => onOpenGuide('procedures')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenGuide('procedures');
            }
          }}
          className="glass-photo-card group h-[355px] cursor-pointer text-left sm:h-[375px] lg:h-[clamp(320px,44vh,425px)]"
        >
          <div className="glass-inner-frame">
            <img
              src={assetUrl('images/card-guide.webp')}
              alt="叶卡捷琳堡校园建筑晨光"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#172013]/52 via-[#172013]/18 to-[#121a0e]/84" />

            <div className="absolute inset-0 flex flex-col justify-between p-6 text-white lg:p-7">
              <div className="flex items-center justify-between">
                <span className="text-[22px] font-semibold tracking-[-0.01em] drop-shadow-xs lg:text-[24px]">
                  抵俄与行前
                </span>
                <ArrowUpRight className="h-5 w-5 opacity-85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('predeparture');
                    }}
                    className="rounded-full border border-white/40 bg-white/20 px-3.5 py-1.5 text-[14px] font-medium text-white backdrop-blur-md transition hover:bg-white/35"
                  >
                    行前培训 · 5章
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('apps');
                    }}
                    className="rounded-full border border-white/40 bg-white/20 px-3.5 py-1.5 text-[14px] font-medium text-white backdrop-blur-md transition hover:bg-white/35"
                  >
                    必备 App · 11款
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('procedures');
                    }}
                    className="rounded-full border border-white/40 bg-white/20 px-3.5 py-1.5 text-[14px] font-medium text-white backdrop-blur-md transition hover:bg-white/35"
                  >
                    指纹 · 延签 · 体检 109
                  </button>
                </div>

                <div className="border-t border-white/30 pt-3 text-[14.5px] font-medium text-white/95">
                  <span className="font-mono-num">
                    郑州 {times.zz} → 叶卡 {times.ekb}（-3h）
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.article>

        {/* CARD 2: 乌大校园二手集市 */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
          role="button"
          tabIndex={0}
          onClick={() => onOpenMarket()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenMarket();
            }
          }}
          className="glass-photo-card group h-[355px] cursor-pointer text-left sm:h-[375px] lg:h-[clamp(320px,44vh,425px)]"
        >
          <div className="glass-inner-frame">
            <img
              src={assetUrl('images/card-market.webp')}
              alt="阳光下的校园书桌与闲置好物"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#172013]/48 via-transparent to-[#121a0e]/84" />

            <div className="absolute inset-0 flex flex-col justify-between p-6 text-white lg:p-7">
              <div className="flex items-center justify-between">
                <span className="text-[22px] font-semibold tracking-[-0.01em] drop-shadow-xs lg:text-[24px]">
                  校园二手集市
                </span>
                <ArrowUpRight className="h-5 w-5 opacity-85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>

              <div className="rounded-2xl border border-white/40 bg-white/20 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[30px] font-semibold leading-none tracking-tight text-white lg:text-[34px]">
                    {activeListings.length}{' '}
                    <span className="text-[15px] font-normal text-white/90">件活跃</span>
                  </span>
                  <span className="rounded-full bg-white/95 px-3 py-1 text-[12.5px] font-semibold tracking-wide text-[#28311f]">
                    ₽ / ¥ 双币面交
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/25 pt-2.5 text-[14.5px] text-white/95">
                  <span className="truncate">
                    {latestItem ? latestItem.title : '显示器 · 电饭锅 · 羽绒服'}
                  </span>
                  <span className="shrink-0 font-semibold text-white">逛展厅 →</span>
                </div>
              </div>
            </div>
          </div>
        </motion.article>

        {/* CARD 3: 资料、升学与领保 */}
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.64, ease: [0.22, 1, 0.36, 1] }}
          role="button"
          tabIndex={0}
          onClick={() => onOpenGuide('resources')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenGuide('resources');
            }
          }}
          className="glass-photo-card group h-[355px] cursor-pointer text-left sm:h-[375px] lg:h-[clamp(320px,44vh,425px)]"
        >
          <div className="glass-inner-frame">
            <img
              src={assetUrl('images/card-academic.webp')}
              alt="阳光洒入图书馆书桌与笔记本"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#172013]/50 via-[#172013]/15 to-[#121a0e]/84" />

            <div className="absolute inset-0 flex flex-col justify-between p-6 text-white lg:p-7">
              <div className="flex items-center justify-between">
                <span className="text-[22px] font-semibold tracking-[-0.01em] drop-shadow-xs lg:text-[24px]">
                  资料、升学与领保
                </span>
                <ArrowUpRight className="h-5 w-5 opacity-85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('resources');
                    }}
                    className="rounded-full border border-white/40 bg-white/20 px-3.5 py-1.5 text-[14px] font-medium text-white backdrop-blur-md transition hover:bg-white/35"
                  >
                    档案 · 专业认证 PDF
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenGuide('academic');
                    }}
                    className="rounded-full border border-white/40 bg-white/20 px-3.5 py-1.5 text-[14px] font-medium text-white backdrop-blur-md transition hover:bg-white/35"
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
                  className="flex w-full items-center justify-between border-t border-white/30 pt-3 text-[14.5px] font-medium text-white/95 hover:text-white"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <PhoneCall className="h-4 w-4" />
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
