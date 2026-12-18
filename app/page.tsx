import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/hero/Hero";
import People from "@/components/People";
import Work from "@/components/Work";
import Launch from "@/components/launch/Launch";

export default function Page() {
  return (
    <>
      <a className="skip-link" href="#work">
        Skip to content
      </a>
      <SiteHeader />
      <main>
        <Hero />
        {/* Night rises over the valley: these sections slide up over the hero. */}
        <div className="night">
          <Work />
          <People />
          <Launch />
        </div>
      </main>
    </>
  );
}
