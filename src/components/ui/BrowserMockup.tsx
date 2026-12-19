import Icon from "./Icon";

interface Props {
  accent: string;
  /** screenshot to show in the window */
  image?: string;
  /** icon for the placeholder page when there is no screenshot */
  icon: string;
  /** text shown in the address bar */
  url: string;
  alt: string;
}

/** Minimal browser window for web projects. Shows a screenshot, or a stylized placeholder page. */
export default function BrowserMockup({ accent, image, icon, url, alt }: Props) {
  return (
    <div
      className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-white/15 bg-[#0d0d10] md:w-[22rem]"
      style={{ boxShadow: `0 30px 90px -30px ${accent}66` }}
    >
      {/* title bar */}
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 truncate rounded-md bg-white/5 px-3 py-1 text-center text-[11px] text-muted">{url}</span>
      </div>

      <div className="aspect-[4/3] bg-[#121218]">
        {image ? (
          <img src={image} alt={alt} className="h-full w-full object-cover object-top" loading="lazy" />
        ) : (
          <div
            className="flex h-full w-full gap-3 p-4"
            style={{ background: `radial-gradient(120% 90% at 50% 0%, ${accent}26, transparent 60%)` }}
          >
            {/* sidebar */}
            <div className="flex w-1/4 flex-col gap-2 rounded-lg border border-white/5 bg-white/[0.03] p-2">
              <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-md" style={{ background: `${accent}33` }}>
                <Icon svg={icon} className="h-4 w-4" style={{ color: accent }} />
              </div>
              {[0.9, 0.7, 0.8, 0.6].map((w, i) => (
                <div key={i} className="h-1.5 rounded-full bg-white/15" style={{ width: `${w * 100}%` }} />
              ))}
            </div>
            {/* content */}
            <div className="flex flex-1 flex-col gap-2">
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="rounded-lg border border-white/5 bg-white/[0.04] p-2">
                    <div className="mb-1.5 h-1.5 w-2/3 rounded-full bg-white/15" />
                    <div className="h-2.5 w-1/2 rounded-full" style={{ background: `${accent}aa` }} />
                  </div>
                ))}
              </div>
              <div className="flex-1 rounded-lg border border-white/5 bg-white/[0.03] p-2">
                {[0.95, 0.8, 0.9, 0.7, 0.85].map((w, i) => (
                  <div key={i} className="mb-2 h-1.5 rounded-full bg-white/10" style={{ width: `${w * 100}%` }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
