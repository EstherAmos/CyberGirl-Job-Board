import missionImage from '../assets/images/pexels-rdne-10375963.jpg';
import communityImage from '../assets/images/pexels-yankrukov-8867198.jpg';

function AboutPage() {
  return (
    <main className="cg-about-page">
      <section className="cg-about-hero"><span className="cg-eyebrow">Our mission</span><h1>Talent is everywhere. <em>Opportunity should be, too.</em></h1><p>Cyber Girl connects women in technology with international work, flexible opportunities, professional growth, and a community that believes in their potential.</p></section>
      <section className="cg-about-story"><div className="cg-about-image"><img src={missionImage} alt="Technology professional sharing her experience at work" /></div><div><span className="cg-eyebrow">Why Cyber Girl exists</span><h2>A more open path into the <em>future of work.</em></h2><p>Women are building the products, platforms, and ideas changing how we live. Yet finding work that recognises their skills—and fits the life they want to lead—can still be harder than it should be.</p><p>Cyber Girl brings job discovery, professional profiles, and career resources into one welcoming place. We help candidates share what they can do and help employers describe opportunities with clarity.</p></div></section>
      <section className="cg-about-pillars"><div><span>01</span><h3>Our mission</h3><p>Make meaningful technology careers more visible and accessible to women everywhere.</p></div><div><span>02</span><h3>Our vision</h3><p>A global tech community where opportunity is shaped by skills, ambition, and possibility.</p></div><div><span>03</span><h3>Our promise</h3><p>Support flexible work, transparent expectations, and professional growth at every stage.</p></div></section>
      <section className="cg-about-community"><img src={communityImage} alt="Two colleagues supporting each other at work" /><div><span className="cg-eyebrow">Built with community in mind</span><h2>Your next step is <em>not one-size-fits-all.</em></h2><p>Whether you are launching your career, changing direction, building a company, or looking for your next challenge, there is space to grow here.</p><div className="cg-actions"><a className="cg-button" href="#/signup/candidate">Join as a candidate ↗</a><a className="cg-text-link" href="#/signup/recruiter">Looking for talent? →</a></div></div></section>
    </main>
  );
}

export default AboutPage;
