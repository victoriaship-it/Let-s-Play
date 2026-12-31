import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Screen } from "@/components/Screen";
import { PHOTOS } from "@/games/pitch-me/photos";

export const metadata: Metadata = { title: "Photo credits" };

export default function CreditsPage() {
  return (
    <>
      <Screen title="Photo credits">
        <p className="max-w-[60ch] text-xl">
          The photos in Pitch Me If You Can and on the slides of PowerPoint Party and Make It Make
          Sense were shared by these people on Wikimedia Commons. We cropped and resized them, and
          our versions keep the same licences. The jokes are ours, and have nothing to do with the
          photographers.
        </p>
        <ul className="grid gap-x-10 gap-y-5 pt-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(PHOTOS).map(([product, photo]) => (
            <li key={product} className="min-w-0 break-words">
              <p className="font-bold">{product}</p>
              <p className="text-sm">
                <a href={photo.page} className="underline underline-offset-4">
                  {photo.title}
                </a>{" "}
                by {photo.by},{" "}
                {photo.licenceUrl ? (
                  <a href={photo.licenceUrl} className="underline underline-offset-4">
                    {photo.licence}
                  </a>
                ) : (
                  photo.licence
                )}
              </p>
            </li>
          ))}
        </ul>
      </Screen>
      <Footer />
    </>
  );
}
