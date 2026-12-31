import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Person, type Arm, type Mood, type Who } from "@/components/art/Person";
import { Danfo, Microphone } from "@/components/art/props";
import type { Slide, SlideContent } from "../slides";

/*
 * Every kind of slide is its own little stage set: a theatre, a museum, a detective's board. A slide
 * fills whatever box it is given. All sizes are in --u, about one hundredth of its width, so the same
 * slide works on a TV, on a phone held upright and in the small demos on the start page.
 */
const u = (n: number, least?: number) =>
  least ? `max(${least}rem, calc(${n} * var(--u)))` : `calc(${n} * var(--u))`;
const type = (n: number, least = 0.8): CSSProperties => ({ fontSize: u(n, least) });
/** Long lines are set smaller, so they do not push the picture away. */
const headline = (text: string, n: number) =>
  type(text.length > 40 ? n * 0.76 : text.length > 26 ? n * 0.88 : n, 1.05);
/** The joke lands after the set-up. */
const later = (seconds: number): CSSProperties => ({ animationDelay: `${seconds}s` });

const CAST: readonly Who[] = ["bayo", "tolu", "auntie", "sola", "chidinma"];
/** The same slide always has the same person. */
const castFor = (id: string, shift = 0) =>
  CAST[([...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) + shift) % CAST.length]!;

type Of<T extends SlideContent["type"]> = Extract<Slide, { type: T }>;

/** `cover` replaces the presenter on an opening slide. */
export function SlideView({ slide, cover }: { slide: Slide; cover?: ReactNode }) {
  return (
    <div key={slide.id} className="slide @container-size size-full overflow-hidden text-ink">
      {draw(slide, cover)}
    </div>
  );
}

function draw(slide: Slide, cover?: ReactNode) {
  switch (slide.type) {
    case "dramatic-title":
      return <Theatre slide={slide} cover={cover} />;
    case "closing-demand":
      return <Protest slide={slide} />;
    case "breaking-news":
      return <News slide={slide} />;
    case "photo":
      return <Snapshot slide={slide} />;
    case "chat":
      return <Chat slide={slide} />;
    case "review":
      return <Review slide={slide} />;
    case "agreement":
      return <Agreement slide={slide} />;
    case "made-up-statistic":
      return <Statistic slide={slide} />;
    case "expert-advice":
      return <Expert slide={slide} />;
    case "unexpected-object":
      return <Museum slide={slide} />;
    case "before-and-after":
      return <TwoHalves slide={slide} />;
    case "suspicious-diagram":
      return <Board slide={slide} />;
    case "timeline":
      return <Road slide={slide} />;
    case "fake-chart":
      return slide.chart === "bar" ? <Bars slide={slide} /> : <Pie slide={slide} />;
  }
}

function Bust({
  who,
  mood,
  left,
  right,
  look = [-4, 0],
  className = "",
  children,
}: {
  who: Who;
  mood: Mood;
  left?: Arm;
  right?: Arm;
  look?: readonly [number, number];
  className?: string;
  children?: ReactNode;
}) {
  return (
    <svg
      viewBox="-26 -46 260 262"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden
      className={`block size-full ${className}`}
    >
      <Person who={who} mood={mood} look={look} left={left} right={right} />
      {children}
    </svg>
  );
}

/** Words on one side and somebody on the other. On a tall screen they go under each other. */
function Split({
  ground,
  art,
  back,
  children,
}: {
  ground: string;
  art: ReactNode;
  back?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`relative flex size-full flex-col overflow-hidden wide:flex-row ${ground}`}>
      {back}
      <div
        className="relative flex min-h-0 min-w-0 flex-1 flex-col justify-center"
        style={{ padding: `${u(4)} ${u(5)}`, gap: u(2.4) }}
      >
        {children}
      </div>
      <div className="slide-rise relative h-[40%] shrink-0 self-center wide:h-[86%] wide:w-[36%] wide:self-end">
        {art}
      </div>
    </div>
  );
}

function Theatre({ slide, cover }: { slide: Of<"dramatic-title">; cover?: ReactNode }) {
  return (
    <Split
      ground="bg-[#1d1a38] text-white"
      back={
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-0 size-full"
        >
          <path className="wide:hidden" d="M42 0h16l34 100H8Z" fill="#2f2a58" />
          <path className="hidden wide:block" d="M66 0h12l24 100H56Z" fill="#2f2a58" />
          <path
            d="M0 0h100v5q-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0-5 7-10 0Z"
            fill="#ff9470"
          />
        </svg>
      }
      art={
        cover ? (
          <div className="grid size-full place-items-center">
            <div
              className="w-[94%] max-w-[calc(40*var(--u))] rotate-2 rounded-2xl bg-accent"
              style={{ padding: u(2) }}
            >
              {cover}
            </div>
          </div>
        ) : (
          <Bust who={castFor(slide.id)} mood="shout" right={[214, 214, 168, 158]}>
            <Microphone x={170} y={126} />
          </Bust>
        )
      }
    >
      <h2
        className="slide-pop leading-[1.02] text-balance break-words"
        style={{ ...headline(slide.title, 8.4), paddingTop: u(3) }}
      >
        {slide.title}
      </h2>
      <p
        className="slide-pop w-fit rounded-full bg-coral font-bold text-ink"
        style={{ ...type(2.9), ...later(1.1), padding: `${u(1)} ${u(2.6)}` }}
      >
        {slide.body}
      </p>
    </Split>
  );
}

function Protest({ slide }: { slide: Of<"closing-demand"> }) {
  const who = castFor(slide.id, 1);
  return (
    <Split
      ground="bg-coral"
      back={
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-0 size-full"
        >
          <path
            d="M70 70 0 20V0h14ZM70 70 34 0h20ZM70 70 74 0h22ZM70 70 100 24v26ZM70 70 0 48v28ZM70 70 0 100h30ZM70 70 48 100h26ZM70 70 100 76v24H92Z"
            fill="#ffa386"
          />
        </svg>
      }
      art={
        <Bust who={who} mood="shout" left={[-4, 176, 10, 96]} right={[208, 176, 200, 96]}>
          <path d="M-18-24 42 0v46l-60 22Z" fill="#fff" transform="translate(-6 60) rotate(8)" />
          <path d="M36 2h16v42H36Z" fill="#2c2a4a" transform="translate(-6 60) rotate(8)" />
        </Bust>
      }
    >
      <div
        className="slide-pop w-fit max-w-full -rotate-2 bg-white"
        style={{ padding: `${u(3)} ${u(3.6)}`, borderRadius: u(1.4) }}
      >
        <h2 className="leading-[1.04] text-balance break-words" style={headline(slide.title, 7.4)}>
          {slide.title}
        </h2>
      </div>
      <p className="slide-pop font-bold text-balance" style={{ ...type(3.3), ...later(1) }}>
        {slide.body}
      </p>
    </Split>
  );
}

function Statistic({ slide }: { slide: Of<"made-up-statistic"> }) {
  return (
    <Split
      ground="bg-aqua"
      art={
        <Bust
          who={castFor(slide.id, 2)}
          mood="smug"
          left={[-12, 186, -8, 120]}
          right={[186, 236, 108, 240]}
        />
      }
    >
      <div className="relative w-fit max-w-full" style={{ padding: `${u(2.4)} ${u(5)}` }}>
        <svg
          viewBox="0 0 200 100"
          preserveAspectRatio="none"
          aria-hidden
          className="slide-pop absolute inset-0 size-full"
        >
          <path
            d="M100 0l14 14 20-11 6 16 24-8-2 17 26-1-11 14 23 6-18 10 18 11-23 5 11 14-26-1 2 13-24-7-6 15-20-10-14 13-14-13-20 10-6-15-24 7 2-13-26 1 11-14-23-5 18-11L0 47l23-6-11-14 26 1-2-17 24 8 6-16 20 11Z"
            fill="#fff"
          />
        </svg>
        <p
          className="slide-pop relative font-display leading-none font-black whitespace-nowrap text-plum"
          style={{
            ...type(
              slide.figure.length > 9
                ? 7.4
                : slide.figure.length > 7
                  ? 8.4
                  : slide.figure.length > 5
                    ? 10.5
                    : 14,
              1.6,
            ),
            padding: u(2.4),
            ...later(0.15),
          }}
        >
          {slide.figure}
        </p>
      </div>
      <h2 className="leading-[1.06] text-balance" style={headline(slide.title, 5.6)}>
        {slide.title}
      </h2>
      <p className="slide-pop font-bold" style={{ ...type(2.5), ...later(1.1) }}>
        {slide.source}
      </p>
    </Split>
  );
}

function Expert({ slide }: { slide: Of<"expert-advice"> }) {
  return (
    <Split
      ground="bg-lilac"
      art={
        <Bust
          who={castFor(slide.id, 3)}
          mood="smug"
          look={[-5, 0]}
          left={[14, 226, 78, 146]}
          right={[186, 236, 96, 244]}
        />
      }
    >
      <blockquote
        className="slide-pop relative bg-white font-display leading-[1.1] text-balance"
        style={{ ...headline(slide.title, 5.8), padding: `${u(3.6)} ${u(4)}`, borderRadius: u(4) }}
      >
        &ldquo;{slide.title}&rdquo;
        <svg
          viewBox="0 0 40 30"
          aria-hidden
          className="absolute top-[calc(100%-1px)] right-[16%] wide:top-[52%] wide:right-auto wide:left-[calc(100%-1px)] wide:-rotate-90 wide:origin-top-left wide:translate-y-full"
          style={{ width: u(5) }}
        >
          <path d="M0 0h40L32 30Z" fill="#fff" />
        </svg>
      </blockquote>
      <p
        className="slide-pop w-fit bg-ink font-bold text-balance text-white"
        style={{ ...type(2.5), ...later(1), padding: `${u(1)} ${u(2.2)}`, borderRadius: u(1) }}
      >
        {slide.expert}
      </p>
    </Split>
  );
}

function Museum({ slide }: { slide: Of<"unexpected-object"> }) {
  return (
    <div className="relative flex size-full flex-col items-center overflow-hidden bg-plum">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-0 size-full"
      >
        <path d="M44 0h12l24 100H20Z" fill="#7d64da" />
        <path d="M0 84h100v16H0Z" fill="#5540b0" />
      </svg>
      <p
        aria-hidden
        className="slide-drop relative mt-auto leading-[1.1]"
        style={{ fontSize: "min(46cqh, 60cqw)" }}
      >
        {slide.object}
      </p>
      <div
        className="relative -mt-[1cqh] bg-white text-center"
        style={{
          padding: `${u(2.4)} ${u(5)} ${u(3.4)}`,
          minWidth: "min(74cqw, 60cqh)",
          maxWidth: "92cqw",
          borderRadius: `${u(1)} ${u(1)} 0 0`,
        }}
      >
        <h2
          className="slide-pop leading-[1.08] text-balance"
          style={{ ...headline(slide.title, 5.6), ...later(0.8) }}
        >
          {slide.title}
        </h2>
      </div>
    </div>
  );
}

function TwoHalves({ slide }: { slide: Of<"before-and-after"> }) {
  const who = castFor(slide.id);
  const halves = [
    { label: slide.labels?.[0] ?? "Before", text: slide.before, mood: "smile", ground: "bg-aqua" },
    { label: slide.labels?.[1] ?? "After", text: slide.after, mood: "worried", ground: "bg-coral" },
  ] as const;
  return (
    <div className="flex size-full flex-col bg-ink">
      <h2
        className="leading-[1.1] text-balance text-white"
        style={{ ...headline(slide.title, 4.6), padding: `${u(2.4)} ${u(4)}` }}
      >
        {slide.title}
      </h2>
      <dl className="flex min-h-0 flex-1 flex-col wide:flex-row">
        {halves.map(({ label, text, mood, ground }, index) => (
          <div
            key={label}
            className={`flex min-h-0 min-w-0 flex-1 overflow-hidden wide:flex-col ${ground} ${index ? "slide-pop" : ""}`}
            style={index ? later(1) : undefined}
          >
            <div
              className="flex min-w-0 flex-1 flex-col justify-center wide:flex-none"
              style={{ padding: `${u(2.4)} ${u(4)}`, gap: u(1) }}
            >
              <dt
                className="w-fit rounded-full bg-white font-bold"
                style={{ ...type(2.3, 0.75), padding: `${u(0.5)} ${u(1.8)}` }}
              >
                {label}
              </dt>
              <dd
                className="font-display leading-[1.1] text-balance break-words"
                style={headline(text, 5)}
              >
                {text}
              </dd>
            </div>
            <div className="w-[44%] shrink-0 self-end wide:min-h-0 wide:w-full wide:flex-1 h-[88%]">
              <Bust
                who={who}
                mood={mood}
                look={index ? [0, -4] : [3, 0]}
                left={index ? [4, 220, 52, 128] : undefined}
                right={index ? [196, 220, 148, 128] : undefined}
              />
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Cards pinned to a board and joined with string, like a detective who has stopped sleeping. */
function Board({ slide }: { slide: Of<"suspicious-diagram"> }) {
  const count = slide.steps.length;
  const along = slide.steps.map((_, index) => ((index + 0.5) / count) * 100);
  const across = (index: number) => (index % 2 ? 70 : 32);
  const string = (tall: boolean) =>
    along
      .map((at, index) => (tall ? `${across(index)},${at}` : `${at},${across(index)}`))
      .join(" ");
  return (
    <div className="flex size-full flex-col bg-[#4f518c]" style={{ padding: `${u(3)} ${u(4)}` }}>
      <h2 className="leading-[1.1] text-balance text-white" style={headline(slide.title, 5.4)}>
        {slide.title}
      </h2>
      <div className="relative min-h-0 flex-1">
        {[true, false].map((tall) => (
          <svg
            key={String(tall)}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
            className={`absolute inset-0 size-full ${tall ? "wide:hidden" : "hidden wide:block"}`}
          >
            <polyline
              points={string(tall)}
              fill="none"
              stroke="#ff9470"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ))}
        <ol>
          {slide.steps.map((step, index) => (
            <li
              key={index}
              className="absolute top-(--along) left-(--across) w-[58%] -translate-1/2 wide:top-(--across) wide:left-(--along) wide:w-[calc(92%/var(--count))]"
              style={
                {
                  "--along": `${along[index]}%`,
                  "--across": `${across(index)}%`,
                  "--count": count,
                } as CSSProperties
              }
            >
              <div
                className={`slide-pop relative text-center font-bold ${index === count - 1 ? "bg-coral" : "bg-white"} ${index % 2 ? "rotate-2" : "-rotate-3"}`}
                style={{
                  ...type(step.split(" ").some((word) => word.length > 7) ? 3 : 3.8),
                  ...later(0.2 + index * 0.45),
                  padding: `${u(3.4)} ${u(1.4)} ${u(2.8)}`,
                  borderRadius: u(0.8),
                }}
              >
                <span
                  aria-hidden
                  className="absolute left-1/2 -translate-1/2 rounded-full bg-sun"
                  style={{ width: u(2), height: u(2), top: u(0.6) }}
                />
                {step}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Road({ slide }: { slide: Of<"timeline"> }) {
  return (
    <div className="relative flex size-full flex-col overflow-hidden bg-[#c9f0ee]">
      <h2
        className="leading-[1.1] text-balance"
        style={{ ...headline(slide.title, 5.6), padding: `${u(3)} ${u(4)} ${u(1)}` }}
      >
        {slide.title}
      </h2>
      {/* The road runs down the side of a tall slide, and along the bottom of a wide one. */}
      <div
        aria-hidden
        className="absolute bottom-0 left-[5%] h-[78%] w-[9%] bg-ink wide:inset-x-0 wide:h-[19%] wide:w-full"
      >
        <span className="absolute inset-y-0 left-1/2 border-l-4 border-dashed border-white wide:inset-x-0 wide:inset-y-auto wide:top-1/2 wide:border-t-4 wide:border-l-0" />
      </div>
      <ol
        className="relative flex min-h-0 flex-1 flex-col justify-evenly pl-[18%] wide:mb-[16cqh] wide:flex-row wide:items-end wide:pl-0"
        style={{ gap: u(1.6), paddingInlineEnd: u(3) }}
      >
        {slide.events.map(([when, what], index) => (
          <li
            key={when}
            className="slide-pop min-w-0 wide:flex wide:flex-1 wide:flex-col wide:items-center wide:first:ml-[calc(3*var(--u))]"
            style={later(0.2 + index * 0.5)}
          >
            <div
              className="bg-white wide:w-full wide:text-center"
              style={{ padding: `${u(1.8)} ${u(2)}`, borderRadius: u(1.6) }}
            >
              <span className="block font-display leading-tight text-plum" style={type(4.2)}>
                {when}
              </span>
              <span className="block leading-tight font-bold text-balance" style={type(3.3)}>
                {what}
              </span>
            </div>
            <span
              aria-hidden
              className="hidden bg-ink wide:block"
              style={{ width: u(0.9), height: index % 2 ? u(9) : u(4) }}
            />
          </li>
        ))}
      </ol>
      <svg
        viewBox="0 0 220 150"
        aria-hidden
        className="slide-drive absolute right-[4%] bottom-[5%] hidden wide:block"
        style={{ width: u(19) }}
      >
        <Danfo />
      </svg>
    </div>
  );
}

/** Every slice and bar is also labelled with its number, so colour is not the only sign. */
const SHADES = ["#6a4fcf", "#ff9470", "#ffcb52", "#58cdcb"];
const MOODS: readonly Mood[] = ["laugh", "smug", "flat", "worried"];

function Bars({ slide }: { slide: Of<"fake-chart"> }) {
  const order = slide.data.map(([, value]) => value).sort((a, b) => b - a);
  return (
    <div className="flex size-full flex-col bg-white">
      <h2
        className="leading-[1.1] text-balance"
        style={{ ...headline(slide.title, 5.6), padding: `${u(3)} ${u(4)} 0` }}
      >
        {slide.title}
      </h2>
      <ul
        className="flex min-h-0 flex-1 items-end justify-center"
        style={{ gap: u(2), paddingInline: u(4) }}
      >
        {slide.data.map(([label, value], index) => (
          <li
            key={label}
            className="flex max-w-[calc(24*var(--u))] min-w-0 flex-1 flex-col items-center"
          >
            <span className="font-display leading-none" style={type(4.2)}>
              {value}
            </span>
            <svg viewBox="30 -30 140 176" aria-hidden className="block h-[15cqh] w-full">
              <Person
                who={CAST[index % CAST.length]!}
                mood={MOODS[Math.min(order.indexOf(value), 3)]}
                look={[index === 0 ? 4 : -4, 0]}
              />
            </svg>
            <span
              className="slide-grow w-full"
              style={{
                height: `max(1cqh, ${value * 0.4}cqh)`,
                background: SHADES[index],
                borderRadius: `${u(1.2)} ${u(1.2)} 0 0`,
                ...later(index * 0.2),
              }}
            />
          </li>
        ))}
      </ul>
      <ul
        aria-hidden
        className="flex justify-center bg-ink text-white"
        style={{ gap: u(2), padding: `${u(1.4)} ${u(4)}` }}
      >
        {slide.data.map(([label]) => (
          <li
            key={label}
            className="max-w-[calc(24*var(--u))] min-w-0 flex-1 text-center leading-tight font-bold"
            style={type(label.split(" ").some((word) => word.length > 5) ? 2.5 : 2.9, 0.7)}
          >
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Pie({ slide }: { slide: Of<"fake-chart"> }) {
  const slices = slide.data.map(([, value], index) => {
    const start = slide.data.slice(0, index).reduce((sum, [, v]) => sum + v, 0);
    return `${SHADES[index]} ${start}% ${start + value}%`;
  });
  return (
    <div className="flex size-full flex-col bg-accent" style={{ padding: `${u(3)} ${u(4)}` }}>
      <h2 className="leading-[1.1] text-balance" style={headline(slide.title, 5.6)}>
        {slide.title}
      </h2>
      <div
        className="flex min-h-0 flex-1 flex-col items-center justify-center wide:flex-row"
        style={{ gap: u(4) }}
      >
        {/* A plate with a face, because these numbers are looking at you. */}
        <div
          aria-hidden
          className="slide-spin relative size-[min(42cqh,64cqw)] shrink-0 rounded-full border-white wide:size-[min(66cqh,44cqw)]"
          style={{
            borderWidth: u(1.8),
            background: `conic-gradient(${slices.join(", ")}) border-box`,
          }}
        >
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
            <circle cx="36" cy="42" r="8" fill="#fff" />
            <circle cx="64" cy="42" r="8" fill="#fff" />
            <circle cx="39" cy="43" r="4" fill="#2c2a4a" />
            <circle cx="67" cy="43" r="4" fill="#2c2a4a" />
            <path
              d="M36 62q14 14 28 0"
              fill="none"
              stroke="#2c2a4a"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <ul className="grid min-w-0" style={{ gap: u(1.4) }}>
          {slide.data.map(([label, value], index) => (
            <li
              key={label}
              className="slide-pop flex items-center rounded-full bg-white leading-tight font-bold"
              style={{
                ...type(3),
                ...later(0.4 + index * 0.4),
                gap: u(1.4),
                padding: `${u(0.7)} ${u(2.4)} ${u(0.7)} ${u(0.8)}`,
              }}
            >
              <span
                className="shrink-0 rounded-full font-display"
                style={{
                  background: SHADES[index],
                  color: index === 0 ? "#fff" : "#2c2a4a",
                  padding: `${u(0.8)} ${u(1.4)}`,
                }}
              >
                {value}%
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** A news channel, with somebody reading the news. */
function News({ slide }: { slide: Of<"breaking-news"> }) {
  return (
    <div className="relative flex size-full flex-col overflow-hidden bg-[#4f518c]">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-0 size-full"
      >
        <path d="M0 62 14 40l10 12 16-30 14 26 12-16 14 22 8-10 12 18v38H0Z" fill="#6a6cab" />
      </svg>
      <p
        className="relative w-fit rounded-full bg-coral font-bold"
        style={{ ...type(2.8), margin: `${u(3)} ${u(4)} 0`, padding: `${u(0.8)} ${u(2.4)}` }}
      >
        Live
      </p>
      <div className="slide-rise relative min-h-0 flex-1">
        <Bust
          who={castFor(slide.id, 2)}
          mood="flat"
          look={[0, 0]}
          left={[14, 226, 78, 210]}
          right={[186, 236, 122, 210]}
        />
      </div>
      <div className="relative bg-white" style={{ padding: `${u(2.4)} ${u(4)}` }}>
        <h2
          className="slide-pop leading-[1.06] text-balance break-words"
          style={headline(slide.title, 6.4)}
        >
          {slide.title}
        </h2>
      </div>
      <p
        className="slide-pop relative bg-ink font-bold text-white"
        style={{ ...type(3), ...later(1.1), padding: `${u(1.6)} ${u(4)}` }}
      >
        {slide.body}
      </p>
    </div>
  );
}

/** A real photo, printed and stuck on the wall. */
function Snapshot({ slide }: { slide: Of<"photo"> }) {
  return (
    <div
      className="flex size-full flex-col items-center justify-center overflow-hidden bg-coral wide:flex-row"
      style={{ padding: `${u(3)} ${u(4)}`, gap: u(4) }}
    >
      <div
        className="slide-drop shrink-0 -rotate-2 bg-white"
        style={{ padding: `${u(1.6)} ${u(1.6)} ${u(4)}` }}
      >
        <div className="relative aspect-[4/3] w-[min(76cqw,62cqh)] wide:w-[min(48cqw,94cqh)]">
          <Image
            src={`/products/${slide.photo}.webp`}
            alt=""
            fill
            unoptimized
            priority
            className="object-cover"
          />
        </div>
      </div>
      <h2
        className="slide-pop min-w-0 leading-[1.08] text-balance text-center wide:text-left"
        style={{ ...headline(slide.title, 6), ...later(0.7) }}
      >
        {slide.title}
      </h2>
    </div>
  );
}

/** Messages on a phone. The first person is on the left, and "Me" is always on the right. */
function Chat({ slide }: { slide: Of<"chat"> }) {
  return (
    <div className="flex size-full flex-col bg-lilac" style={{ padding: `${u(3)} ${u(4)}` }}>
      <h2 className="leading-[1.1] text-balance" style={headline(slide.title, 5.4)}>
        {slide.title}
      </h2>
      <ul
        className="mx-auto flex min-h-0 w-full max-w-[calc(90*var(--u))] flex-1 flex-col justify-evenly"
        style={{ gap: u(1) }}
      >
        {slide.messages.map(([who, text], index) => {
          const me = who === "Me";
          return (
            <li
              key={index}
              className={`slide-pop w-fit max-w-[84%] ${me ? "self-end bg-plum text-white" : "bg-white"}`}
              style={{
                ...later(0.3 + index * 0.8),
                padding: `${u(1.4)} ${u(2.8)}`,
                borderRadius: me
                  ? `${u(3)} ${u(3)} ${u(0.6)} ${u(3)}`
                  : `${u(3)} ${u(3)} ${u(3)} ${u(0.6)}`,
              }}
            >
              <span className="block font-bold" style={type(2.3, 0.75)}>
                {who}
              </span>
              <span
                className="block font-display leading-tight text-balance break-words"
                style={type(3.8, 1)}
              >
                {text}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Review({ slide }: { slide: Of<"review"> }) {
  return (
    <Split
      ground="bg-white"
      art={
        <Bust
          who={castFor(slide.id, 4)}
          mood={slide.stars > 3 ? "laugh" : slide.stars > 1 ? "flat" : "worried"}
        />
      }
    >
      <p
        role="img"
        aria-label={`${slide.stars} out of 5 stars`}
        className="flex"
        style={{ gap: u(0.8) }}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            viewBox="0 0 24 24"
            aria-hidden
            className="slide-pop"
            style={{ width: u(7.4), ...later(star * 0.12) }}
          >
            <path
              d="m12 1.6 3.2 6.7 7.3.9-5.4 5 1.4 7.3L12 17.9l-6.5 3.6 1.4-7.300-5.400-5 7.300-.9Z"
              fill={star <= slide.stars ? "#ff9470" : "#e6e3f2"}
            />
          </svg>
        ))}
      </p>
      <h2 className="leading-[1.08] text-balance break-words" style={headline(slide.title, 6.4)}>
        &ldquo;{slide.title}&rdquo;
      </h2>
      <p className="slide-pop font-bold" style={{ ...type(2.8), ...later(1) }}>
        {slide.body}
      </p>
    </Split>
  );
}

/** A paper that everybody is about to sign. */
function Agreement({ slide }: { slide: Of<"agreement"> }) {
  return (
    <div
      className="flex size-full items-center justify-center overflow-hidden bg-aqua"
      style={{ padding: `${u(3)} ${u(4)}` }}
    >
      <div
        className="slide-pop flex max-h-full w-full max-w-[calc(80*var(--u))] -rotate-1 flex-col bg-white"
        style={{ padding: `${u(3.4)} ${u(5)}`, gap: u(2.2) }}
      >
        <h2 className="leading-[1.08] text-balance" style={headline(slide.title, 5.8)}>
          {slide.title}
        </h2>
        <ul className="grid" style={{ gap: u(1.6) }}>
          {slide.terms.map((term, index) => (
            <li
              key={term}
              className="slide-pop flex items-center leading-tight font-bold"
              style={{ ...type(3.8, 1), ...later(0.4 + index * 0.5), gap: u(2) }}
            >
              <svg viewBox="0 0 24 24" aria-hidden className="shrink-0" style={{ width: u(5) }}>
                <circle cx="12" cy="12" r="12" fill="#6a4fcf" />
                <path d="m6.5 12.5 3.8 3.8 7.2-8" fill="none" stroke="#fff" strokeWidth="3" />
              </svg>
              {term}
            </li>
          ))}
        </ul>
        <svg
          viewBox="0 0 200 40"
          aria-hidden
          className="slide-pop self-end"
          style={{ width: u(26), ...later(2) }}
        >
          <path
            d="M6 28q14-34 22-14t-8 16q30-28 34-10t10 2 14-4 12 6 16-8 14 6 22-8 40 2"
            fill="none"
            stroke="#6a4fcf"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
