import heroImage from '../assets/images/pexels-thisisengineering-3861969.jpg';

// onChooseRole lets the two buttons pre-select the matching option in the sign-up form.
function Hero({ onChooseRole }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow">A brighter future in tech starts here</p>
        <h1>
          Women in tech.<br />Meet your next<br /><span>opportunity.</span>
        </h1>
        <p>CyberGirl connects talented women in tech with recruiters who are hiring.</p>
        <div className="hero-actions">
          <a href="#signup" className="btn" onClick={() => onChooseRole('talent')}>
            Join as talent <span aria-hidden="true">↗</span>
          </a>
          <a href="#signup" className="btn btn-outline" onClick={() => onChooseRole('recruiter')}>
            Hire talent
          </a>
        </div>
        <div className="hero-note">
          <span className="status-dot"></span> A community built for women shaping what's next
        </div>
      </div>
      <div className="hero-visual">
        <img src={heroImage} alt="Woman technologist framed by colorful code" />
        <div className="hero-sticker">
          <span>01</span>
          <strong>Talent<br />without limits</strong>
        </div>
        <div className="hero-caption">
          <span className="status-dot"></span> The future is female-powered
        </div>
      </div>
    </section>
  );
}

export default Hero;
