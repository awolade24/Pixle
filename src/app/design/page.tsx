import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Design System",
  description: "Pixzle Couture design tokens and component reference.",
  robots: { index: false, follow: false },
};

const tokens = [
  { name: "Noir", variable: "--noir", className: "bg-noir" },
  { name: "Gold", variable: "--gold", className: "bg-gold" },
  { name: "Old gold", variable: "--old-gold", className: "bg-old-gold" },
  { name: "Pearl", variable: "--pearl", className: "bg-pearl" },
  { name: "Charcoal", variable: "--charcoal", className: "bg-charcoal" },
  { name: "Stone", variable: "--stone", className: "bg-stone" },
  { name: "Taupe", variable: "--taupe", className: "bg-taupe" },
];

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="mb-8">
      <p className="text-[10px] uppercase tracking-[0.18em] text-charcoal">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-3xl tracking-[-0.035em] md:text-4xl">
        {title}
      </h2>
    </div>
  );
}

export default function DesignPage() {
  return (
    <>
      <section className="surface-noir bg-noir px-6 py-20 text-pearl md:px-10 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[10px] uppercase tracking-[0.2em] text-gold">
            Pixzle Couture / Design system
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-5xl leading-none tracking-[-0.04em] md:text-7xl">
            Quiet by design.
          </h1>
          <p className="mt-6 max-w-xl text-sm font-light leading-7 text-pearl/80 md:text-base">
            A considered visual language shaped by precise tailoring, generous
            space and enduring materials.
          </p>
        </div>
      </section>

      <section className="bg-pearl px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow="01 / Palette" title="Color, with restraint" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
            {tokens.map((token) => (
              <div className="border border-noir/15" key={token.name}>
                <div className={`h-24 ${token.className}`} />
                <div className="p-3">
                  <p className="text-xs font-medium">{token.name}</p>
                  <p className="mt-1 text-[10px] text-charcoal">{token.variable}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-pearl px-6 pb-16 md:px-10 md:pb-24">
        <div className="mx-auto max-w-[1440px] border-t border-noir/15 pt-12">
          <SectionHeading eyebrow="Brand / Artwork" title="Supplied logo variants" />
          <p className="mb-8 max-w-2xl text-sm font-light leading-7 text-charcoal">
            Original supplied artwork, used without shape or color alterations.
            Each mark is shown on its intended surface.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <LogoSpecimen
              background="bg-pearl"
              color="noir"
              kind="lockup"
              label="Lockup / Noir"
            />
            <LogoSpecimen
              background="bg-noir"
              color="pearl"
              kind="lockup"
              label="Lockup / Pearl"
            />
            <LogoSpecimen
              background="bg-noir"
              color="gold"
              kind="lockup"
              label="Lockup / Gold"
            />
            <LogoSpecimen
              background="bg-pearl"
              color="noir"
              kind="monogram"
              label="Monogram / Noir"
            />
            <LogoSpecimen
              background="bg-noir"
              color="pearl"
              kind="monogram"
              label="Monogram / Pearl"
            />
            <LogoSpecimen
              background="bg-noir"
              color="gold"
              kind="monogram"
              label="Monogram / Gold"
            />
          </div>
        </div>
      </section>

      <section className="bg-stone/40 px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-2 md:gap-20">
          <div>
            <SectionHeading eyebrow="02 / Typography" title="A clear hierarchy" />
            <p className="font-display text-6xl leading-none tracking-[-0.045em] md:text-7xl">
              Bodoni Moda
            </p>
            <p className="mt-8 text-xs uppercase tracking-[0.15em] text-charcoal">
              Display / 400–500
            </p>
          </div>
          <div className="self-end">
            <p className="text-2xl font-light">Jost</p>
            <p className="mt-8 max-w-md text-sm font-light leading-7 text-charcoal">
              Considered proportions and quiet details create a wardrobe with
              purpose. This is the supporting typeface for reading, navigation
              and the everyday details.
            </p>
            <p className="mt-8 text-xs uppercase tracking-[0.15em] text-charcoal">
              Body and UI / 300–500
            </p>
          </div>
        </div>
      </section>

      <section className="bg-pearl px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow="03 / Actions" title="Buttons & links" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="surface-noir flex min-h-52 flex-wrap items-center gap-4 bg-noir p-8 text-pearl">
              <button className="min-h-12 border border-gold bg-gold px-6 text-xs uppercase tracking-[0.15em] text-noir">
                Primary action
              </button>
              <button className="min-h-12 border border-gold px-6 text-xs uppercase tracking-[0.15em] text-gold">
                Secondary action
              </button>
              <a className="link-underline text-xs uppercase tracking-[0.15em] text-pearl" href="#inputs">
                Text link
              </a>
            </div>
            <div className="flex min-h-52 flex-wrap items-center gap-4 border border-noir/15 bg-pearl p-8">
              <button className="min-h-12 border border-noir bg-noir px-6 text-xs uppercase tracking-[0.15em] text-gold">
                Primary action
              </button>
              <button className="min-h-12 border border-noir px-6 text-xs uppercase tracking-[0.15em] text-noir">
                Secondary action
              </button>
              <a className="link-underline text-xs uppercase tracking-[0.15em] text-noir" href="#inputs">
                Text link
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="inputs" className="bg-stone/40 px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow="04 / Forms" title="Quiet utility" />
          <div className="grid max-w-3xl gap-6 md:grid-cols-2">
            <label className="text-xs uppercase tracking-[0.12em] text-noir">
              Email address
              <input
                className="mt-3 block h-12 w-full border border-noir/30 bg-pearl px-4 text-sm normal-case tracking-normal text-noir placeholder:text-charcoal"
                placeholder="name@example.com"
                type="email"
              />
            </label>
            <label className="text-xs uppercase tracking-[0.12em] text-noir">
              Size
              <select className="mt-3 block h-12 w-full border border-noir/30 bg-pearl px-4 text-sm normal-case tracking-normal text-noir">
                <option>Select a size</option>
                <option>Medium</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className="bg-pearl px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1440px]">
          <SectionHeading eyebrow="05 / Product" title="An assured essential" />
          <article className="max-w-sm">
            <div
              aria-label="Stone-toned placeholder for a portrait product photograph"
              className="relative aspect-[4/5] border border-noir/10 bg-stone"
              role="img"
            >
              <span className="absolute inset-0 flex items-center justify-center font-display text-2xl text-charcoal/70">
                Studio image
              </span>
              <span className="absolute left-4 top-4 text-[10px] uppercase tracking-[0.12em] text-noir">
                New season
              </span>
            </div>
            <div className="flex items-start justify-between gap-4 py-4">
              <div>
                <h3 className="font-display text-xl">The Atelier Blazer</h3>
                <p className="mt-1 text-xs text-charcoal">Charcoal / Wool twill</p>
              </div>
              <p className="font-display text-lg">₦485,000</p>
            </div>
          </article>
        </div>
      </section>

      <section className="surface-noir bg-noir px-6 py-20 text-pearl md:px-10 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[10px] uppercase tracking-[0.18em] text-gold">
            06 / Section treatment
          </p>
          <h2 className="mt-5 max-w-2xl font-display text-4xl leading-tight tracking-[-0.04em] md:text-6xl">
            Composure is found in the details.
          </h2>
          <div className="mt-8 h-px w-16 bg-gold" />
          <p className="mt-7 max-w-lg text-sm font-light leading-7 text-pearl/80">
            Noir, pearl, a measured gold line. Nothing more than the moment
            requires.
          </p>
        </div>
      </section>
    </>
  );
}

function LogoSpecimen({
  background,
  color,
  kind,
  label,
}: {
  background: string;
  color: "noir" | "pearl" | "gold";
  kind: "lockup" | "monogram";
  label: string;
}) {
  const assetKind = kind === "lockup" ? "logo-lockup" : "monogram";
  const width = kind === "lockup" ? 2443 : 2013;
  const height = kind === "lockup" ? 1439 : 1428;

  return (
    <div className={`flex min-h-48 flex-col justify-between p-6 ${background}`}>
      <div className="flex flex-1 items-center justify-center">
        <Image
          alt="Pixzle Couture"
          className={kind === "lockup" ? "h-[52px] w-auto" : "h-10 w-auto"}
          height={height}
          sizes={kind === "lockup" ? "100px" : "64px"}
          src={`/brand/logo/pixzle-${assetKind}-${color}.png`}
          width={width}
        />
      </div>
      <p
        className={`mt-6 border-t pt-3 text-[10px] uppercase tracking-[0.14em] ${
          background === "bg-noir"
            ? "border-gold text-pearl"
            : "border-noir/15 text-noir"
        }`}
      >
        {label}
      </p>
    </div>
  );
}
