import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, ImagePlus, Lock, Trash2, X } from 'lucide-react';
import {
  createListing,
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
  inviteUnlocked: boolean;
  onInviteUnlocked: () => void;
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
  inviteUnlocked,
  onInviteUnlocked,
  onClose,
  onPublished,
}) => {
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
  const [compressingPhotos, setCompressingPhotos] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [createdResult, setCreatedResult] = useState<{
    listing: MarketListing;
    manageCode: string;
  } | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  const handleClose = () => {
    if (submitting) return;
    setFormError('');
    if (createdResult) {
      setCreatedResult(null);
      setCodeCopied(false);
      setTitle('');
      setPrice('');
      setDescription('');
      setPhotos([]);
    }
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        if (createdResult) {
          setCreatedResult(null);
          setCodeCopied(false);
          setTitle('');
          setPrice('');
          setDescription('');
          setPhotos([]);
        }
        setFormError('');
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, createdResult, onClose]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAndUnlockInvite(inviteInput)) {
      onInviteUnlocked();
      setInviteInput('');
      setInviteErr('');
    } else {
      setInviteErr('群口令错误，请在微信群确认最新口令');
    }
  };

  const handleSelectPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3 - photos.length);
    if (files.length === 0) return;
    setFormError('');
    setCompressingPhotos(true);
    try {
      const compressed = await Promise.all(files.map((f) => compressImageFile(f)));
      setPhotos((prev) => [
        ...prev,
        ...compressed.map((c) => ({ preview: c.dataUrl, blob: c.blob, ext: c.ext })),
      ]);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '图片压缩失败');
    } finally {
      setCompressingPhotos(false);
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
      return setFormError(
        type === 'buy' ? '请输入有效预算（留空或填 0 表示预算面议）' : '请输入有效价格（0 表示免费赠送）',
      );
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="custom-scroll max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-xl border border-[var(--line-strong)] bg-[var(--surface)] p-5 sm:rounded-md sm:p-7"
            style={{ boxShadow: 'var(--modal-shadow)' }}
          >
            <div className="mb-5 flex items-center justify-between border-b border-[var(--line)] pb-4">
              <h2 className="text-base font-semibold tracking-tight text-[var(--ink)]">
                发布校园闲置 / 求购
              </h2>
              <button
                type="button"
                disabled={submitting}
                onClick={handleClose}
                aria-label="关闭发布窗口"
                className="text-[var(--ink-muted)] hover:text-[var(--ink)] disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!inviteUnlocked ? (
              <form onSubmit={handleUnlock} className="space-y-4 py-2">
                <div className="flex items-start gap-3 border-l-2 border-[var(--accent)] pl-3.5 text-xs leading-6 text-[var(--ink-secondary)]">
                  <Lock className="mt-1 h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <div>
                    <p className="font-semibold text-[var(--ink)]">防垃圾广告验证</p>
                    <p>
                      仅在发布信息或查看卖家联系方式时需验证一次微信群口令，请在微信群内查看最新口令。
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
                  className="h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                />
                {inviteErr && <p className="text-xs text-[#cf4a22]">{inviteErr}</p>}
                <button
                  type="submit"
                  className="btn-gallery h-10 w-full rounded-full text-xs font-medium"
                >
                  验证并继续
                </button>
              </form>
            ) : createdResult ? (
              <div className="space-y-4 py-3 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[var(--emerald)] text-[var(--emerald)]">
                  <Check className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[var(--ink)]">发布成功</h3>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    请保存下方 6 位管理码（本机已自动记住），后续可用于标“已出”或删帖。
                  </p>
                </div>
                <div className="mx-auto flex max-w-xs items-center justify-between border border-[var(--line-strong)] bg-[var(--bg)] px-4 py-3">
                  <span className="font-mono-num text-lg font-semibold tracking-widest text-[var(--accent)]">
                    {createdResult.manageCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(createdResult.manageCode).catch(() => {});
                      setCodeCopied(true);
                    }}
                    className="btn-gallery h-8 gap-1 rounded-full px-3 text-xs font-medium"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {codeCopied ? '已复制' : '复制'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn-gallery h-10 w-full rounded-full text-xs font-medium"
                >
                  查看帖子并生成分享海报
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 border border-[var(--line)]">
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
                      className={`h-9 text-xs font-medium transition ${
                        type === t.id
                          ? 'bg-[var(--btn-bg)] text-[var(--btn-ink)]'
                          : 'bg-[var(--bg)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[var(--ink-secondary)]">物品标题 *</label>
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
                    className="h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                      {type === 'sell' ? '价格（0 表示免费送）' : '期望预算（留空表示面议）'}
                    </label>
                    <div className="flex gap-1.5">
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as ListingCurrency)}
                        className="h-10 border border-[var(--line)] bg-[var(--bg)] px-2.5 text-xs font-medium text-[var(--ink)]"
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
                        className="font-mono-num h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">分类</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as MarketCategory)}
                      className="h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                    >
                      {MARKET_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                      面交位置 / 宿舍
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                    >
                      {URFU_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">成色说明</label>
                    <input
                      type="text"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      placeholder="如 9成新 / 全新未拆"
                      className="h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-5 text-xs text-[var(--ink-secondary)]">
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={negotiable}
                      onChange={(e) => setNegotiable(e.target.checked)}
                      className="accent-[var(--ink)]"
                    />
                    可小刀 / 议价
                  </label>
                  {type === 'sell' && (
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={graduationRush}
                        onChange={(e) => setGraduationRush(e.target.checked)}
                        className="accent-[var(--accent)]"
                      />
                      毕业急出
                    </label>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs text-[var(--ink-secondary)]">详细描述</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="型号、配件、使用时长、方便面交的时间..."
                    className="w-full border border-[var(--line)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-[var(--ink-secondary)]">
                    实拍图（最多 3 张，自动压缩）
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {photos.map((p, idx) => (
                      <div key={idx} className="relative h-20 w-20 overflow-hidden border border-[var(--line)]">
                        <img src={p.preview} alt="预览" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                          aria-label="删除照片"
                          className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center bg-black/75 text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    {photos.length < 3 && (
                      <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-[var(--line-strong)] bg-[var(--bg)] text-[10px] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]">
                        <ImagePlus className="h-4 w-4" />
                        <span>{compressingPhotos ? '压缩中...' : '传图'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          disabled={compressingPhotos}
                          onChange={handleSelectPhotos}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                      联系方式 *
                    </label>
                    <div className="flex gap-1.5">
                      <select
                        value={contactType}
                        onChange={(e) =>
                          setContactType(e.target.value as 'wechat' | 'telegram' | 'phone')
                        }
                        className="h-10 border border-[var(--line)] bg-[var(--bg)] px-2 text-xs text-[var(--ink)]"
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
                        className="h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                      称呼（选填）
                    </label>
                    <input
                      type="text"
                      value={sellerName}
                      onChange={(e) => setSellerName(e.target.value)}
                      placeholder="例：乌大同学"
                      className="h-10 w-full border border-[var(--line)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
                    />
                  </div>
                </div>

                {formError && <p className="text-xs text-[#cf4a22]">{formError}</p>}

                <p className="text-[11px] text-[var(--ink-muted)]">
                  严禁发布私下换汇、违禁物品及虚假信息。
                </p>

                <button
                  type="submit"
                  disabled={submitting || compressingPhotos}
                  className="btn-gallery h-10 w-full rounded-full text-xs font-medium disabled:opacity-60"
                >
                  {submitting ? '正在上传并发布...' : compressingPhotos ? '正在压缩图片...' : '立即发布'}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
