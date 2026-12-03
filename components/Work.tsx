"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Slider, { type Settings } from "react-slick";
import { work } from "@/content/site";
import "slick-carousel/slick/slick.css";
import "./work.css";

const settings: Settings = {
  arrows: false,
  autoplay: true,
  autoplaySpeed: 1500,
  infinite: true,
  speed: 1000,
  slidesToScroll: 1,
  pauseOnHover: true,
};

// How many logos show at once: 2 on phones, 3 on tablets, 4 on desktop.
// react-slick's own `responsive` option ignores the width the page loads at,
// so the count is worked out here instead.
function logosForWidth() {
  if (window.innerWidth <= 600) return 2;
  if (window.innerWidth <= 1024) return 3;
  return 4;
}

function onResize(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

export default function Work() {
  const slidesToShow = useSyncExternalStore(onResize, logosForWidth, () => 4);

  return (
    <section className="WorkPage">
      <div className="WorkPageTextContent">
        <div className="WorkPageTitle TitleText">{work.title}</div>
        <p className="WorkPageText">
          {work.text.map((line, index) => (
            <span key={line}>
              {index > 0 && <br />}
              {line}
            </span>
          ))}
        </p>
      </div>
      <div className="WorkPageCarouselContainer">
        <Slider {...settings} slidesToShow={slidesToShow}>
          {work.clients.map((client) => (
            <div className="WorkPageCarouselItem" key={client}>
              <Image
                className="WorkPageCarouselImage"
                src={`/clients/${client}.png`}
                alt=""
                width={200}
                height={200}
              />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}
