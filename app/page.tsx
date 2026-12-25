import Hero from "@/componenets/Hero";
import TechLine from "@/componenets/TechLine";
import Footer from "@/componenets/Footer";
import Biography from "@/componenets/Biography";
import Internships from "@/componenets/Internships";
import Skills from "@/componenets/Skills";
import Projects from "@/componenets/Projects";
import Achievements from "@/componenets/Achivements";
import Contact from "@/componenets/Contact";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <TechLine />
        <Biography />
        <Internships />
        <Projects />
        <Skills />
        <Achievements />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
