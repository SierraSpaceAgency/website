import Image from "next/image";
import Reveal from "@/components/Reveal";
import { people } from "@/content/site";
import "./people.css";

export default function People() {
  return (
    <section id="team" className="people" aria-labelledby="team-title">
      <div className="wrap">
        <Reveal as="header" className="section-head">
          <p className="eyebrow">
            <b>02</b> {people.label}
          </p>
          <h2 id="team-title" className="title">
            {people.title}
          </h2>
          <p className="lede">{people.text}</p>
        </Reveal>

        <ul className="people-grid">
          {people.list.map((person, i) => (
            <Reveal as="li" key={person.name} index={i % 4} className="person">
              <figure>
                <div className="person-photo">
                  <Image
                    src={`/people/${person.name}.webp`}
                    alt={`${person.name}, ${person.role}`}
                    width={1600}
                    height={1200}
                    quality={90}
                    sizes="(max-width: 700px) 62vw, (max-width: 1100px) 44vw, 30vw"
                  />
                </div>
                <figcaption>
                  <span className="person-name">{person.name}</span>
                  <span className="person-role">{person.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
