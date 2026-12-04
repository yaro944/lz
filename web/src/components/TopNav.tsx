import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Compass, Search, ShieldAlert, ShoppingBag } from 'lucide-react';

export type ActiveRoute = 'home' | 'guide' | 'market' | 'safety';

interface TopNavProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onOpenSearch: () => void;
  activeMarketCount: number;
}

const NAV_ITEMS: { id: ActiveRoute; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: '首页', icon: <Compass className="h-5 w-5" /> },
  { id: 'guide', label: '留学指南', icon: <BookOpen className="h-5 w-5" /> },
  { id: 'market', label: '二手集市', icon: <ShoppingBag className="h-5 w-5" /> },
  { id: 'safety', label: '领保急救', icon: <ShieldAlert className="h-5 w-5" /> },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeRoute,
  onNavigate,
  onOpenSearch,
  activeMarketCount,
}) => {
  const isHome = activeRoute === 'home';
  const isPureWhite = !isHome;

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`z-40 h-[72px] shrink-0 transition-colors ${
          isHome
            ? 'relative bg-transparent'
            : 'sticky top-0 border-b border-black/[0.09] bg-white/92 backdrop-blur-xl'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          {/* Left: Sunburst mark + Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="group flex shrink-0 items-center gap-3 text-left focus:outline-none"
          >
            <svg
              viewBox="0 0 28 28"
              className={`h-7 w-7 transition-transform duration-500 group-hover:rotate-45 ${
                isPureWhite ? 'text-[#111111]' : 'text-[var(--sage-ink)]'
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
              className={`font-editorial whitespace-nowrap text-[20px] font-semibold tracking-[-0.01em] ${
                isPureWhite ? 'text-[#111111]' : 'text-[var(--sage-ink)]'
              }`}
            >
              NCWU × UrFU
            </span>
          </button>

          {/* Center: Clean Generous Navigation */}
          <nav aria-label="主导航" className="hidden items-center gap-9 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1.5 text-[16px] transition-colors ${
                    isPureWhite
                      ? isActive
                        ? 'font-semibold text-[#111111]'
                        : 'text-[#555553] hover:text-[#111111]'
                      : isActive
                        ? 'font-semibold text-[var(--sage-ink)]'
                        : 'text-[#3e4a33] hover:text-[var(--sage-ink)]'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {item.label}
                    {item.id === 'market' && activeMarketCount > 0 && (
                      <span
                        className={`font-mono-num text-[13px] ${
                          isPureWhite ? 'text-[#111111]/60' : 'text-[var(--sage-accent)]'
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
                      className={`absolute right-0 -bottom-0.5 left-0 h-[2px] ${
                        isPureWhite ? 'bg-[#111111]' : 'bg-[var(--sage-ink)]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Quiet Accessible Search Pill (No pushy Post CTA) */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="全站搜索"
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[14.5px] font-medium transition ${
                isPureWhite
                  ? 'border-black/14 bg-white text-[#111111] hover:border-black/35 hover:bg-black/[0.03]'
                  : 'border-[var(--sage-line-strong)] bg-white/65 text-[var(--sage-ink)] backdrop-blur-md hover:bg-white/90'
              }`}
            >
              <Search className="h-4 w-4" />
              <span>搜索</span>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="移动端底部导航"
        className={`fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t px-2 backdrop-blur-xl md:hidden ${
          isPureWhite
            ? 'border-black/[0.09] bg-white/95'
            : 'border-[var(--sage-line)] bg-[#f4f5ee]/95'
        }`}
        style={{
          height: 'calc(60px + env(safe-area-inset-bottom, 0px))',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex h-[60px] flex-1 flex-col items-center justify-center gap-1 text-[12.5px] font-medium transition-colors ${
                isActive
                  ? isPureWhite
                    ? 'text-[#111111]'
                    : 'text-[var(--sage-ink)]'
                  : 'text-[#6c7366]'
              }`}
            >
              <span className="relative flex items-center">
                {item.icon}
                {item.id === 'market' && activeMarketCount > 0 && (
                  <span
                    className={`absolute -top-0.5 -right-2 h-1.5 w-1.5 rounded-full ${
                      isPureWhite ? 'bg-[#111111]' : 'bg-[var(--sage-accent)]'
                    }`}
                  />
                )}
              </span>
              <span>{item.label}</span>
              {isActive && (
                <span
                  className={`absolute top-0 h-[2px] w-8 ${
                    isPureWhite ? 'bg-[#111111]' : 'bg-[var(--sage-ink)]'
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
