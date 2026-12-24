import { ExternalLink } from "lucide-react";
import waste from "@/pitch/assets/Background/dry-needles.jpg";
import fire from "@/pitch/assets/Background/pine-surface-fire.jpg";

export default function WhyPine() {
  return (
    <section className="seed-page why-pine">
      <header>Material Selection</header>
      <h2>
        Why <em>Pine Needle Fiber?</em>
      </h2>
      <p>
        Collecting dry needles removes fuel from the forest floor and gives us a local source of
        fiber.
      </p>
      <div className="wp-story">
        <figure>
          <img src={waste} alt="Dry chir pine needles on the forest floor" />
          <figcaption>Needles Build Up</figcaption>
          <p>Fallen needles blanket the forest floor.</p>
        </figure>
        <figure>
          <img src={fire} alt="Flames spreading through fallen pine needles" />
          <figcaption>Dry Needles Can Cause Forest Fires</figcaption>
          <p>A single spark can ignite the dry layer.</p>
        </figure>
        <figure>
          <img src="/pine/pine-weave.jpg" alt="Thread and woven fabric made with pine fiber" />
          <figcaption>Fiber for Everyday Use</figcaption>
          <p>We turn the needles into fabric for bags and apparel.</p>
        </figure>
      </div>
      <div className="wp-action">
        <span>
          Fiber Properties <small>NITRA study, Almora</small>
        </span>
        <span>
          Structure <strong>Hollow Fibers</strong>
        </span>
        <span>
          Moisture Regain <strong>&asymp;12%</strong>
        </span>
      </div>
      <footer>
        <a
          target="_blank"
          rel="noreferrer"
          href="https://hpforest.gov.in/storage/files/4/aboutus/wildlifefile15-07-2023-1689416186.pdf#page=185"
        >
          Himachal Pradesh Forest Department <ExternalLink size={14} />
        </a>
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.nitratextile.org/pdf/annual2021.pdf#page=22"
        >
          NITRA Annual Report 2020–21 <ExternalLink size={14} />
        </a>
      </footer>
    </section>
  );
}
