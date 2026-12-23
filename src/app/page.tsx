import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ButtonFx, Cursor, WhatsAppFab } from "@/components/layout/Overlays";
import { Atlas } from "@/components/sections/Atlas";
import { Booking } from "@/components/sections/Booking";
import { Contact } from "@/components/sections/Contact";
import { Cycle } from "@/components/sections/Cycle";
import { Dopamine } from "@/components/sections/Dopamine";
import { Everyday } from "@/components/sections/Everyday";
import { Hero } from "@/components/sections/Hero";
import { MindMap } from "@/components/sections/MindMap";
import { Modern } from "@/components/sections/Modern";
import { Motivation } from "@/components/sections/Motivation";
import { Practice } from "@/components/sections/Practice";
import { References } from "@/components/sections/References";
import { Synapse } from "@/components/sections/Synapse";
import { Ticker } from "@/components/sections/Ticker";

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="conteudo">
        <Hero />
        <Booking />
        <Ticker />
        <Dopamine />
        <MindMap />
        <Synapse />
        <Atlas />
        <Everyday />
        <Cycle />
        <Modern />
        <Motivation />
        <Practice />
        <Contact />
        <References />
      </main>
      <Footer />
      <WhatsAppFab />
      <Cursor />
      <ButtonFx />
    </>
  );
}
