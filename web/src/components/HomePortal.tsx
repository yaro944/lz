import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  GraduationCap,
  MapPin,
  PhoneCall,
  Plane,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { ESSENTIAL_APPS, GuideCategoryId, SAFETY_DATA, SITE_META } from '../data/guideData';
import type { MarketListing } from '../types/market';
import { assetUrl } from '../utils/assetUrl';
import { RouteArcGraphic } from './RouteArcGraphic';
import { SpotlightCard } from './SpotlightCard';

interface HomePortalProps {
  listings: MarketListing[];
  onOpenGuide: (category: GuideCategoryId) => void;
  onOpenMarket: (itemId?: string) => void;
  onOpenPostModal: () => void;
}

const PREVIEW_APPS = ESSENTIAL_APPS.slice(0, 5);

export const HomePortal: React.FC<HomePortalProps> = ({
  listings,
  onOpenGuide,
  onOpenMarket,
  onOpenPostModal,
}) => {
  const activeListings = listings.filter((item) => item.status !== 'sold');
  const featuredItems = activeListings.slice(0, 3);

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-4 pb-6 lg:min-h-0 lg:overflow-hidden lg:px-8 lg:py-3 xl:py-4">
      <div className="grid grid-cols-1 gap-4 lg:h-full lg:max-h-[760px] lg:grid-cols-12 lg:gap-4 xl:gap-5">
        {/* LEFT COLUMN — Editorial Hero + Actions + Live Zhengzhou→Yekaterinburg Corridor */}
        <div className="flex flex-col justify-between gap-3.5 lg:col-span-5 lg:min-h-0">
          <div className="flex flex-col justify-center pt-1 lg:pt-2">
            {/* Subtle Editorial Kicker & Status Pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mb-3 flex flex-wrap items-center gap-2"
            >
              <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[var(--ncwu)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--urfu)]" />
                NCWU → UrFU · 2026
              </span>
              <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)]">
                已开放免口令直达
              </span>
            </motion.div>

            {/* Headline with React Bits-style crisp BlurText entrance */}
            <motion.h1
              initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="text-[clamp(1.95rem,3.3vw,3.15rem)] font-extrabold leading-[1.14] tracking-[-0.03em] text-[var(--ink)]"
            >
              把走过的路，
              <br />
              留给<span className="text-[var(--urfu)]">后来出发的人</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]"
            >
              {SITE_META.heroDescription}
            </motion.p>

            {/* Primary CTA Pair */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 flex flex-wrap items-center gap-2.5"
            >
              <button
                type="button"
                onClick={() => onOpenMarket()}
                className="btn-tactile inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--urfu-solid)] px-5 text-sm font-bold text-white shadow-lg shadow-[var(--urfu)]/20"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>进入二手集市</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenGuide('predeparture')}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--ink)] backdrop-blur-md transition hover:bg-[var(--surface-hover)] active:scale-[0.985]"
              >
                <BookOpen className="h-4 w-4 text-[var(--ncwu)]" />
                <span>打开行前手册</span>
              </button>
            </motion.div>
          </div>

          {/* Signature Visual Anchor: Zhengzhou ↔ Yekaterinburg Live Corridor */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <RouteArcGraphic />
          </motion.div>
        </div>

        {/* RIGHT COLUMN — Single-Screen Bento Navigation Matrix (Zero scrolling on desktop!) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-2.5 lg:col-span-7 lg:min-h-0 xl:gap-3"
        >
          {/* ROW 1 — Featured Second-Hand Marketplace Bento Card */}
          <SpotlightCard
            accent="orange"
            className="flex shrink-0 flex-col justify-between p-3 xl:p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--urfu-soft)] text-[var(--urfu)]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-[var(--ink)] sm:text-base">
                      乌大校园二手集市
                    </h2>
                    <span className="font-mono-num rounded-full bg-[var(--urfu-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--urfu)]">
                      {activeListings.length} 件活跃
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    支持 ₽ / ¥ 双币 · 出售与求购 · 校内面交 · 一键生成微信群分享图
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenPostModal}
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--urfu)] hover:text-[var(--urfu)]"
                >
                  + 发布
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMarket()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--urfu-soft)] px-2.5 py-1.5 text-xs font-bold text-[var(--urfu)] transition hover:bg-[var(--urfu-solid)] hover:text-white"
                >
                  <span>逛全部</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 3 Live Preview Pills */}
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3 xl:mt-3">
              {featuredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenMarket(item.id)}
                  className="group flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]/80 p-2 text-left transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] xl:p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        item.type === 'buy'
                          ? 'bg-[var(--ncwu-soft)] text-[var(--ncwu)]'
                          : 'bg-[var(--emerald-soft)] text-[var(--emerald)]'
                      }`}
                    >
                      {item.type === 'buy' ? '求购' : item.graduationRush ? '急出' : '在售'}
                    </span>
                    <span className="font-mono-num text-xs font-extrabold text-[var(--urfu)]">
                      {item.price === 0
                        ? '免费送'
                        : `${item.currency === 'RUB' ? '₽' : '¥'}${item.price}`}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--ncwu)]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-[var(--ink-muted)]">
                    <MapPin className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </p>
                </button>
              ))}
            </div>
          </SpotlightCard>

          {/* ROW 2 — 2×2 Guide Modules Bento Grid */}
          <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:min-h-0 xl:gap-3">
            {/* 01: Pre-departure & Essential Apps */}
            <SpotlightCard
              accent="orange"
              onClick={() => onOpenGuide('predeparture')}
              ariaLabel="打开行前培训与俄区必备 App"
              className="group flex flex-col justify-between p-3 xl:p-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[11px] font-bold text-[var(--urfu)]">
                    01 · PRE-DEPARTURE
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
                </div>
                <h3 className="mt-1.5 flex items-center gap-2 text-[15px] font-bold text-[var(--ink)] xl:mt-2 xl:text-base">
                  <Plane className="h-4 w-4 text-[var(--urfu)]" />
                  行前培训 & 必备 App
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  中国驻俄使馆 2026 行前全文 + 11 款俄罗斯高频 App 安装与上手教程
                </p>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-1.5 xl:mt-3 xl:pt-2.5">
                <div className="flex items-center -space-x-1.5">
                  {PREVIEW_APPS.map((app) => (
                    <img
                      key={app.id}
                      src={assetUrl(app.icon)}
                      alt={app.name}
                      className="h-5.5 w-5.5 rounded-md border border-[var(--bg-elevated)] bg-white object-cover shadow-xs xl:h-6 xl:w-6"
                    />
                  ))}
                  <span className="font-mono-num pl-2.5 text-[10px] font-semibold text-[var(--ink-muted)]">
                    +6 App
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenGuide('apps');
                  }}
                  className="rounded-md bg-[var(--surface-hover)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink)] hover:text-[var(--ncwu)] xl:py-1"
                >
                  App 清单 →
                </button>
              </div>
            </SpotlightCard>

            {/* 02: Yekaterinburg Local Procedures */}
            <SpotlightCard
              accent="blue"
              onClick={() => onOpenGuide('procedures')}
              ariaLabel="打开来叶卡办理手续"
              className="group flex flex-col justify-between p-3 xl:p-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[11px] font-bold text-[var(--ncwu)]">
                    02 · LOCAL PROCEDURES
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
                </div>
                <h3 className="mt-1.5 flex items-center gap-2 text-[15px] font-bold text-[var(--ink)] xl:mt-2 xl:text-base">
                  <MapPin className="h-4 w-4 text-[var(--ncwu)]" />
                  来叶卡办理手续
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  移民局 Сулимова 46 指纹卡、延签材料实拍清单、校医院与艾检 109 胸透路线
                </p>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-1.5 xl:mt-3 xl:pt-2.5">
                {['指纹卡 · 3000₽', '延签清单', '校医院 & 艾检 109'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--ink-secondary)]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </SpotlightCard>

            {/* 03: Practical Resources & Certification */}
            <SpotlightCard
              accent="orange"
              onClick={() => onOpenGuide('resources')}
              ariaLabel="打开实用资料与认证"
              className="group flex flex-col justify-between p-3 xl:p-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[11px] font-bold text-[var(--urfu)]">
                    03 · RESOURCES & PDF
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
                </div>
                <h3 className="mt-1.5 flex items-center gap-2 text-[15px] font-bold text-[var(--ink)] xl:mt-2 xl:text-base">
                  <FileText className="h-4 w-4 text-[var(--urfu)]" />
                  实用资料与认证
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  毕业档案留存、国外学历《专业认证.pdf》、УрФУ 软著专利项目与学长博客
                </p>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-1.5 xl:mt-3 xl:pt-2.5">
                {['档案存放', '专业认证 PDF', 'ТехСтарт 软著专利'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--ink-secondary)]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </SpotlightCard>

            {/* 04: Academic & Research */}
            <SpotlightCard
              accent="blue"
              onClick={() => onOpenGuide('academic')}
              ariaLabel="打开升学与科研资源"
              className="group flex flex-col justify-between p-3 xl:p-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[11px] font-bold text-[var(--ncwu)]">
                    04 · ACADEMIC & RESEARCH
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
                </div>
                <h3 className="mt-1.5 flex items-center gap-2 text-[15px] font-bold text-[var(--ink)] xl:mt-2 xl:text-base">
                  <GraduationCap className="h-4 w-4 text-[var(--ncwu)]" />
                  升学与科研
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  CSC 研修计划写法、申博 9 步攻略、博联介绍、13 节科研入门课与 VAK 期刊
                </p>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-1.5 xl:mt-3 xl:pt-2.5">
                {['CSC 研修', '13 节腾讯会议课', '投稿模板 & VAK'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--ink-secondary)]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          </div>

          {/* ROW 3 — Compact Consular Protection Emergency Bar */}
          <SpotlightCard
            accent="neutral"
            onClick={() => onOpenGuide('safety')}
            ariaLabel="查看叶卡捷琳堡领区领事保护与全部紧急电话"
            className="group flex shrink-0 flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:flex-nowrap xl:px-4 xl:py-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--urfu-soft)] text-[var(--urfu)]">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[var(--ink)]">
                  {SAFETY_DATA.yekaterinburg.title}
                </p>
                <p className="truncate text-[11px] text-[var(--ink-muted)]">
                  {SAFETY_DATA.yekaterinburg.addressZh} · {SAFETY_DATA.yekaterinburg.addressRu}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={SAFETY_DATA.yekaterinburg.phoneHref}
                onClick={(e) => e.stopPropagation()}
                className="font-mono-num inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--urfu-solid)] px-3 py-1.5 text-xs font-bold text-white transition hover:opacity-95"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>{SAFETY_DATA.yekaterinburg.phoneDisplay}</span>
              </a>
              <span className="hidden whitespace-nowrap text-xs font-medium text-[var(--ink-muted)] group-hover:text-[var(--ink)] xl:inline">
                102 / 103 全部热线 →
              </span>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </main>
  );
};
