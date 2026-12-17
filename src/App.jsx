import { useEffect, useState } from 'react';
import AccountPage from './pages/AccountPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import CandidateDashboard from './pages/CandidateDashboard.jsx';
import HomePage from './pages/HomePage.jsx';
import JobsPage from './pages/JobsPage.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';
import VideoGuidePage from './pages/VideoGuidePage.jsx';
import { api, clearSession } from './lib/api.js';

function currentPath() {
  const hash = window.location.hash.slice(1);
  return (hash.split('?')[0] || '/').replace(/\/+$/, '') || '/';
}

function PlatformHeader({ user, onSignOut }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const closeMenu = () => setMenuOpen(false);
    window.addEventListener('hashchange', closeMenu);
    return () => window.removeEventListener('hashchange', closeMenu);
  }, []);

  return (
    <header className="cg-header">
      <a className="cg-brand" href="#/" aria-label="Cyber Girl home">Cyber Girl<span>✳</span></a>
      <button className="cg-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="cg-primary-nav" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'} <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span></button>
      <nav id="cg-primary-nav" className={menuOpen ? 'is-open' : ''} aria-label="Main navigation">
        <a href="#/jobs">Find a job</a>
        <a href="#/about">About us</a>
        <a href="#/video">Career resources</a>
        <a href="#/signup/recruiter">For employers</a>
        {user ? <>
          <a className="cg-nav-login" href={user.role === 'candidate' ? '#/candidate' : '#/recruiter'}>My dashboard</a>
          <button className="cg-nav-signout" type="button" onClick={onSignOut}>Sign out</button>
        </> : <>
          <a className="cg-nav-login" href="#/login/candidate">Log in</a>
          <a className="cg-button cg-button-compact" href="#/signup/candidate">Join the community <span aria-hidden="true">↗</span></a>
        </>}
      </nav>
    </header>
  );
}

function PlatformFooter() {
  return (
    <footer className="cg-footer">
      <div className="cg-footer-main">
        <div><a className="cg-brand" href="#/">Cyber Girl<span>✳</span></a><p>More women. More ideas.<br />A brighter future in technology.</p></div>
        <div><strong>Explore</strong><a href="#/jobs">Find a job</a><a href="#/signup/candidate">Candidate sign up</a><a href="#/signup/recruiter">Hire talent</a></div>
        <div><strong>Discover</strong><a href="#/about">About us</a><a href="#/video">Video introduction guide</a><a href="mailto:estheramos3231@gmail.com">Contact Cyber Girl</a></div>
        <div className="cg-footer-note"><span className="cg-eyebrow">Your next chapter</span><p>A place for women in tech to find opportunity and community.</p></div>
      </div>
      <div className="cg-footer-bottom"><span>© 2026 Cyber Girl</span><span>Sample testimonials and demo opportunities are clearly marked.</span><a href="#/about">Our mission →</a></div>
    </footer>
  );
}

function App() {
  const [path, setPath] = useState(currentPath);
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('cybergirl-user') || 'null'); } catch { return null; }
  });
  const [sessionError, setSessionError] = useState('');
  const [restoring, setRestoring] = useState(Boolean(sessionStorage.getItem('cybergirl-token')));

  useEffect(() => {
    const updatePath = () => setPath(currentPath());
    window.addEventListener('hashchange', updatePath);
    return () => window.removeEventListener('hashchange', updatePath);
  }, []);

  useEffect(() => {
    if (!sessionStorage.getItem('cybergirl-token')) return undefined;
    let active = true;
    api('/auth/me')
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
          sessionStorage.setItem('cybergirl-user', JSON.stringify(currentUser));
        }
      })
      .catch((error) => {
        if (active) {
          clearSession();
          setUser(null);
          setSessionError(`Your saved session could not be restored: ${error.message}`);
        }
      })
      .finally(() => { if (active) setRestoring(false); });
    return () => { active = false; };
  }, []);

  function signOut() {
    clearSession();
    setUser(null);
    window.location.hash = '#/';
  }

  function onAuthenticated(authenticatedUser) {
    setUser(authenticatedUser);
    window.location.hash = authenticatedUser.role === 'candidate' ? '#/candidate' : '#/recruiter';
  }

  let page;
  if (path === '/jobs') page = <JobsPage user={user} />;
  else if (path === '/about') page = <AboutPage />;
  else if (path === '/video') page = <VideoGuidePage user={user} />;
  else if (path === '/login/candidate' || path === '/login/recruiter') {
    page = <AccountPage key={path} mode="login" role={path.split('/')[2]} onAuthenticated={onAuthenticated} />;
  } else if (path === '/signup/candidate' || path === '/signup/recruiter') {
    page = <AccountPage key={path} mode="signup" role={path.split('/')[2]} onAuthenticated={onAuthenticated} />;
  } else if (path === '/candidate') {
    page = user?.role === 'candidate'
      ? <CandidateDashboard user={user} onSignOut={signOut} />
      : <AccountPage key="candidate-login" mode="login" role="candidate" onAuthenticated={onAuthenticated} />;
  } else if (path === '/recruiter') {
    page = user?.role === 'recruiter'
      ? <RecruiterDashboard user={user} onSignOut={signOut} />
      : <AccountPage key="recruiter-login" mode="login" role="recruiter" onAuthenticated={onAuthenticated} />;
  } else page = <HomePage />;

  const isWorkspace = path === '/candidate' || path === '/recruiter';
  const isAuth = path.startsWith('/login') || path.startsWith('/signup') || isWorkspace;
  return (
    <div className="cg-app">
      {!isAuth && <PlatformHeader user={user} onSignOut={signOut} />}
      {sessionError && !restoring && <p className="cg-session-alert" role="status">{sessionError}</p>}
      {restoring ? <div className="cg-loading-page" role="status"><span>✦</span> Restoring your secure session…</div> : page}
      {!isAuth && !restoring && <PlatformFooter />}
    </div>
  );
}

export default App;
