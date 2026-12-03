import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  PhoneCall,
  Plane,
  ShieldAlert,
  Smartphone,
  ZoomIn,
  X,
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

const SIDEBAR_TABS: {
  id: GuideCategoryId;
  index: string;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'predeparture', index: '01', label: '行前培训', icon: <Plane className="h-4 w-4" /> },
  { id: 'apps', index: '02', label: '必备 App', icon: <Smartphone className="h-4 w-4" /> },
  { id: 'procedures', index: '03', label: '叶卡手续', icon: <MapPin className="h-4 w-4" /> },
  { id: 'resources', index: '04', label: '实用资料', icon: <FileText className="h-4 w-4" /> },
  { id: 'academic', index: '05', label: '升学科研', icon: <GraduationCap className="h-4 w-4" /> },
  { id: 'safety', index: '06', label: '领保急救', icon: <ShieldAlert className="h-4 w-4" /> },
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
    <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 py-4 pb-24 md:pb-6 lg:min-h-0 lg:overflow-hidden lg:px-8">
      <div className="flex flex-1 flex-col gap-4 lg:min-h-0 lg:flex-row lg:gap-5">
        {/* Left Navigation Rail (Desktop vertical / Mobile horizontal pill strip) */}
        <aside className="shrink-0 lg:w-64 lg:overflow-y-auto">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 backdrop-blur-md lg:p-3">
            <div className="mb-2 hidden items-center justify-between px-2 pt-1 lg:flex">
              <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                GUIDE INDEX
              </span>
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                返回首页
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5 lg:flex-col lg:overflow-visible">
              {SIDEBAR_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectCategory(tab.id)}
                    className={`relative flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition lg:w-full ${
                      isActive
                        ? 'bg-[var(--surface-hover)] text-[var(--ink)] shadow-xs'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]/60 hover:text-[var(--ink)]'
                    }`}
                  >
                    <span
                      className={`font-mono-num text-[10px] font-bold ${
                        isActive ? 'text-[var(--urfu)]' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {tab.index}
                    </span>
                    <span className={isActive ? 'text-[var(--ncwu)]' : 'text-[var(--ink-muted)]'}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 hidden rounded-xl border border-[var(--border)] bg-[var(--urfu-soft)] p-3 text-[11px] leading-relaxed text-[var(--ink-secondary)] lg:block">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-[var(--urfu)]">
                <AlertTriangle className="h-3.5 w-3.5" />
                时效提醒
              </div>
              {SITE_META.freshnessNotice}
            </div>
          </div>
        </aside>

        {/* Right Scrollable Reading Surface */}
        <section className="custom-scroll flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 backdrop-blur-md sm:p-7 lg:min-h-0 lg:overflow-y-auto">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="mx-auto max-w-4xl"
          >
            {/* 01: PRE-DEPARTURE */}
            {activeCategory === 'predeparture' && (
              <div>
                <div className="border-b border-[var(--border)] pb-4">
                  <span className="font-mono-num rounded-full bg-[var(--urfu-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--urfu)]">
                    中国驻俄罗斯大使馆 · 2026年9月1日
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--ink)]">
                    赴（返）俄留学行前提醒
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {PREDEPARTURE_INTRO}
                  </p>
                </div>

                {/* Chapter Tabs */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {PREDEPARTURE_CHAPTERS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActivePreChapter(ch.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        activePreChapter === ch.id
                          ? 'border-[var(--ncwu)] bg-[var(--ncwu-soft)] text-[var(--ncwu)]'
                          : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <span className="font-mono-num mr-1.5 opacity-70">{ch.number}</span>
                      {ch.shortTitle}
                    </button>
                  ))}
                </div>

                {PREDEPARTURE_CHAPTERS.filter((c) => c.id === activePreChapter).map((chapter) => (
                  <div key={chapter.id} className="mt-6 space-y-4">
                    <h3 className="text-lg font-bold text-[var(--ink)]">{chapter.heading}</h3>
                    {chapter.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]/70 p-4 text-sm leading-7 text-[var(--ink-secondary)]"
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* 02: ESSENTIAL APPS */}
            {activeCategory === 'apps' && (
              <div>
                <div className="border-b border-[var(--border)] pb-4">
                  <span className="font-mono-num rounded-full bg-[var(--ncwu-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ncwu)]">
                    来自 {ESSENTIAL_APPS_META.author} · {ESSENTIAL_APPS_META.date}
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--ink)]">
                    中国留学生来俄罗斯必备 App 清单
                  </h2>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                    {ESSENTIAL_APPS_META.intro}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {ESSENTIAL_APPS.map((app) => (
                    <article
                      key={app.id}
                      className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-4 transition hover:border-[var(--border-strong)]"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <img
                            src={assetUrl(app.icon)}
                            alt={`${app.name} 图标`}
                            loading="lazy"
                            className="h-11 w-11 shrink-0 rounded-xl border border-[var(--border)] bg-white object-cover"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="truncate text-base font-bold text-[var(--ink)]">
                                {app.index}. {app.name}
                              </h3>
                            </div>
                            <span className="inline-block rounded bg-[var(--ncwu-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ncwu)]">
                              {app.category}
                            </span>
                          </div>
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-[var(--ink)]">
                          <strong className="text-[var(--ink-secondary)]">用途：</strong>
                          {app.purpose}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                          <strong className="text-[var(--ncwu)]">下载：</strong>
                          {app.download}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                          <strong className="text-[var(--ncwu)]">使用：</strong>
                          {app.usage}
                        </p>
                        {app.bullets && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {app.bullets.map((b) => (
                              <span
                                key={b}
                                className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--ink-secondary)]"
                              >
                                {b}
                              </span>
                            ))}
                          </div>
                        )}
                        {app.tips && (
                          <p className="mt-2 rounded-lg bg-[var(--surface-hover)] px-2.5 py-1.5 text-[11px] text-[var(--ink-secondary)]">
                            💡 {app.tips}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--urfu-soft)] p-4 text-xs leading-6 text-[var(--ink)]">
                  <strong className="text-[var(--urfu)]">⚠ 重要提醒：</strong>
                  {ESSENTIAL_APPS_META.warning}
                </div>
              </div>
            )}

            {/* 03: LOCAL PROCEDURES */}
            {activeCategory === 'procedures' && (
              <div className="space-y-6">
                <div className="border-b border-[var(--border)] pb-4">
                  <span className="font-mono-num rounded-full bg-[var(--ncwu-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ncwu)]">
                    LOCAL PROCEDURES · 在叶卡办事
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--ink)]">
                    来叶卡办理手续
                  </h2>
                  <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                    来自学长们的实际办理记录，俄语地址可一键复制直接粘贴进 2ГИС / Yandex Maps。
                  </p>
                </div>

                {/* A: Fingerprint */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ncwu-soft)] text-xs font-bold text-[var(--ncwu)]">
                        A
                      </span>
                      <h3 className="text-lg font-bold text-[var(--ink)]">
                        {PROCEDURES_DATA.fingerprint.title}
                      </h3>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {PROCEDURES_DATA.fingerprint.author} · {PROCEDURES_DATA.fingerprint.date}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--ncwu-soft)] px-3.5 py-2.5">
                    <span className="text-xs font-medium text-[var(--ink)]">
                      <strong className="mr-2 text-[var(--ncwu)]">
                        {PROCEDURES_DATA.fingerprint.addressTitle}
                      </strong>
                      {PROCEDURES_DATA.fingerprint.address}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText('addr-fp', 'Сулимова 46')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-solid)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)]"
                    >
                      {copiedKey === 'addr-fp' ? (
                        <>
                          <Check className="h-3 w-3 text-[var(--emerald)]" /> 已复制
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> 复制地址
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-4 space-y-3 text-sm leading-7 text-[var(--ink-secondary)]">
                    {PROCEDURES_DATA.fingerprint.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--urfu-soft)] p-3.5 text-xs leading-6 text-[var(--ink)]">
                    <strong className="mr-1.5 text-[var(--urfu)]">
                      {PROCEDURES_DATA.fingerprint.noticeTitle}：
                    </strong>
                    {PROCEDURES_DATA.fingerprint.notice}
                  </div>
                </article>

                {/* B: Visa Extension */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--urfu-soft)] text-xs font-bold text-[var(--urfu)]">
                        B
                      </span>
                      <h3 className="text-lg font-bold text-[var(--ink)]">
                        {PROCEDURES_DATA.visa.title}
                      </h3>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {PROCEDURES_DATA.visa.author} · {PROCEDURES_DATA.visa.date}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--ncwu)]">
                        原件清单
                      </h4>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                        {PROCEDURES_DATA.visa.originals.map((item) => (
                          <li key={item}>· {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--urfu)]">
                        复印件清单
                      </h4>
                      <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                        {PROCEDURES_DATA.visa.copies.map((item) => (
                          <li key={item}>· {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                    <div className="text-xs">
                      <p className="font-bold text-[var(--ink)]">机器填写内容可见小红书帖子</p>
                      <p className="mt-0.5 text-[var(--ink-muted)]">{PROCEDURES_DATA.visa.xhsTitle}</p>
                    </div>
                    <a
                      href={PROCEDURES_DATA.visa.xhsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ncwu-solid)] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <span>打开帖子</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--urfu-soft)] p-3.5 text-xs leading-6 text-[var(--ink)]">
                    <strong className="block text-[var(--urfu)]">
                      {PROCEDURES_DATA.visa.noticeTitle}
                    </strong>
                    {PROCEDURES_DATA.visa.noticeLines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>

                  {/* Checklist Reference Photo with Click-to-Zoom */}
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setZoomImage(assetUrl(PROCEDURES_DATA.visa.photo))}
                      className="group relative block overflow-hidden rounded-xl border border-[var(--border)]"
                    >
                      <img
                        src={assetUrl(PROCEDURES_DATA.visa.photo)}
                        alt="延签材料清单参考照片"
                        loading="lazy"
                        className="max-h-72 w-auto object-contain transition duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                        <ZoomIn className="h-3.5 w-3.5" /> 点击查看大图
                      </span>
                    </button>
                  </div>
                </article>

                {/* C: Medical & HIV Test */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--ncwu-soft)] text-xs font-bold text-[var(--ncwu)]">
                        C
                      </span>
                      <h3 className="text-lg font-bold text-[var(--ink)]">
                        {PROCEDURES_DATA.medical.title}
                      </h3>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {PROCEDURES_DATA.medical.author} · {PROCEDURES_DATA.medical.date}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                    {PROCEDURES_DATA.medical.intro}
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      {
                        key: 'addr-campus',
                        copyVal: 'Комсомольская улица, 59Б, Екатеринбург',
                        data: PROCEDURES_DATA.medical.campusHospital,
                        accent: 'text-[var(--ncwu)]',
                      },
                      {
                        key: 'addr-hiv',
                        copyVal: 'улица Сыромолотова, 19, Екатеринбург',
                        data: PROCEDURES_DATA.medical.hivTest,
                        accent: 'text-[var(--urfu)]',
                      },
                    ].map(({ key, copyVal, data, accent }) => (
                      <div
                        key={key}
                        className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className={`text-sm font-bold ${accent}`}>{data.title}</h4>
                            <button
                              type="button"
                              onClick={() => copyText(key, copyVal)}
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                            >
                              {copiedKey === key ? '已复制地址' : '复制俄语地址'}
                            </button>
                          </div>
                          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {data.items.map((item) => (
                              <li key={item}>· {item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--ncwu-soft)] p-4 text-xs leading-6 text-[var(--ink)]">
                      <strong className="mb-1 block text-[var(--ncwu)]">
                        {PROCEDURES_DATA.medical.campusHospital.processTitle}
                      </strong>
                      {PROCEDURES_DATA.medical.campusHospital.process}
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--urfu-soft)] p-4 text-xs leading-6 text-[var(--ink)]">
                      <strong className="mb-1 block text-[var(--urfu)]">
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
              <div className="space-y-5">
                <div className="border-b border-[var(--border)] pb-4">
                  <span className="font-mono-num rounded-full bg-[var(--urfu-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--urfu)]">
                    PRACTICAL RESOURCES · 实用资料
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--ink)]">
                    档案、学历认证与软著专利
                  </h2>
                </div>

                {/* A: Archive */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[var(--ink)]">
                      A. {RESOURCES_DATA.archive.title}
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {RESOURCES_DATA.archive.author} · {RESOURCES_DATA.archive.date}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2 text-sm leading-7 text-[var(--ink-secondary)]">
                    {RESOURCES_DATA.archive.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </article>

                {/* B: Degree Certification PDF */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[var(--ink)]">
                      B. {RESOURCES_DATA.degreeAuth.title}
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {RESOURCES_DATA.degreeAuth.author} · {RESOURCES_DATA.degreeAuth.date}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                    {RESOURCES_DATA.degreeAuth.summary}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs leading-6 text-[var(--ink-secondary)]">
                    {RESOURCES_DATA.degreeAuth.bullets.map((b) => (
                      <li key={b}>· {b}</li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <a
                      href={assetUrl(RESOURCES_DATA.degreeAuth.pdfPath)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--ncwu-solid)] px-4 py-2 text-xs font-bold text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      在线查看《专业认证.pdf》
                    </a>
                    <a
                      href={assetUrl(RESOURCES_DATA.degreeAuth.pdfPath)}
                      download={RESOURCES_DATA.degreeAuth.pdfDownloadName}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      下载 PDF
                    </a>
                  </div>
                </article>

                {/* C: Senior Blog */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <h3 className="text-base font-bold text-[var(--ink)]">
                    C. {RESOURCES_DATA.blog.title}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {RESOURCES_DATA.blog.links.map((item) => (
                      <a
                        key={item.url}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 transition hover:border-[var(--ncwu)]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[var(--ink)]">{item.label}</p>
                          <p className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                            {item.host}
                          </p>
                        </div>
                        <ExternalLink className="h-4 w-4 text-[var(--ncwu)]" />
                      </a>
                    ))}
                  </div>
                </article>

                {/* D: Patent & TechStart */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[var(--ink)]">
                      D. {RESOURCES_DATA.patent.title}
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {RESOURCES_DATA.patent.author} · {RESOURCES_DATA.patent.date}
                    </span>
                  </div>
                  <p className="mt-3 rounded-xl bg-[var(--urfu-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)]">
                    <strong className="mr-1 text-[var(--urfu)]">学长提醒：</strong>
                    {RESOURCES_DATA.patent.reminder}
                  </p>

                  {/* Language Switch */}
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPatentLang('zh')}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        patentLang === 'zh'
                          ? 'bg-[var(--ncwu-soft)] text-[var(--ncwu)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      中文译文
                    </button>
                    <button
                      type="button"
                      onClick={() => setPatentLang('ru')}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        patentLang === 'ru'
                          ? 'bg-[var(--ncwu-soft)] text-[var(--ncwu)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      俄语原文
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5 text-sm leading-7 text-[var(--ink-secondary)]">
                    {(patentLang === 'zh'
                      ? RESOURCES_DATA.patent.zhParagraphs
                      : RESOURCES_DATA.patent.ruParagraphs
                    ).map((p, i) => (
                      <p key={i} lang={patentLang === 'zh' ? 'zh-CN' : 'ru'}>
                        {p}
                      </p>
                    ))}
                  </div>

                  <p className="mt-4 text-xs text-[var(--ink-muted)]">
                    {RESOURCES_DATA.patent.deadlineNote}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    <a
                      href={RESOURCES_DATA.patent.formUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--urfu-solid)] px-4 py-2 text-xs font-bold text-white"
                    >
                      <span>ТехСтарт 项目报名</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={assetUrl(RESOURCES_DATA.patent.pdfPath)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--ink)]"
                    >
                      查看项目 PDF
                    </a>
                    <a
                      href={assetUrl(RESOURCES_DATA.patent.pdfPath)}
                      download={RESOURCES_DATA.patent.pdfDownloadName}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--ink)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      下载 PDF
                    </a>
                  </div>
                </article>
              </div>
            )}

            {/* 05: ACADEMIC & RESEARCH */}
            {activeCategory === 'academic' && (
              <div className="space-y-5">
                <div className="border-b border-[var(--border)] pb-4">
                  <span className="font-mono-num rounded-full bg-[var(--ncwu-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ncwu)]">
                    ACADEMIC DEVELOPMENT · 升学与科研
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--ink)]">
                    CSC、申博经验与 13 节科研课
                  </h2>
                </div>

                {/* 01: CSC */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[var(--ink)]">
                      01 · {ACADEMIC_DATA.csc.title}
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {ACADEMIC_DATA.csc.author} · {ACADEMIC_DATA.csc.date}
                    </span>
                  </div>
                  <p className="mt-3 rounded-xl bg-[var(--urfu-soft)] p-3.5 text-sm font-semibold text-[var(--ink)]">
                    {ACADEMIC_DATA.csc.highlight}
                  </p>
                  <div className="mt-3 space-y-2.5 text-sm leading-7 text-[var(--ink-secondary)]">
                    {ACADEMIC_DATA.csc.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </article>

                {/* 02: PhD */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[var(--ink)]">
                      02 · {ACADEMIC_DATA.phd.title}
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {ACADEMIC_DATA.phd.author} · {ACADEMIC_DATA.phd.date}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2 text-sm leading-7 text-[var(--ink-secondary)]">
                    {ACADEMIC_DATA.phd.introParagraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <ol className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {ACADEMIC_DATA.phd.steps.map((s, idx) => (
                      <li
                        key={s.title}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-xs leading-6 text-[var(--ink-secondary)]"
                      >
                        <strong className="block text-sm text-[var(--ink)]">
                          <span className="font-mono-num mr-1.5 text-[var(--ncwu)]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {s.title}
                        </strong>
                        {s.detail}
                      </li>
                    ))}
                  </ol>
                </article>

                {/* 03: Bolian */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[var(--ink)]">
                      03 · {ACADEMIC_DATA.bolian.title}
                    </h3>
                    <span className="text-xs text-[var(--ink-muted)]">
                      来自 {ACADEMIC_DATA.bolian.author} · {ACADEMIC_DATA.bolian.date}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm text-[var(--ink-secondary)]">
                    {ACADEMIC_DATA.bolian.intro}
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-6 text-[var(--ink-secondary)]">
                    {ACADEMIC_DATA.bolian.tasks.map((t, i) => (
                      <li key={i}>
                        <span className="font-mono-num mr-1.5 font-bold text-[var(--urfu)]">
                          {i + 1}.
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs font-medium text-[var(--ink)]">
                    {ACADEMIC_DATA.bolian.closing}
                  </p>
                </article>

                {/* 04: 13 Courses */}
                <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                  <h3 className="text-base font-bold text-[var(--ink)]">
                    04 · 科研入门课程（13 个腾讯会议回放入口）
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ACADEMIC_DATA.courses.map((course) => (
                      <a
                        key={course.num}
                        href={course.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 transition hover:border-[var(--ncwu)]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--ncwu-soft)] text-[11px] font-bold text-[var(--ncwu)]">
                            {course.num}
                          </span>
                          <span className="truncate text-xs font-medium text-[var(--ink)] group-hover:text-[var(--ncwu)]">
                            {course.title}
                          </span>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] group-hover:text-[var(--ncwu)]" />
                      </a>
                    ))}
                  </div>
                </article>

                {/* 05 & 06: Templates & VAK */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                    <h3 className="text-base font-bold text-[var(--ink)]">05 · 投稿用模板文件</h3>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      来自 {ACADEMIC_DATA.templates.author} · {ACADEMIC_DATA.templates.date}
                    </p>
                    <a
                      href={ACADEMIC_DATA.templates.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 transition hover:border-[var(--urfu)]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--ink)]">
                          {ACADEMIC_DATA.templates.label}
                        </p>
                        <p className="font-mono-num truncate text-[11px] text-[var(--ink-muted)]">
                          {ACADEMIC_DATA.templates.repo}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 shrink-0 text-[var(--urfu)]" />
                    </a>
                  </article>

                  <article className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-5">
                    <h3 className="text-base font-bold text-[var(--ink)]">
                      06 · 俄方同行评审期刊 VAK 分类
                    </h3>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      来自 {ACADEMIC_DATA.vakPdfs.author} · {ACADEMIC_DATA.vakPdfs.date}
                    </p>
                    <div className="mt-3 space-y-2">
                      {ACADEMIC_DATA.vakPdfs.links.map((item) => (
                        <a
                          key={item.url}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ncwu)]"
                        >
                          <span className="line-clamp-2">{item.title}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--ncwu)]" />
                        </a>
                      ))}
                    </div>
                  </article>
                </div>
              </div>
            )}

            {/* 06: SAFETY & CONSULAR */}
            {activeCategory === 'safety' && (
              <div className="space-y-5">
                <div className="border-b border-[var(--border)] pb-4">
                  <span className="font-mono-num rounded-full bg-[var(--urfu-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--urfu)]">
                    CONSULAR PROTECTION · 紧急联络
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--ink)]">
                    叶卡捷琳堡领区领事保护与急救热线
                  </h2>
                </div>

                {/* Highlighted Yekaterinburg Card */}
                <div className="rounded-2xl border border-[var(--urfu)]/40 bg-[var(--urfu-soft)] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-base font-extrabold text-[var(--ink)]">
                        {SAFETY_DATA.yekaterinburg.title}
                      </p>
                      <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                        中文：{SAFETY_DATA.yekaterinburg.addressZh}
                      </p>
                      <p className="font-mono-num text-xs text-[var(--ink-muted)]">
                        Русский: {SAFETY_DATA.yekaterinburg.addressRu}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={SAFETY_DATA.yekaterinburg.phoneHref}
                        className="font-mono-num inline-flex items-center gap-2 rounded-xl bg-[var(--urfu-solid)] px-4 py-2.5 text-sm font-bold text-white shadow-sm"
                      >
                        <PhoneCall className="h-4 w-4" />
                        {SAFETY_DATA.yekaterinburg.phoneDisplay}
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText('ekb-addr', SAFETY_DATA.yekaterinburg.addressRu)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink)]"
                      >
                        {copiedKey === 'ekb-addr' ? '已复制俄语地址' : '复制领馆地址'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* All Emergency Hotlines */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SAFETY_DATA.hotlines.map((h) => (
                    <a
                      key={h.number}
                      href={h.href}
                      className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/85 p-4 transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                    >
                      <div>
                        <span className="rounded bg-[var(--ncwu-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ncwu)]">
                          {h.tag}
                        </span>
                        <p className="mt-1.5 text-sm font-bold text-[var(--ink)]">{h.label}</p>
                      </div>
                      <span className="font-mono-num text-sm font-extrabold text-[var(--urfu)]">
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

      {/* Lightbox for Visa Checklist Photo */}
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
            className="max-h-[90dvh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
