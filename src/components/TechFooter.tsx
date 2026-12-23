interface TechFooterProps {
  onNavigate: (id: string) => void;
}

export function TechFooter({ onNavigate }: TechFooterProps) {
  return (
    <footer className="bg-[#08080A] border-t border-white/10 py-12 px-6 md:px-10">
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="font-display text-sm font-semibold text-white">
            Shehzad Auto Tuning Workshop
          </p>
          <p className="text-xs text-zinc-500">
            Technology Page · Injector &amp; Spark Plug Cleaning Machine · Automotive Diagnostic Scanner
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
          <button
            type="button"
            onClick={() => onNavigate('hero')}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigate('showcase')}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => onNavigate('comparison')}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Capabilities
          </button>
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Explorer
          </button>
          <span className="text-zinc-600">
            © {new Date().getFullYear()} Shehzad Auto Tuning
          </span>
        </nav>
      </div>
    </footer>
  );
}
