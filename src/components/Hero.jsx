import heroImage from '../assets/images/pexels-thisisengineering-3861969.jpg';

// onChooseRole lets the two buttons pre-select the matching option in the sign-up form.
function Hero({ onChooseRole }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow">A brighter future in tech starts here</p>
        <h1 className="hero-title">
          <span className="hero-line">Women in tech.</span>
          <span className="hero-line">Meet your next</span>
          <span className="hero-line hero-accent">opportunity.</span>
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
        <div
          className="hiring-reel"
          role="img"
          aria-label="Animated hiring poster: We're hiring, discover CyberGirl opportunities, and build the future with us."
        >
          <div className="reel-brand" aria-hidden="true">CyberGirl<span>✳</span></div>
          <div className="reel-intro" aria-hidden="true">
            <div className="reel-geometry">
              <span></span><span></span><span></span><span></span>
            </div>
            <p>We're <strong>Hiring</strong></p>
          </div>
          <div className="reel-roles" aria-hidden="true">
            <div className="reel-role-track">
              <span>Product designer</span>
              <span>Frontend engineer</span>
              <span>Backend developer</span>
              <span>Data scientist</span>
              <span>Growth manager</span>
              <span>Cybersecurity engineer</span>
              <span>DevOps engineer</span>
              <span>Product designer</span>
              <span>Frontend engineer</span>
              <span>Backend developer</span>
              <span>Data scientist</span>
              <span>Growth manager</span>
              <span>Cybersecurity engineer</span>
              <span>DevOps engineer</span>
            </div>
            <p className="reel-role-focus">Cybersecurity engineer</p>
          </div>
          <div className="reel-outro" aria-hidden="true">
            <img src={heroImage} alt="" />
            <div className="reel-outro-copy">
              <p>Build the<br /><span>future with us.</span></p>
              <span className="reel-apply">Find your next move <b>↗</b></span>
            </div>
          </div>
          <span className="reel-progress" aria-hidden="true"></span>
        </div>
      </div>
    </section>
  );
}

export default Hero;
