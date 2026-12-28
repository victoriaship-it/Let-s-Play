import { ButtonLink } from "@/components/Button";
import { Screen } from "@/components/Screen";

export default function OfflinePage() {
  return (
    <Screen title="No internet">
      <p className="text-xl">
        This page was not saved on your device. Your names and scores are safe.
      </p>
      <ButtonLink href="/games">Back to games</ButtonLink>
    </Screen>
  );
}
