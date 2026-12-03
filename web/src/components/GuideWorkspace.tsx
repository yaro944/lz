import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  PhoneCall,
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
  activeCategory: GuideCategoryId;
  onSelectCategory: (cat: GuideCategoryId) => void;
  onBackHome: () => void;
}

const SIDEBAR_TABS: { id: GuideCategoryId; index: string; label: string }[] = [
  { id: 'predeparture', index: '01', label: '行前培训' },
  { id: 'apps', index: '02', label: '必备 App' },
  { id: 'procedures', index: '03', label: '叶卡手续' },
  { id: 'resources', index: '04', label: '实用资料' },
  { id: 'academic', index: '05', label: '升学科研' },
  { id: 'safety', index: '06', label: '领保急救' },
];

export const GuideWorkspace: React.FC<GuideWorkspaceProps> = ({
  activeCategory,
  onSelectCategory,
  onBackHome,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activePreChapter, setActivePreChapter] = useState<string>(PREDEPARTURE_CHAPTERS[0].id);
  const [patentLang, setPatentLang] = useState<'zh' | 'ru'>('zh');
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:min-h-0 lg:overflow-hidden">
      <div className="flex flex-1 flex-col divide-y divide-[var(--line)] lg:min-h-0 lg:flex-row lg:divide-x lg:divide-y-0">
        {/* Left Swiss Documentation Index Rail */}
        <aside className="shrink-0 bg-[var(--bg)] lg:w-64 lg:overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3 lg:px-6 lg:py-4">
            <span className="font-mono-num text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              GUIDE INDEX
            </span>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1 text-xs text-[var(--ink-secondary)] transition hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              概览
            </button>
          </div>

          <div className="flex overflow-x-auto border-b border-[var(--line)] lg:flex-col lg:divide-y lg:divide-[var(--line)] lg:overflow-visible lg:border-b-0">
            {SIDEBAR_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectCategory(tab.id)}
                  className={`relative flex shrink-0 items-center gap-3 px-4 py-3 text-left text-[13px] transition lg:w-full lg:px-6 lg:py-3.5 ${
                    isActive
                      ? 'bg-[var(--surface-hover)] font-semibold text-[var(--ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]/50 hover:text-[var(--ink)]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[var(--accent)] lg:top-0 lg:h-full lg:w-[2px]" />
                  )}
                  <span
                    className={`font-mono-num text-[11px] ${
                      isActive ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {tab.index}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden p-6 lg:block">
            <p className="font-mono-num text-[10px] tracking-[0.14em] uppercase text-[var(--accent)]">
              时效提醒
            </p>
            <p className="mt-2 text-xs leading-6 text-[var(--ink-muted)]">
              {SITE_META.freshnessNotice}
            </p>
          </div>
        </aside>

        {/* Right Open Editorial Reading Surface */}
        <section className="custom-scroll flex-1 bg-[var(--surface)] px-5 py-6 pb-20 sm:px-8 lg:min-h-0 lg:overflow-y-auto lg:px-14 lg:py-10 lg:pb-12">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="mx-auto max-w-3xl"
          >
            {/* 01: PRE-DEPARTURE */}
            {activeCategory === 'predeparture' && (
              <div>
                <div className="border-b border-[var(--line)] pb-6">
                  <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    01 · 中国驻俄罗斯大使馆 · 2026.09.01
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    赴（返）俄留学行前提醒
                  </h1>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-secondary)]">
                    {PREDEPARTURE_INTRO}
                  </p>
                </div>

                {/* Chapter Tabs */}
                <div className="mt-5 flex flex-wrap gap-2 border-b border-[var(--line)] pb-4">
                  {PREDEPARTURE_CHAPTERS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActivePreChapter(ch.id)}
                      className={`px-3 py-1.5 text-xs font-medium transition ${
                        activePreChapter === ch.id
                          ? 'bg-[var(--btn-bg)] text-[var(--btn-ink)]'
                          : 'border border-[var(--line)] text-[var(--ink-secondary)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <span className="font-mono-num mr-1.5 opacity-65">{ch.number}</span>
                      {ch.shortTitle}
                    </button>
                  ))}
                </div>

                {PREDEPARTURE_CHAPTERS.filter((c) => c.id === activePreChapter).map((chapter) => (
                  <div key={chapter.id} className="mt-6 space-y-4">
                    <h2 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
                      {chapter.heading}
                    </h2>
                    <div className="divide-y divide-[var(--line)]">
                      {chapter.paragraphs.map((p, idx) => (
                        <p
                          key={idx}
                          className="py-4 text-[14.5px] leading-7 text-[var(--ink-secondary)] first:pt-2"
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
                <div className="border-b border-[var(--line)] pb-6">
                  <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    02 · ESSENTIAL APPS · 11 TOOLS
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    俄罗斯留学必备 App 清单
                  </h1>
                  <p className="mt-2.5 text-sm text-[var(--ink-secondary)]">
                    {ESSENTIAL_APPS_META.intro}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {ESSENTIAL_APPS.map((app) => (
                    <article
                      key={app.id}
                      className="flex flex-col justify-between border border-[var(--line)] bg-[var(--bg)] p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={assetUrl(app.icon)}
                              alt={app.name}
                              loading="lazy"
                              className="h-10 w-10 shrink-0 rounded-md border border-[var(--line)] bg-white object-cover"
                            />
                            <div>
                              <h2 className="text-[15px] font-semibold text-[var(--ink)]">
                                {app.name}
                              </h2>
                              <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                                {String(app.index).padStart(2, '0')} · {app.category}
                              </span>
                            </div>
                          </div>
                        </div>

                        <p className="mt-3.5 text-xs leading-6 text-[var(--ink)]">{app.purpose}</p>
                        <p className="mt-2 text-xs leading-6 text-[var(--ink-secondary)]">
                          <strong className="text-[var(--ink)]">下载：</strong>
                          {app.download}
                        </p>
                        <p className="mt-1 text-xs leading-6 text-[var(--ink-secondary)]">
                          <strong className="text-[var(--ink)]">使用：</strong>
                          {app.usage}
                        </p>
                        {app.bullets && (
                          <p className="mt-2 text-xs text-[var(--ink-muted)]">
                            常用场景：{app.bullets.join(' · ')}
                          </p>
                        )}
                        {app.tips && (
                          <p className="mt-2.5 border-l-2 border-[var(--line-strong)] pl-2.5 text-xs leading-5 text-[var(--ink-muted)]">
                            {app.tips}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>

                <p className="mt-6 border-l-2 border-[var(--accent)] pl-4 text-xs leading-6 text-[var(--ink-secondary)]">
                  <strong className="text-[var(--ink)]">下载提醒：</strong>
                  {ESSENTIAL_APPS_META.warning}
                </p>
              </div>
            )}

            {/* 03: LOCAL PROCEDURES */}
            {activeCategory === 'procedures' && (
              <div className="space-y-10">
                <div className="border-b border-[var(--line)] pb-6">
                  <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    03 · LOCAL PROCEDURES · YEKATERINBURG
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    来叶卡办理手续
                  </h1>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                    实际办理记录整理，俄语地址可一键复制并直接粘贴至 2ГИС 或 Yandex Maps。
                  </p>
                </div>

                {/* 01 Fingerprint */}
                <article className="space-y-4 border-b border-[var(--line)] pb-10">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">
                      {PROCEDURES_DATA.fingerprint.badge}
                    </span>
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
                      {PROCEDURES_DATA.fingerprint.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-xs">
                    <span className="text-[var(--ink)]">
                      <strong className="mr-2 text-[var(--ink-muted)]">
                        {PROCEDURES_DATA.fingerprint.addressTitle}
                      </strong>
                      {PROCEDURES_DATA.fingerprint.address}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText('addr-fp', 'Сулимова 46')}
                      className="inline-flex items-center gap-1 font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      {copiedKey === 'addr-fp' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--emerald)]" /> 已复制
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> 复制俄语地址
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-3 text-[14.5px] leading-7 text-[var(--ink-secondary)]">
                    {PROCEDURES_DATA.fingerprint.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  <div className="border-l-2 border-[var(--accent)] pl-4 text-xs leading-6 text-[var(--ink-secondary)]">
                    <strong className="mr-1.5 text-[var(--ink)]">
                      {PROCEDURES_DATA.fingerprint.noticeTitle}：
                    </strong>
                    {PROCEDURES_DATA.fingerprint.notice}
                  </div>
                </article>

                {/* 02 Visa Extension */}
                <article className="space-y-4 border-b border-[var(--line)] pb-10">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">
                      {PROCEDURES_DATA.visa.badge}
                    </span>
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
                      {PROCEDURES_DATA.visa.title}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
                    <div className="bg-[var(--bg)] p-4">
                      <h3 className="font-mono-num text-[11px] font-semibold tracking-wider uppercase text-[var(--ink-muted)]">
                        原件清单
                      </h3>
                      <ul className="mt-3 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                        {PROCEDURES_DATA.visa.originals.map((item) => (
                          <li key={item}>· {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-[var(--bg)] p-4">
                      <h3 className="font-mono-num text-[11px] font-semibold tracking-wider uppercase text-[var(--ink-muted)]">
                        复印件清单
                      </h3>
                      <ul className="mt-3 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                        {PROCEDURES_DATA.visa.copies.map((item) => (
                          <li key={item}>· {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-[var(--ink)]">机器填写参考（小红书帖子）</p>
                      <p className="mt-0.5 text-[var(--ink-muted)]">{PROCEDURES_DATA.visa.xhsTitle}</p>
                    </div>
                    <a
                      href={PROCEDURES_DATA.visa.xhsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-editorial gap-1 font-medium text-[var(--ink)]"
                    >
                      打开帖子 <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="border-l-2 border-[var(--accent)] pl-4 text-xs leading-6 text-[var(--ink-secondary)]">
                    <strong className="block text-[var(--ink)]">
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
                      className="group relative block overflow-hidden border border-[var(--line)]"
                    >
                      <img
                        src={assetUrl(PROCEDURES_DATA.visa.photo)}
                        alt="延签材料清单参考照片"
                        loading="lazy"
                        className="max-h-72 w-auto object-contain transition duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 bg-black/75 px-2.5 py-1 text-[11px] text-white">
                        <ZoomIn className="h-3.5 w-3.5" /> 放大查看
                      </span>
                    </button>
                  </div>
                </article>

                {/* 03 Medical */}
                <article className="space-y-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">
                      {PROCEDURES_DATA.medical.badge}
                    </span>
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
                      {PROCEDURES_DATA.medical.title}
                    </h2>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)]">{PROCEDURES_DATA.medical.intro}</p>

                  <div className="grid grid-cols-1 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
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
                      <div key={key} className="bg-[var(--bg)] p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[var(--ink)]">{data.title}</h3>
                          <button
                            type="button"
                            onClick={() => copyText(key, copyVal)}
                            className="text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--accent)]"
                          >
                            {copiedKey === key ? '已复制地址' : '复制俄语地址'}
                          </button>
                        </div>
                        <ul className="mt-2.5 space-y-1.5 text-xs leading-6 text-[var(--ink-secondary)]">
                          {data.items.map((item) => (
                            <li key={item}>· {item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4 pt-1 text-[14.5px] leading-7 text-[var(--ink-secondary)]">
                    <div className="border-l-2 border-[var(--line-strong)] pl-4">
                      <strong className="mb-1 block text-xs uppercase tracking-wider text-[var(--ink)]">
                        {PROCEDURES_DATA.medical.campusHospital.processTitle}
                      </strong>
                      {PROCEDURES_DATA.medical.campusHospital.process}
                    </div>
                    <div className="border-l-2 border-[var(--accent)] pl-4">
                      <strong className="mb-1 block text-xs uppercase tracking-wider text-[var(--accent)]">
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
              <div className="space-y-10">
                <div className="border-b border-[var(--line)] pb-6">
                  <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    04 · PRACTICAL RESOURCES
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    档案、学历认证与软著专利
                  </h1>
                </div>

                <article className="space-y-3 border-b border-[var(--line)] pb-8">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">01</span>
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                      {RESOURCES_DATA.archive.title}
                    </h2>
                  </div>
                  <div className="space-y-2 text-[14.5px] leading-7 text-[var(--ink-secondary)]">
                    {RESOURCES_DATA.archive.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </article>

                <article className="space-y-3 border-b border-[var(--line)] pb-8">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">02</span>
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                      {RESOURCES_DATA.degreeAuth.title}
                    </h2>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)]">
                    {RESOURCES_DATA.degreeAuth.summary}
                  </p>
                  <ul className="space-y-1.5 text-xs leading-6 text-[var(--ink-secondary)]">
                    {RESOURCES_DATA.degreeAuth.bullets.map((b) => (
                      <li key={b}>· {b}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href={assetUrl(RESOURCES_DATA.degreeAuth.pdfPath)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gallery h-9 gap-1.5 rounded-full px-4 text-xs font-medium"
                    >
                      在线查看《专业认证.pdf》 <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={assetUrl(RESOURCES_DATA.degreeAuth.pdfPath)}
                      download={RESOURCES_DATA.degreeAuth.pdfDownloadName}
                      className="link-editorial gap-1 text-xs font-medium text-[var(--ink)]"
                    >
                      <Download className="h-3.5 w-3.5" /> 下载 PDF
                    </a>
                  </div>
                </article>

                <article className="space-y-3 border-b border-[var(--line)] pb-8">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">03</span>
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                      {RESOURCES_DATA.blog.title}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
                    {RESOURCES_DATA.blog.links.map((item) => (
                      <a
                        key={item.url}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between bg-[var(--bg)] p-4 transition hover:bg-[var(--surface-hover)]"
                      >
                        <div>
                          <p className="text-sm font-medium text-[var(--ink)]">{item.label}</p>
                          <p className="font-mono-num mt-0.5 text-[11px] text-[var(--ink-muted)]">
                            {item.host}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition group-hover:text-[var(--ink)]" />
                      </a>
                    ))}
                  </div>
                </article>

                <article className="space-y-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">04</span>
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                      {RESOURCES_DATA.patent.title}
                    </h2>
                  </div>
                  <p className="border-l-2 border-[var(--accent)] pl-3.5 text-xs font-medium text-[var(--ink)]">
                    {RESOURCES_DATA.patent.reminder}
                  </p>

                  <div className="flex items-center gap-4 border-b border-[var(--line)] pb-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPatentLang('zh')}
                      className={`pb-1 font-medium transition ${
                        patentLang === 'zh'
                          ? 'border-b border-[var(--ink)] text-[var(--ink)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      中文译文
                    </button>
                    <button
                      type="button"
                      onClick={() => setPatentLang('ru')}
                      className={`pb-1 font-medium transition ${
                        patentLang === 'ru'
                          ? 'border-b border-[var(--ink)] text-[var(--ink)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      俄语原文
                    </button>
                  </div>

                  <div className="space-y-2.5 text-[14.5px] leading-7 text-[var(--ink-secondary)]">
                    {(patentLang === 'zh'
                      ? RESOURCES_DATA.patent.zhParagraphs
                      : RESOURCES_DATA.patent.ruParagraphs
                    ).map((p, i) => (
                      <p key={i} lang={patentLang === 'zh' ? 'zh-CN' : 'ru'}>
                        {p}
                      </p>
                    ))}
                  </div>

                  <p className="text-xs text-[var(--ink-muted)]">
                    {RESOURCES_DATA.patent.deadlineNote}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href={RESOURCES_DATA.patent.formUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gallery h-9 gap-1.5 rounded-full px-4 text-xs font-medium"
                    >
                      ТехСтарт 项目报名 <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={assetUrl(RESOURCES_DATA.patent.pdfPath)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-editorial text-xs font-medium text-[var(--ink)]"
                    >
                      查看项目 PDF
                    </a>
                    <a
                      href={assetUrl(RESOURCES_DATA.patent.pdfPath)}
                      download={RESOURCES_DATA.patent.pdfDownloadName}
                      className="link-editorial gap-1 text-xs font-medium text-[var(--ink)]"
                    >
                      <Download className="h-3.5 w-3.5" /> 下载 PDF
                    </a>
                  </div>
                </article>
              </div>
            )}

            {/* 05: ACADEMIC & RESEARCH (13 courses & templates removed per request) */}
            {activeCategory === 'academic' && (
              <div className="space-y-10">
                <div className="border-b border-[var(--line)] pb-6">
                  <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    05 · ACADEMIC DEVELOPMENT
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    升学与科研
                  </h1>
                </div>

                {/* 01 CSC */}
                <article className="space-y-3 border-b border-[var(--line)] pb-8">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">
                      {ACADEMIC_DATA.csc.index}
                    </span>
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                      {ACADEMIC_DATA.csc.title}
                    </h2>
                  </div>
                  <p className="border-l-2 border-[var(--accent)] pl-4 text-sm font-medium text-[var(--ink)]">
                    {ACADEMIC_DATA.csc.highlight}
                  </p>
                  <div className="space-y-2.5 text-[14.5px] leading-7 text-[var(--ink-secondary)]">
                    {ACADEMIC_DATA.csc.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </article>

                {/* 02 PhD */}
                <article className="space-y-4 border-b border-[var(--line)] pb-8">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">
                      {ACADEMIC_DATA.phd.index}
                    </span>
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                      {ACADEMIC_DATA.phd.title}
                    </h2>
                  </div>
                  <div className="space-y-2 text-[14.5px] leading-7 text-[var(--ink-secondary)]">
                    {ACADEMIC_DATA.phd.introParagraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {ACADEMIC_DATA.phd.steps.map((s, idx) => (
                      <li key={s.title} className="border border-[var(--line)] bg-[var(--bg)] p-4 text-xs leading-6 text-[var(--ink-secondary)]">
                        <strong className="mb-1 block text-sm text-[var(--ink)]">
                          <span className="font-mono-num mr-2 text-[var(--accent)]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {s.title}
                        </strong>
                        {s.detail}
                      </li>
                    ))}
                  </ol>
                </article>

                {/* 03 Bolian */}
                <article className="space-y-3 border-b border-[var(--line)] pb-8">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">
                      {ACADEMIC_DATA.bolian.index}
                    </span>
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                      {ACADEMIC_DATA.bolian.title}
                    </h2>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)]">{ACADEMIC_DATA.bolian.intro}</p>
                  <ul className="space-y-1.5 text-sm leading-7 text-[var(--ink-secondary)]">
                    {ACADEMIC_DATA.bolian.tasks.map((t, i) => (
                      <li key={i}>
                        <span className="font-mono-num mr-2 text-xs text-[var(--accent)]">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-[var(--ink-muted)]">{ACADEMIC_DATA.bolian.closing}</p>
                </article>

                {/* 04 VAK */}
                <article className="space-y-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-xs text-[var(--accent)]">
                      {ACADEMIC_DATA.vakPdfs.index}
                    </span>
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                      {ACADEMIC_DATA.vakPdfs.title}
                    </h2>
                  </div>
                  <div className="divide-y divide-[var(--line)] border border-[var(--line)]">
                    {ACADEMIC_DATA.vakPdfs.links.map((item) => (
                      <a
                        key={item.url}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 bg-[var(--bg)] px-4 py-3.5 text-xs font-medium text-[var(--ink)] transition hover:bg-[var(--surface-hover)]"
                      >
                        <span>{item.title}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] group-hover:text-[var(--ink)]" />
                      </a>
                    ))}
                  </div>
                </article>
              </div>
            )}

            {/* 06: SAFETY & CONSULAR */}
            {activeCategory === 'safety' && (
              <div className="space-y-8">
                <div className="border-b border-[var(--line)] pb-6">
                  <p className="font-mono-num text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                    06 · CONSULAR PROTECTION
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                    叶卡捷琳堡领区领事保护与急救热线
                  </h1>
                </div>

                <div className="border border-[var(--line-strong)] bg-[var(--bg)] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-base font-semibold text-[var(--ink)]">
                        {SAFETY_DATA.yekaterinburg.title}
                      </p>
                      <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                        {SAFETY_DATA.yekaterinburg.addressZh}
                      </p>
                      <p className="font-mono-num mt-0.5 text-xs text-[var(--ink-muted)]">
                        {SAFETY_DATA.yekaterinburg.addressRu}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={SAFETY_DATA.yekaterinburg.phoneHref}
                        className="btn-gallery font-mono-num h-10 gap-2 rounded-full px-5 text-xs font-semibold"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        {SAFETY_DATA.yekaterinburg.phoneDisplay}
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText('ekb-addr', SAFETY_DATA.yekaterinburg.addressRu)}
                        className="link-editorial text-xs font-medium text-[var(--ink)]"
                      >
                        {copiedKey === 'ekb-addr' ? '已复制俄语地址' : '复制俄语地址'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
                  {SAFETY_DATA.hotlines.map((h) => (
                    <a
                      key={h.number}
                      href={h.href}
                      className="index-row flex items-center justify-between gap-4 py-4 pr-2 pl-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                          {h.tag}
                        </span>
                        <span className="text-sm font-medium text-[var(--ink)]">{h.label}</span>
                      </div>
                      <span className="font-mono-num text-sm font-semibold text-[var(--accent)]">
                        {h.number}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </section>
      </div>

      {/* Lightbox */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setZoomImage(null)}
        >
          <button
            type="button"
            onClick={() => setZoomImage(null)}
            aria-label="关闭大图"
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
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
