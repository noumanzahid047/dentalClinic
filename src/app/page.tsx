import {
  Header,
  Hero,
  Services,
  Doctors,
  About,
  Contact,
  Footer,
} from '@/components/portfolio';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <Hero />
      <Services />
      <Doctors />
      <About />
      <Contact />
      <Footer />
    </main>
  );
}
