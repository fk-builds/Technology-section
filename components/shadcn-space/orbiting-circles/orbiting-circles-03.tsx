"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const spotlightOrbitKeyframes = `@keyframes spotlight-orbit {
  0% {
    transform: rotate(var(--angle, 0deg)) translateY(var(--radius, 185px))
      rotate(calc(var(--angle, 0deg) * -1));
  }
  100% {
    transform: rotate(calc(var(--angle, 0deg) + 360deg))
      translateY(var(--radius, 185px))
      rotate(calc(var(--angle, 0deg) * -1 - 360deg));
  }
}`;

export type TestimonialItem = {
  id?: string;
  name: string;
  quote: string;
  source?: string;
  rating?: number;
  avatar?: string;
};

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    name: "Ahmad Khan",
    quote:
      "Excellent service! They diagnosed my car's issue accurately and provided the right solution. Highly recommended.",
    source: "Workshop customer",
    rating: 5,
    avatar: "/site/assets/reviews/webp/avatar-ahmad.webp",
  },
  {
    name: "Usman Ali",
    quote:
      "Very professional and friendly staff. Great computerized car diagnostics service. Will definitely visit again.",
    source: "Workshop customer",
    rating: 5,
    avatar: "/site/assets/reviews/webp/avatar-usman.webp",
  },
  {
    name: "Bilal Ahmad",
    quote:
      "Great experience! My car is running much better after injector cleaning. Good service and reasonable prices.",
    source: "Workshop customer",
    rating: 5,
    avatar: "/site/assets/reviews/webp/avatar-bilal.webp",
  },
  {
    name: "Hamza Shah",
    quote:
      "Highly satisfied with their work. They explain problems clearly and provide professional service.",
    source: "Workshop customer",
    rating: 5,
    avatar: "/site/assets/reviews/webp/avatar-hamza.webp",
  },
  {
    name: "Faisal Khan",
    quote:
      "One of the best places for computerized car diagnostics in Peshawar. Professional service and good customer care.",
    source: "Workshop customer",
    rating: 5,
    avatar: "/site/assets/reviews/webp/avatar-faisal.webp",
  },
  {
    name: "Zeeshan Ahmad",
    quote:
      "Excellent workshop! Got my throttle body and spark plugs cleaned. Very happy with the service.",
    source: "Workshop customer",
    rating: 5,
    avatar: "/site/assets/reviews/webp/avatar-zeeshan.webp",
  },
];

const RADIUS = 185;
const DURATION = 28;
const CYCLE_MS = 3800;

export default function OrbitingCirclesSpotlightDemo({
  testimonials = DEFAULT_TESTIMONIALS,
}: {
  testimonials?: TestimonialItem[];
}) {
  const items = testimonials.length ? testimonials : DEFAULT_TESTIMONIALS;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, CYCLE_MS);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  const activeItem = items[active % items.length];

  return (
    <div
      className="relative flex min-h-[460px] w-full items-center justify-center overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <style>{spotlightOrbitKeyframes}</style>

      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 size-full"
        aria-hidden="true"
      >
        <circle
          className="stroke-black/10 stroke-1 dark:stroke-white/10"
          cx="50%"
          cy="50%"
          r={RADIUS}
          fill="none"
        />
      </svg>

      {/* Center spotlight testimonial */}
      <div className="relative z-10 flex w-64 max-w-[78vw] flex-col items-center gap-2 text-center">
        {items.map((item, index) => (
          <div
            key={`${item.name}-${index}`}
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center gap-2 transition-all duration-700 ease-in-out",
              index === active
                ? "scale-100 opacity-100 delay-150"
                : "pointer-events-none scale-95 opacity-0",
            )}
          >
            <span className="flex size-14 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary/10 shadow-lg ring-4 ring-primary/15">
              {item.avatar ? (
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="size-full object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="text-sm font-bold text-primary">
                  {item.name.slice(0, 2).toUpperCase()}
                </span>
              )}
            </span>
            <div className="flex items-center gap-0.5 text-amber-500" aria-label={`${item.rating ?? 5} out of 5 stars`}>
              {Array.from({ length: Math.min(5, Math.max(1, item.rating ?? 5)) }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-current" />
              ))}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              &ldquo;{item.quote}&rdquo;
            </p>
            <p className="text-sm font-semibold text-foreground">{item.name}</p>
            <p className="text-[11px] text-muted-foreground">
              {item.source || "Workshop customer"}
            </p>
          </div>
        ))}

        {/* Invisible spacer keeps center height stable */}
        <div className="invisible flex flex-col items-center gap-2" aria-hidden="true">
          <span className="size-14 rounded-full" />
          <span className="h-3.5 w-20" />
          <p className="text-xs leading-relaxed">&ldquo;{activeItem.quote}&rdquo;</p>
          <p className="text-sm font-semibold">{activeItem.name}</p>
          <p className="text-[11px]">{activeItem.source || "Workshop customer"}</p>
        </div>
      </div>

      {/* Orbiting customer avatars */}
      {items.map((item, index) => {
        const angle = (360 / items.length) * index;
        const isActive = index === active;
        return (
          <div
            key={`${item.name}-orbit-${index}`}
            style={
              {
                "--angle": `${angle}deg`,
                "--radius": `${RADIUS}px`,
                position: "absolute",
                animation: `spotlight-orbit ${DURATION}s linear 0s infinite normal`,
                animationPlayState: paused ? "paused" : "running",
              } as CSSProperties
            }
          >
            <button
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View testimonial from ${item.name}`}
              className={cn(
                "flex size-12 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 bg-background transition-all duration-500",
                isActive
                  ? "scale-115 border-primary ring-4 ring-primary/20 shadow-lg"
                  : "border-border opacity-85 hover:scale-105 hover:opacity-100",
              )}
            >
              {item.avatar ? (
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="size-full object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="text-xs font-bold text-foreground">
                  {item.name.slice(0, 2).toUpperCase()}
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
