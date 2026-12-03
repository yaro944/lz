import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

function formatZoneTime(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export const RouteArcGraphic: React.FC = () => {
  const [times, setTimes] = useState(() => ({
    zz: formatZoneTime('Asia/Shanghai'),
    ekb: formatZoneTime('Asia/Yekaterinburg'),
  }));

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimes({
        zz: formatZoneTime('Asia/Shanghai'),
        ekb: formatZoneTime('Asia/Yekaterinburg'),
      });
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 backdrop-blur-md"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-medium tracking-wider uppercase text-[var(--ink-muted)]">
        <span className="font-mono-num flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--ncwu)]" />
          CORRIDOR · 4,730 KM
        </span>
        <span className="font-mono-num">UTC+8 → UTC+5 (-3H)</span>
      </div>

      {/* Minimalist Eurasian Route Arc (Aceternity WorldMap + Minimal.gallery editorial style) */}
      <div className="relative h-[92px] w-full sm:h-[104px]">
        <svg
          viewBox="0 0 460 112"
          fill="none"
          className="h-full w-full"
          aria-label="郑州华水至叶卡捷琳堡乌大航线示意图"
        >
          <defs>
            <linearGradient id="routeGrad" x1="100%" y1="70%" x2="0%" y2="30%">
              <stop offset="0%" stopColor="var(--ncwu)" />
              <stop offset="55%" stopColor="var(--ncwu)" stopOpacity="0.85" />
              <stop offset="100%" stopColor="var(--urfu)" />
            </linearGradient>
            <linearGradient id="routeFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--ncwu)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="var(--ncwu)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle latitude / longitude architectural grid */}
          {[22, 54, 86].map((y) => (
            <line
              key={y}
              x1="12"
              y1={y}
              x2="448"
              y2={y}
              stroke="var(--border)"
              strokeDasharray="2 6"
              strokeWidth="1"
            />
          ))}
          {[76, 170, 264, 358].map((x) => (
            <line
              key={x}
              x1={x}
              y1="8"
              x2={x}
              y2="104"
              stroke="var(--border)"
              strokeDasharray="2 6"
              strokeWidth="1"
            />
          ))}

          {/* Subtle dotted topographic landmarks along Eurasia */}
          {[
            [62, 34], [84, 30], [110, 42], [136, 36], [164, 48],
            [196, 52], [228, 44], [254, 58], [288, 60], [318, 66],
            [350, 72], [386, 80], [412, 74], [98, 56], [150, 64],
            [212, 72], [274, 78], [336, 84],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="1.4"
              fill="var(--ink-muted)"
              opacity="0.32"
            />
          ))}

          {/* Soft area under the arc */}
          <path
            d="M 382 82 Q 230 -8 78 36 L 78 104 L 382 104 Z"
            fill="url(#routeFill)"
          />

          {/* Base hairline arc */}
          <motion.path
            d="M 382 82 Q 230 -8 78 36"
            stroke="url(#routeGrad)"
            strokeWidth="1.6"
            strokeOpacity="0.45"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Flowing dashed kinetic signal */}
          <path
            d="M 382 82 Q 230 -8 78 36"
            stroke="url(#routeGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="6 18"
            className="route-dash"
          />

          {/* Destination: Yekaterinburg (UrFU) — West / Upper-Left */}
          <g transform="translate(78, 36)">
            <circle r="11" fill="var(--urfu)" opacity="0.16" />
            <circle r="4.2" fill="var(--urfu)" />
            <circle r="1.8" fill="#ffffff" />
          </g>
          <text
            x="22"
            y="22"
            fill="var(--urfu)"
            fontSize="10"
            fontWeight="700"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            UrFU · SVX
          </text>
          <text x="22" y="64" fill="var(--ink)" fontSize="11.5" fontWeight="700">
            叶卡捷琳堡
          </text>
          <text
            x="22"
            y="78"
            fill="var(--ink-muted)"
            fontSize="9.5"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            56.84°N 60.61°E
          </text>

          {/* Origin: Zhengzhou (NCWU) — East / Lower-Right */}
          <g transform="translate(382, 82)">
            <circle r="11" fill="var(--ncwu)" opacity="0.18" />
            <circle r="4.2" fill="var(--ncwu)" />
            <circle r="1.8" fill="#ffffff" />
          </g>
          <text
            x="358"
            y="46"
            fill="var(--ncwu)"
            fontSize="10"
            fontWeight="700"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            NCWU · CGO
          </text>
          <text x="348" y="103" fill="var(--ink)" fontSize="11.5" fontWeight="700">
            郑州 · 华水
          </text>
        </svg>
      </div>

      {/* Live Dual Clock Strip */}
      <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-2.5">
        <div className="flex items-center justify-between rounded-xl bg-[var(--ncwu-soft)] px-3 py-1.5">
          <span className="text-[11px] font-medium text-[var(--ink-secondary)]">郑州时间</span>
          <span className="font-mono-num text-xs font-bold text-[var(--ncwu)]">{times.zz}</span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-[var(--urfu-soft)] px-3 py-1.5">
          <span className="text-[11px] font-medium text-[var(--ink-secondary)]">叶卡时间</span>
          <span className="font-mono-num text-xs font-bold text-[var(--urfu)]">{times.ekb}</span>
        </div>
      </div>
    </div>
  );
};
