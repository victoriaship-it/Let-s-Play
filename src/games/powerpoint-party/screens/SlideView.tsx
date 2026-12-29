import type { Slide } from "../slides";

/** Sized by width and height, so slides also fit a phone held sideways. */
const BIG = "text-[clamp(1.875rem,min(6.5*var(--slide-w),10*var(--slide-h)),6rem)] leading-tight font-black text-balance break-words";
const MEDIUM = "text-[clamp(1.375rem,min(5*var(--slide-w),7*var(--slide-h)),3.75rem)] leading-tight font-black text-balance";
const SMALL = "text-[clamp(1.0625rem,min(2.4*var(--slide-w),4.5*var(--slide-h)),2.25rem)] font-bold text-balance";

/** Every slice is also labelled with its number, so colour is not the only sign. */
const SHADES = ["#6a4fcf", "#ff9470", "#ffcb52", "#58cdcb"];

/** Draws one surprise slide. Everything is text and simple shapes made here. */
export function SlideView({ slide }: { slide: Slide }) {
  switch (slide.type) {
    case "dramatic-title":
      return (
        <Frame>
          <h2 className={BIG}>{slide.title}</h2>
          <p className={SMALL}>{slide.body}</p>
        </Frame>
      );
    case "closing-demand":
      return (
        <Frame>
          <p className={`${SMALL} rounded-full border-2 border-current px-6 py-1`}>
            In conclusion
          </p>
          <h2 className={BIG}>{slide.title}</h2>
          <p className={SMALL}>{slide.body}</p>
        </Frame>
      );
    case "made-up-statistic":
      return (
        <Frame>
          <p className="font-black text-plum text-[clamp(3rem,min(13*var(--slide-w),28*var(--slide-h)),12rem)] leading-none">{slide.figure}</p>
          <h2 className={MEDIUM}>{slide.title}</h2>
          <p className={SMALL}>{slide.source}</p>
        </Frame>
      );
    case "expert-advice":
      return (
        <Frame>
          <blockquote className={MEDIUM}>&ldquo;{slide.title}&rdquo;</blockquote>
          <p className={SMALL}>{slide.expert}</p>
        </Frame>
      );
    case "unexpected-object":
      return (
        <Frame>
          <p aria-hidden className="text-[min(40*var(--slide-w),34*var(--slide-h),20rem)] leading-none">
            {slide.object}
          </p>
          <h2 className={MEDIUM}>{slide.title}</h2>
        </Frame>
      );
    case "before-and-after":
      return (
        <Frame>
          <h2 className={MEDIUM}>{slide.title}</h2>
          <dl className="grid w-full gap-4 sm:grid-cols-2">
            {[
              [slide.labels?.[0] ?? "Before", slide.before],
              [slide.labels?.[1] ?? "After", slide.after],
            ].map(([label, text]) => (
              <div key={label} className="rounded-2xl bg-surface p-[calc(3*var(--slide-min))]">
                <dt className={SMALL}>{label}</dt>
                <dd className={MEDIUM}>{text}</dd>
              </div>
            ))}
          </dl>
        </Frame>
      );
    case "suspicious-diagram":
      return (
        <Frame>
          <h2 className={MEDIUM}>{slide.title}</h2>
          <ol className="flex w-full flex-col items-center gap-2 sm:flex-row sm:justify-center">
            {slide.steps.map((step, index) => (
              <li key={index} className="flex min-w-0 flex-col items-center gap-2 sm:flex-row">
                {index > 0 && (
                  <span aria-hidden className={`${MEDIUM} rotate-90 leading-none sm:rotate-0`}>
                    →
                  </span>
                )}
                <span
                  className={`${SMALL} rounded-2xl bg-surface px-[calc(3*var(--slide-min))] py-[calc(2*var(--slide-min))]`}
                >
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </Frame>
      );
    case "timeline":
      return (
        <Frame>
          <h2 className={MEDIUM}>{slide.title}</h2>
          <ol className="grid gap-[calc(2*var(--slide-min))] border-l-8 border-primary pl-[calc(4*var(--slide-min))] text-left">
            {slide.events.map(([when, what]) => (
              <li key={when} className={SMALL}>
                <span className="mr-3 rounded-xl bg-primary px-3 py-1 text-white">{when}</span>
                {what}
              </li>
            ))}
          </ol>
        </Frame>
      );
    case "fake-chart":
      return (
        <Frame>
          <h2 className={MEDIUM}>{slide.title}</h2>
          {slide.chart === "bar" ? <Bars data={slide.data} /> : <Pie data={slide.data} />}
        </Frame>
      );
  }
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[90rem] flex-col items-center justify-center gap-[calc(3*var(--slide-min))] text-center">
      {children}
    </div>
  );
}

function Bars({ data }: { data: readonly [string, number][] }) {
  return (
    <ul className="grid w-full max-w-5xl gap-[calc(2*var(--slide-min))]">
      {data.map(([label, value], index) => (
        <li key={label} className="grid items-center gap-x-4 text-left sm:grid-cols-[30%_1fr]">
          <span className={SMALL}>{label}</span>
          <span className="flex items-center gap-3">
            <span
              className="h-[clamp(1.5rem,5*var(--slide-min),3.5rem)] min-w-1 rounded-lg"
              style={{ width: `${value * 0.8}%`, background: SHADES[index] }}
            />
            <span className={SMALL}>{value}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Pie({ data }: { data: readonly [string, number][] }) {
  const slices = data.map(([, value], index) => {
    const start = data.slice(0, index).reduce((sum, [, v]) => sum + v, 0);
    return `${SHADES[index]} ${start}% ${start + value}%`;
  });
  return (
    <div className="flex flex-col items-center gap-[calc(4*var(--slide-min))] sm:flex-row">
      <div
        aria-hidden
        className="size-[clamp(9rem,36*var(--slide-min),26rem)] rounded-full "
        style={{ background: `conic-gradient(${slices.join(", ")})` }}
      />
      <ul className="grid gap-2 text-left">
        {data.map(([label, value], index) => (
          <li key={label} className={`${SMALL} flex items-center gap-3`}>
            <span
              aria-hidden
              className="size-6 shrink-0 rounded-2xl "
              style={{ background: SHADES[index] }}
            />
            {value}% {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
