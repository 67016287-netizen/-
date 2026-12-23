import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Moon,
  RotateCcw,
  Sun,
  Sunrise,
  X,
} from 'lucide-react';
import { CAMPUS_BUILDINGS } from './campus/data';
import { SchoolMapCanvas } from './components/SchoolMapCanvas';

function formatThaiTime(t: number): string {
  // Maps 0..1 to 10:00..22:00 (Bright midday -> Golden sunset -> Night lights)
  const totalMinutes = Math.round(10 * 60 + t * 12 * 60);
  const hh = Math.floor(totalMinutes / 60) % 24;
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} น.`;
}

function getPeriodLabel(t: number): string {
  if (t < 0.36) return 'กลางวัน';
  if (t < 0.68) return 'ยามเย็น';
  return 'กลางคืน';
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timeOfDay, setTimeOfDay] = useState<number>(0.08);
  const [menuOpen, setMenuOpen] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [resetSignal, setResetSignal] = useState<number>(0);

  const isDarkUi = timeOfDay > 0.56;

  const selectedBuilding = useMemo(
    () => CAMPUS_BUILDINGS.find((b) => b.id === selectedId) ?? null,
    [selectedId],
  );

  const handleResetView = () => {
    setSelectedId(null);
    setResetSignal((n) => n + 1);
  };

  // Solid / high-alpha surfaces (no backdrop-blur over WebGL for silky software-WebGL rendering)
  const panelSurface = isDarkUi
    ? 'bg-slate-900/92 border border-slate-700/85 text-slate-100 shadow-xl'
    : 'bg-white/94 border border-slate-200/90 text-slate-800 shadow-lg';

  const subtleText = isDarkUi ? 'text-slate-300' : 'text-slate-500';

  return (
    <main className="relative h-screen w-screen overflow-hidden select-none">
      {/* Full-viewport interactive 3D campus canvas */}
      <SchoolMapCanvas
        selectedId={selectedId}
        onSelectBuilding={setSelectedId}
        timeOfDay={timeOfDay}
        showLabels={showLabels}
        resetSignal={resetSignal}
      />

      {/* Top-center compact School Title */}
      <header className="pointer-events-none fixed left-1/2 top-4 z-20 -translate-x-1/2">
        <div
          className={`pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-2 transition-colors duration-200 ${panelSurface}`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isDarkUi ? 'bg-amber-400/20 text-amber-300' : 'bg-sky-100 text-sky-700'
            }`}
          >
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 leading-tight">
            <h1 className="font-display whitespace-nowrap text-base font-semibold tracking-wide sm:text-lg">
              โรงเรียนสามพรานวิทยา
            </h1>
            <p className={`whitespace-nowrap text-[11px] ${subtleText}`}>
              Sam Pran Wittaya School · แผนที่ 3 มิติ
            </p>
          </div>
        </div>
      </header>

      {/* Left-Side Building Navigation Menu (collapsible) */}
      <aside
        className="fixed left-3 top-4 z-20 flex max-h-[calc(100vh-2rem)] items-start gap-2 sm:left-4"
        aria-label="เมนูอาคารและสถานที่"
      >
        {menuOpen ? (
          <div
            className={`flex max-h-[calc(100vh-2rem)] w-[224px] flex-col overflow-hidden rounded-2xl transition-colors duration-200 sm:w-[244px] ${panelSurface}`}
          >
            <div
              className={`flex items-center justify-between border-b px-4 py-3 ${
                isDarkUi ? 'border-slate-700/80' : 'border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-2">
                <MapPin
                  className={`h-4 w-4 ${isDarkUi ? 'text-amber-300' : 'text-sky-600'}`}
                  aria-hidden="true"
                />
                <span className="font-display text-sm font-semibold">สถานที่ภายในโรงเรียน</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                title="ซ่อนเมนู"
                className={`rounded-lg p-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  isDarkUi ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-500'
                }`}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="campus-scroll flex-1 overflow-y-auto px-2.5 py-2.5">
              <button
                type="button"
                onClick={handleResetView}
                className={`mb-2 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  selectedId === null
                    ? isDarkUi
                      ? 'bg-sky-500/25 text-sky-200'
                      : 'bg-sky-100 text-sky-800'
                    : isDarkUi
                      ? 'hover:bg-slate-800 text-slate-200'
                      : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">มุมมองรวมทั้งโรงเรียน</span>
              </button>

              <div className="space-y-1">
                {CAMPUS_BUILDINGS.map((b) => {
                  const active = selectedId === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedId(b.id)}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                        active
                          ? isDarkUi
                            ? 'bg-amber-400/20 font-semibold text-amber-200'
                            : 'bg-amber-50 font-semibold text-slate-900 ring-1 ring-amber-300'
                          : isDarkUi
                            ? 'text-slate-200 hover:bg-slate-800'
                            : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: b.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{b.nameTh}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`border-t px-3 py-2.5 text-[11px] ${
                isDarkUi ? 'border-slate-700/80 text-slate-400' : 'border-slate-200/80 text-slate-500'
              }`}
            >
              <button
                type="button"
                onClick={() => setShowLabels((s) => !s)}
                className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  isDarkUi
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {showLabels ? (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>แสดงป้ายชื่ออาคาร</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ซ่อนป้ายชื่ออาคาร</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`font-display flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${panelSurface}`}
          >
            <MapPin
              className={`h-4 w-4 ${isDarkUi ? 'text-amber-300' : 'text-sky-600'}`}
              aria-hidden="true"
            />
            <span>เมนูอาคาร</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </aside>

      {/* Right-Side Day / Sunset / Night Time Control Panel */}
      <aside
        className="fixed right-3 top-4 z-20 sm:right-4"
        aria-label="แถบเวลา กลางวันและกลางคืน"
      >
        <div
          className={`flex w-[178px] flex-col gap-3 rounded-2xl p-3.5 transition-colors duration-200 sm:w-[196px] ${panelSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-xs font-semibold">บรรยากาศเวลา</p>
              <p className={`text-[11px] tabular-nums ${subtleText}`}>
                {getPeriodLabel(timeOfDay)} · {formatThaiTime(timeOfDay)}
              </p>
            </div>
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                timeOfDay < 0.36
                  ? 'bg-amber-100 text-amber-600'
                  : timeOfDay < 0.68
                    ? 'bg-orange-100 text-orange-600'
                    : 'bg-indigo-500/25 text-indigo-300'
              }`}
            >
              {timeOfDay < 0.36 ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : timeOfDay < 0.68 ? (
                <Sunrise className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </div>
          </div>

          {/* Gradient track + smooth slider */}
          <div className="relative flex h-6 items-center">
            <div
              className="pointer-events-none absolute inset-x-0 h-2.5 rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, #38bdf8 0%, #fbbf24 44%, #f97316 58%, #312e81 100%)',
              }}
            />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
              aria-label="เลื่อนปรับเวลากลางวันถึงกลางคืน"
              className={`time-slider relative z-10 w-full ${isDarkUi ? 'time-slider-night' : ''}`}
            />
          </div>

          {/* Quick Day / Sunset / Night preset buttons */}
          <div
            className={`grid grid-cols-3 gap-1 rounded-xl p-1 ${
              isDarkUi ? 'bg-slate-800' : 'bg-slate-100'
            }`}
          >
            <button
              type="button"
              onClick={() => setTimeOfDay(0.05)}
              className={`cursor-pointer whitespace-nowrap rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                timeOfDay < 0.36
                  ? 'bg-white text-sky-700 shadow-sm'
                  : isDarkUi
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              กลางวัน
            </button>
            <button
              type="button"
              onClick={() => setTimeOfDay(0.52)}
              className={`cursor-pointer whitespace-nowrap rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                timeOfDay >= 0.36 && timeOfDay < 0.68
                  ? isDarkUi
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-white text-orange-600 shadow-sm'
                  : isDarkUi
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              เย็น
            </button>
            <button
              type="button"
              onClick={() => setTimeOfDay(0.95)}
              className={`cursor-pointer whitespace-nowrap rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                timeOfDay >= 0.68
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : isDarkUi
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              กลางคืน
            </button>
          </div>
        </div>
      </aside>

      {/* Bottom-center Selected Building Info Card */}
      {selectedBuilding && (
        <section
          className="fixed bottom-5 left-1/2 z-20 w-[min(460px,calc(100vw-2rem))] -translate-x-1/2"
          aria-live="polite"
        >
          <div className={`rounded-2xl p-4 transition-colors duration-200 ${panelSurface}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: selectedBuilding.color }}
                    aria-hidden="true"
                  />
                  <span className={subtleText}>{selectedBuilding.zoneTh}</span>
                  <span className={subtleText} aria-hidden="true">
                    ·
                  </span>
                  <span className={subtleText}>{selectedBuilding.nameEn}</span>
                </div>
                <h2 className="font-display mt-0.5 text-lg font-semibold leading-snug">
                  {selectedBuilding.nameTh}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleResetView}
                title="กลับสู่มุมมองรวม"
                className={`shrink-0 cursor-pointer rounded-lg p-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  isDarkUi
                    ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className={`mt-2 text-sm leading-relaxed ${isDarkUi ? 'text-slate-200' : 'text-slate-600'}`}>
              {selectedBuilding.descriptionTh}
            </p>

            <div className={`mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs ${subtleText}`}>
              {selectedBuilding.highlightsTh.map((item, idx) => (
                <span key={item} className="flex items-center gap-2.5">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Subtle bottom-right camera usage hint (hidden when narrow) */}
      <div
        className={`pointer-events-none fixed bottom-4 right-4 z-10 hidden rounded-xl px-3 py-1.5 text-[11px] lg:block ${
          isDarkUi ? 'bg-slate-900/75 text-slate-300' : 'bg-white/80 text-slate-600'
        }`}
      >
        ลากเมาส์หมุน 360° · เลื่อนลูกกลิ้งเพื่อซูม · คลิกขวาเพื่อเลื่อนมุมมอง
      </div>
    </main>
  );
}
