import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  ShoppingBag,
  Sun,
} from 'lucide-react';

export type ActiveRoute = 'home' | 'guide' | 'market' | 'safety';

interface TopNavProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  onOpenSearch: () => void;
  onOpenPostModal: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  activeMarketCount: number;
}

const NAV_ITEMS: { id: ActiveRoute; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  { id: 'home', label: '首页总览', shortLabel: '首页', icon: <Compass className="h-4 w-4" /> },
  { id: 'guide', label: '留学指南', shortLabel: '指南', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'market', label: '二手集市', shortLabel: '二手', icon: <ShoppingBag className="h-4 w-4" /> },
  { id: 'safety', label: '领保急救', shortLabel: '领保', icon: <ShieldAlert className="h-4 w-4" /> },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeRoute,
  onNavigate,
  onOpenSearch,
  onOpenPostModal,
  theme,
  onToggleTheme,
  activeMarketCount,
}) => {
  return (
    <>
      <header className="sticky top-0 z-40 h-14 shrink-0 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4 lg:px-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="group flex items-center gap-2.5 rounded-lg py-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ncwu)]"
          >
            <span className="flex h-7 w-7 overflow-hidden rounded-lg border border-[var(--border-strong)] shadow-sm">
              <span className="h-full w-1/2 bg-[var(--ncwu-solid)]" />
              <span className="h-full w-1/2 bg-[var(--urfu-solid)]" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="whitespace-nowrap text-sm font-extrabold tracking-tight text-[var(--ink)]">
                NCWU × UrFU
              </span>
              <span className="mt-0.5 hidden text-[10px] font-medium tracking-wide text-[var(--ink-muted)] sm:inline">
                叶卡留学门户 · 无需口令直达
              </span>
            </span>
          </button>

          {/* Center Floating Pill Nav (Desktop / Tablet) */}
          <nav
            aria-label="主导航"
            className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)]/80 p-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'text-[var(--ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-full border border-[var(--border-strong)] bg-[var(--surface-hover)] shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {item.icon}
                    {item.label}
                    {item.id === 'market' && activeMarketCount > 0 && (
                      <span className="font-mono-num rounded-full bg-[var(--urfu-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--urfu)]">
                        {activeMarketCount}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="搜索指南或二手商品"
              className="flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--ink-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">搜索指南 / 闲置</span>
              <kbd className="font-mono-num hidden rounded border border-[var(--border)] bg-[var(--surface-hover)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)] lg:inline">
                ⌘K
              </kbd>
            </button>

            {/* Theme Toggle (Uiverse-inspired tactile circular button) */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? '切换到浅色极简模式' : '切换到深色乌拉尔模式'}
              title={theme === 'dark' ? '切换浅色模式' : '切换深色模式'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink)] active:scale-95"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Quick Post Item CTA */}
            <button
              type="button"
              onClick={onOpenPostModal}
              className="btn-tactile flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--urfu-solid)] px-3 text-xs font-bold text-white shadow-sm sm:px-3.5"
            >
              <Plus className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
              <span>
                发布<span className="hidden min-[380px]:inline">闲置</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom TabBar (Thumb-friendly, zero overlap with content) */}
      <nav
        aria-label="移动端底部导航"
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)]/92 p-1.5 shadow-2xl backdrop-blur-xl md:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-tab-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[var(--surface-hover)]"
                />
              )}
              <span className="relative z-10 flex items-center gap-1">
                {item.icon}
                {item.id === 'market' && activeMarketCount > 0 && (
                  <span className="font-mono-num -mr-1 rounded-full bg-[var(--urfu)] px-1 text-[9px] font-bold text-white">
                    {activeMarketCount}
                  </span>
                )}
              </span>
              <span className="relative z-10">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
