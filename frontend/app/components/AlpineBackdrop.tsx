export default function AlpineBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Alpine sunrise still + looping video */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/fab71b48-e739-4ff3-b93a-232b2bb5b74f.jpg"
        alt=""
        className="absolute inset-0 z-0 h-full w-full object-cover object-center"
      />
      <video
        src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/d7dbb9fc-403e-411f-b640-58716b95355f.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 z-[1] hidden h-full w-full object-cover object-center motion-safe:block"
      />

      {/* Screen-blended valley bloom & sweeping light band + readability shade */}
      <div className="ridge-bloom animate-valley-bloom absolute inset-0 z-[2] mix-blend-screen" />
      <div className="ridge-sweep animate-valley-sweep absolute inset-0 z-[3] overflow-hidden mix-blend-screen" />
      <div className="absolute inset-0 z-[4] bg-[radial-gradient(ellipse_60%_65%_at_50%_50%,rgba(8,12,22,0.58)_0%,rgba(8,12,22,0.36)_60%,rgba(8,12,22,0.62)_100%)]" />

      {/* Architectural blueprint grid overlay */}
      <div className="absolute inset-0 z-[5]">
        <div className="absolute inset-y-0 left-4 w-px bg-white/25 md:left-7" />
        <div className="absolute inset-y-0 right-4 w-px bg-white/25 md:right-7" />
        <div className="absolute inset-y-0 left-28 hidden w-px bg-white/20 lg:block" />
        <div className="absolute inset-y-0 right-28 hidden w-px bg-white/20 lg:block" />
        <div className="absolute inset-x-0 top-20 h-px bg-white/25 md:top-24" />
        <div className="absolute inset-x-0 bottom-14 h-px bg-white/25 md:bottom-16" />

        {/* Diagonal hatched corner cells */}
        <div className="ridge-hatch absolute right-4 top-0 h-20 w-12 md:right-7 md:h-24 lg:w-[84px]" />
        <div className="ridge-hatch absolute bottom-0 left-4 h-14 w-12 md:left-7 md:h-16 lg:w-[84px]" />

        {/* Intersection handles */}
        <span className="absolute left-4 top-20 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 bg-white md:left-7 md:top-24" />
        <span className="absolute right-4 top-20 h-1.5 w-1.5 -translate-y-1/2 translate-x-1/2 bg-white md:right-7 md:top-24" />
        <span className="absolute bottom-14 left-4 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 bg-white md:bottom-16 md:left-7" />
        <span className="absolute bottom-14 right-4 h-1.5 w-1.5 translate-x-1/2 translate-y-1/2 bg-white md:bottom-16 md:right-7" />
      </div>
    </div>
  );
}
