import { ButtonLink } from "@/components/Button";
import { Cloth } from "@/components/Cloth";

export default function StartPage() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-6 px-4 py-10">
        <h1 className="text-[21vw] sm:text-[min(12.5vw,10rem)] leading-[0.9]">Let&apos;s Play</h1>
        <p className="max-w-[34ch] text-xl sm:text-2xl">
          Party games for the whole room, with Nigerian humour. One phone or laptop, no accounts, no
          wahala.
        </p>
        <ButtonLink href="/players" className="min-h-16 justify-self-start px-10 text-xl">
          Start playing
        </ButtonLink>
      </div>
      <div className="unroll">
        <Cloth name="house" className="h-12" />
        <Cloth name="impostor" className="h-12" />
        <Cloth name="powerpoint-party" className="h-12" />
        <Cloth name="debate-arena" className="h-12" />
        <Cloth name="charades" className="h-12" />
      </div>
    </main>
  );
}
