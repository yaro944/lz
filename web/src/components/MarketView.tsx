import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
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
  deleteListingWithCode,
  getSavedManageCode,
  isCloudMode,
  isListingStale,
  updateListingStatus,
  verifyAndUnlockInvite,
} from '../services/marketStore';
import {
  ListingStatus,
  MARKET_CATEGORIES,
  MarketListing,
  URFU_LOCATIONS,
} from '../types/market';
import { assetUrl } from '../utils/assetUrl';
import { buildWechatCopyText, generateSharePosterDataUrl } from '../utils/sharePoster';

interface MarketViewProps {
  listings: MarketListing[];
  loading: boolean;
  selectedItemId: string | null;
  inviteUnlocked: boolean;
  onInviteUnlocked: () => void;
  onSelectItemId: (id: string | null) => void;
  onOpenPostModal: () => void;
  onRefresh: () => void;
}

function formatPrice(item: MarketListing): string {
  if (item.price === 0) return item.type === 'buy' ? '预算面议' : '免费送';
  return `${item.currency === 'RUB' ? '₽' : '¥'}${item.price.toLocaleString('zh-CN')}`;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return '刚刚';
  if (hours < 24) return `${hours}h前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}天前`;
  return `${Math.floor(days / 30)}月前`;
}

export const MarketView: React.FC<MarketViewProps> = ({
  listings,
  loading,
  selectedItemId,
  inviteUnlocked,
  onInviteUnlocked,
  onSelectItemId,
  onOpenPostModal,
  onRefresh,
}) => {
  const [tabType, setTabType] = useState<'all' | 'sell' | 'buy'>('all');
  const [currency, setCurrency] = useState<'ALL' | 'RUB' | 'CNY'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('全部分类');
  const [locationFilter, setLocationFilter] = useState<string>('全部地点');
  const [search, setSearch] = useState<string>('');
  const [hideSold, setHideSold] = useState<boolean>(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Selected Item interactive controls
  const [inviteInput, setInviteInput] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterLoading, setPosterLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [manageOpen, setManageOpen] = useState(false);
  const [manageCodeInput, setManageCodeInput] = useState('');
  const [manageFeedback, setManageFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [manageBusy, setManageBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((item) => {
      if (tabType !== 'all' && item.type !== tabType) return false;
      if (currency !== 'ALL' && item.currency !== currency) return false;
      if (categoryFilter !== '全部分类' && item.category !== categoryFilter) return false;
      if (locationFilter !== '全部地点' && item.location !== locationFilter) return false;
      if (hideSold && item.status === 'sold') return false;
      if (q) {
        const hay = `${item.title} ${item.description} ${item.location} ${item.category} ${item.sellerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, tabType, currency, categoryFilter, locationFilter, hideSold, search]);

  const selectedItem = useMemo(
    () => listings.find((x) => x.id === selectedItemId) || null,
    [listings, selectedItemId],
  );

  // Sync per-item controls even when opened via direct URL hash or right after publishing
  useEffect(() => {
    setPosterUrl(null);
    setManageOpen(false);
    setManageFeedback(null);
    setConfirmDelete(false);
    setInviteError('');
    setLightboxIndex(null);
    setManageCodeInput(selectedItemId ? getSavedManageCode(selectedItemId) || '' : '');
  }, [selectedItemId]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null || !selectedItem) return;
    const total = selectedItem.images.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight' && total > 1) setLightboxIndex((i) => (i === null ? null : (i + 1) % total));
      if (e.key === 'ArrowLeft' && total > 1)
        setLightboxIndex((i) => (i === null ? null : (i - 1 + total) % total));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, selectedItem]);

  // Items that have interactive hotspot pins on the studio showroom lookbook
  const hotspotItems = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((item, idx) => map.set(item.id, idx + 1));
    return filtered
      .filter((item) => Boolean(item.hotspot))
      .map((item) => ({
        item,
        index: map.get(item.id) || 1,
        x: item.hotspot!.x,
        y: item.hotspot!.y,
        shortLabel: item.hotspot!.shortLabel,
      }));
  }, [filtered]);

  const activeCount = listings.filter((x) => x.status !== 'sold').length;
  const soldCount = listings.length - activeCount;
  const hasActiveFilters =
    tabType !== 'all' ||
    currency !== 'ALL' ||
    categoryFilter !== '全部分类' ||
    locationFilter !== '全部地点' ||
    search.trim() !== '';

  const resetFilters = () => {
    setTabType('all');
    setCurrency('ALL');
    setCategoryFilter('全部分类');
    setLocationFilter('全部地点');
    setSearch('');
  };

  const selectItem = (item: MarketListing) => {
    onSelectItemId(item.id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const clearSelection = () => {
    onSelectItemId(null);
    setPosterUrl(null);
    setLightboxIndex(null);
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(key);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleUnlockContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAndUnlockInvite(inviteInput)) {
      onInviteUnlocked();
      setInviteInput('');
      setInviteError('');
    } else {
      setInviteError('口令不正确，请在微信群查看最新口令');
    }
  };

  const handleGeneratePoster = async (item: MarketListing) => {
    setPosterLoading(true);
    try {
      const url = await generateSharePosterDataUrl(item);
      setPosterUrl(url);
    } catch {
      setManageFeedback({ type: 'err', text: '海报生成失败，可直接复制群文案分享' });
    } finally {
      setPosterLoading(false);
    }
  };

  const handleStatusChange = async (item: MarketListing, nextStatus: ListingStatus) => {
    if (!manageCodeInput.trim()) {
      setManageFeedback({ type: 'err', text: '请输入发帖时的 6 位管理码' });
      return;
    }
    setManageBusy(true);
    setManageFeedback(null);
    setConfirmDelete(false);
    try {
      const ok = await updateListingStatus(item.id, manageCodeInput, nextStatus);
      if (ok) {
        setManageFeedback({ type: 'ok', text: '状态已更新' });
        onRefresh();
      } else {
        setManageFeedback({ type: 'err', text: '管理码不匹配' });
      }
    } catch (err) {
      setManageFeedback({ type: 'err', text: err instanceof Error ? err.message : '操作失败' });
    } finally {
      setManageBusy(false);
    }
  };

  const handleDelete = async (item: MarketListing) => {
    if (!manageCodeInput.trim()) {
      setManageFeedback({ type: 'err', text: '请输入发帖时的 6 位管理码' });
      return;
    }
    if (!confirmDelete) {
      setConfirmDelete(true);
      setManageFeedback({ type: 'err', text: '删除后不可恢复，请再次点击“确认删除”' });
      return;
    }
    setManageBusy(true);
    setManageFeedback(null);
    try {
      const ok = await deleteListingWithCode(item.id, manageCodeInput);
      if (ok) {
        setConfirmDelete(false);
        onRefresh();
        clearSelection();
      } else {
        setConfirmDelete(false);
        setManageFeedback({ type: 'err', text: '管理码不匹配' });
      }
    } catch (err) {
      setConfirmDelete(false);
      setManageFeedback({ type: 'err', text: err instanceof Error ? err.message : '删除失败' });
    } finally {
      setManageBusy(false);
    }
  };

  const getItemThumb = (item: MarketListing): string | null => {
    if (item.images.length > 0) return item.images[0];
    if (item.studioThumb) return assetUrl(item.studioThumb);
    return null;
  };

  return (
    <div className="flex flex-1 flex-col bg-white text-[#111111] lg:min-h-0 lg:overflow-hidden">
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[1fr_390px] lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[1fr_420px]">
        {/* LEFT PANE — Pure White Studio Showroom Stage (Image 1 Aesthetic) */}
        <section
          className={`custom-scroll relative flex flex-col justify-between bg-white px-5 sm:px-8 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-12 lg:py-8 ${
            !selectedItem && hotspotItems.length === 0 ? 'py-4 lg:py-8' : 'py-6'
          }`}
        >
          {/* Top Bar inside Stage: LOOK 01 / Title (Left) + Return / Status (Right) */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono-num text-[10px] font-medium tracking-[0.16em] uppercase text-[#989894]">
                {selectedItem
                  ? `${selectedItem.type === 'buy' ? 'WANT TO BUY' : 'CAMPUS ITEM'} · ${selectedItem.category}`
                  : 'LOOK 01 · URFU CAMPUS'}
              </p>
              <h1 className="mt-1 text-[16px] font-medium tracking-[-0.01em] text-[#111111] sm:text-[18px]">
                {selectedItem ? selectedItem.title : '乌大宿舍好物展厅'}
              </h1>
            </div>

            {selectedItem ? (
              <button
                type="button"
                onClick={clearSelection}
                aria-label="返回展厅视图"
                title="返回展厅视图"
                className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3 text-xs font-medium text-[#111111] transition hover:border-black/35 hover:bg-black/[0.02] lg:h-10 lg:w-10 lg:px-0"
              >
                <ArrowLeft className="h-3.5 w-3.5 lg:hidden" />
                <span className="lg:hidden">返回</span>
                <X className="hidden h-4 w-4 lg:block" />
              </button>
            ) : (
              <span className="font-mono-num shrink-0 rounded-full border border-black/[0.08] px-3 py-1.5 text-[10.5px] text-[#7a7a76]">
                {isCloudMode ? '云端实时同步' : '本地演示模式'}
              </span>
            )}
          </div>

          {/* Center Dynamic Stage: Hotspot Lookbook OR Single Item Studio Detail */}
          <AnimatePresence mode="wait">
            {!selectedItem ? (
              <motion.div
                key="showroom-lookbook"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.24 }}
                className={`my-auto flex-col items-center justify-center py-4 lg:py-2 ${
                  hotspotItems.length === 0 ? 'hidden lg:flex' : 'flex'
                }`}
              >
                {/* Pure-White Studio Still-Life with Interactive Pulsing Hotspot Dots */}
                <div className="relative aspect-square w-full max-w-[440px] select-none sm:max-w-[500px] lg:max-w-[490px] xl:max-w-[540px]">
                  <img
                    src={assetUrl('images/market/showroom.webp')}
                    alt="乌大宿舍好物合集静物展厅"
                    className="h-full w-full object-contain"
                  />

                  {hotspotItems.map(({ item, index, x, y, shortLabel }) => {
                    const isHot = hoveredId === item.id;
                    const tooltipLeft = x > 62;
                    return (
                      <div
                        key={item.id}
                        style={{ left: `${x}%`, top: `${y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2"
                      >
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredId(item.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          onFocus={() => setHoveredId(item.id)}
                          onBlur={() => setHoveredId(null)}
                          onClick={() => selectItem(item)}
                          aria-label={`查看 ${index} 号商品：${item.title}`}
                          className="group relative flex h-7 w-7 items-center justify-center focus:outline-none"
                        >
                          <span
                            className={`hotspot-ring absolute inset-0 rounded-full ${
                              isHot ? 'bg-black/35' : 'bg-black/20'
                            }`}
                          />
                          <span
                            className={`font-mono-num relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold transition-all duration-200 ${
                              isHot
                                ? 'scale-110 bg-[#111111] text-white shadow-md'
                                : 'border border-black/15 bg-white/95 text-[#111111] shadow-sm group-hover:scale-110 group-hover:bg-[#111111] group-hover:text-white'
                            }`}
                          >
                            {index}
                          </span>
                        </button>

                        {/* Floating White Pill Label (Image 1 signature) */}
                        <AnimatePresence>
                          {(isHot || index === 1 && hoveredId === null) && (
                            <motion.button
                              type="button"
                              initial={{ opacity: 0, y: 4, scale: 0.96 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.96 }}
                              transition={{ duration: 0.16 }}
                              onClick={() => selectItem(item)}
                              className={`absolute top-1/2 z-20 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-black/[0.06] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#111111] shadow-[0_8px_24px_rgba(0,0,0,0.09)] ${
                                tooltipLeft ? 'right-9' : 'left-9'
                              }`}
                            >
                              <span>{shortLabel}</span>
                              <span className="font-mono-num text-[11px] text-[#7a7a76]">
                                {formatPrice(item)}
                              </span>
                            </motion.button>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              /* Single Item Pure-White Editorial Studio Showcase */
              <motion.div
                key={`detail-${selectedItem.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="mx-auto my-4 w-full max-w-2xl space-y-6"
              >
                {/* Item Photo(s) */}
                <div className="flex flex-col items-center justify-center rounded-xl border border-black/[0.06] bg-[#fafafa] p-4 sm:p-6">
                  {selectedItem.images.length > 0 ? (
                    <div
                      className={
                        selectedItem.images.length === 1
                          ? 'flex w-full justify-center'
                          : 'grid w-full grid-cols-1 gap-3 sm:grid-cols-2'
                      }
                    >
                      {selectedItem.images.map((src, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLightboxIndex(idx)}
                          aria-label={`放大查看第 ${idx + 1} 张实拍图`}
                          className={`group relative overflow-hidden rounded-lg bg-white focus:outline-none ${
                            selectedItem.images.length === 1 ? 'w-full max-w-md' : 'w-full'
                          }`}
                        >
                          <img
                            src={src}
                            alt={`${selectedItem.title} 图 ${idx + 1}`}
                            className="max-h-72 w-full cursor-zoom-in rounded-lg object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                          <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-white opacity-80 transition group-hover:opacity-100">
                            点击放大
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : selectedItem.studioThumb ? (
                    <img
                      src={assetUrl(selectedItem.studioThumb)}
                      alt={selectedItem.title}
                      className="max-h-64 w-auto object-contain mix-blend-multiply"
                    />
                  ) : (
                    <div className="py-10 text-center">
                      <p className="font-mono-num text-[11px] uppercase tracking-[0.14em] text-[#989894]">
                        {selectedItem.category}
                      </p>
                      <p className="mt-1 text-sm text-[#5a5a58]">发布者暂未上传实拍图</p>
                    </div>
                  )}
                </div>

                {/* Price & Metadata */}
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-black/[0.08] pb-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-2xl font-semibold text-[#111111]">
                      {formatPrice(selectedItem)}
                    </span>
                    <span className="text-xs text-[#7a7a76]">
                      {selectedItem.negotiable ? '可小刀' : '一口价'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#7a7a76]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {selectedItem.location}
                    </span>
                    <span>成色：{selectedItem.condition}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {formatRelativeTime(selectedItem.updatedAt)}
                    </span>
                  </div>
                </div>

                <p className="text-sm leading-7 text-[#454542] whitespace-pre-wrap">
                  {selectedItem.description}
                </p>

                {/* Contact Unlock Box */}
                <div className="rounded-lg border border-black/[0.09] bg-[#fafafa] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-[#111111]">
                      {inviteUnlocked ? (
                        <ShieldCheck className="h-4 w-4 text-[#177a56]" />
                      ) : (
                        <Lock className="h-4 w-4 text-[#111111]" />
                      )}
                      卖家联系方式（{selectedItem.sellerName}）
                    </span>
                    <span className="text-[#8f8f8c]">
                      {selectedItem.contactType === 'wechat'
                        ? '微信号'
                        : selectedItem.contactType === 'telegram'
                          ? 'Telegram'
                          : '电话'}
                    </span>
                  </div>

                  {inviteUnlocked ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-num text-sm font-semibold text-[#111111]">
                        {selectedItem.contactValue}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('contact', selectedItem.contactValue)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#111111] px-3.5 text-xs font-medium text-white"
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
                        placeholder="输入微信群口令解锁"
                        className="h-9 flex-1 border border-black/[0.12] bg-white px-3 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="h-9 bg-[#111111] px-4 text-xs font-medium text-white hover:bg-[#2a2a2a]"
                      >
                        验证一次
                      </button>
                    </form>
                  )}
                  {inviteError && <p className="mt-1.5 text-xs text-[#cf4a22]">{inviteError}</p>}
                </div>

                {/* Share & Manage Strip */}
                <div className="flex flex-wrap items-center gap-4 border-t border-black/[0.08] pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => handleCopy('wechat-copy', buildWechatCopyText(selectedItem))}
                    className="inline-flex items-center gap-1.5 font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
                  >
                    {copiedId === 'wechat-copy' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#177a56]" /> 群文案已复制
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
                    className="inline-flex items-center gap-1.5 font-medium text-[#111111] underline underline-offset-4 hover:opacity-75"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {posterLoading ? '生成海报中...' : '生成带二维码分享海报'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setManageOpen((v) => !v)}
                    className="ml-auto inline-flex items-center gap-1 text-[#7a7a76] hover:text-[#111111]"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    卖家管理
                  </button>
                </div>

                {posterUrl && (
                  <div className="rounded-lg border border-black/[0.08] bg-[#fafafa] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs text-[#5a5a58]">长按或保存图片发至微信群</span>
                      <a
                        href={posterUrl}
                        download={`urfu-market-${selectedItem.id}.png`}
                        className="inline-flex h-8 items-center gap-1 bg-[#111111] px-3 text-xs font-medium text-white"
                      >
                        <Download className="h-3.5 w-3.5" /> 保存 PNG
                      </a>
                    </div>
                    <img
                      src={posterUrl}
                      alt="微信群分享海报"
                      className="mx-auto max-h-80 border border-black/[0.08]"
                    />
                  </div>
                )}

                {manageOpen && (
                  <div className="rounded-lg border border-black/[0.08] bg-[#fafafa] p-4">
                    <p className="text-xs font-medium text-[#111111]">
                      输入发帖时的 6 位管理码更改状态或删除
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={manageCodeInput}
                        onChange={(e) => setManageCodeInput(e.target.value.toUpperCase())}
                        placeholder={selectedItem.isDemo ? '演示码 DEMO01~05' : '6 位管理码'}
                        className="font-mono-num h-9 w-36 border border-black/[0.12] bg-white px-3 text-xs font-semibold uppercase text-[#111111]"
                      />
                      <button
                        type="button"
                        disabled={manageBusy}
                        onClick={() => handleStatusChange(selectedItem, 'available')}
                        className="h-9 border border-black/[0.12] bg-white px-3 text-xs font-medium hover:bg-black/[0.03]"
                      >
                        擦亮 / 在售
                      </button>
                      <button
                        type="button"
                        disabled={manageBusy}
                        onClick={() => handleStatusChange(selectedItem, 'reserved')}
                        className="h-9 border border-black/[0.12] bg-white px-3 text-xs font-medium hover:bg-black/[0.03]"
                      >
                        已预订
                      </button>
                      <button
                        type="button"
                        disabled={manageBusy}
                        onClick={() => handleStatusChange(selectedItem, 'sold')}
                        className="h-9 border border-black/[0.12] bg-white px-3 text-xs font-medium hover:bg-black/[0.03]"
                      >
                        已出
                      </button>
                      <button
                        type="button"
                        disabled={manageBusy}
                        onClick={() => handleDelete(selectedItem)}
                        className={`inline-flex h-9 items-center gap-1 border px-3 text-xs font-medium transition ${
                          confirmDelete
                            ? 'border-[#cf4a22] bg-[#cf4a22] text-white hover:bg-[#b53f1b]'
                            : 'border-[#cf4a22]/35 bg-white text-[#cf4a22] hover:bg-[#cf4a22]/5'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" /> {confirmDelete ? '确认删除？' : '删除'}
                      </button>
                      {confirmDelete && (
                        <button
                          type="button"
                          disabled={manageBusy}
                          onClick={() => {
                            setConfirmDelete(false);
                            setManageFeedback(null);
                          }}
                          className="h-9 border border-black/[0.12] bg-white px-2.5 text-xs text-[#5a5a58] hover:bg-black/[0.03]"
                        >
                          取消
                        </button>
                      )}
                    </div>
                    {manageFeedback && (
                      <p
                        className={`mt-2 text-xs ${
                          manageFeedback.type === 'ok' ? 'text-[#177a56]' : 'text-[#cf4a22]'
                        }`}
                      >
                        {manageFeedback.text}
                      </p>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Whisper Caption */}
          <div
            className={`pt-2 text-center ${
              !selectedItem && hotspotItems.length === 0 ? 'hidden lg:block' : 'block'
            }`}
          >
            <p className="font-mono-num text-[10px] tracking-[0.2em] uppercase text-[#a3a39e]">
              {selectedItem
                ? '仅限校内线下面交验货 · 严禁私下换汇'
                : hotspotItems.length > 0
                  ? 'TAP A DOT TO EXPLORE · 点击编号点位查看单品'
                  : listings.length > 0
                    ? 'SELECT AN ITEM · 点击右侧清单查看详情与联系方式'
                    : 'URFU CAMPUS MARKET · 欢迎发布第一件校内闲置或求购'}
            </p>
          </div>
        </section>

        {/* RIGHT SIDEBAR — Curated "In this look" Pure-White Item Rail */}
        <aside className="flex flex-col border-t border-black/[0.08] bg-white pb-[calc(140px+env(safe-area-inset-bottom,0px))] md:pb-24 lg:h-full lg:min-h-0 lg:overflow-hidden lg:border-t-0 lg:border-l lg:pb-0">
          {/* Sidebar Header + Quiet Filters */}
          <div className="shrink-0 border-b border-black/[0.08] px-5 pt-5 pb-4 sm:px-6 lg:pt-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-medium tracking-[-0.01em] text-[#111111]">
                本区闲置清单
              </h2>
              <div className="flex items-center gap-2">
                {soldCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setHideSold((v) => !v)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] transition ${
                      hideSold
                        ? 'border-black/[0.09] text-[#7a7a76] hover:border-black/25 hover:text-[#111111]'
                        : 'border-[#111111] bg-[#111111] text-white'
                    }`}
                  >
                    {hideSold ? `显示已出 (${soldCount})` : `含已出 (${soldCount})`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onRefresh}
                  aria-label="刷新列表"
                  title="刷新列表"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#7a7a76] hover:bg-black/[0.04] hover:text-[#111111]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Minimal Tabs + Currency */}
            <div className="mt-3 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3.5">
                {(
                  [
                    { id: 'all', label: '全部' },
                    { id: 'sell', label: '出售' },
                    { id: 'buy', label: '求购' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTabType(t.id)}
                    className={`pb-0.5 transition ${
                      tabType === t.id
                        ? 'border-b border-[#111111] font-semibold text-[#111111]'
                        : 'text-[#8f8f8c] hover:text-[#111111]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 text-[11px]">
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
                    className={`font-mono-num rounded px-1.5 py-0.5 transition ${
                      currency === c.id
                        ? 'bg-[#111111] text-white'
                        : 'text-[#8f8f8c] hover:text-[#111111]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compact Search */}
            <div className="mt-3 relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#a3a39e]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜物品、宿舍、分类..."
                className="h-8 w-full border border-black/[0.09] bg-[#fafafa] pr-7 pl-8 text-xs text-[#111111] placeholder:text-[#a3a39e] focus:border-[#111111] focus:bg-white focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="清空搜索"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-[#8f8f8c] hover:text-[#111111]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Category + Location Filters */}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <select
                aria-label="按分类筛选"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-8 w-full border border-black/[0.09] bg-[#fafafa] px-2 text-[11px] text-[#5a5a58] focus:border-[#111111] focus:outline-none"
              >
                <option value="全部分类">全部分类</option>
                {MARKET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                aria-label="按位置筛选"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="h-8 w-full border border-black/[0.09] bg-[#fafafa] px-2 text-[11px] text-[#5a5a58] focus:border-[#111111] focus:outline-none"
              >
                <option value="全部地点">全部宿舍</option>
                {URFU_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Scrollable Numbered Lookbook List */}
          <div className="custom-scroll flex-1 divide-y divide-black/[0.07] px-5 sm:px-6 lg:overflow-y-auto">
            {loading && listings.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8f8f8c]">正在同步最新闲置...</div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8f8f8c]">
                {listings.length === 0 ? (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-[#111111]">还没有同学发布闲置或求购</p>
                    <p className="leading-relaxed text-[#7a7a76]">
                      有带不走的显示器、小家电、冬装，或想收宿舍用品？来发第一条吧。
                    </p>
                    <button
                      type="button"
                      onClick={onOpenPostModal}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-medium text-white transition hover:bg-[#262626]"
                    >
                      发布第一件闲置 <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p>当前筛选下暂无物品</p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="rounded-full border border-black/[0.14] px-3 py-1 text-[11px] text-[#111111] hover:bg-black/[0.03]"
                        >
                          重置筛选
                        </button>
                      )}
                      {soldCount > 0 && hideSold && (
                        <button
                          type="button"
                          onClick={() => setHideSold(false)}
                          className="rounded-full border border-black/[0.14] px-3 py-1 text-[11px] text-[#111111] hover:bg-black/[0.03]"
                        >
                          查看已出商品 ({soldCount})
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              filtered.map((item, idx) => {
                const thumb = getItemThumb(item);
                const isSelected = selectedItemId === item.id;
                const isHovered = hoveredId === item.id;
                const stale = isListingStale(item);
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => selectItem(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectItem(item);
                      }
                    }}
                    className={`group flex cursor-pointer items-center gap-4 py-4 transition-colors ${
                      isSelected || isHovered ? 'bg-black/[0.025] -mx-3 px-3 rounded-lg' : ''
                    } ${item.status === 'sold' ? 'opacity-50' : ''}`}
                  >
                    {/* Square Pure-White Thumbnail + Top-Right Black Number Circle (Image 1 exact!) */}
                    <div className="relative h-[68px] w-[68px] shrink-0 rounded-md bg-[#fafafa] p-1.5">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-contain mix-blend-multiply"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-[#8f8f8c]">
                          {item.category}
                        </div>
                      )}
                      <span className="font-mono-num absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] text-[10px] font-semibold text-white">
                        {idx + 1}
                      </span>
                    </div>

                    {/* Item Details */}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-medium tracking-[0.06em] uppercase text-[#8a8a86]">
                        {item.location} · {item.category}
                        {item.type === 'buy' ? ' · 求购' : item.graduationRush ? ' · 急出' : ''}
                      </p>
                      <h3 className="mt-0.5 line-clamp-1 text-[15px] font-medium text-[#111111]">
                        {item.title}
                      </h3>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="font-mono-num text-[14.5px] font-semibold text-[#111111]">
                          {formatPrice(item)}
                        </span>
                        {item.status !== 'available' && (
                          <span className="text-[12px] text-[#8f8f8c]">
                            · {item.status === 'sold' ? '已出' : '已预订'}
                          </span>
                        )}
                        {stale && item.status === 'available' && (
                          <span className="text-[12px] text-[#a86408]">· 超45天</span>
                        )}
                      </div>
                    </div>

                    {/* Minimal + Action Indicator */}
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                        isSelected
                          ? 'bg-[#111111] text-white'
                          : 'text-[#5a5a58] group-hover:bg-black/[0.06] group-hover:text-[#111111]'
                      }`}
                    >
                      {isSelected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* Pinned Bottom Action Bar: Always visible at bottom on mobile, tablet, and desktop */}
          <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom,0px))] z-30 border-t border-black/[0.1] bg-white/95 px-4 py-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur-md md:bottom-0 md:px-6 md:pt-3.5 md:pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] lg:static lg:inset-x-auto lg:bottom-auto lg:z-auto lg:shrink-0 lg:border-black/[0.08] lg:bg-white lg:px-6 lg:pt-5 lg:pb-5 lg:shadow-none lg:backdrop-blur-none">
            <div className="mb-3.5 hidden items-end justify-between gap-2 lg:flex">
              <div>
                <p className="text-[13px] font-medium text-[#111111]">校内闲置互助</p>
                <p className="text-[11px] text-[#8f8f8c]">线下面交验货 · 严禁私下换汇</p>
              </div>
              <span className="font-mono-num text-[17px] font-semibold text-[#111111]">
                {activeCount} 件在售
              </span>
            </div>
            <div className="mx-auto flex max-w-[1440px] items-center gap-3 lg:block">
              <div className="shrink-0 lg:hidden">
                <p className="font-mono-num text-[14px] font-semibold leading-tight text-[#111111]">
                  {activeCount} 件在售
                </p>
                <p className="text-[10.5px] text-[#8f8f8c]">校内面交</p>
              </div>
              <button
                type="button"
                onClick={onOpenPostModal}
                className="group flex h-11 flex-1 items-center justify-center gap-2 bg-[#111111] px-4 text-[13px] font-medium text-white transition hover:bg-[#262626] active:scale-[0.99] lg:h-12 lg:w-full lg:gap-2.5"
              >
                <span>发布我的闲置 / 求购</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Fullscreen Image Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && selectedItem && selectedItem.images[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="关闭大图预览"
              className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>

            {selectedItem.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex - 1 + selectedItem.images.length) %
                        selectedItem.images.length,
                    );
                  }}
                  aria-label="上一张"
                  className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % selectedItem.images.length);
                  }}
                  aria-label="下一张"
                  className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 sm:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <img
              src={selectedItem.images[lightboxIndex]}
              alt={`${selectedItem.title} 大图 ${lightboxIndex + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85dvh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
            />

            {selectedItem.images.length > 1 && (
              <span className="font-mono-num absolute bottom-5 rounded-full bg-white/15 px-3 py-1 text-xs text-white">
                {lightboxIndex + 1} / {selectedItem.images.length}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
