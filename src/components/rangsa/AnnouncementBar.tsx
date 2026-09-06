const notes = ["Pre-orders now open", "Prepaid orders only", "COD not available"];

export function AnnouncementBar() {
  return (
    <div className="border-b border-gold/25 bg-maroon/[0.05]">
      <div className="container-page flex h-9 items-center justify-center gap-3 overflow-hidden">
        {notes.map((n, i) => (
          <span key={n} className="flex items-center gap-3 whitespace-nowrap">
            {i > 0 && <span className="text-gold/70">•</span>}
            <span className="text-[0.55rem] uppercase tracking-[0.22em] text-maroon/80 sm:text-[0.6rem] sm:tracking-[0.26em]">
              {n}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
