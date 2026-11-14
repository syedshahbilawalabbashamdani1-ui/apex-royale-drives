import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import HeroVehicle from "./HeroVehicle";
import { MagneticLink } from "@/components/motion/Magnetic";

/*
  The entrance is CSS-only and scoped to no-preference motion. Server-rendered
  HTML is fully visible, so the hero cannot be stranded at opacity 0 by a
  hydration mismatch, blocked JavaScript or reduced-motion settings.
*/
const rise = (delay: number): CSSProperties => ({ animationDelay: `${delay}s` });

export default function Hero() {
  return (
    <section
      className="relative flex items-center overflow-hidden"
      aria-labelledby="hero-heading"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-5 sm:gap-8 lg:gap-10 items-center">
          {/* Copy */}
          <div className="max-w-xl">
            <p
              style={rise(0)}
              className="hero-rise text-xs uppercase tracking-[0.18em] text-muted mb-4"
            >
              Rent a car in Islamabad and Rawalpindi
            </p>

            <h1
              style={rise(0.08)}
              id="hero-heading"
              className="hero-rise text-5xl sm:text-6xl lg:text-7xl font-medium leading-[0.95] tracking-[-0.03em]"
            >
              Drive the car
              <br />
              you actually want
            </h1>

            <p
              style={rise(0.16)}
              className="hero-rise mt-5 text-lg text-muted leading-relaxed max-w-[46ch]"
            >
              Seven vehicles, all with a professional driver. Daily rates,
              confirmed on WhatsApp in minutes.
            </p>

            <div style={rise(0.24)} className="hero-rise mt-6 flex flex-wrap gap-3">
              <MagneticLink href="/booking" strength={0.2}>
                Book your vehicle
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </MagneticLink>
              <MagneticLink href="/fleet" variant="ghost" strength={0.2}>
                See the fleet
              </MagneticLink>
            </div>
          </div>

          {/* Audi hero image */}
          <div className="hero-image-enter relative aspect-[16/9] lg:aspect-[5/4]">
            <HeroVehicle className="absolute inset-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
