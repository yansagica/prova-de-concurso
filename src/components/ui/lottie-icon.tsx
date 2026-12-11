"use client";

import { useEffect, useRef } from "react";

interface LottieIconProps {
  animationData: Record<string, unknown>;
  className?: string;
  loop?: boolean;
  autoplay?: boolean;
  ariaLabel?: string;
}

/**
 * Wrapper leve para animações Lottie (via lottie-web), com deep clone para
 * evitar mutação em React StrictMode e limpeza do container antes de montar.
 */
export function LottieIcon({
  animationData,
  className = "h-8 w-8",
  loop = true,
  autoplay = true,
  ariaLabel,
}: LottieIconProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    let instance: { destroy: () => void } | null = null;

    async function load() {
      if (!containerRef.current) return;
      const mod = await import("lottie-web");
      const lottie =
        mod.default && typeof mod.default.loadAnimation === "function"
          ? mod.default
          : (mod as unknown as typeof mod.default);
      if (!active || !containerRef.current || typeof lottie?.loadAnimation !== "function") {
        return;
      }

      containerRef.current.innerHTML = "";
      const clonedData =
        typeof structuredClone === "function"
          ? structuredClone(animationData)
          : JSON.parse(JSON.stringify(animationData));

      instance = lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop,
        autoplay,
        animationData: clonedData,
      });
    }

    load();

    return () => {
      active = false;
      if (instance) {
        instance.destroy();
      }
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [animationData, loop, autoplay]);

  return (
    <div
      ref={containerRef}
      className={className}
      aria-hidden={!ariaLabel}
      aria-label={ariaLabel}
    />
  );
}
