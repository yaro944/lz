import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Clock,
  Cloud,
  Copy,
  Download,
  Flame,
  Image as ImageIcon,
  KeyRound,
  Lock,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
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
import { SpotlightCard } from './SpotlightCard';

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

  // Detail modal local states
  const [inviteUnlocked, setInviteUnlocked] = useState<boolean>(() => isInviteUnlocked());
  const [inviteInput, setInviteInput] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterLoading, setPosterLoading] = useState(false);

  // Seller manage controls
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
    const saved = getSavedManageCode(item.id);
    setManageCodeInput(saved || '');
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
      setInviteError('群口令不对，请在华水/乌大微信群查看最新口令');
    }
  };

  const handleGeneratePoster = async (item: MarketListing) => {
    setPosterLoading(true);
    try {
      const url = await generateSharePosterDataUrl(item);
      setPosterUrl(url);
    } catch {
      setManageFeedback('生成海报失败，请直接复制群文案分享');
    } finally {
      setPosterLoading(false);
    }
  };

  const handleStatusChange = async (item: MarketListing, nextStatus: ListingStatus) => {
    if (!manageCodeInput.trim()) {
      setManageFeedback('请输入发帖时获得的 6 位管理码');
      return;
    }
    setManageBusy(true);
    setManageFeedback('');
    try {
      const ok = await updateListingStatus(item.id, manageCodeInput, nextStatus);
      if (ok) {
        setManageFeedback('状态已更新！');
        onRefresh();
      } else {
        setManageFeedback('管理码不匹配，无法修改');
      }
    } catch (err) {
      setManageFeedback(err instanceof Error ? err.message : '操作失败');
    } finally {
      setManageBusy(false);
    }
  };

  const handleDelete = async (item: MarketListing) => {
    if (!manageCodeInput.trim()) {
      setManageFeedback('请输入发帖时获得的 6 位管理码');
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
        setManageFeedback('管理码不匹配，无法删除');
      }
    } catch (err) {
      setManageFeedback(err instanceof Error ? err.message : '删除失败');
    } finally {
      setManageBusy(false);
    }
  };

  return (
    <div className="relative z-10 flex-1 overflow-y-auto pb-24 md:pb-0">
      <div className="mx-auto max-w-[1440px] px-4 pt-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-num rounded-full bg-[var(--urfu-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--urfu)]">
                URFU CAMPUS MARKET
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isCloudMode
                    ? 'bg-[var(--emerald-soft)] text-[var(--emerald)]'
                    : 'bg-[var(--ncwu-soft)] text-[var(--ncwu)]'
                }`}
              >
                <Cloud className="h-3 w-3" />
                {isCloudMode ? '云端实时同步' : '本地演示模式 · 接入 Supabase 即可多人同步'}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
              乌大校园二手与求购集市
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)] sm:text-sm">
              免密浏览全校闲置，支持 ₽/¥ 双币与宿舍筛选。查看联系方式与发布闲置需输入一次群口令防爬虫。
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRefresh}
              aria-label="刷新列表"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onOpenPostModal}
              className="btn-tactile inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--urfu-solid)] px-4 text-xs font-bold text-white shadow-md sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>发布闲置 / 求购</span>
            </button>
          </div>
        </div>

        {/* Red-line Safety Banner */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--urfu-soft)] px-4 py-2.5 text-xs text-[var(--ink)]">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--urfu)]" />
            <span>
              <strong>交易红线：</strong>
              仅限校内线下面交验货；<strong>严禁私下换汇</strong>及违禁品，切勿向陌生账号提前转账。
            </span>
          </span>
          {!isCloudMode && (
            <span className="font-mono-num text-[11px] text-[var(--ink-secondary)]">
              当前演示群口令：<strong className="text-[var(--urfu)]">{EXPECTED_INVITE_CODE}</strong>
            </span>
          )}
        </div>

        {/* Filter Toolbar */}
        <div className="mt-4 space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Type Switcher (All / Sell / Buy) */}
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-1">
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
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    tabType === t.id
                      ? 'bg-[var(--surface-hover)] text-[var(--ink)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Search Box */}
            <div className="relative min-w-[190px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜关键词：显示器、电饭锅、羽绒服、路由器..."
                className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] pr-3 pl-8 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ncwu)] focus:outline-none"
              />
            </div>

            {/* Currency Filter */}
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-0.5 text-xs">
              {(
                [
                  { id: 'ALL', label: '双币' },
                  { id: 'RUB', label: '₽ 卢布' },
                  { id: 'CNY', label: '¥ 人民币' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCurrency(c.id)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    currency === c.id
                      ? 'bg-[var(--ncwu-soft)] text-[var(--ncwu)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Dorm/Campus Selector */}
            <select
              aria-label="按宿舍或位置筛选"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="h-9 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--ink)] focus:border-[var(--ncwu)] focus:outline-none"
            >
              <option value="全部地点">全部位置</option>
              {URFU_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
              <input
                type="checkbox"
                checked={hideSold}
                onChange={(e) => setHideSold(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--urfu)]"
              />
              隐藏已出
            </label>
          </div>

          {/* Horizontal Scroll Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <SlidersHorizontal className="mr-1 h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
            {(['全部', ...MARKET_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  category === cat
                    ? 'border-[var(--urfu)] bg-[var(--urfu-soft)] text-[var(--urfu)]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Listings Grid */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-14 text-center">
            <p className="text-base font-bold text-[var(--ink)]">当前筛选条件下暂无闲置</p>
            <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
              可以放宽筛选条件，或者发一条“校内求购”，让准备毕业的学长学姐主动联系你。
            </p>
            <button
              type="button"
              onClick={onOpenPostModal}
              className="btn-tactile mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--urfu-solid)] px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              发布第一条信息
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => {
              const stale = isListingStale(item);
              const isSold = item.status === 'sold';
              return (
                <SpotlightCard
                  key={item.id}
                  accent={item.type === 'buy' ? 'blue' : 'orange'}
                  onClick={() => openDetail(item)}
                  ariaLabel={`查看 ${item.title}`}
                  className={`group flex flex-col overflow-hidden ${isSold ? 'opacity-65' : ''}`}
                >
                  {/* Cover Thumbnail or Minimalist Typographic Card Cover */}
                  <div className="relative h-36 w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-elevated)]">
                    {item.images.length > 0 ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="bg-dot-matrix flex h-full w-full flex-col justify-end p-4">
                        <div className="flex items-end justify-between gap-2">
                          <div>
                            <span className="font-mono-num block text-[10px] font-semibold uppercase tracking-widest text-[var(--ink-muted)]">
                              {item.type === 'buy' ? 'WANT TO BUY · 求购' : 'CAMPUS ITEM · 闲置'}
                            </span>
                            <span className="mt-1 inline-block text-lg font-extrabold tracking-tight text-[var(--ink)]">
                              {item.category}
                            </span>
                          </div>
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]">
                            <ImageIcon className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Top-left Status Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold backdrop-blur-md ${
                          item.status === 'sold'
                            ? 'bg-black/70 text-white'
                            : item.status === 'reserved'
                              ? 'bg-[var(--amber)] text-black'
                              : item.type === 'buy'
                                ? 'bg-[var(--ncwu-solid)] text-white'
                                : 'bg-[var(--emerald)] text-white'
                        }`}
                      >
                        {item.status === 'sold'
                          ? '已出'
                          : item.status === 'reserved'
                            ? '已预订'
                            : item.type === 'buy'
                              ? '求购'
                              : '在售'}
                      </span>
                      {item.graduationRush && item.status === 'available' && (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-[var(--urfu-solid)] px-1.5 py-0.5 text-[10.5px] font-bold text-white">
                          <Flame className="h-3 w-3" /> 急出
                        </span>
                      )}
                      {item.isDemo && (
                        <span className="rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                          示例
                        </span>
                      )}
                    </div>

                    {stale && item.status === 'available' && (
                      <span className="absolute right-2.5 bottom-2.5 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-medium text-amber-300 backdrop-blur-sm">
                        超 45 天未更新
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono-num text-lg font-extrabold text-[var(--urfu)]">
                          {formatPrice(item)}
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)]">
                          {item.negotiable ? '可小刀' : '一口价'}
                        </span>
                      </div>
                      <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-[var(--ink)] group-hover:text-[var(--ncwu)]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 text-[11px] text-[var(--ink-muted)]">
                      <span className="flex min-w-0 items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0 text-[var(--ncwu)]" />
                        <span className="truncate">{item.location}</span>
                      </span>
                      <span className="font-mono-num shrink-0">
                        {formatRelativeTime(item.updatedAt)}
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </div>

      <FooterBar onOpenSafety={onOpenSafety} />

      {/* Expandable Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={closeDetail}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="custom-scroll max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-5 sm:rounded-3xl sm:p-6"
              style={{ boxShadow: 'var(--shadow-modal)' }}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-[var(--urfu-soft)] px-2.5 py-1 text-xs font-bold text-[var(--urfu)]">
                    {selectedItem.type === 'buy' ? '校内求购' : '闲置出售'}
                  </span>
                  <span className="rounded-lg border border-[var(--border)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                    {selectedItem.category}
                  </span>
                  <span className="rounded-lg border border-[var(--border)] px-2 py-0.5 text-xs font-semibold text-[var(--ink)]">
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
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Images */}
              {selectedItem.images.length > 0 && (
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedItem.images.map((src, idx) => (
                    <img
                      key={idx}
                      src={src}
                      alt={`${selectedItem.title} 图 ${idx + 1}`}
                      className="max-h-72 w-full rounded-2xl border border-[var(--border)] object-cover"
                    />
                  ))}
                </div>
              )}

              {/* Title & Price */}
              <div className="mt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono-num text-2xl font-extrabold text-[var(--urfu)]">
                    {formatPrice(selectedItem)}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                    <Clock className="h-3.5 w-3.5" />
                    更新于 {formatRelativeTime(selectedItem.updatedAt)} · 发布者：
                    {selectedItem.sellerName}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-extrabold text-[var(--ink)] sm:text-xl">
                  {selectedItem.title}
                </h2>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-[var(--ink-secondary)]">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-hover)] px-2.5 py-1">
                    <MapPin className="h-3.5 w-3.5 text-[var(--ncwu)]" />
                    {selectedItem.location}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-hover)] px-2.5 py-1">
                    <Tag className="h-3.5 w-3.5 text-[var(--urfu)]" />
                    成色：{selectedItem.condition}
                  </span>
                  {selectedItem.negotiable && (
                    <span className="rounded-lg bg-[var(--ncwu-soft)] px-2.5 py-1 font-semibold text-[var(--ncwu)]">
                      可小刀
                    </span>
                  )}
                </div>

                <p className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-sm leading-7 text-[var(--ink-secondary)] whitespace-pre-wrap">
                  {selectedItem.description}
                </p>
              </div>

              {/* Contact Reveal Box (Protected by Lightweight Invite Code) */}
              <div className="mt-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]">
                    {inviteUnlocked ? (
                      <ShieldCheck className="h-4 w-4 text-[var(--emerald)]" />
                    ) : (
                      <Lock className="h-4 w-4 text-[var(--urfu)]" />
                    )}
                    卖家联系方式（防爬虫保护）
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    {selectedItem.contactType === 'wechat'
                      ? '微信号'
                      : selectedItem.contactType === 'telegram'
                        ? 'Telegram'
                        : '电话'}
                  </span>
                </div>

                {inviteUnlocked ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface-hover)] px-3.5 py-2.5">
                    <span className="font-mono-num text-sm font-bold text-[var(--ink)]">
                      {selectedItem.contactValue}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('contact', selectedItem.contactValue)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--ncwu-solid)] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      {copiedId === 'contact' ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> 已复制
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> 复制联系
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
                      className="h-10 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-3 text-xs text-[var(--ink)] focus:border-[var(--ncwu)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-10 rounded-xl bg-[var(--ncwu-solid)] px-4 text-xs font-bold text-white"
                    >
                      验证一次即可
                    </button>
                  </form>
                )}
                {inviteError && <p className="mt-1.5 text-xs text-[var(--urfu)]">{inviteError}</p>}
              </div>

              {/* WeChat Group Share Toolkit (Cold-start flywheel!) */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopy('wechat-copy', buildWechatCopyText(selectedItem))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--urfu-soft)] px-3.5 py-2 text-xs font-bold text-[var(--urfu)] hover:bg-[var(--urfu-solid)] hover:text-white"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{posterLoading ? '正在生成海报...' : '生成带二维码分享海报'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setManageOpen((v) => !v)}
                  className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  我是卖家 · 管理状态
                </button>
              </div>

              {/* Generated Share Poster Preview */}
              {posterUrl && (
                <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--ink)]">
                      长按或下载图片，直接发到华水 / 乌大微信群
                    </span>
                    <a
                      href={posterUrl}
                      download={`urfu-market-${selectedItem.id}.png`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--ncwu-solid)] px-3 py-1 text-xs font-bold text-white"
                    >
                      <Download className="h-3.5 w-3.5" /> 保存 PNG
                    </a>
                  </div>
                  <img
                    src={posterUrl}
                    alt="微信群分享海报"
                    className="mx-auto max-h-96 rounded-xl border border-[var(--border)] shadow-lg"
                  />
                </div>
              )}

              {/* Seller Management Drawer */}
              {manageOpen && (
                <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
                  <p className="text-xs font-bold text-[var(--ink)]">
                    卖家管理（输入发布时保存的 6 位管理码）
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={manageCodeInput}
                      onChange={(e) => setManageCodeInput(e.target.value.toUpperCase())}
                      placeholder={selectedItem.isDemo ? '演示码：DEMO01~DEMO05' : '6 位管理码'}
                      className="font-mono-num h-9 w-40 rounded-lg border border-[var(--border)] bg-[var(--surface-solid)] px-3 text-xs font-bold uppercase text-[var(--ink)]"
                    />
                    <button
                      type="button"
                      disabled={manageBusy}
                      onClick={() => handleStatusChange(selectedItem, 'available')}
                      className="h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--emerald)] hover:bg-[var(--emerald-soft)]"
                    >
                      擦亮 / 在售
                    </button>
                    <button
                      type="button"
                      disabled={manageBusy}
                      onClick={() => handleStatusChange(selectedItem, 'reserved')}
                      className="h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--amber)] hover:bg-[var(--amber-soft)]"
                    >
                      标为已预订
                    </button>
                    <button
                      type="button"
                      disabled={manageBusy}
                      onClick={() => handleStatusChange(selectedItem, 'sold')}
                      className="h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
                    >
                      标为已出
                    </button>
                    <button
                      type="button"
                      disabled={manageBusy}
                      onClick={() => handleDelete(selectedItem)}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-500/30 px-3 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> 删除
                    </button>
                  </div>
                  {manageFeedback && (
                    <p className="mt-2 text-xs font-medium text-[var(--urfu)]">{manageFeedback}</p>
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
