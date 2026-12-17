import ScrollStatement from "@/components/site/ScrollStatement";
import StatementSticker from "./StatementSticker";

const STATEMENT = [
  "Lectures teach you the theory.",
  <StatementSticker key="book" name="book" />,
  "Here you open a laptop,",
  <StatementSticker key="laptop" name="laptop" />,
  "sit next to someone",
  <StatementSticker key="friends" name="friends" />,
  "who started last month, and ship something real.",
  <StatementSticker key="rocket" name="rocket" />,
  "No fees,",
  <StatementSticker key="free" name="free" />,
  "no prerequisites, every department welcome.",
  <StatementSticker key="heart" name="heart" />,
];

/** What the chapter is: a statement paragraph that darkens as you read, with drawings between the words. */
export default function HomeManifesto() {
  return (
    <section className="bg-white py-16 sm:py-28" aria-label="What the chapter is">
      <div className="mx-auto max-w-[960px] px-4 sm:px-6">
        <ScrollStatement parts={STATEMENT} />
      </div>
    </section>
  );
}
