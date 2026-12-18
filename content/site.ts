// All of the site's words, people and clients live here.
// Edit this file to change what the site says.

export const site = {
  name: "Sierra Space Agency",
  // The one line under the valley. It is also the description search engines show.
  description: "Mission-critical app design",
  url: "https://sierraspaceagency.com",
  email: "launch@sierraspaceagency.com",
  // Where the team works.
  location: "Lake Tahoe, CA",
  keywords: [
    "developer",
    "engineering",
    "design",
    "agency",
    "tahoe",
    "bay area",
    "sf",
    "silicon valley",
    "ssa",
    "cnn",
    "prosper",
  ],
};

// The links in the header. Each one jumps to a section of the page.
export const nav = [
  { label: "Work", href: "#work" },
  { label: "Team", href: "#team" },
  { label: "Launch", href: "#launch" },
];

export const work = {
  label: "Work",
  title: "What We Do",
  statement: "We launch world-class interfaces.",
  leadIn: "You might have seen some of our work",
  // The work shown one card at a time, in this order.
  // To show an app icon on a card, add icon: "Name" where Name matches a file
  // in public/clients, such as public/clients/CNN.png. Without one, the name
  // is set in type instead.
  featured: [
    { name: "CNN", text: "Design and architecture of the flagship app", icon: "CNN" },
    { name: "Amazon", text: "Design exploration for customer service", icon: "Amazon" },
    { name: "Prosper", text: "Design and implementation of a financial product suite", icon: "Prosper" },
    { name: "Mission Law", text: "Design and implementation of a legal services app", icon: "MissionLaw" },
  ],
  // The last card: a cluster of app icons. Each name matches a file in public/clients.
  more: {
    name: "And many more",
    icons: ["CNN", "Prosper", "LendingPoint", "Series", "Stir", "Index", "Premise"],
  },
  // The labels on the card controls.
  previous: "Previous",
  next: "Next",
  pause: "Pause",
  play: "Play",
};

export const people = {
  label: "Team",
  title: "Who We Are",
  text: "A veteran team of product designers and engineers, based in Lake Tahoe.",
  // Each name matches a photo in public/people, such as public/people/Brian.webp.
  // People are shown in this order.
  list: [
    { name: "Brian", role: "Director" },
    { name: "Andy", role: "Product" },
    { name: "Conner", role: "Architecture" },
    { name: "Grace", role: "Design" },
    { name: "Kevin", role: "Engineering" },
    { name: "Sally", role: "Engineering" },
    { name: "Rosie", role: "Engineering" },
    { name: "Ruiz", role: "Engineering" },
  ],
};

export const launch = {
  label: "Launch",
  intro: "Have a hard problem? We'd like to hear about it.",
  title: "Ready for launch",
  button: "INITIATE",
  // Shown after the rocket has gone, in case no email window opened.
  fallback: "If your browser blocked the email window, you can email us at",
  dismiss: "Dismiss",
  copy: "Copy",
  copied: "Copied to clipboard!",
  again: "Launch again",
  soundOn: "Sound on",
  soundOff: "Sound off",
  liftoff: "Liftoff",
};
