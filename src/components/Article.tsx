import { Footer } from "./Footer";
import { Screen } from "./Screen";

/** A plain page of questions or rules: a title, a short start, then headed paragraphs. */
export function Article({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: readonly (readonly [heading: string, text: string])[];
}) {
  return (
    <>
      <Screen title={title}>
        <p className="max-w-[60ch] text-xl">{intro}</p>
        <div className="grid max-w-[65ch] gap-8 pt-4 pb-16 text-lg">
          {sections.map(([heading, text]) => (
            <section key={heading} className="grid gap-2">
              <h2 className="text-2xl">{heading}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </Screen>
      <Footer />
    </>
  );
}
