const BackgroundGlow = () => (
  <div aria-hidden className="pointer-events-none">
    <div className="fixed inset-0 -z-20 bg-sd-dark" />
    <div className="fixed inset-0 -z-10 opacity-60">
      <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-sd-secondary/30 blur-3xl" />
      <div className="absolute bottom-0 left-0 h-[28rem] w-[28rem] rounded-full bg-sd-primary/20 blur-3xl" />
      <div className="absolute bottom-20 right-0 h-[24rem] w-[24rem] rounded-full bg-emerald-400/10 blur-[120px]" />
    </div>
  </div>
);

export default BackgroundGlow;

