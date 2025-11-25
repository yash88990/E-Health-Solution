import React from 'react';
import Hero from './Hero';
import About from './About';
import FeaturedDoctors from './FeaturedDoctors';
import Services from './Services';
import Contact from './Contact';

function HomePage() {
  return (
    <div className="homepage">
      <Hero />
      <About />
      <FeaturedDoctors />
      <Services />
      <Contact />
    </div>
  );
}

export default HomePage;