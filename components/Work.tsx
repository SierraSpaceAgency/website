import { Fragment } from "react";
import Reveal from "@/components/Reveal";
import Stars from "@/components/Stars";
import WorkCards from "@/components/WorkCards";
import { work } from "@/content/site";
import "./work.css";

export default function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <Stars className="work-stars" count={90} seed={23} />
      <div className="wrap">
        <Reveal as="header" className="work-head">
          <p className="eyebrow">
            <b>01</b> {work.label}
          </p>
          <h2 id="work-title" className="work-title">
            {work.title}
          </h2>
        </Reveal>

        <Reveal as="p" className="work-statement">
          {/* A hyphenated word stays whole when the line wraps. */}
          {work.statement.split(" ").map((word, i) => (
            <Fragment key={i}>
              {i ? " " : null}
              {word.includes("-") ? <span className="work-whole">{word}</span> : word}
            </Fragment>
          ))}
        </Reveal>

        <Reveal>
          <WorkCards />
        </Reveal>
      </div>
    </section>
  );
}
