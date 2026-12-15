import steps from '../data/steps.js';

function Why() {
  return (
    <section id="how" className="section why">
      <p className="eyebrow">A better way to make the match</p>
      <h2>Why CyberGirl?</h2>
      <p className="why-intro">
        The right connection can change everything. We make it easier for great people and great
        teams to find each other.
      </p>
      <div className="grid">
        {steps.map((step) => (
          <div className="step" key={step.number}>
            <span>{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Why;
