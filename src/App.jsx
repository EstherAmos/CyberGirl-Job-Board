import { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Talent from './components/Talent.jsx';
import Why from './components/Why.jsx';
import Band from './components/Band.jsx';
import Signup, { ROLE_TALENT, ROLE_RECRUITER } from './components/Signup.jsx';
import Footer from './components/Footer.jsx';

function App() {
  // Shared here so the hero buttons can pre-select the role in the sign-up form.
  const [role, setRole] = useState(ROLE_TALENT);

  function chooseRole(kind) {
    setRole(kind === 'recruiter' ? ROLE_RECRUITER : ROLE_TALENT);
  }

  return (
    <>
      <Navbar />
      <Hero onChooseRole={chooseRole} />
      <About />
      <Talent />
      <Why />
      <Band />
      <Signup role={role} onRoleChange={setRole} />
      <Footer />
    </>
  );
}

export default App;
