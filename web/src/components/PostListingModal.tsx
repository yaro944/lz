import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, ImagePlus, Lock, Trash2, X } from 'lucide-react';
import {
  EXPECTED_INVITE_CODE,
  createListing,
  isInviteUnlocked,
  uploadCompressedImage,
  verifyAndUnlockInvite,
} from '../services/marketStore';
import {
  ListingCurrency,
  ListingType,
  MARKET_CATEGORIES,
  MarketCategory,
  MarketListing,
  URFU_LOCATIONS,
} from '../types/market';
import { compressImageFile } from '../utils/imageCompress';

interface PostListingModalProps {
  open: boolean;
  onClose: () => void;
  onPublished: (listing: MarketListing) => void;
}

interface PendingPhoto {
  preview: string;
  blob: Blob;
  ext: string;
}

export const PostListingModal: React.FC<PostListingModalProps> = ({
  open,
  onClose,
  onPublished,
}) => {
  const [unlocked, setUnlocked] = useState<boolean>(() => isInviteUnlocked());
  const [inviteInput, setInviteInput] = useState('');
  const [inviteErr, setInviteErr] = useState('');

  const [type, setType] = useState<ListingType>('sell');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<ListingCurrency>('RUB');
  const [negotiable, setNegotiable] = useState(true);
  const [graduationRush, setGraduationRush] = useState(false);
  const [category, setCategory] = useState<MarketCategory>('宿舍家电');
  const [condition, setCondition] = useState('9成新');
  const [location, setLocation] = useState<string>(URFU_LOCATIONS[0]);
  const [description, setDescription] = useState('');
  const [contactType, setContactType] = useState<'wechat' | 'telegram' | 'phone'>('wechat');
  const [contactValue, setContactValue] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [photos, setPhotos] = useState<PendingPhoto[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [createdResult, setCreatedResult] = useState<{
    listing: MarketListing;
    manageCode: string;
  } | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  const resetAndClose = () => {
    setCreatedResult(null);
    setFormError('');
    setTitle('');
    setPrice('');
    setDescription('');
    setPhotos([]);
    onClose();
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAndUnlockInvite(inviteInput)) {
      setUnlocked(true);
      setInviteInput('');
      setInviteErr('');
    } else {
      setInviteErr('群口令错误，请在华水/乌大微信群确认口令');
    }
  };

  const handleSelectPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3 - photos.length);
    if (files.length === 0) return;
    setFormError('');
    try {
      const compressed = await Promise.all(files.map((f) => compressImageFile(f)));
      setPhotos((prev) => [
        ...prev,
        ...compressed.map((c) => ({ preview: c.dataUrl, blob: c.blob, ext: c.ext })),
      ]);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '图片压缩失败');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim()) return setFormError('请填写物品标题');
    if (!contactValue.trim()) return setFormError('请填写微信号 / Telegram / 电话');
    const numericPrice = price.trim() === '' ? 0 : Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return setFormError('请输入有效价格（0 表示免费赠送）');
    }

    setSubmitting(true);
    try {
      const uploadedUrls: string[] = [];
      for (const p of photos) {
        const url = await uploadCompressedImage(p.blob, p.ext);
        uploadedUrls.push(url);
      }

      const res = await createListing({
        type,
        title: title.trim(),
        price: numericPrice,
        currency,
        negotiable,
        graduationRush,
        category: numericPrice === 0 && type === 'sell' ? '免费赠送' : category,
        condition: condition.trim() || '实用良好',
        location,
        description: description.trim() || '支持叶卡校内线下面交验货。',
        images: uploadedUrls,
        contactType,
        contactValue: contactValue.trim(),
        sellerName: sellerName.trim() || '乌大同学',
      });
      setCreatedResult(res);
      onPublished(res.listing);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '发布失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={resetAndClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="custom-scroll max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-5 sm:rounded-3xl sm:p-6"
            style={{ boxShadow: 'var(--shadow-modal)' }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[var(--ink)]">发布校园闲置 / 求购</h2>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="关闭发布窗口"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Step 1: Invite Code Gate (One-time per browser) */}
            {!unlocked ? (
              <form onSubmit={handleUnlock} className="space-y-3 py-4">
                <div className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--ncwu-soft)] p-4 text-xs leading-6 text-[var(--ink)]">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ncwu)]" />
                  <div>
                    <p className="font-bold">防垃圾广告保护</p>
                    <p className="text-[var(--ink-secondary)]">
                      网站浏览已完全取消密码。仅在<strong>发布信息</strong>或<strong>查看卖家联系方式</strong>时需要输入一次华水/乌大微信群口令（默认演示口令：
                      <strong className="font-mono-num text-[var(--urfu)]">
                        {EXPECTED_INVITE_CODE}
                      </strong>
                      ）。
                    </p>
                  </div>
                </div>
                <input
                  type="text"
                  value={inviteInput}
                  onChange={(e) => {
                    setInviteInput(e.target.value);
                    setInviteErr('');
                  }}
                  placeholder="输入微信群口令"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--ncwu)] focus:outline-none"
                />
                {inviteErr && <p className="text-xs text-[var(--urfu)]">{inviteErr}</p>}
                <button
                  type="submit"
                  className="btn-tactile h-11 w-full rounded-xl bg-[var(--ncwu-solid)] text-sm font-bold text-white"
                >
                  验证并继续发布
                </button>
              </form>
            ) : createdResult ? (
              /* Step 3: Published Success & Manage Code */
              <div className="space-y-4 py-3 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--emerald-soft)] text-[var(--emerald)]">
                  <Check className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[var(--ink)]">发布成功！</h3>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    请记下下方 6 位管理码（本设备已自动记住），后续随时可用它标记“已预订 / 已出”或删除帖子。
                  </p>
                </div>
                <div className="mx-auto flex max-w-xs items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3">
                  <span className="font-mono-num text-xl font-extrabold tracking-widest text-[var(--urfu)]">
                    {createdResult.manageCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(createdResult.manageCode).catch(() => {});
                      setCodeCopied(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--ncwu-solid)] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {codeCopied ? '已复制' : '复制'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="h-11 w-full rounded-xl bg-[var(--urfu-solid)] text-sm font-bold text-white"
                >
                  去集市看看并生成微信群分享图
                </button>
              </div>
            ) : (
              /* Step 2: Publish Form */
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {/* Type Switch */}
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'sell', label: '我有闲置出售' },
                      { id: 'buy', label: '我想求购物品' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setType(t.id)}
                      className={`h-10 rounded-xl border text-xs font-bold transition ${
                        type === t.id
                          ? 'border-[var(--urfu)] bg-[var(--urfu-soft)] text-[var(--urfu)]'
                          : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Title */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    物品标题 *
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      type === 'sell'
                        ? '例：小米 24 寸显示器（带俄标电源线）'
                        : '例：求购一台二手电饭锅或双频路由器'
                    }
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink)] focus:border-[var(--ncwu)] focus:outline-none"
                  />
                </div>

                {/* Price + Currency */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                      {type === 'sell' ? '价格（填 0 表示免费送）' : '期望预算'}
                    </label>
                    <div className="flex gap-1.5">
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as ListingCurrency)}
                        className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 text-xs font-bold text-[var(--ink)]"
                      >
                        <option value="RUB">₽ 卢布</option>
                        <option value="CNY">¥ 人民币</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="如 3000"
                        className="font-mono-num h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--ink)] focus:border-[var(--ncwu)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                      分类
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as MarketCategory)}
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--ink)]"
                    >
                      {MARKET_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Location & Condition */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                      面交位置 / 宿舍
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-[var(--ink)]"
                    >
                      {URFU_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                      成色说明
                    </label>
                    <input
                      type="text"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      placeholder="如 9成新 / 全新未拆"
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--ink)]"
                    />
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-4 text-xs text-[var(--ink-secondary)]">
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={negotiable}
                      onChange={(e) => setNegotiable(e.target.checked)}
                      className="accent-[var(--ncwu)]"
                    />
                    可小刀 / 议价
                  </label>
                  {type === 'sell' && (
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={graduationRush}
                        onChange={(e) => setGraduationRush(e.target.checked)}
                        className="accent-[var(--urfu)]"
                      />
                      毕业急出 / 优先处理
                    </label>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                    详细描述
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="写明型号、配件、使用时长、方便面交的时间等..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3 text-xs leading-relaxed text-[var(--ink)] focus:border-[var(--ncwu)] focus:outline-none"
                  />
                </div>

                {/* Photo Upload (Auto-compressed WebP) */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                    实拍图（最多 3 张，浏览器自动压缩省流量）
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {photos.map((p, idx) => (
                      <div key={idx} className="relative h-20 w-20 overflow-hidden rounded-xl border border-[var(--border)]">
                        <img src={p.preview} alt="预览" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                          aria-label="删除照片"
                          className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    {photos.length < 3 && (
                      <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[10px] font-medium text-[var(--ink-muted)] hover:border-[var(--ncwu)] hover:text-[var(--ncwu)]">
                        <ImagePlus className="h-5 w-5" />
                        <span>传图</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleSelectPhotos}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                      联系方式 *
                    </label>
                    <div className="flex gap-1.5">
                      <select
                        value={contactType}
                        onChange={(e) =>
                          setContactType(e.target.value as 'wechat' | 'telegram' | 'phone')
                        }
                        className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-2 text-xs font-medium text-[var(--ink)]"
                      >
                        <option value="wechat">微信</option>
                        <option value="telegram">Telegram</option>
                        <option value="phone">电话</option>
                      </select>
                      <input
                        type="text"
                        required
                        value={contactValue}
                        onChange={(e) => setContactValue(e.target.value)}
                        placeholder="微信号或 @username"
                        className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--ink)] focus:border-[var(--ncwu)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                      称呼（选填）
                    </label>
                    <input
                      type="text"
                      value={sellerName}
                      onChange={(e) => setSellerName(e.target.value)}
                      placeholder="例：24级张同学"
                      className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--ink)]"
                    />
                  </div>
                </div>

                {formError && <p className="text-xs font-semibold text-[var(--urfu)]">{formError}</p>}

                <p className="text-[11px] text-[var(--ink-muted)]">
                  发布即表示遵守校内二手规范：严禁发布私下换汇、违禁物品及虚假信息。
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-tactile h-11 w-full rounded-xl bg-[var(--urfu-solid)] text-sm font-bold text-white disabled:opacity-60"
                >
                  {submitting ? '正在压缩并发布...' : '立即发布到校园集市'}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
