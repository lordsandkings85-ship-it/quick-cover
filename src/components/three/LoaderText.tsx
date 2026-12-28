export function LoaderText({ message, eyebrow }: { message: string; eyebrow?: string }) {
  return (
    <div className="text-center space-y-1.5">
      {eyebrow && (
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFBB00]">
          {eyebrow}
        </p>
      )}
      <p className="font-display text-sm sm:text-base font-bold text-white">{message}</p>
    </div>
  );
}
