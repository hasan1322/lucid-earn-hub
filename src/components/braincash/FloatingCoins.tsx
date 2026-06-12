export function FloatingCoins() {
  const coins = Array.from({ length: 14 });
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {coins.map((_, i) => {
        const left = (i * 7.3 + 5) % 95;
        const delay = (i * 0.7) % 8;
        const dur = 10 + (i % 6) * 2;
        const size = 14 + (i % 4) * 6;
        const isGold = i % 2 === 0;
        return (
          <div
            key={i}
            className="absolute rounded-full font-display font-black flex items-center justify-center"
            style={{
              left: `${left}%`,
              bottom: 0,
              width: size,
              height: size,
              fontSize: size * 0.55,
              color: isGold ? "#5a3a0a" : "#0a4a3a",
              background: isGold
                ? "radial-gradient(circle at 30% 30%, #fff5b0, #f3c64a 55%, #8a5a10)"
                : "radial-gradient(circle at 30% 30%, #c6ffe6, #2dd498 55%, #0a6b48)",
              boxShadow: isGold
                ? "0 0 14px rgba(243,198,74,0.65), inset 0 -2px 0 rgba(0,0,0,0.25)"
                : "0 0 14px rgba(45,212,152,0.65), inset 0 -2px 0 rgba(0,0,0,0.25)",
              animation: `rise ${dur}s linear ${delay}s infinite`,
            }}
          >
            ₮
          </div>
        );
      })}
    </div>
  );
}
