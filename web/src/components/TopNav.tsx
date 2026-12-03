import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Compass, Search, ShieldAlert, ShoppingBag } from 'lucide-react';

export type ActiveRoute = 'home' | 'guide' | 'market' | 'safety';

interface TopNavProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onOpenSearch: () => void;
  onOpenPostModal: () => void;
  activeMarketCount: number;
}

const NAV_ITEMS: { id: ActiveRoute; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: '首页', icon: <Compass className="h-4 w-4" /> },
  { id: 'guide', label: '留学指南', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'market', label: '二手集市', icon: <ShoppingBag className="h-4 w-4" /> },
  { id: 'safety', label: '领保急救', icon: <ShieldAlert className="h-4 w-4" /> },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeRoute,
  onNavigate,
  onOpenSearch,
  onOpenPostModal,
  activeMarketCount,
}) => {
  const isHome = activeRoute === 'home';
  const isMarket = activeRoute === 'market';

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`z-40 h-16 shrink-0 transition-colors ${
          isHome
            ? 'relative bg-transparent'
            : isMarket
              ? 'sticky top-0 border-b border-[var(--shop-line)] bg-white/90 backdrop-blur-xl'
              : 'sticky top-0 border-b border-[var(--sage-line)] bg-[#f4f5ee]/90 backdrop-blur-xl'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-12">
          {/* Left: Sunburst mark (Mindora inspired) + Calm Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
          >
            <svg
              viewBox="0 0 28 28"
              className={`h-6 w-6 transition-transform duration-500 group-hover:rotate-45 ${
                isMarket ? 'text-[#111111]' : 'text-[var(--sage-ink)]'
              }`}
              fill="none"
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="3.4" fill="currentColor" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="14"
                  y1="3.5"
                  x2="14"
                  y2="7.2"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  transform={`rotate(${deg} 14 14)`}
                />
              ))}
            </svg>
            <span
              className={`font-editorial whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] ${
                isMarket ? 'text-[#111111]' : 'text-[var(--sage-ink)]'
              }`}
            >
              NCWU × UrFU
            </span>
          </button>

          {/* Center: Clean Spaced Navigation */}
          <nav aria-label="主导航" className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 text-[13.5px] transition-colors ${
                    isMarket
                      ? isActive
                        ? 'font-semibold text-[#111111]'
                        : 'text-[#666664] hover:text-[#111111]'
                      : isActive
                        ? 'font-semibold text-[var(--sage-ink)]'
                        : 'text-[var(--sage-ink-soft)] hover:text-[var(--sage-ink)]'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {item.label}
                    {item.id === 'market' && activeMarketCount > 0 && (
                      <span
                        className={`font-mono-num text-[11px] ${
                          isMarket ? 'text-[#111111]' : 'text-[var(--sage-accent)]'
                        }`}
                      >
                        ({activeMarketCount})
                      </span>
                    )}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="mindora-nav-dot"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className={`absolute right-0 -bottom-0.5 left-0 h-[1.5px] ${
                        isMarket ? 'bg-[#111111]' : 'bg-[var(--sage-ink)]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Quiet Search + Dark Moss / Pure Black Pill CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="全局搜索"
              className={`flex h-9 w-9 items-center justify-center rounded-full transition sm:w-auto sm:gap-1.5 sm:px-3 ${
                isMarket
                  ? 'text-[#5a5a58] hover:bg-black/[0.04] hover:text-[#111111]'
                  : 'text-[var(--sage-ink-soft)] hover:bg-white/50 hover:text-[var(--sage-ink)]'
              }`}
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-xs font-medium sm:inline">搜索</span>
            </button>

            <button
              type="button"
              onClick={onOpenPostModal}
              className={
                isMarket
                  ? 'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#111111] px-4 text-xs font-medium text-white transition hover:bg-[#2a2a2a]'
                  : 'btn-moss h-9 shrink-0 px-4 text-xs font-medium whitespace-nowrap'
              }
            >
              <span>
                发布<span className="hidden min-[380px]:inline">闲置</span>
              </span>
              <ArrowUpRight className="btn-arrow h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="移动端底部导航"
        className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t px-2 backdrop-blur-xl md:hidden ${
          isMarket
            ? 'border-[var(--shop-line)] bg-white/92'
            : 'border-[var(--sage-line)] bg-[#f4f5ee]/92'
        }`}
        style={{ paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom))', paddingTop: '0.4rem' }}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? isMarket
                    ? 'text-[#111111]'
                    : 'text-[var(--sage-ink)]'
                  : 'text-[#7c8376]'
              }`}
            >
              <span className="relative flex items-center">
                {item.icon}
                {item.id === 'market' && activeMarketCount > 0 && (
                  <span
                    className={`absolute -top-0.5 -right-2 h-1.5 w-1.5 rounded-full ${
                      isMarket ? 'bg-[#111111]' : 'bg-[var(--sage-accent)]'
                    }`}
                  />
                )}
              </span>
              <span>{item.label}</span>
              {isActive && (
                <span
                  className={`absolute top-0 h-[1.5px] w-7 ${
                    isMarket ? 'bg-[#111111]' : 'bg-[var(--sage-ink)]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
