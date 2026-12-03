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

const NAV_ITEMS: { id: ActiveRoute; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: '概览', icon: <Compass className="h-4 w-4" /> },
  { id: 'guide', label: '留学指南', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'market', label: '二手集市', icon: <ShoppingBag className="h-4 w-4" /> },
  { id: 'safety', label: '领保', icon: <ShieldAlert className="h-4 w-4" /> },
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
      <header className="sticky top-0 z-40 h-14 shrink-0 border-b border-[var(--line)] bg-[var(--surface-glass)] backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 lg:px-10">
          {/* Minimal Typographic Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="h-2 w-2 rounded-full bg-[var(--accent)] transition-transform duration-300 group-hover:scale-125" />
            <span className="whitespace-nowrap text-[14px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              NCWU <span className="font-normal text-[var(--ink-muted)]">/</span> UrFU
            </span>
          </button>

          {/* Center Architectural Text Navigation with Sliding Hairline */}
          <nav aria-label="主导航" className="hidden h-full items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative flex h-full items-center gap-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--ink)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'market' && activeMarketCount > 0 && (
                    <span className="font-mono-num text-[11px] text-[var(--accent)]">
                      {activeMarketCount}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-line"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[var(--ink)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Quiet Utility Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="全局搜索"
              className="flex h-8 items-center gap-1.5 px-2 text-xs font-medium text-[var(--ink-secondary)] transition hover:text-[var(--ink)]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">搜索</span>
              <kbd className="font-mono-num hidden border border-[var(--line)] px-1 py-0.5 text-[10px] text-[var(--ink-muted)] lg:inline">
                ⌘K
              </kbd>
            </button>

            <span className="hidden h-3.5 w-[1px] bg-[var(--line)] sm:block" />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
              title={theme === 'light' ? '深色模式' : '浅色模式'}
              className="flex h-8 w-8 items-center justify-center text-[var(--ink-secondary)] transition hover:text-[var(--ink)]"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenPostModal}
              className="btn-gallery h-8 shrink-0 gap-1 rounded-full px-3.5 text-xs font-medium whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>
                发布<span className="hidden min-[380px]:inline">闲置</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="移动端底部导航"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[var(--line)] bg-[var(--surface-glass)] px-2 backdrop-blur-xl md:hidden"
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
                isActive ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              <span className="relative flex items-center">
                {item.icon}
                {item.id === 'market' && activeMarketCount > 0 && (
                  <span className="absolute -top-1 -right-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                )}
              </span>
              <span>{item.label}</span>
              {isActive && (
                <span className="absolute top-0 h-[1.5px] w-7 bg-[var(--ink)]" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
