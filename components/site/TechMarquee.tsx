import {
  SiAndroid, SiAngular, SiDart, SiFirebase, SiFlutter, SiGooglecloud,
  SiGooglecolab, SiGooglegemini, SiKotlin, SiTensorflow,
} from "react-icons/si";

const TECH = [
  { name: "Gemini", Icon: SiGooglegemini },
  { name: "Firebase", Icon: SiFirebase },
  { name: "Flutter", Icon: SiFlutter },
  { name: "Google Cloud", Icon: SiGooglecloud },
  { name: "Android", Icon: SiAndroid },
  { name: "TensorFlow", Icon: SiTensorflow },
  { name: "Angular", Icon: SiAngular },
  { name: "Colab", Icon: SiGooglecolab },
  { name: "Kotlin", Icon: SiKotlin },
  { name: "Dart", Icon: SiDart },
];

/** Quiet, monochrome strip of the tools members work with. Pauses on hover. */
export default function TechMarquee() {
  return (
    <section className="bg-white pb-6 pt-16 sm:pt-24" aria-labelledby="tech-heading">
      <h2 id="tech-heading" className="site-kicker text-center text-site-muted">
        What we learn and build with
      </h2>
      <div className="site-fade-x mx-auto mt-8 max-w-[1120px] overflow-hidden">
        <ul className="site-marquee flex w-max" aria-label={TECH.map((t) => t.name).join(", ")}>
          {[...TECH, ...TECH].map(({ name, Icon }, i) => (
            <li
              key={`${name}-${i}`}
              aria-hidden={i >= TECH.length}
              className="flex items-center gap-2.5 pr-12 text-[20px] font-semibold tracking-tight text-site-ink/45 transition-colors hover:text-site-ink sm:pr-16"
            >
              <Icon className="h-6 w-6" aria-hidden /> {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
