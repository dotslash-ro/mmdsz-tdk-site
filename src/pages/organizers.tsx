import { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import Markdown from "react-markdown";

import { withLayout } from "../layout/withLayout";
import { fetchOrganizerGroups } from "../api/organizer-groups.api";
import { StrapiOrganizerGroups } from "../types/organizer-groups.types";
import { Link } from "react-router-dom";
import { organizerSignupCtaLabel, useOrganizerSignupPhase } from "../utils/organizer-signup.util";

type Group = StrapiOrganizerGroups["data"][number];

const signupCtaClass =
  "inline-block rounded-full bg-tdk-accent px-8 py-3 font-semibold uppercase text-white drop-shadow-md transition";

const leadershipGroups = ["Főszervező", "Elnök"];

const slugify = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Strapi editors put one name per line; turn single newlines into Markdown hard breaks so they don't collapse. */
const withLineBreaks = (markdown: string) =>
  markdown
    .trim()
    .split("\n")
    .map((line) => line.trimEnd())
    .join("  \n");

const GroupCard = ({ group }: { group: Group }) => {
  const { name, description, selectable, organizerList } = group.attributes;
  return (
    <article id={slugify(name)} className="mb-6 scroll-mt-24 break-inside-avoid rounded-xl bg-white p-6 md:p-8">
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-xl font-bold text-gray-900">{name}</h2>
        {selectable === false && !leadershipGroups.includes(name) && (
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            Jelentkezéskor nem választható
          </span>
        )}
      </div>
      {description && <p className="leading-relaxed text-gray-700">{description}</p>}
      {organizerList?.trim() && (
        <div className="mt-5 border-t border-gray-100 pt-4">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-tdk-accent">Szervezők</h3>
          <div className="prose prose-sm max-w-none text-gray-800 prose-strong:text-gray-900">
            <Markdown>{withLineBreaks(organizerList)}</Markdown>
          </div>
        </div>
      )}
    </article>
  );
};

const Organizers = () => {
  const [organizerGroups, setOrganizerGroups] = useState<Group[] | undefined>();
  const [error, setError] = useState(false);
  const signupPhase = useOrganizerSignupPhase();

  useEffect(() => {
    fetchOrganizerGroups()
      .then((data) =>
        setOrganizerGroups(
          data.data
            .filter((a) => !leadershipGroups.includes(a.attributes.name))
            .sort((a, b) => a.attributes.name.localeCompare(b.attributes.name))
            .concat(data.data.filter((a) => leadershipGroups.includes(a.attributes.name)))
        )
      )
      .catch(() => setError(true));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-10 md:py-20">
      <Helmet>
        <title>34. TDK - Szervezőknek</title>
      </Helmet>

      <header className="mx-auto max-w-3xl pb-12 text-center md:pb-16">
        <h1 className="text-4xl font-bold md:text-5xl">Szervezőknek</h1>
        <p className="mt-6 text-lg leading-relaxed text-gray-600">
          A konferencia kiscsoportokban szerveződik. Ismerd meg, melyik munkacsoport mivel foglalkozik, és válaszd ki,
          hol tudnál a legtöbbet hozzátenni.
        </p>
        <div className="mt-8">
          {signupPhase === "open" ? (
            <Link to="/szervezoi-jelentkezes" className={`${signupCtaClass} hover:underline`}>
              Jelentkezz szervezőnek! →
            </Link>
          ) : (
            <span aria-disabled="true" className={`${signupCtaClass} cursor-not-allowed opacity-50`}>
              {organizerSignupCtaLabel(signupPhase, "")}
            </span>
          )}
        </div>
      </header>

      {error ? (
        <div className="rounded-lg bg-gray-50 py-16 text-center text-gray-700">
          Nem sikerült betölteni a munkacsoportokat. Kérjük, próbáld újra később.
        </div>
      ) : organizerGroups ? (
        <>
          <section className="mb-12 rounded-xl bg-tdk-accent/5 px-6 py-5 md:px-8 md:py-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-tdk-accent">
              Minden szervezőre vonatkozóan
            </h2>
            <p className="mt-2 leading-relaxed text-gray-800">
              A kiscsoportok leírása csupán egy útmutató, nem tér ki minden részletre. A rendezvény szervezésének
              gördülékenysége érdekében szükség van mindenki kreativitására, önzetlen odaadására és az esetlegesen más
              csoportok kisegítésére. A szervezéssel együtt jár, hogy a rendezvény ideje alatt az összes szervező korán
              kel, elegánsan öltözködik és annyit van a helyszínen, amennyit egy sikeres Tudományos Diákköri Konferencia
              megkövetel.
            </p>
          </section>

          <div className="gap-6 md:columns-2">
            {organizerGroups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        </>
      ) : (
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-700">Betöltés...</div>
      )}
    </div>
  );
};

export default withLayout(Organizers);
