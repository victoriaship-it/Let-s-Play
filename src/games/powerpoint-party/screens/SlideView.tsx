import type { Slide } from "../slides";

/** Sized by width and height, so slides also fit a phone held sideways. */
const BIG = "text-[clamp(1.875rem,min(6.5vw,10vh),6rem)] leading-tight font-black text-balance break-words";
const MEDIUM = "text-[clamp(1.375rem,min(5vw,7vh),3.75rem)] leading-tight font-black text-balance";
const SMALL = "text-[clamp(1.0625rem,min(2.4vw,4.5vh),2.25rem)] font-bold text-balance";

/** Every slice is also labelled with its number, so colour is not the only sign. */
const SHADES = ["#1d1a16", "#ffc94d", "#ff9a76", "#8ecbff"];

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
          <p className="text-[clamp(3.5rem,min(15vw,28vh),13rem)] leading-none font-black">{slide.figure}</p>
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
          <p aria-hidden className="text-[min(40vw,34vh,20rem)] leading-none">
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
              ["Before", slide.before],
              ["After", slide.after],
            ].map(([label, text]) => (
              <div key={label} className="rounded-3xl border-4 border-ink bg-surface p-[3vmin]">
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
                  className={`${SMALL} rounded-3xl border-4 border-ink bg-surface px-[3vmin] py-[2vmin]`}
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
          <ol className="grid gap-[2vmin] border-l-8 border-ink pl-[4vmin] text-left">
            {slide.events.map(([when, what]) => (
              <li key={when} className={SMALL}>
                <span className="mr-3 rounded-xl bg-ink px-3 py-1 text-paper">{when}</span>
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
    <div className="mx-auto flex w-full max-w-[90rem] flex-col items-center justify-center gap-[3vmin] text-center">
      {children}
    </div>
  );
}

function Bars({ data }: { data: readonly [string, number][] }) {
  return (
    <ul className="grid w-full max-w-5xl gap-[2vmin]">
      {data.map(([label, value]) => (
        <li key={label} className="grid items-center gap-x-4 text-left sm:grid-cols-[30%_1fr]">
          <span className={SMALL}>{label}</span>
          <span className="flex items-center gap-3">
            <span
              className="h-[clamp(1.5rem,5vmin,3.5rem)] min-w-1 rounded-r-xl border-2 border-ink bg-ink"
              style={{ width: `${value * 0.8}%` }}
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
    <div className="flex flex-col items-center gap-[4vmin] sm:flex-row">
      <div
        aria-hidden
        className="size-[clamp(9rem,36vmin,26rem)] rounded-full border-4 border-ink"
        style={{ background: `conic-gradient(${slices.join(", ")})` }}
      />
      <ul className="grid gap-2 text-left">
        {data.map(([label, value], index) => (
          <li key={label} className={`${SMALL} flex items-center gap-3`}>
            <span
              aria-hidden
              className="size-6 shrink-0 rounded-md border-2 border-ink"
              style={{ background: SHADES[index] }}
            />
            {value}% {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
