"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Building2, CalendarDays, ScanSearch, SlidersHorizontal } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;
const up = (delay: number) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease } });

const benefits = [
  { icon: ScanSearch, label: ["Attention", "to Detail"] },
  { icon: Building2, label: ["Residential", "& Commercial"] },
  { icon: SlidersHorizontal, label: ["Flexible Cleaning", "Solutions"] },
];

function safeSrc(src: string, fallback: string) {
  return src.startsWith("/") || src.startsWith("https://images.unsplash.com/") ? src : fallback;
}

export function Hero(props: {
  eyebrow: string; line1: string; line2: string; description: string;
  image: string; imageMobile: string; primaryCta: string; secondaryCta: string;
}) {
  const img = safeSrc(props.image, "/images/hero/hero-team.webp");
  const imgMobile = safeSrc(props.imageMobile, "/images/hero/hero-mobile.webp");
  return (
    <section className="relative isolate overflow-hidden bg-ivory" aria-labelledby="hero-title">
      {/* Desktop photograph: right side, fading into ivory on the left */}
      <motion.div className="absolute inset-y-0 right-0 -z-10 hidden w-[64%] lg:block" initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease }}>
        <Image src={img} alt="Sterling Grace cleaning professionals in branded green uniforms cleaning a bright modern home" fill priority sizes="64vw" className="object-cover object-[70%_center]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ivory via-ivory/40 via-25% to-transparent" />
      </motion.div>

      <div className="container-x relative grid lg:min-h-[640px] lg:grid-cols-[minmax(0,700px)_1fr] lg:items-center">
        <div className="relative z-10 pt-10 pb-10 sm:pt-14 lg:pt-6 lg:pb-28">
          <div className="text-center"><motion.p className="eyebrow" {...up(0.05)}>{props.eyebrow}</motion.p></div>
          <h1 id="hero-title" className="mt-5 text-center font-heading leading-[1.02] font-extrabold tracking-[-0.03em]">
            <motion.span className="block text-[clamp(2.3rem,5.2vw,4.4rem)] text-forest lg:whitespace-nowrap" {...up(0.15)}>{props.line1}</motion.span>
            <motion.span className="relative inline-block pb-3 text-[clamp(2.9rem,7.6vw,5.6rem)] text-emerald italic" {...up(0.35)}>
              {props.line2}
              <svg viewBox="0 0 360 24" className="absolute -bottom-1 left-[4%] h-4 w-[92%] text-emerald" aria-hidden preserveAspectRatio="none">
                <motion.path
                  d="M4 16 C 90 6, 220 2, 356 7"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.75, ease }}
                />
              </svg>
            </motion.span>
          </h1>
          <motion.p className="mx-auto mt-6 max-w-[560px] text-center text-[17px] leading-relaxed text-ink/85 sm:text-lg" {...up(0.5)}>
            {props.description}
          </motion.p>

          <ul className="mt-7 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-y-4">
            {benefits.map((b, i) => (
              <motion.li key={b.label[0]} className="flex flex-col items-center gap-2 border-line text-center not-last:border-r sm:flex-row sm:gap-2.5 sm:pr-5 sm:text-left sm:not-last:mr-5" {...up(0.6 + i * 0.08)}>
                <b.icon className="h-7 w-7 shrink-0 text-emerald" strokeWidth={1.6} aria-hidden />
                <span className="text-sm leading-tight text-ink">{b.label[0]}<br />{b.label[1]}</span>
              </motion.li>
            ))}
          </ul>

          <motion.div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center" {...up(0.85)}>
            <Link href="/booking" className="btn-primary group">
              <CalendarDays className="h-5 w-5" aria-hidden />
              {props.primaryCta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link href="/services" className="btn-outline group">
              {props.secondaryCta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Mobile / tablet photograph below the copy */}
      <div className="relative mx-5 mb-16 aspect-[4/3.6] overflow-hidden rounded-[22px] shadow-lift sm:mx-8 sm:aspect-[16/10] lg:hidden">
        <Image src={imgMobile} alt="Sterling Grace cleaning professional in a branded green uniform wiping a marble countertop" fill priority sizes="(max-width: 1024px) 92vw, 1px" className="object-cover object-top" />
      </div>

      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute bottom-[-1px] left-0 h-16 w-full sm:h-24" aria-hidden>
        <path d="M0 70 C 360 120, 720 40, 1060 70 C 1240 86, 1360 60, 1440 30 L1440 120 L0 120 Z" fill="#EAF3E8" />
        <path d="M900 120 C 1100 80, 1300 60, 1440 0 L1440 120 Z" fill="#087438" opacity="0.9" />
      </svg>
    </section>
  );
}
