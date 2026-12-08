import Image from "next/image";
import type { ReactNode } from "react";

import { assets } from "@/lib/assets";

export function AuthShell({ eyebrow, title, children, image = assets.lantern }: { eyebrow: string; title: ReactNode; children: ReactNode; image?: string }) {
  return (
    <div className="grid min-h-[100svh] lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden lg:block">
        <Image src={image} alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-ink/20 to-ink" />
      </div>
      <div className="flex items-center px-5 pb-20 pt-28 sm:px-10 lg:px-16">
        <div className="w-full max-w-lg">
          <p className="eyebrow mb-4">{eyebrow}</p>
          <h1 className="display mb-10 text-[clamp(2.6rem,5vw,4.2rem)] text-paper">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}
