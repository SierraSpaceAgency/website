import Image from "next/image";
import { people } from "@/content/site";
import "./people.css";

export default function People() {
  return (
    <section className="PeoplePage">
      <div className="PeoplePageTextContent">
        <div className="PeoplePageTitle TitleText">{people.title}</div>
        <p className="PeoplePageText">{people.text}</p>
      </div>
      <ul className="PeopleList">
        {people.list.map((person) => (
          <li className="Person" key={person.name}>
            <Image
              className="PersonImage"
              src={`/people/${person.name}.png`}
              alt=""
              width={150}
              height={150}
            />
            <div className="Label PersonName">{person.name}</div>
            <div className="Label PersonTitle">{person.role}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
