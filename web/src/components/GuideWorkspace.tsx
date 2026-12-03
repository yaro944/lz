import React, { useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  PhoneCall,
  Plus,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  ACADEMIC_DATA,
  ESSENTIAL_APPS,
  ESSENTIAL_APPS_META,
  GuideCategoryId,
  PREDEPARTURE_CHAPTERS,
  PREDEPARTURE_INTRO,
  PROCEDURES_DATA,
  RESOURCES_DATA,
  SAFETY_DATA,
  SITE_META,
} from '../data/guideData';
import { assetUrl } from '../utils/assetUrl';

interface GuideWorkspaceProps {
  activeCategory: GuideCategoryId | null;
  onSelectCategory: (cat: GuideCategoryId | null) => void;
}

interface GuideShowcaseItem {
  id: GuideCategoryId;
  index: string;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  squares: { top: string; left: string; size: number; factor: number }[];
}

const GUIDE_CARDS: GuideShowcaseItem[] = [
  {
    id: 'predeparture',
    index: '01',
    title: '行前培训',
    subtitle: '驻俄使馆五章提醒 · 证照 · 入境 · 换汇',
    tag: '2026',
    image: 'images/guide/card-predeparture.webp',
    squares: [
      { top: '16%', left: '12%', size: 11, factor: 1.1 },
      { top: '26%', left: '78%', size: 8, factor: -0.9 },
      { top: '44%', left: '52%', size: 14, factor: 1.3 },
      { top: '60%', left: '84%', size: 7, factor: -1.1 },
      { top: '22%', left: '36%', size: 6, factor: 0.8 },
    ],
  },
  {
    id: 'apps',
    index: '02',
    title: '必备 App',
    subtitle: '2ГИС · Yandex · SberBank 等 11 款工具',
    tag: '11 APPS',
    image: 'images/guide/card-apps.webp',
    squares: [
      { top: '14%', left: '22%', size: 9, factor: 1.0 },
      { top: '34%', left: '76%', size: 15, factor: -1.2 },
      { top: '52%', left: '42%', size: 7, factor: 0.9 },
      { top: '68%', left: '82%', size: 11, factor: 1.2 },
      { top: '20%', left: '62%', size: 6, factor: -0.8 },
    ],
  },
  {
    id: 'procedures',
    index: '03',
    title: '叶卡手续',
    subtitle: 'Сулимова 46 指纹 · 延签 · 体检 109 室',
    tag: 'LOCAL',
    image: 'images/card-guide.webp',
    squares: [
      { top: '18%', left: '16%', size: 13, factor: 1.2 },
      { top: '28%', left: '72%', size: 7, factor: -1.0 },
      { top: '48%', left: '60%', size: 10, factor: 0.9 },
      { top: '64%', left: '86%', size: 8, factor: -1.2 },
      { top: '36%', left: '28%', size: 6, factor: 1.1 },
    ],
  },
  {
    id: 'resources',
    index: '04',
    title: '实用资料',
    subtitle: '学籍档案 · 专业认证 PDF · 专利软著',
    tag: 'DOCS',
    image: 'images/guide/card-resources.webp',
    squares: [
      { top: '15%', left: '30%', size: 8, factor: -0.9 },
      { top: '24%', left: '80%', size: 14, factor: 1.2 },
      { top: '46%', left: '48%', size: 10, factor: -1.1 },
      { top: '62%', left: '76%', size: 7, factor: 0.8 },
      { top: '30%', left: '14%', size: 11, factor: 1.0 },
    ],
  },
  {
    id: 'academic',
    index: '05',
    title: '升学科研',
    subtitle: 'CSC 公派 · 申博 9 步流程 · VAK 期刊',
    tag: 'RESEARCH',
    image: 'images/card-academic.webp',
    squares: [
      { top: '20%', left: '20%', size: 12, factor: 1.1 },
      { top: '32%', left: '74%', size: 8, factor: -1.2 },
      { top: '50%', left: '56%', size: 15, factor: 1.0 },
      { top: '66%', left: '84%', size: 7, factor: -0.9 },
      { top: '14%', left: '52%', size: 6, factor: 0.8 },
    ],
  },
  {
    id: 'safety',
    index: '06',
    title: '领保急救',
    subtitle: '驻叶卡总领馆 007-9221509999 · 102/103',
    tag: '24H',
    image: 'images/guide/card-safety.webp',
    squares: [
      { top: '16%', left: '26%', size: 10, factor: -1.0 },
      { top: '28%', left: '82%', size: 14, factor: 1.3 },
      { top: '46%', left: '44%', size: 8, factor: 0.9 },
      { top: '60%', left: '74%', size: 12, factor: -1.1 },
      { top: '24%', left: '62%', size: 6, factor: 1.0 },
    ],
  },
];

const HEADER_SQUARES = [
  { top: '18%', left: '7%', size: 11 },
  { top: '34%', left: '12%', size: 6 },
  { top: '66%', left: '9%', size: 14 },
  { top: '50%', left: '16%', size: 5 },
  { top: '16%', right: '9%', size: 13 },
  { top: '36%', right: '14%', size: 7 },
  { top: '62%', right: '7%', size: 10 },
  { top: '76%', right: '15%', size: 6 },
];

const MARQUEE_ITEMS = [
  'ул. Мира, 17 · 乌大建筑学院',
  'Сулимова 46 · 移民局指纹',
  'Комсомольская 59Б · 乌大校医院',
  'Сыромолотова 19 · 体检 109 室',
  'ул. Чайковского, 45 · 驻叶卡总领馆',
  '2ГИС · Yandex Go · SberBank',
  'CSC 公派 · 俄博 9 步 · VAK 期刊',
  '叶卡领保 007-9221509999',
];

const PIXEL_ROWS = 8;
const PIXEL_COLS = 12;
const PIXEL_CELLS = Array.from({ length: PIXEL_ROWS * PIXEL_COLS }, (_, idx) => {
  const row = Math.floor(idx / PIXEL_COLS);
  const col = idx % PIXEL_COLS;
  return {
    key: idx,
    inDelay: (row + col) * 18,
    outDelay: (PIXEL_ROWS - 1 - row + (PIXEL_COLS - 1 - col)) * 12,
  };
});

interface MagneticSquareProps {
  top: string;
  left: string;
  size: number;
  factor: number;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  mouseY: ReturnType<typeof useMotionValue<number>>;
}

const MagneticSquare: React.FC<MagneticSquareProps> = ({
  top,
  left,
  size,
  factor,
  mouseX,
  mouseY,
}) => {
  const rawX = useTransform(mouseX, (v) => (v - 0.5) * 44 * factor);
  const rawY = useTransform(mouseY, (v) => (v - 0.5) * 44 * factor);
  const x = useSpring(rawX, { stiffness: 80, damping: 18, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 80, damping: 18, mass: 0.6 });

  return (
    <motion.span
      aria-hidden="true"
      style={{ top, left, width: size, height: size, x, y }}
      className="pointer-events-none absolute z-10 bg-black"
    />
  );
};

interface PixelGridCardProps {
  card: GuideShowcaseItem;
  index: number;
  onSelect: (id: GuideCategoryId) => void;
}

const PixelGridCard: React.FC<PixelGridCardProps> = ({ card, index, onSelect }) => {
  const [hovered, setHovered] = useState(false);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      mouseX.set((e.clientX - rect.left) / rect.width);
      mouseY.set((e.clientY - rect.top) / rect.height);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.65, delay: (index % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      role="button"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(card.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(card.id);
        }
      }}
      className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#f1f1ef] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
    >
      {/* Full-Bleed Editorial Photo */}
      <img
        src={assetUrl(card.image)}
        alt={card.title}
        loading="lazy"
        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />

      {/* 12×8 Diagonal Pixel-Block Dissolve Overlay (Pixel Grid Hover signature) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 grid grid-cols-12 grid-rows-8"
      >
        {PIXEL_CELLS.map((cell) => (
          <span
            key={cell.key}
            style={{
              transform: hovered ? 'scale(1.02)' : 'scale(0)',
              opacity: hovered ? 1 : 0,
              transitionProperty: 'transform, opacity',
              transitionDuration: '250ms',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              transitionDelay: `${hovered ? cell.inDelay : cell.outDelay}ms`,
            }}
            className="block h-full w-full bg-black/80 will-change-transform"
          />
        ))}
      </div>

      {/* Magnetic Cursor-Tracking Black Pixel Squares */}
      {card.squares.map((sq, idx) => (
        <MagneticSquare
          key={idx}
          top={sq.top}
          left={sq.left}
          size={sq.size}
          factor={sq.factor}
          mouseX={mouseX}
          mouseY={mouseY}
        />
      ))}

      {/* Subtle Centered Hover Prompt above Pixel Grid */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center pb-14 transition-opacity duration-300 ${
          hovered ? 'opacity-100 delay-150' : 'opacity-0'
        }`}
      >
        <span className="inline-flex items-center gap-2 border border-white/35 bg-black/55 px-4 py-2 text-[14px] font-medium tracking-wide text-white backdrop-blur-xs">
          <span>进入阅读</span>
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      {/* Top-Right Crisp Square '+' Button */}
      <span
        aria-hidden="true"
        className="absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center border border-white/40 bg-black/35 text-white backdrop-blur-xs transition duration-200 group-hover:border-white group-hover:bg-white group-hover:text-black"
      >
        <Plus className="h-4 w-4" />
      </span>

      {/* Bottom-Left Pure White Editorial Info Plate */}
      <div className="absolute bottom-0 left-0 z-20 w-[84%] max-w-[430px] bg-white px-5 py-4 sm:px-6 sm:py-5">
        <h2 className="text-[clamp(1.35rem,2.1vw,1.85rem)] font-normal leading-tight tracking-[-0.02em] text-black">
          {card.title}
        </h2>
        <div className="mt-2 flex items-center justify-between gap-4 text-[13.5px]">
          <span className="truncate text-black/60">{card.subtitle}</span>
          <span className="font-mono-num shrink-0 font-semibold text-black">{card.tag}</span>
        </div>
      </div>
    </motion.article>
  );
};

export const GuideWorkspace: React.FC<GuideWorkspaceProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activePreChapter, setActivePreChapter] = useState<string>(PREDEPARTURE_CHAPTERS[0].id);
  const [patentLang, setPatentLang] = useState<'zh' | 'ru'>('zh');
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const overviewRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: overviewRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  const parallaxFast = useTransform(smoothProgress, [0, 1], [0, -75]);
  const parallaxSlow = useTransform(smoothProgress, [0, 1], [0, -40]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const activeCardMeta = useMemo(
    () => GUIDE_CARDS.find((c) => c.id === activeCategory) || null,
    [activeCategory],
  );

  /* ============================================================================
     STATE A: PIXEL GRID HOVER SHOWCASE (matches motionsites.ai/?prompt=pixel-grid-hover)
     ============================================================================ */
  if (activeCategory === null) {
    return (
      <div ref={overviewRef} className="w-full flex-1 bg-white text-black">
        {/* Top Centered Header with Floating Parallax Pixel Squares */}
        <section className="relative mx-auto max-w-7xl overflow-hidden px-5 pt-14 pb-10 sm:px-10 lg:px-14 lg:pt-20 lg:pb-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden sm:block">
            {HEADER_SQUARES.map((sq, idx) => (
              <motion.span
                key={idx}
                style={{
                  top: sq.top,
                  left: sq.left,
                  right: sq.right,
                  width: sq.size,
                  height: sq.size,
                  y: idx % 2 === 0 ? parallaxFast : parallaxSlow,
                }}
                animate={{ translateY: [0, -10, 0] }}
                transition={{
                  duration: 3 + idx * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: idx * 0.25,
                }}
                className="absolute bg-black"
              />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center text-center"
          >
            <span className="inline-block bg-black px-4 py-1.5 text-[13.5px] font-medium tracking-wider text-white">
              留学指南 · GUIDE
            </span>

            <h1 className="mt-6 text-[1.72rem] font-light leading-[1.28] tracking-[-0.025em] text-black sm:text-[clamp(2.15rem,3.6vw,3.15rem)] sm:leading-[1.24]">
              <span>赴乌拉尔联邦大学 </span>
              <span className="whitespace-nowrap text-black/40">核心手册</span>
              <br />
              <span className="text-black/40">行前、手续与科研全流程</span>
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-7 text-black/60 sm:text-[15.5px]">
              覆盖行前提醒、11 款俄区必备工具、叶卡本地手续、学历认证、申博科研与领保急救。
            </p>
          </motion.div>
        </section>

        {/* 2×3 Pixel Grid Hover Editorial Showcase Grid */}
        <section
          aria-label="留学指南六大板块"
          className="mx-auto max-w-7xl px-5 pb-14 sm:px-10 lg:px-14 lg:pb-20"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
            {GUIDE_CARDS.map((card, idx) => (
              <PixelGridCard
                key={card.id}
                card={card}
                index={idx}
                onSelect={(id) => onSelectCategory(id)}
              />
            ))}
          </div>
        </section>

        {/* Bottom Editorial Split + Infinite Marquee (Pixel Grid Hover signature footer) */}
        <section className="mx-auto max-w-7xl border-t border-black/10 px-5 py-12 pb-28 sm:px-10 md:pb-16 lg:px-14">
          <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-md space-y-5">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center border border-black/20 text-black"
              >
                <Plus className="h-4 w-4" />
              </span>
              <p className="text-[15px] leading-[1.75] text-black/60">
                {SITE_META.freshnessNotice}
              </p>
              <button
                type="button"
                onClick={() => onSelectCategory('safety')}
                className="group inline-flex items-center gap-3.5 bg-black px-6 py-3.5 text-[15.5px] font-medium text-white transition hover:bg-black/85"
              >
                <span>查看叶卡领保与急救热线</span>
                <span className="flex h-6 w-6 items-center justify-center bg-white text-black transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>

            <div className="pixel-marquee-wrap flex-1 overflow-hidden border-t border-black/10 pt-6 md:ml-12 md:border-t-0 md:pt-0">
              <div className="pixel-marquee-track gap-10">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex shrink-0 items-center gap-3 text-[14.5px] font-medium tracking-wide text-black/80"
                  >
                    <span className="h-2 w-2 bg-black" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ============================================================================
     STATE B: MONOCHROME PIXEL-GRID EDITORIAL READER (Large, Eye-Friendly Typography)
     ============================================================================ */
  return (
    <div className="w-full flex-1 bg-white text-black">
      {/* Sticky Monochrome Chapter Bar */}
      <div className="sticky top-[72px] z-30 border-b border-black/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className="inline-flex shrink-0 items-center gap-2 border border-black/20 px-3.5 py-2 text-[14px] font-medium text-black transition hover:border-black hover:bg-black hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>全部板块</span>
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {GUIDE_CARDS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectCategory(tab.id)}
                  className={`shrink-0 px-3.5 py-2 text-[14px] font-medium transition ${
                    isActive
                      ? 'bg-black text-white'
                      : 'text-black/60 hover:bg-black/[0.05] hover:text-black'
                  }`}
                >
                  <span className="font-mono-num mr-1.5 text-[12px] opacity-70">{tab.index}</span>
                  {tab.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Generous Reading Canvas */}
      <section className="mx-auto max-w-4xl px-5 py-10 pb-28 sm:px-8 lg:py-14 lg:pb-20">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Decorative Pixel Accent Cluster + Chapter Badge */}
          {activeCardMeta && (
            <div className="relative mb-5">
              <div aria-hidden="true" className="pointer-events-none absolute top-0 right-0 hidden gap-2 sm:flex">
                <span className="h-2.5 w-2.5 bg-black" />
                <span className="mt-4 h-1.5 w-1.5 bg-black/50" />
                <span className="h-3.5 w-3.5 bg-black" />
              </div>
              <span className="inline-block bg-black px-3.5 py-1 font-mono-num text-[12.5px] font-medium tracking-wider text-white">
                {activeCardMeta.index} · {activeCardMeta.tag}
              </span>
            </div>
          )}

          {/* 01: PRE-DEPARTURE */}
          {activeCategory === 'predeparture' && (
            <div>
              <div className="border-b border-black/10 pb-7">
                <p className="font-mono-num text-[13px] tracking-[0.1em] text-black/50">
                  中国驻俄罗斯大使馆 · 2026.09.01
                </p>
                <h1 className="mt-2.5 text-3xl font-medium tracking-[-0.025em] text-black sm:text-4xl">
                  赴（返）俄留学行前提醒
                </h1>
                <p className="mt-4 text-[16px] leading-[1.85] text-black/75">
                  {PREDEPARTURE_INTRO}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5 border-b border-black/10 pb-5">
                {PREDEPARTURE_CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActivePreChapter(ch.id)}
                    className={`px-4 py-2 text-[14.5px] font-medium transition ${
                      activePreChapter === ch.id
                        ? 'bg-black text-white'
                        : 'border border-black/15 text-black/70 hover:border-black hover:text-black'
                    }`}
                  >
                    <span className="font-mono-num mr-1.5 opacity-65">{ch.number}</span>
                    {ch.shortTitle}
                  </button>
                ))}
              </div>

              {PREDEPARTURE_CHAPTERS.filter((c) => c.id === activePreChapter).map((chapter) => (
                <div key={chapter.id} className="mt-8 space-y-4">
                  <h2 className="text-xl font-semibold tracking-tight text-black sm:text-2xl">
                    {chapter.heading}
                  </h2>
                  <div className="divide-y divide-black/10">
                    {chapter.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="py-5 text-[16px] leading-[1.88] text-black/80 first:pt-2"
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 02: ESSENTIAL APPS */}
          {activeCategory === 'apps' && (
            <div>
              <div className="border-b border-black/10 pb-7">
                <h1 className="text-3xl font-medium tracking-[-0.025em] text-black sm:text-4xl">
                  俄罗斯留学必备 App 清单
                </h1>
                <p className="mt-3 text-[16px] leading-[1.8] text-black/70">
                  {ESSENTIAL_APPS_META.intro}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {ESSENTIAL_APPS.map((app) => (
                  <article
                    key={app.id}
                    className="flex flex-col justify-between border border-black/12 bg-[#fafafa] p-6 transition hover:border-black/40"
                  >
                    <div>
                      <div className="flex items-center gap-3.5">
                        <img
                          src={assetUrl(app.icon)}
                          alt={app.name}
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-md border border-black/10 bg-white object-cover"
                        />
                        <div>
                          <h2 className="text-[18px] font-semibold text-black">{app.name}</h2>
                          <span className="font-mono-num text-[13px] text-black/55">
                            {String(app.index).padStart(2, '0')} · {app.category}
                          </span>
                        </div>
                      </div>

                      <p className="mt-4 text-[15px] leading-7 font-medium text-black">
                        {app.purpose}
                      </p>
                      <p className="mt-2.5 text-[14.5px] leading-7 text-black/75">
                        <strong className="text-black">下载：</strong>
                        {app.download}
                      </p>
                      <p className="mt-1.5 text-[14.5px] leading-7 text-black/75">
                        <strong className="text-black">使用：</strong>
                        {app.usage}
                      </p>
                      {app.bullets && (
                        <p className="mt-2.5 text-[14px] text-black/60">
                          常用场景：{app.bullets.join(' · ')}
                        </p>
                      )}
                      {app.tips && (
                        <p className="mt-3 border-l-2 border-black pl-3 text-[14px] leading-6 text-black/65">
                          {app.tips}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              <p className="mt-8 border-l-2 border-black pl-4 text-[15px] leading-7 text-black/75">
                <strong className="text-black">下载提醒：</strong>
                {ESSENTIAL_APPS_META.warning}
              </p>
            </div>
          )}

          {/* 03: LOCAL PROCEDURES */}
          {activeCategory === 'procedures' && (
            <div className="space-y-12">
              <div className="border-b border-black/10 pb-7">
                <h1 className="text-3xl font-medium tracking-[-0.025em] text-black sm:text-4xl">
                  来叶卡办理手续
                </h1>
                <p className="mt-3 text-[16px] leading-[1.8] text-black/70">
                  实际办理记录整理，俄语地址可一键复制并直接粘贴至 2ГИС 或 Yandex Maps。
                </p>
              </div>

              {/* 01 Fingerprint */}
              <article className="space-y-5 border-b border-black/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">
                    {PROCEDURES_DATA.fingerprint.badge}
                  </span>
                  <h2 className="text-2xl font-semibold tracking-tight text-black">
                    {PROCEDURES_DATA.fingerprint.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border border-black/15 bg-[#fafafa] px-5 py-4 text-[15px]">
                  <span className="text-black">
                    <strong className="mr-2 text-black/55">
                      {PROCEDURES_DATA.fingerprint.addressTitle}
                    </strong>
                    {PROCEDURES_DATA.fingerprint.address}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('addr-fp', 'Сулимова 46')}
                    className="inline-flex items-center gap-1.5 bg-black px-3.5 py-1.5 text-[13.5px] font-medium text-white transition hover:bg-black/80"
                  >
                    {copiedKey === 'addr-fp' ? (
                      <>
                        <Check className="h-4 w-4" /> 已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" /> 复制俄语地址
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-4 text-[16px] leading-[1.88] text-black/80">
                  {PROCEDURES_DATA.fingerprint.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="border-l-2 border-black pl-4 text-[15px] leading-7 text-black/75">
                  <strong className="mr-1.5 text-black">
                    {PROCEDURES_DATA.fingerprint.noticeTitle}：
                  </strong>
                  {PROCEDURES_DATA.fingerprint.notice}
                </div>
              </article>

              {/* 02 Visa Extension */}
              <article className="space-y-5 border-b border-black/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">
                    {PROCEDURES_DATA.visa.badge}
                  </span>
                  <h2 className="text-2xl font-semibold tracking-tight text-black">
                    {PROCEDURES_DATA.visa.title}
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-px border border-black/12 bg-black/12 sm:grid-cols-2">
                  <div className="bg-[#fafafa] p-5">
                    <h3 className="font-mono-num text-[13px] font-semibold tracking-wider uppercase text-black/55">
                      原件清单
                    </h3>
                    <ul className="mt-3.5 space-y-2 text-[15px] leading-7 text-black/80">
                      {PROCEDURES_DATA.visa.originals.map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-[#fafafa] p-5">
                    <h3 className="font-mono-num text-[13px] font-semibold tracking-wider uppercase text-black/55">
                      复印件清单
                    </h3>
                    <ul className="mt-3.5 space-y-2 text-[15px] leading-7 text-black/80">
                      {PROCEDURES_DATA.visa.copies.map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border border-black/15 bg-[#fafafa] px-5 py-4 text-[15px]">
                  <div>
                    <p className="font-semibold text-black">机器填写参考（小红书帖子）</p>
                    <p className="mt-0.5 text-[14px] text-black/60">
                      {PROCEDURES_DATA.visa.xhsTitle}
                    </p>
                  </div>
                  <a
                    href={PROCEDURES_DATA.visa.xhsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-black px-4 py-2 text-[14px] font-medium text-white hover:bg-black/80"
                  >
                    打开帖子 <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>

                <div className="border-l-2 border-black pl-4 text-[15px] leading-7 text-black/75">
                  <strong className="mb-1 block text-black">
                    {PROCEDURES_DATA.visa.noticeTitle}
                  </strong>
                  {PROCEDURES_DATA.visa.noticeLines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setZoomImage(assetUrl(PROCEDURES_DATA.visa.photo))}
                    className="group relative block overflow-hidden border border-black/15"
                  >
                    <img
                      src={assetUrl(PROCEDURES_DATA.visa.photo)}
                      alt="延签材料清单参考照片"
                      loading="lazy"
                      className="max-h-80 w-auto object-contain transition duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 bg-black/80 px-3 py-1.5 text-[13px] text-white">
                      <ZoomIn className="h-4 w-4" /> 点击放大查看
                    </span>
                  </button>
                </div>
              </article>

              {/* 03 Medical */}
              <article className="space-y-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">
                    {PROCEDURES_DATA.medical.badge}
                  </span>
                  <h2 className="text-2xl font-semibold tracking-tight text-black">
                    {PROCEDURES_DATA.medical.title}
                  </h2>
                </div>
                <p className="text-[16px] leading-[1.8] text-black/75">
                  {PROCEDURES_DATA.medical.intro}
                </p>

                <div className="grid grid-cols-1 gap-px border border-black/12 bg-black/12 sm:grid-cols-2">
                  {[
                    {
                      key: 'addr-campus',
                      copyVal: 'Комсомольская улица, 59Б, Екатеринбург',
                      data: PROCEDURES_DATA.medical.campusHospital,
                    },
                    {
                      key: 'addr-hiv',
                      copyVal: 'улица Сыромолотова, 19, Екатеринбург',
                      data: PROCEDURES_DATA.medical.hivTest,
                    },
                  ].map(({ key, copyVal, data }) => (
                    <div key={key} className="bg-[#fafafa] p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[16px] font-semibold text-black">{data.title}</h3>
                        <button
                          type="button"
                          onClick={() => copyText(key, copyVal)}
                          className="border border-black/20 px-2.5 py-1 text-[13px] font-medium text-black hover:bg-black hover:text-white"
                        >
                          {copiedKey === key ? '已复制' : '复制地址'}
                        </button>
                      </div>
                      <ul className="mt-3 space-y-2 text-[14.5px] leading-7 text-black/75">
                        {data.items.map((item) => (
                          <li key={item}>· {item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="space-y-5 pt-2 text-[16px] leading-[1.88] text-black/80">
                  <div className="border-l-2 border-black/30 pl-4">
                    <strong className="mb-1 block text-[15px] text-black">
                      {PROCEDURES_DATA.medical.campusHospital.processTitle}
                    </strong>
                    {PROCEDURES_DATA.medical.campusHospital.process}
                  </div>
                  <div className="border-l-2 border-black pl-4">
                    <strong className="mb-1 block text-[15px] text-black">
                      {PROCEDURES_DATA.medical.hivTest.processTitle}
                    </strong>
                    {PROCEDURES_DATA.medical.hivTest.process}
                  </div>
                </div>
              </article>
            </div>
          )}

          {/* 04: PRACTICAL RESOURCES */}
          {activeCategory === 'resources' && (
            <div className="space-y-12">
              <div className="border-b border-black/10 pb-7">
                <h1 className="text-3xl font-medium tracking-[-0.025em] text-black sm:text-4xl">
                  档案、学历认证与软著专利
                </h1>
              </div>

              <article className="space-y-3.5 border-b border-black/10 pb-10">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">01</span>
                  <h2 className="text-xl font-semibold text-black">
                    {RESOURCES_DATA.archive.title}
                  </h2>
                </div>
                <div className="space-y-3 text-[16px] leading-[1.88] text-black/80">
                  {RESOURCES_DATA.archive.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </article>

              <article className="space-y-4 border-b border-black/10 pb-10">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">02</span>
                  <h2 className="text-xl font-semibold text-black">
                    {RESOURCES_DATA.degreeAuth.title}
                  </h2>
                </div>
                <p className="text-[16px] leading-[1.8] text-black/75">
                  {RESOURCES_DATA.degreeAuth.summary}
                </p>
                <ul className="space-y-2 text-[15px] leading-7 text-black/75">
                  {RESOURCES_DATA.degreeAuth.bullets.map((b) => (
                    <li key={b}>· {b}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href={assetUrl(RESOURCES_DATA.degreeAuth.pdfPath)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 bg-black px-5 text-[14.5px] font-medium text-white transition hover:bg-black/80"
                  >
                    在线查看《专业认证.pdf》 <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href={assetUrl(RESOURCES_DATA.degreeAuth.pdfPath)}
                    download={RESOURCES_DATA.degreeAuth.pdfDownloadName}
                    className="inline-flex h-11 items-center gap-1.5 border border-black/20 px-4 text-[14.5px] font-medium text-black transition hover:border-black"
                  >
                    <Download className="h-4 w-4" /> 下载 PDF
                  </a>
                </div>
              </article>

              <article className="space-y-4 border-b border-black/10 pb-10">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">03</span>
                  <h2 className="text-xl font-semibold text-black">
                    {RESOURCES_DATA.blog.title}
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-px border border-black/12 bg-black/12 sm:grid-cols-2">
                  {RESOURCES_DATA.blog.links.map((item) => (
                    <a
                      key={item.url}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between bg-[#fafafa] p-5 transition hover:bg-black hover:text-white"
                    >
                      <div>
                        <p className="text-[16px] font-medium">{item.label}</p>
                        <p className="font-mono-num mt-1 text-[13px] opacity-60">{item.host}</p>
                      </div>
                      <ArrowUpRight className="h-5 w-5 opacity-60 transition group-hover:opacity-100" />
                    </a>
                  ))}
                </div>
              </article>

              <article className="space-y-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">04</span>
                  <h2 className="text-xl font-semibold text-black">
                    {RESOURCES_DATA.patent.title}
                  </h2>
                </div>
                <p className="border-l-2 border-black pl-4 text-[15px] font-medium text-black">
                  {RESOURCES_DATA.patent.reminder}
                </p>

                <div className="flex items-center gap-5 border-b border-black/10 pb-2 text-[15px]">
                  <button
                    type="button"
                    onClick={() => setPatentLang('zh')}
                    className={`pb-1.5 font-medium transition ${
                      patentLang === 'zh'
                        ? 'border-b-2 border-black text-black'
                        : 'text-black/45 hover:text-black'
                    }`}
                  >
                    中文译文
                  </button>
                  <button
                    type="button"
                    onClick={() => setPatentLang('ru')}
                    className={`pb-1.5 font-medium transition ${
                      patentLang === 'ru'
                        ? 'border-b-2 border-black text-black'
                        : 'text-black/45 hover:text-black'
                    }`}
                  >
                    俄语原文
                  </button>
                </div>

                <div className="space-y-3 text-[16px] leading-[1.88] text-black/80">
                  {(patentLang === 'zh'
                    ? RESOURCES_DATA.patent.zhParagraphs
                    : RESOURCES_DATA.patent.ruParagraphs
                  ).map((p, i) => (
                    <p key={i} lang={patentLang === 'zh' ? 'zh-CN' : 'ru'}>
                      {p}
                    </p>
                  ))}
                </div>

                <p className="text-[14.5px] text-black/55">
                  {RESOURCES_DATA.patent.deadlineNote}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href={RESOURCES_DATA.patent.formUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-2 bg-black px-5 text-[14.5px] font-medium text-white hover:bg-black/80"
                  >
                    ТехСтарт 项目报名 <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href={assetUrl(RESOURCES_DATA.patent.pdfPath)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center border border-black/20 px-4 text-[14.5px] font-medium text-black hover:border-black"
                  >
                    查看项目 PDF
                  </a>
                  <a
                    href={assetUrl(RESOURCES_DATA.patent.pdfPath)}
                    download={RESOURCES_DATA.patent.pdfDownloadName}
                    className="inline-flex h-11 items-center gap-1.5 border border-black/20 px-4 text-[14.5px] font-medium text-black hover:border-black"
                  >
                    <Download className="h-4 w-4" /> 下载 PDF
                  </a>
                </div>
              </article>
            </div>
          )}

          {/* 05: ACADEMIC & RESEARCH */}
          {activeCategory === 'academic' && (
            <div className="space-y-12">
              <div className="border-b border-black/10 pb-7">
                <h1 className="text-3xl font-medium tracking-[-0.025em] text-black sm:text-4xl">
                  升学与科研
                </h1>
              </div>

              <article className="space-y-4 border-b border-black/10 pb-10">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">
                    {ACADEMIC_DATA.csc.index}
                  </span>
                  <h2 className="text-xl font-semibold text-black">{ACADEMIC_DATA.csc.title}</h2>
                </div>
                <p className="border-l-2 border-black pl-4 text-[16px] font-medium text-black">
                  {ACADEMIC_DATA.csc.highlight}
                </p>
                <div className="space-y-3 text-[16px] leading-[1.88] text-black/80">
                  {ACADEMIC_DATA.csc.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </article>

              <article className="space-y-5 border-b border-black/10 pb-10">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">
                    {ACADEMIC_DATA.phd.index}
                  </span>
                  <h2 className="text-xl font-semibold text-black">{ACADEMIC_DATA.phd.title}</h2>
                </div>
                <div className="space-y-2.5 text-[16px] leading-[1.85] text-black/80">
                  {ACADEMIC_DATA.phd.introParagraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {ACADEMIC_DATA.phd.steps.map((s, idx) => (
                    <li
                      key={s.title}
                      className="border border-black/12 bg-[#fafafa] p-5 text-[14.5px] leading-7 text-black/75"
                    >
                      <strong className="mb-1.5 block text-[16px] text-black">
                        <span className="font-mono-num mr-2 text-black/50">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {s.title}
                      </strong>
                      {s.detail}
                    </li>
                  ))}
                </ol>
              </article>

              <article className="space-y-4 border-b border-black/10 pb-10">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">
                    {ACADEMIC_DATA.bolian.index}
                  </span>
                  <h2 className="text-xl font-semibold text-black">{ACADEMIC_DATA.bolian.title}</h2>
                </div>
                <p className="text-[16px] leading-[1.8] text-black/75">
                  {ACADEMIC_DATA.bolian.intro}
                </p>
                <ul className="space-y-2.5 text-[15.5px] leading-8 text-black/80">
                  {ACADEMIC_DATA.bolian.tasks.map((t, i) => (
                    <li key={i}>
                      <span className="font-mono-num mr-2.5 text-[13.5px] font-semibold text-black">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="text-[14.5px] text-black/55">{ACADEMIC_DATA.bolian.closing}</p>
              </article>

              <article className="space-y-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-num text-sm font-semibold text-black">
                    {ACADEMIC_DATA.vakPdfs.index}
                  </span>
                  <h2 className="text-xl font-semibold text-black">
                    {ACADEMIC_DATA.vakPdfs.title}
                  </h2>
                </div>
                <div className="divide-y divide-black/10 border border-black/12">
                  {ACADEMIC_DATA.vakPdfs.links.map((item) => (
                    <a
                      key={item.url}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-4 bg-[#fafafa] px-5 py-4 text-[15px] font-medium text-black transition hover:bg-black hover:text-white"
                    >
                      <span>{item.title}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 group-hover:opacity-100" />
                    </a>
                  ))}
                </div>
              </article>
            </div>
          )}

          {/* 06: SAFETY & CONSULAR */}
          {activeCategory === 'safety' && (
            <div className="space-y-8">
              <div className="border-b border-black/10 pb-7">
                <h1 className="text-3xl font-medium tracking-[-0.025em] text-black sm:text-4xl">
                  叶卡捷琳堡领区领事保护与急救热线
                </h1>
              </div>

              <div className="border border-black/20 bg-[#fafafa] p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-5">
                  <div>
                    <p className="text-lg font-semibold text-black">
                      {SAFETY_DATA.yekaterinburg.title}
                    </p>
                    <p className="mt-2 text-[15.5px] text-black/75">
                      {SAFETY_DATA.yekaterinburg.addressZh}
                    </p>
                    <p className="font-mono-num mt-1 text-[14.5px] text-black/55">
                      {SAFETY_DATA.yekaterinburg.addressRu}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={SAFETY_DATA.yekaterinburg.phoneHref}
                      className="font-mono-num inline-flex h-11 items-center gap-2 bg-black px-5 text-[14.5px] font-semibold text-white hover:bg-black/80"
                    >
                      <PhoneCall className="h-4 w-4" />
                      {SAFETY_DATA.yekaterinburg.phoneDisplay}
                    </a>
                    <button
                      type="button"
                      onClick={() => copyText('ekb-addr', SAFETY_DATA.yekaterinburg.addressRu)}
                      className="inline-flex h-11 items-center border border-black/20 px-4 text-[14px] font-medium text-black hover:border-black"
                    >
                      {copiedKey === 'ekb-addr' ? '已复制俄语地址' : '复制俄语地址'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-black/10 border-t border-b border-black/12">
                {SAFETY_DATA.hotlines.map((h) => (
                  <a
                    key={h.number}
                    href={h.href}
                    className="flex items-center justify-between gap-4 py-5 pr-2 pl-2 transition hover:bg-black/[0.03]"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="font-mono-num bg-black px-2 py-0.5 text-[12px] font-medium text-white">
                        {h.tag}
                      </span>
                      <span className="text-[16px] font-medium text-black">{h.label}</span>
                    </div>
                    <span className="font-mono-num text-[16px] font-semibold text-black">
                      {h.number}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </section>

      {/* Lightbox */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setZoomImage(null)}
        >
          <button
            type="button"
            onClick={() => setZoomImage(null)}
            aria-label="关闭大图"
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={zoomImage}
            alt="延签材料清单大图"
            className="max-h-[90dvh] max-w-[92vw] object-contain"
          />
        </div>
      )}
    </div>
  );
};
