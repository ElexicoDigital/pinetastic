import { ExternalLink } from "lucide-react";
import cover from "@/pitch/assets/Background/needle-cover.jpg";
import fire from "@/pitch/assets/Background/pine-surface-fire.jpg";
import cow from "@/pitch/assets/Background/himachal-cow.jpg";

const problems = [
  [cover, "Shield the Ground", "Other plants cannot grow", "Thick layer of pine needles and cones"],
  [fire, "Cause Forest Fires", "One spark is enough", "Flames spreading through fallen pine needles"],
  [cow, "Leave Cattle Without Grass", "Villages get less fodder", "Pahari cow on dry ground in Himachal Pradesh"],
] as const;

// NITRA fabric tests, scanned in full on the solution slide. The ISO 20743 values of 2.05 and
// 1.96 log are about 99% fewer bacteria than the control; after soil burial the sample kept
// 77.5% of its strength and cotton 24.8%.
const properties = [
  ["Antibacterial", "99", "%", "Fewer bacteria"],
  ["Heat Resistant", "180", "°C", "No damage"],
  ["Resists Rot", "3", "×", "Strength left vs cotton"],
  ["Keeps Its Shape", "<1", "%", "Shrinkage in heat"],
] as const;

const sources = [
  [
    "HP Forest Department",
    "https://hpforest.gov.in/storage/files/4/aboutus/wildlifefile15-07-2023-1689416186.pdf#page=185",
  ],
  ["Down To Earth", "https://www.downtoearth.org.in/agriculture/fire-in-the-mountain-39112"],
  ["Cow Photo: ADARSHluck, CC BY-SA 4.0", "https://commons.wikimedia.org/w/index.php?curid=98725390"],
] as const;

export default function WhyPine() {
  return (
    <section className="seed-page why-pine">
      <header>Material Selection</header>
      <h2>
        Why <em>Pine Needle Fiber?</em>
      </h2>
      <h3>Dry Pine Needles Harm the Forest</h3>
      <div className="wp-story">
        {problems.map(([src, title, effect, alt]) => (
          <figure key={title}>
            <img src={src} alt={alt} />
            <figcaption>{title}</figcaption>
            <p>{effect}</p>
          </figure>
        ))}
      </div>
      <h3>
        We Turn Them Into Pine Fiber
        <small>Also from this process: Cellulose, Lignin</small>
      </h3>
      <div className="wp-gain">
        {properties.map(([name, value, unit, meaning]) => (
          <div key={name}>
            <b>{name}</b>
            <strong>
              {value}
              <sup>{unit}</sup>
            </strong>
            <p>{meaning}</p>
          </div>
        ))}
      </div>
      <footer>
        <div>
          <strong>Sources</strong>
          {sources.map(([label, href], i) => (
            <a key={label} target="_blank" rel="noreferrer" href={href}>
              {i + 1}. {label} <ExternalLink size={14} />
            </a>
          ))}
        </div>
        <span>NITRA Test of Pinetastic Pine Fiber Fabric</span>
      </footer>
    </section>
  );
}
