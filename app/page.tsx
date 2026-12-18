import Footer from "./components/Footer";
import GlobalFx from "./components/GlobalFx";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import MusicToggle from "./components/MusicToggle";
import Nav from "./components/Nav";
import Orbit from "./components/Orbit";
import Savings from "./components/Savings";
import Scratch from "./components/Scratch";
import Slots from "./components/Slots";
import Ticket from "./components/Ticket";
import Vibes from "./components/Vibes";

export default function Home() {
  return (
    <>
      <GlobalFx />
      <MusicToggle />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Vibes />
        <Scratch />
        <Orbit />
        <Slots />
        <Ticket />
        <Savings />
      </main>
      <Footer />
    </>
  );
}
