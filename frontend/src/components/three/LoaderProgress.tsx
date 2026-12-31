export function LoaderProgress({ progress }: { progress?: number | null }) {
  const hasRealProgress = typeof progress === 'number' && Number.isFinite(progress);
  const clamped = hasRealProgress ? Math.max(0, Math.min(100, progress)) : 0;

  return (
    <div
      className="w-48 sm:w-56 h-1.5 rounded-full bg-white/15 overflow-hidden"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={hasRealProgress ? Math.round(clamped) : undefined}
    >
      {hasRealProgress ? (
        <div
          className="h-full rounded-full bg-[#da6119] transition-[width] duration-300"
          style={{ width: `${clamped}%` }}
        />
      ) : (
        <div className="h-full w-1/3 rounded-full bg-[#da6119] animate-[qcSlide_1.2s_ease-in-out_infinite]" />
      )}
    </div>
  );
}
