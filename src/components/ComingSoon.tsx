import { ButtonLink } from "./Button";
import { Screen } from "./Screen";

export function ComingSoon({ gameName }: { gameName: string }) {
  return (
    <Screen title={gameName}>
      <p className="text-xl">This game is still being built.</p>
      <ButtonLink href="/games">Back to games</ButtonLink>
    </Screen>
  );
}
