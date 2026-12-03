import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Download,
  KeyRound,
  Lock,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  EXPECTED_INVITE_CODE,
  deleteListingWithCode,
  getSavedManageCode,
  isCloudMode,
  isInviteUnlocked,
  isListingStale,
  updateListingStatus,
  verifyAndUnlockInvite,
} from '../services/marketStore';
import {
  ListingStatus,
  MARKET_CATEGORIES,
  MarketCategory,
  MarketListing,
  URFU_LOCATIONS,
} from '../types/market';
import { buildWechatCopyText, generateSharePosterDataUrl } from '../utils/sharePoster';
import { FooterBar } from './FooterBar';

interface MarketViewProps {
  listings: MarketListing[];
  loading: boolean;
  selectedItemId: string | null;
  onSelectItemId: (id: string | null) => void;
  onOpenPostModal: () => void;
  onRefresh: () => void;
  onOpenSafety: () => void;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return '刚刚';
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} 天前`;
  return `${Math.floor(days / 30)} 个月前`;
}

function formatPrice(item: MarketListing): string {
  if (item.price === 0) return '免费送';
  return `${item.currency === 'RUB' ? '₽' : '¥'}${item.price.toLocaleString('zh-CN')}`;
}

export const MarketView: React.FC<MarketViewProps> = ({
  listings,
  loading,
  selectedItemId,
  onSelectItemId,
  onOpenPostModal,
  onRefresh,
  onOpenSafety,
}) => {
  const [tabType, setTabType] = useState<'all' | 'sell' | 'buy'>('all');
  const [category, setCategory] = useState<MarketCategory | '全部'>('全部');
  const [currency, setCurrency] = useState<'ALL' | 'RUB' | 'CNY'>('ALL');
  const [locationFilter, setLocationFilter] = useState<string>('全部地点');
  const [hideSold, setHideSold] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');

  const [inviteUnlocked, setInviteUnlocked] = useState<boolean>(() => isInviteUnlocked());
  const [inviteInput, setInviteInput] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterLoading, setPosterLoading] = useState(false);

  const [manageOpen, setManageOpen] = useState(false);
  const [manageCodeInput, setManageCodeInput] = useState('');
  const [manageFeedback, setManageFeedback] = useState('');
  const [manageBusy, setManageBusy] = useState(false);

  const selectedItem = useMemo(
    () => listings.find((x) => x.id === selectedItemId) || null,
    [listings, selectedItemId],
  );

  const openDetail = (item: MarketListing) => {
    onSelectItemId(item.id);
    setPosterUrl(null);
    setManageOpen(false);
    setManageFeedback('');
    setInviteError('');
    setManageCodeInput(getSavedManageCode(item.id) || '');
  };

  const closeDetail = () => {
    onSelectItemId(null);
    setPosterUrl(null);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((item) => {
      if (tabType !== 'all' && item.type !== tabType) return false;
      if (category !== '全部' && item.category !== category) return false;
      if (currency !== 'ALL' && item.currency !== currency) return false;
      if (locationFilter !== '全部地点' && item.location !== locationFilter) return false;
      if (hideSold && item.status === 'sold') return false;
      if (q) {
        const hay = `${item.title} ${item.description} ${item.location} ${item.category} ${item.sellerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, tabType, category, currency, locationFilter, hideSold, search]);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(key);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleUnlockContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAndUnlockInvite(inviteInput)) {
      setInviteUnlocked(true);
      setInviteInput('');
      setInviteError('');
    } else {
      setInviteError('群口令不正确，请在微信群确认最新口令');
    }
  };

  const handleGeneratePoster = async (item: MarketListing) => {
    setPosterLoading(true);
    try {
      const url = await generateSharePosterDataUrl(item);
      setPosterUrl(url);
    } catch {
      setManageFeedback('海报生成失败，可直接复制群文案分享');
    } finally {
      setPosterLoading(false);
    }
  };

  const handleStatusChange = async (item: MarketListing, nextStatus: ListingStatus) => {
    if (!manageCodeInput.trim()) {
      setManageFeedback('请输入发帖时保存的 6 位管理码');
      return;
    }
    setManageBusy(true);
    setManageFeedback('');
    try {
      const ok = await updateListingStatus(item.id, manageCodeInput, nextStatus);
      if (ok) {
        setManageFeedback('状态已更新');
        onRefresh();
      } else {
        setManageFeedback('管理码不匹配');
      }
    } catch (err) {
      setManageFeedback(err instanceof Error ? err.message : '更新失败');
    } finally {
      setManageBusy(false);
    }
  };

  const handleDelete = async (item: MarketListing) => {
    if (!manageCodeInput.trim()) {
      setManageFeedback('请输入发帖时保存的 6 位管理码');
      return;
    }
    setManageBusy(true);
    setManageFeedback('');
    try {
      const ok = await deleteListingWithCode(item.id, manageCodeInput);
      if (ok) {
        onRefresh();
        closeDetail();
      } else {
        setManageFeedback('管理码不匹配');
      }
    } catch (err) {
      setManageFeedback(err instanceof Error ? err.message : '删除失败');
    } finally {
      setManageBusy(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[1440px] px-4 pt-8 lg:px-10">
        {/* Editorial Market Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--line)] pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              <span className="font-mono-num">URFU CAMPUS MARKET</span>
              <span className="opacity-35">/</span>
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCloudMode ? 'bg-[var(--emerald)]' : 'bg-[var(--accent)]'
                  }`}
                />
                {isCloudMode ? '云端实时同步' : `本地演示 · 口令 ${EXPECTED_INVITE_CODE}`}
              </span>
            </div>
            <h1 className="mt-2.5 text-3xl font-semibold tracking-[-0.035em] text-[var(--ink)] sm:text-4xl">
              校园二手与求购集市
            </h1>
            <p className="mt-2 text-xs text-[var(--ink-secondary)] sm:text-sm">
              仅限乌大校内线下面交验货；严禁私下换汇及违禁物品，切勿向陌生账号提前转账。
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onRefresh}
              aria-label="刷新列表"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink-secondary)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onOpenPostModal}
              className="btn-gallery h-10 gap-1.5 rounded-full px-5 text-xs font-medium sm:text-[13px]"
            >
              <Plus className="h-4 w-4" />
              <span>发布闲置 / 求购</span>
            </button>
          </div>
        </div>

        {/* Minimalist Filter Strip */}
        <div className="border-b border-[var(--line)] py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left Tabs: All / Sell / Buy */}
            <div className="flex items-center gap-5 text-xs">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'sell', label: '闲置出售' },
                  { id: 'buy', label: '校内求购' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTabType(t.id)}
                  className={`pb-1 font-medium transition ${
                    tabType === t.id
                      ? 'border-b border-[var(--ink)] text-[var(--ink)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Right Search & Facets */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[200px]">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜关键词..."
                  className="h-8 w-full border-b border-[var(--line)] bg-transparent pr-2 pl-8 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 text-xs">
                {(
                  [
                    { id: 'ALL', label: '双币' },
                    { id: 'RUB', label: '₽' },
                    { id: 'CNY', label: '¥' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCurrency(c.id)}
                    className={`font-mono-num px-2 py-1 transition ${
                      currency === c.id
                        ? 'bg-[var(--btn-bg)] text-[var(--btn-ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <select
                aria-label="按位置筛选"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="h-8 border-b border-[var(--line)] bg-transparent pr-2 text-xs text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
              >
                <option value="全部地点" className="bg-[var(--surface)]">
                  全部位置
                </option>
                {URFU_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} className="bg-[var(--surface)]">
                    {loc}
                  </option>
                ))}
              </select>

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={hideSold}
                  onChange={(e) => setHideSold(e.target.checked)}
                  className="accent-[var(--ink)]"
                />
                隐藏已出
              </label>
            </div>
          </div>

          {/* Horizontal Categories */}
          <div className="mt-3.5 flex items-center gap-4 overflow-x-auto pb-0.5 text-xs">
            {(['全部', ...MARKET_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 transition ${
                  category === cat
                    ? 'font-semibold text-[var(--accent)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Minimal.gallery / Recent Curated Hairline Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-base font-semibold text-[var(--ink)]">暂无匹配闲置</p>
            <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
              可放宽筛选条件，或发布一条“校内求购”等待同学联系。
            </p>
            <button
              type="button"
              onClick={onOpenPostModal}
              className="btn-gallery mt-5 h-9 gap-1.5 rounded-full px-5 text-xs font-medium"
            >
              <Plus className="h-3.5 w-3.5" /> 发布第一条
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => {
              const stale = isListingStale(item);
              const isSold = item.status === 'sold';
              return (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openDetail(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openDetail(item);
                    }
                  }}
                  className={`group flex cursor-pointer flex-col border border-[var(--line)] bg-[var(--surface)] transition-colors hover:border-[var(--line-strong)] hover:bg-[var(--surface-hover)] focus:outline-none ${
                    isSold ? 'opacity-60' : ''
                  }`}
                >
                  {/* Visual Cover Frame */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--line)] bg-[var(--bg-subtle)]">
                    {item.images.length > 0 ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between p-5">
                        <div className="flex items-center justify-between text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                          <span className="font-mono-num">
                            {item.type === 'buy' ? 'WANT TO BUY' : 'CAMPUS ITEM'}
                          </span>
                          {item.isDemo && <span className="font-mono-num">DEMO</span>}
                        </div>
                        <div className="flex items-end justify-between">
                          <span className="text-xl font-semibold tracking-[-0.03em] text-[var(--ink)]">
                            {item.category}
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Clean Metadata & Copy */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono-num text-lg font-semibold text-[var(--ink)]">
                          {formatPrice(item)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              item.status === 'sold'
                                ? 'bg-[var(--ink-muted)]'
                                : item.status === 'reserved'
                                  ? 'bg-[var(--amber)]'
                                  : item.type === 'buy'
                                    ? 'bg-[var(--blue)]'
                                    : item.graduationRush
                                      ? 'bg-[var(--accent)]'
                                      : 'bg-[var(--emerald)]'
                            }`}
                          />
                          {item.status === 'sold'
                            ? '已出'
                            : item.status === 'reserved'
                              ? '已预订'
                              : item.type === 'buy'
                                ? '求购'
                                : item.graduationRush
                                  ? '毕业急出'
                                  : '在售'}
                        </span>
                      </div>

                      <h2 className="mt-2 line-clamp-2 text-[14px] font-semibold leading-snug text-[var(--ink)]">
                        {item.title}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-[var(--ink-muted)]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-3 text-[11px] text-[var(--ink-muted)]">
                      <span className="flex min-w-0 items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </span>
                      <span className="font-mono-num shrink-0">
                        {stale ? '超45天' : formatRelativeTime(item.updatedAt)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <FooterBar onOpenSafety={onOpenSafety} />

      {/* Editorial Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={closeDetail}
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="custom-scroll max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-xl border border-[var(--line-strong)] bg-[var(--surface)] p-5 sm:rounded-md sm:p-7"
              style={{ boxShadow: 'var(--modal-shadow)' }}
            >
              <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
                <div className="flex items-center gap-3 text-[11px] font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)]">
                  <span className="font-mono-num text-[var(--accent)]">
                    {selectedItem.type === 'buy' ? 'WANT TO BUY' : 'FOR SALE'}
                  </span>
                  <span>/</span>
                  <span>{selectedItem.category}</span>
                  <span>/</span>
                  <span className="text-[var(--ink)]">
                    {selectedItem.status === 'sold'
                      ? '已出'
                      : selectedItem.status === 'reserved'
                        ? '已预订'
                        : '在售'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeDetail}
                  aria-label="关闭详情"
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {selectedItem.images.length > 0 && (
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedItem.images.map((src, idx) => (
                    <img
                      key={idx}
                      src={src}
                      alt={`${selectedItem.title} 图 ${idx + 1}`}
                      className="max-h-72 w-full border border-[var(--line)] object-cover"
                    />
                  ))}
                </div>
              )}

              <div className="mt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono-num text-2xl font-semibold text-[var(--accent)]">
                    {formatPrice(selectedItem)}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                    <Clock className="h-3.5 w-3.5" />
                    {formatRelativeTime(selectedItem.updatedAt)} · {selectedItem.sellerName}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl">
                  {selectedItem.title}
                </h2>
                <p className="mt-2 text-xs text-[var(--ink-muted)]">
                  位置：{selectedItem.location} · 成色：{selectedItem.condition} ·{' '}
                  {selectedItem.negotiable ? '可小刀' : '一口价'}
                </p>

                <p className="mt-4 border-t border-[var(--line)] pt-4 text-sm leading-7 text-[var(--ink-secondary)] whitespace-pre-wrap">
                  {selectedItem.description}
                </p>
              </div>

              {/* Contact Gate */}
              <div className="mt-5 border border-[var(--line)] bg-[var(--bg)] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                    {inviteUnlocked ? (
                      <ShieldCheck className="h-4 w-4 text-[var(--emerald)]" />
                    ) : (
                      <Lock className="h-4 w-4 text-[var(--accent)]" />
                    )}
                    卖家联系方式
                  </span>
                  <span className="text-[var(--ink-muted)]">
                    {selectedItem.contactType === 'wechat'
                      ? '微信'
                      : selectedItem.contactType === 'telegram'
                        ? 'Telegram'
                        : '电话'}
                  </span>
                </div>

                {inviteUnlocked ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-num text-sm font-semibold text-[var(--ink)]">
                      {selectedItem.contactValue}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('contact', selectedItem.contactValue)}
                      className="btn-gallery h-8 gap-1.5 rounded-full px-3.5 text-xs font-medium"
                    >
                      {copiedId === 'contact' ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> 已复制
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> 复制
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleUnlockContact} className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={inviteInput}
                      onChange={(e) => {
                        setInviteInput(e.target.value);
                        setInviteError('');
                      }}
                      placeholder={`输入微信群口令解锁（演示：${EXPECTED_INVITE_CODE}）`}
                      className="h-9 flex-1 border border-[var(--line)] bg-[var(--surface)] px-3 text-xs text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="btn-gallery h-9 rounded-full px-4 text-xs font-medium"
                    >
                      验证一次
                    </button>
                  </form>
                )}
                {inviteError && <p className="mt-1.5 text-xs text-[var(--accent)]">{inviteError}</p>}
              </div>

              {/* Share & Manage Row */}
              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[var(--line)] pt-4">
                <button
                  type="button"
                  onClick={() => handleCopy('wechat-copy', buildWechatCopyText(selectedItem))}
                  className="link-editorial gap-1.5 text-xs font-medium text-[var(--ink)]"
                >
                  {copiedId === 'wechat-copy' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--emerald)]" /> 群文案已复制
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> 复制微信群文案
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={posterLoading}
                  onClick={() => handleGeneratePoster(selectedItem)}
                  className="link-editorial gap-1.5 text-xs font-medium text-[var(--accent)]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{posterLoading ? '生成中...' : '生成微信群分享海报'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setManageOpen((v) => !v)}
                  className="ml-auto inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  卖家管理
                </button>
              </div>

              {posterUrl && (
                <div className="mt-4 border border-[var(--line)] bg-[var(--bg)] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs text-[var(--ink-secondary)]">
                      长按或下载图片发送至微信群
                    </span>
                    <a
                      href={posterUrl}
                      download={`urfu-market-${selectedItem.id}.png`}
                      className="btn-gallery h-8 gap-1 rounded-full px-3.5 text-xs font-medium"
                    >
                      <Download className="h-3.5 w-3.5" /> 保存 PNG
                    </a>
                  </div>
                  <img
                    src={posterUrl}
                    alt="分享海报"
                    className="mx-auto max-h-96 border border-[var(--line)]"
                  />
                </div>
              )}

              {manageOpen && (
                <div className="mt-4 border border-[var(--line)] bg-[var(--bg)] p-4">
                  <p className="text-xs font-medium text-[var(--ink)]">
                    输入发布时的 6 位管理码修改状态或删除
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={manageCodeInput}
                      onChange={(e) => setManageCodeInput(e.target.value.toUpperCase())}
                      placeholder={selectedItem.isDemo ? '演示码 DEMO01~05' : '6 位管理码'}
                      className="font-mono-num h-9 w-36 border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-semibold uppercase text-[var(--ink)]"
                    />
                    <button
                      type="button"
                      disabled={manageBusy}
                      onClick={() => handleStatusChange(selectedItem, 'available')}
                      className="h-9 border border-[var(--line)] px-3 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                    >
                      擦亮 / 在售
                    </button>
                    <button
                      type="button"
                      disabled={manageBusy}
                      onClick={() => handleStatusChange(selectedItem, 'reserved')}
                      className="h-9 border border-[var(--line)] px-3 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                    >
                      已预订
                    </button>
                    <button
                      type="button"
                      disabled={manageBusy}
                      onClick={() => handleStatusChange(selectedItem, 'sold')}
                      className="h-9 border border-[var(--line)] px-3 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                    >
                      已出
                    </button>
                    <button
                      type="button"
                      disabled={manageBusy}
                      onClick={() => handleDelete(selectedItem)}
                      className="inline-flex h-9 items-center gap-1 border border-[var(--accent)]/40 px-3 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> 删除
                    </button>
                  </div>
                  {manageFeedback && (
                    <p className="mt-2 text-xs text-[var(--accent)]">{manageFeedback}</p>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
