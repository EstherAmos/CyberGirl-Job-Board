import SkillCard from './SkillCard.jsx';
import talentCards from '../data/talentCards.js';

function Talent() {
  return (
    <section id="talent" className="section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Big skills. Bigger possibilities.</p>
          <h2>Find your next<br /><span>tech superstar.</span></h2>
        </div>
        <p>
          From a brilliant first line of code to the architecture behind a whole platform, meet the
          women building what's next.
        </p>
      </div>
      <div className="grid">
        {talentCards.map((card) => (
          <SkillCard key={card.number} {...card} />
        ))}
      </div>
    </section>
  );
}

export default Talent;
