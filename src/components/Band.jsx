import Reveal from './Reveal.jsx';

function Band() {
  return (
    <section className="band">
      <Reveal><p>
        Your skills deserve to be seen.<br />
        <span>Your next opportunity starts here.</span>
      </p></Reveal>
      <Reveal delay={120}><a href="#signup" className="btn btn-outline">
        Let's make it happen <span aria-hidden="true">↗</span>
      </a></Reveal>
    </section>
  );
}

export default Band;
