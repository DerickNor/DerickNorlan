import Icon from "./Icon";

interface Props {
  accent: string;
  /** screenshot to show on the screen */
  image?: string;
  /** icon for the placeholder screen when there is no screenshot */
  icon: string;
  /** app icon image, preferred over `icon` on the placeholder screen */
  appIcon?: string;
  alt: string;
}

/** Minimal iPhone-style frame. Shows a screenshot, or a stylized placeholder screen. */
export default function PhoneMockup({ accent, image, icon, appIcon, alt }: Props) {
  return (
    <div
      className="relative mx-auto aspect-[9/19.5] w-48 rounded-[2.4rem] border border-white/15 bg-[#0d0d10] p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] md:w-56"
      style={{ boxShadow: `0 30px 90px -30px ${accent}66` }}
    >
      {/* side buttons */}
      <span className="absolute -left-[3px] top-24 h-10 w-[3px] rounded-l bg-white/15" />
      <span className="absolute -right-[3px] top-28 h-14 w-[3px] rounded-r bg-white/15" />

      <div className="relative h-full w-full overflow-hidden rounded-[1.9rem] bg-[#121218]">
        {image ? (
          <img src={image} alt={alt} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div
            className="flex h-full w-full flex-col p-4 pt-12"
            style={{ background: `radial-gradient(120% 80% at 50% 0%, ${accent}33, transparent 60%)` }}
          >
            {appIcon ? (
              <img
                src={appIcon}
                alt=""
                className="mx-auto mb-6 h-16 w-16 rounded-2xl shadow-lg"
                style={{ boxShadow: `0 10px 30px -8px ${accent}88` }}
                loading="lazy"
              />
            ) : (
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                <Icon svg={icon} className="h-8 w-8" style={{ color: accent }} />
              </div>
            )}
            {/* skeleton UI */}
            <div className="mx-auto mb-6 h-2 w-24 rounded-full bg-white/20" />
            {[0.9, 0.7, 0.8].map((w, i) => (
              <div key={i} className="mb-3 rounded-xl border border-white/5 bg-white/[0.04] p-3">
                <div className="mb-2 h-1.5 rounded-full bg-white/20" style={{ width: `${w * 100}%` }} />
                <div className="h-1.5 w-1/2 rounded-full bg-white/10" />
              </div>
            ))}
            <div className="mt-auto h-9 rounded-xl" style={{ background: `${accent}cc` }} />
          </div>
        )}
        {/* dynamic island */}
        <span className="absolute left-1/2 top-2.5 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}
