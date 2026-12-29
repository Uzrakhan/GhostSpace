"use client";

import { useEffect } from "react";

export default function CursorGlow() {
  useEffect(() => {
    const glow = document.createElement("div");
    glow.style.position = "fixed";
    glow.style.width = "300px";
    glow.style.height = "300px";
    glow.style.borderRadius = "50%";
    glow.style.pointerEvents = "none";
    glow.style.background =
      "radial-gradient(circle, rgba(255,255,255,0.06), transparent 70%)";
    glow.style.filter = "blur(60px)";
    glow.style.zIndex = "0";
    glow.style.top = "-300px";
    glow.style.left = "-300px";

    document.body.appendChild(glow);

    const handleMove = (e: MouseEvent) => {
      glow.style.left = `${e.clientX - 150}px`;
      glow.style.top = `${e.clientY - 150}px`;
    };

    window.addEventListener("mousemove", handleMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMove);
      glow.remove();
    };
  }, []);

  return null;
}
