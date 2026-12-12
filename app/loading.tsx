import MascotHead from "@/components/site/mascot/MascotHead";

/** Shown while a page is on its way: the mascot's bars keep turning around its face. */
export default function Loading() {
  return (
    <div className="grid min-h-[72vh] place-items-center bg-white" role="status">
      <MascotHead className="w-[104px]" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
