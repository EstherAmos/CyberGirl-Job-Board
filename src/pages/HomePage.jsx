import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import demoJobs from '../data/demoJobs.js';
import talentCards from '../data/talentCards.js';

function HomePage() {
  const [jobs, setJobs] = useState([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [jobsError, setJobsError] = useState('');

  useEffect(() => {
    api('/jobs')
      .then(({ jobs: listings }) => setJobs(listings.slice(0, 3)))
      .catch((error) => {
        setJobsError(`Live opportunities could not be loaded: ${error.message}`);
        setJobs([]);
      });
  }, []);

  async function subscribe(event) {
    event.preventDefault();
    setNewsletterMessage('');
    setNewsletterError('');
    try {
      const result = await api('/newsletter', { method: 'POST', body: { email: newsletterEmail } });
      setNewsletterMessage(result.message);
      setNewsletterEmail('');
    } catch (error) {
      setNewsletterError(error.message);
    }
  }

  return (
    <main>
      <section className="cg-hero">
        <div className="cg-hero-copy">
          <span className="cg-eyebrow"><span className="cg-eyebrow-dot" /> A career platform made for women in tech</span>
          <h1>Your next big move starts <em>here.</em></h1>
          <p>Find flexible, remote-friendly tech roles, grow your career, and meet the people who want to see you thrive.</p>
          <div className="cg-actions">
            <a className="cg-button" href="#/jobs">Explore opportunities <span aria-hidden="true">↗</span></a>
            <a className="cg-button cg-button-light" href="#/signup/recruiter">Hire women in tech</a>
          </div>
          <div className="cg-trust"><span>✦</span> A community built for your next chapter</div>
        </div>
        <div className="cg-hero-art">
          <HeroMotionVideo poster={talentCards[1].image} />
          <div className="cg-floating-card cg-float-top"><span className="cg-avatar">✦</span><div><strong>Made for your growth</strong><small>Work that fits your life</small></div></div>
          <div className="cg-floating-card cg-float-bottom"><span className="cg-live-dot" /><div><strong>Global opportunities</strong><small>Find your next move</small></div></div>
          <div className="cg-art-orbit" aria-hidden="true">CG ✳</div>
        </div>
      </section>

      <section className="cg-trust-strip" aria-label="Platform values">
        <span>REMOTE-FIRST ROLES</span><span>FLEXIBLE SCHEDULES</span><span>CAREER COMMUNITY</span><span>GLOBAL AMBITION</span>
      </section>

      <section className="cg-section cg-about-home">
        <div className="cg-section-intro">
          <span className="cg-eyebrow">A bigger kind of opportunity</span>
          <h2>Work that moves <em>you</em> forward.</h2>
          <p>Cyber Girl brings job discovery, career confidence, and a supportive professional community together in one place.</p>
          <a className="cg-text-link" href="#/about">Get to know Cyber Girl <span aria-hidden="true">→</span></a>
        </div>
        <div className="cg-value-grid">
          <article><span className="cg-value-icon">↗</span><h3>Find work on your terms</h3><p>Explore full-time, part-time, and self-scheduled roles with clear hours and time-zone expectations.</p></article>
          <article><span className="cg-value-icon">✳</span><h3>Make your strengths visible</h3><p>Build a profile that brings your skills, experience, projects, and story together.</p></article>
          <article><span className="cg-value-icon">♡</span><h3>Grow with your community</h3><p>Find practical career guidance and a community that champions your next step.</p></article>
        </div>
      </section>

      <section className="cg-section cg-roles-section">
        <div className="cg-section-heading">
          <div><span className="cg-eyebrow">A place for every kind of talent</span><h2>Build what comes <em>next.</em></h2></div>
          <a className="cg-text-link" href="#/jobs">Browse all opportunities <span aria-hidden="true">→</span></a>
        </div>
        <div className="cg-role-grid">
          {talentCards.map((role) => (
            <a className="cg-role-card" href={`#/jobs?category=${encodeURIComponent(role.title)}`} key={role.number}>
              <img src={role.image} alt={role.alt} />
              <span className="cg-role-shade" />
              <span className="cg-role-label"><small>{role.number}</small><strong>{role.title}</strong><span>Explore roles ↗</span></span>
            </a>
          ))}
        </div>
      </section>

      <section className="cg-section cg-how-section">
        <div className="cg-section-heading">
          <div><span className="cg-eyebrow">Your next chapter, made simpler</span><h2>How Cyber Girl <em>works.</em></h2></div>
          <p>From first hello to your next opportunity, you stay in control of your journey.</p>
        </div>
        <div className="cg-how-grid">
          {[
            ['01', 'Create your profile', 'Share your strengths, work preferences, and the kind of role you want next.'],
            ['02', 'Find your fit', 'Explore opportunities with transparent schedules, locations, and compensation.'],
            ['03', 'Make your first impression', 'Save roles, apply, and introduce yourself to teams looking for your skills.'],
          ].map(([number, title, copy]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </section>

      <section className="cg-featured-section">
        <div className="cg-section cg-featured-inner">
          <div className="cg-section-heading">
            <div><span className="cg-eyebrow">A little inspiration</span><h2>Opportunities to <em>explore.</em></h2></div>
            <a className="cg-text-link" href="#/jobs">See the job board <span aria-hidden="true">→</span></a>
          </div>
          {jobsError && <p className="cg-inline-alert" role="status">{jobsError} Showing samples instead.</p>}
          {jobs.length === 0 && <p className="cg-demo-notice">Sample listings—not verified real opportunities.</p>}
          <div className="cg-featured-grid">
            {(jobs.length ? jobs : demoJobs.slice(0, 3)).map((job) => (
              <a className="cg-featured-card" href="#/jobs" key={job._id}>
                <span className="cg-company-mark">{job.company.slice(0, 1)}</span>
                <span className="cg-job-type">{job.employmentType}</span>
                <h3>{job.title}</h3>
                <p>{job.company} · {job.location}</p>
                <span className="cg-card-bottom">{job.hoursPerWeek} hrs / week <span aria-hidden="true">↗</span></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="cg-section cg-testimonials">
        <div className="cg-testimonial-quote">“</div>
        <span className="cg-eyebrow">Women supporting women</span>
        <h2>There's room for <em>all of us.</em></h2>
        <div className="cg-testimonial-grid">
          <blockquote><p>“A thoughtful space to make my experience visible and discover work that fits the way I want to grow.”</p><footer>Sample candidate testimonial · illustrative only</footer></blockquote>
          <blockquote><p>“The focus on clear expectations helps us connect with talented people who can make a real impact.”</p><footer>Sample recruiter testimonial · illustrative only</footer></blockquote>
        </div>
      </section>

      <section className="cg-community-banner">
        <div><span className="cg-eyebrow">A career is more than a title</span><h2>Learn, connect, and find your people.</h2><p>Get practical guidance for your next move, from a standout introduction video to a profile that tells your story.</p></div>
        <a className="cg-button cg-button-light" href="#/video">Make your first impression <span aria-hidden="true">↗</span></a>
      </section>

      <section className="cg-section cg-faq-section">
        <div className="cg-section-intro"><span className="cg-eyebrow">Good to know</span><h2>A few things you might be <em>wondering.</em></h2></div>
        <div className="cg-faq-list">
          <details><summary>Are job listings verified?</summary><p>Listings labelled as samples are illustrative only and are not verified real opportunities. Recruiter-posted listings are connected to registered accounts; always confirm role details directly with the employer.</p></details>
          <details><summary>Can I choose flexible or part-time work?</summary><p>Yes. The job board includes full-time, part-time, and flexible-schedule roles, with expected hours and scheduling details shown on each listing.</p></details>
          <details><summary>Who can see my candidate profile?</summary><p>Candidate profiles are discoverable by signed-in recruiters by default. You can turn recruiter discovery off from your candidate profile settings at any time.</p></details>
          <details><summary>Who can browse and apply for jobs?</summary><p>Cyber Girl is designed to champion women in technology, and job browsing and applications are open to candidates of any gender. We do not use gender to decide who can search or apply.</p></details>
          <details><summary>How do I apply for a role?</summary><p>Create a candidate account, explore a live recruiter-posted role, and apply from the job details. Sample listings cannot accept applications.</p></details>
        </div>
      </section>

      <section className="cg-newsletter">
        <div><span className="cg-eyebrow">A note for your next chapter</span><h2>Good things are <em>growing.</em></h2><p>Get platform updates and career inspiration in your inbox.</p></div>
        <form onSubmit={subscribe}><label className="cg-sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" placeholder="Your email address" value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} required /><button className="cg-button" type="submit">Subscribe <span aria-hidden="true">→</span></button><span className="cg-form-feedback" role="status">{newsletterMessage || newsletterError}</span></form>
      </section>
    </main>
  );
}

function HeroMotionVideo({ poster }) {
  const videoRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = (event) => setReducedMotion(event.matches);
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion) {
      video.pause();
      setPlaying(false);
    } else {
      video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, [reducedMotion]);

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try {
        await video.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  return (
    <>
      <video
        ref={videoRef}
        className="cg-hero-video"
        autoPlay={!reducedMotion}
        loop
        muted
        playsInline
        preload="metadata"
        poster={poster}
        aria-label="Cyber Girl homepage motion video"
      >
        <source src="/videos/16-10.mp4" type="video/mp4" />
      </video>
      <button
        className="cg-motion-toggle"
        type="button"
        onClick={togglePlayback}
        aria-label={playing ? 'Pause homepage motion' : 'Play homepage motion'}
        aria-pressed={playing}
      >
        <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
        {playing ? 'Pause motion' : 'Play motion'}
      </button>
    </>
  );
}

export default HomePage;
