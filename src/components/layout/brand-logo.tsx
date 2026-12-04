import Image from "next/image";

type LogoKind = "lockup" | "monogram";
type LogoColor = "noir" | "pearl" | "gold";

type BrandLogoProps = {
  color: LogoColor;
  kind: LogoKind;
  className?: string;
  priority?: boolean;
};

const logoSources: Record<LogoKind, Record<LogoColor, string>> = {
  lockup: {
    noir: "/brand/logo/pixzle-logo-lockup-noir.png",
    pearl: "/brand/logo/pixzle-logo-lockup-pearl.png",
    gold: "/brand/logo/pixzle-logo-lockup-gold.png",
  },
  monogram: {
    noir: "/brand/logo/pixzle-monogram-noir.png",
    pearl: "/brand/logo/pixzle-monogram-pearl.png",
    gold: "/brand/logo/pixzle-monogram-gold.png",
  },
};

const dimensions: Record<LogoKind, { width: number; height: number }> = {
  lockup: { width: 2443, height: 1439 },
  monogram: { width: 2013, height: 1428 },
};

export function BrandLogo({ color, kind, className, priority = false }: BrandLogoProps) {
  const { width, height } = dimensions[kind];

  return (
    <Image
      alt="Pixzle Couture"
      className={className}
      height={height}
      sizes={kind === "lockup" ? "100px" : "64px"}
      priority={priority}
      src={logoSources[kind][color]}
      width={width}
    />
  );
}
