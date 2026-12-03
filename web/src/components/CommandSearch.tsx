import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Search, ShoppingBag, X } from 'lucide-react';
import { GuideCategoryId, SEARCH_INDEX } from '../data/guideData';
import type { MarketListing } from '../types/market';

interface CommandSearchProps {
  open: boolean;
  onClose: () => void;
  listings: MarketListing[];
  onSelectGuide: (cat: GuideCategoryId) => void;
  onSelectMarketItem: (itemId?: string) => void;
}

export const CommandSearch: React.FC<CommandSearchProps> = ({
  open,
  onClose,
  listings,
  onSelectGuide,
  onSelectMarketItem,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const trimmed = query.trim().toLowerCase();

  const guideMatches = useMemo(() => {
    if (!trimmed) return SEARCH_INDEX.slice(0, 7);
    return SEARCH_INDEX.filter(
      (entry) =>
        entry.title.toLowerCase().includes(trimmed) ||
        entry.subtitle.toLowerCase().includes(trimmed) ||
        entry.keywords.toLowerCase().includes(trimmed),
    );
  }, [trimmed]);

  const marketMatches = useMemo(() => {
    const active = listings.filter((item) => item.status !== 'sold');
    if (!trimmed) return active.slice(0, 4);
    return active
      .filter(
        (item) =>
          item.title.toLowerCase().includes(trimmed) ||
          item.description.toLowerCase().includes(trimmed) ||
          item.location.toLowerCase().includes(trimmed) ||
          item.category.toLowerCase().includes(trimmed),
      )
      .slice(0, 6);
  }, [listings, trimmed]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[10vh] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)]"
            style={{ boxShadow: 'var(--shadow-modal)' }}
          >
            {/* Input Row */}
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜“体检 109”“延签”“CSC”“电饭锅”“新校区”..."
                className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭搜索"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Results */}
            <div className="custom-scroll max-h-[62vh] overflow-y-auto p-3">
              {guideMatches.length > 0 && (
                <div className="mb-3">
                  <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    指南与资料
                  </p>
                  <div className="space-y-1">
                    {guideMatches.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          if (entry.category === 'market') onSelectMarketItem();
                          else onSelectGuide(entry.category);
                          onClose();
                        }}
                        className="group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[var(--surface-hover)]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--ncwu-soft)] text-[var(--ncwu)]">
                            <BookOpen className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[var(--ink)]">
                              {entry.title}
                            </p>
                            <p className="truncate text-xs text-[var(--ink-muted)]">
                              {entry.subtitle}
                            </p>
                          </div>
                        </div>
                        <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-[var(--ink-muted)] group-hover:text-[var(--ink)]">
                          {entry.categoryLabel}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {marketMatches.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    校园二手闲置
                  </p>
                  <div className="space-y-1">
                    {marketMatches.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectMarketItem(item.id);
                          onClose();
                        }}
                        className="group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[var(--surface-hover)]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--urfu-soft)] text-[var(--urfu)]">
                            <ShoppingBag className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[var(--ink)]">
                              {item.type === 'buy' ? '【求购】' : ''}
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-[var(--ink-muted)]">
                              {item.location} · {item.category}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-num shrink-0 text-xs font-bold text-[var(--urfu)]">
                          {item.price === 0
                            ? '免费送'
                            : `${item.currency === 'RUB' ? '₽' : '¥'}${item.price}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {guideMatches.length === 0 && marketMatches.length === 0 && (
                <div className="py-10 text-center text-sm text-[var(--ink-muted)]">
                  没有找到与“{query}”相关的内容，试试搜“体检”“延签”“CSC”或“二手”
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
