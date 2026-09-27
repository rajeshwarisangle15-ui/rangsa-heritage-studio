const notes = [
  "Orders now open",
  "Bulk orders welcome",
  "COD available",
];

export function AnnouncementBar() {
  return (
    <div className="border-b border-gold/25 bg-maroon/[0.05]">
      <div className="container-page flex h-9 items-center justify-center">
        {/* compact on small screens, full line from sm up */}
        <p className="text-[0.55rem] uppercase tracking-[0.18em] text-maroon/80 sm:hidden">
          Orders open <span className="text-gold/80">•</span> Bulk orders welcome
        </p>
        <p className="hidden items-center gap-3 whitespace-nowrap sm:flex">
          {notes.map((n, i) => (
            <span key={n} className="flex items-center gap-3">
              {i > 0 && <span className="text-gold/70">•</span>}
              <span className="text-[0.6rem] uppercase tracking-[0.26em] text-maroon/80">{n}</span>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
