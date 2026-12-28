import { ButtonLink } from "@/components/Button";

export default function StartPage() {
  return (
    <main className="mx-auto grid min-h-[80dvh] max-w-4xl content-center gap-6 px-4 py-12">
      <h1 className="text-6xl font-black sm:text-8xl">Let&apos;s Play</h1>
      <p className="max-w-prose text-xl sm:text-2xl">
        Party games for the whole room, with Nigerian humour. One phone or laptop, no accounts, no
        wahala.
      </p>
      <ButtonLink href="/players" className="justify-self-start px-8 text-xl">
        Start playing
      </ButtonLink>
    </main>
  );
}
