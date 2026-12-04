import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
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
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const trimmed = query.trim().toLowerCase();

  const guideMatches = useMemo(() => {
    if (!trimmed) return SEARCH_INDEX.slice(0, 6);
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
      .slice(0, 5);
  }, [listings, trimmed]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-md border border-[var(--line-strong)] bg-[var(--surface)]"
            style={{ boxShadow: 'var(--modal-shadow)' }}
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索“体检 109”“延签”“CSC”“电饭锅”“新校区”..."
                className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭搜索"
                className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="custom-scroll max-h-[60vh] overflow-y-auto">
              {guideMatches.length > 0 && (
                <div>
                  <p className="font-mono-num border-b border-[var(--line)] bg-[var(--bg)] px-4 py-2 text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    指南与资料
                  </p>
                  <div className="divide-y divide-[var(--line)]">
                    {guideMatches.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          if (entry.category === 'market') onSelectMarketItem();
                          else onSelectGuide(entry.category);
                          onClose();
                        }}
                        className="index-row flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--ink)]">
                            {entry.title}
                          </p>
                          <p className="truncate text-xs text-[var(--ink-muted)]">
                            {entry.subtitle}
                          </p>
                        </div>
                        <span className="flex shrink-0 items-center gap-1 text-[11px] text-[var(--ink-muted)]">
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
                  <p className="font-mono-num border-t border-b border-[var(--line)] bg-[var(--bg)] px-4 py-2 text-[10px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    校园二手集市
                  </p>
                  <div className="divide-y divide-[var(--line)]">
                    {marketMatches.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectMarketItem(item.id);
                          onClose();
                        }}
                        className="index-row flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--ink)]">
                            {item.type === 'buy' ? '【求购】' : ''}
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-[var(--ink-muted)]">
                            {item.location} · {item.category}
                          </p>
                        </div>
                        <span className="font-mono-num shrink-0 text-xs font-semibold text-[var(--accent)]">
                          {item.price === 0
                            ? item.type === 'buy'
                              ? '预算面议'
                              : '免费送'
                            : `${item.currency === 'RUB' ? '₽' : '¥'}${item.price}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {guideMatches.length === 0 && marketMatches.length === 0 && (
                <div className="py-10 text-center text-xs text-[var(--ink-muted)]">
                  没有找到与“{query}”相关的内容
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
