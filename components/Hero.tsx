import Image from "next/image";
import { site } from "@/content/site";
import "./hero.css";

export default function Hero() {
  return (
    <section className="HomePage">
      <header>
        <Image
          className="SSALogo"
          src="/ssa-logo.png"
          alt="SSA Logo"
          width={36}
          height={26}
          priority
        />
        <p className="SSATitle">{site.name}</p>
      </header>
    </section>
  );
}
