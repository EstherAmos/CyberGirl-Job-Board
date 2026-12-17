import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import demoJobs from '../data/demoJobs.js';
import VideoGuidePage from './VideoGuidePage.jsx';

const dashboardNav = [
  ['overview', '▦', 'Overview'],
  ['applications', '↗', 'My applications'],
  ['saved', '♡', 'Saved jobs'],
  ['profile', '◎', 'Edit profile'],
  ['video', '▶', 'Video introduction'],
  ['settings', '⚙', 'Account settings'],
];

function completion(profile = {}, user = {}) {
  const checks = [
    Boolean(user.name), Boolean(user.country), Boolean(user.timezone),
    Boolean(profile.professionalTitle), Boolean(profile.category),
    Boolean(profile.technicalSkills?.length), Boolean(profile.biography),
    Boolean(profile.employmentTypes?.length), Boolean(profile.profilePhoto),
    Boolean(profile.cv), Boolean(profile.introVideo),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function CandidateDashboard({ user, onSignOut }) {
  const [tab, setTab] = useState('overview');
  const [profile, setProfile] = useState(user);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [profileViews, setProfileViews] = useState(0);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const savedIds = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('cybergirl-saved-jobs') || '[]'); } catch { return []; }
  }, [tab]);
  const candidateProfile = profile.candidateProfile || {};
  const percent = completion(candidateProfile, profile);

  useEffect(() => {
    Promise.all([api('/candidates/me'), api('/candidates/me/applications'), api('/jobs')])
      .then(([candidate, applicationResult, jobResult]) => {
        setProfile(candidate.user);
        setProfileViews(candidate.profileViews);
        setApplications(applicationResult.applications);
        setJobs(jobResult.jobs);
      })
      .catch((requestError) => setError(`Dashboard data could not be loaded: ${requestError.message}`));
  }, []);

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    const form = new FormData(event.currentTarget);
    const fields = Object.fromEntries(form.entries());
    const listFields = ['technicalSkills', 'softSkills', 'preferredRoles', 'eligibleCountries', 'timezones', 'languages', 'preferredIndustries', 'education', 'certifications', 'experience', 'employmentTypes'];
    listFields.forEach((key) => {
      const value = key === 'employmentTypes' ? form.getAll(key) : fields[key];
      fields[key] = Array.isArray(value) ? value : (value || '').split(',');
      fields[key] = fields[key].map((item) => item.trim()).filter(Boolean);
    });
    fields.hoursPerWeek = Number(fields.hoursPerWeek || 0);
    fields.yearsExperience = Number(fields.yearsExperience || 0);
    fields.openToContract = form.has('openToContract');
    fields.profileVisible = form.has('profileVisible');
    try {
      const result = await api('/candidates/me', {
        method: 'PATCH',
        body: { name: fields.name, country: fields.country, city: fields.city, timezone: fields.timezone, candidateProfile: fields },
      });
      setProfile(result.user);
      setMessage('Your profile has been updated.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function upload(kind, file) {
    if (!file) return;
    setError('');
    setMessage('');
    const formData = new FormData();
    formData.append('kind', kind);
    formData.append('file', file);
    try {
      await api('/uploads', { method: 'POST', body: formData });
      const result = await api('/candidates/me');
      setProfile(result.user);
      setMessage('Your file has been uploaded to your profile.');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const listingById = new Map([...jobs, ...demoJobs].map((job) => [job._id, job]));
  const visibleApplications = applications.filter((application) => application.job);
  const savedJobs = savedIds.map((id) => listingById.get(id)).filter(Boolean);

  return (
    <main className="cg-dashboard">
      <aside className="cg-dashboard-side">
        <a className="cg-dash-brand" href="#/">Cyber Girl<span>✳</span></a>
        <p className="cg-side-label">YOUR SPACE</p>
        <nav aria-label="Candidate dashboard">
          {dashboardNav.map(([id, icon, label]) => <button key={id} type="button" className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}><span aria-hidden="true">{icon}</span>{label}</button>)}
          <a href="#/jobs"><span aria-hidden="true">⌕</span>Explore jobs</a>
          <a href="#/video"><span aria-hidden="true">✦</span>Career resources</a>
        </nav>
        <button className="cg-side-signout" type="button" onClick={onSignOut}>↗ Sign out</button>
      </aside>

      <section className="cg-dashboard-main">
        <header className="cg-dash-topbar"><div><span className="cg-eyebrow">Candidate workspace</span><h1>{tab === 'overview' ? `Welcome back, ${profile.name?.split(' ')[0] || 'there'}.` : dashboardNav.find(([id]) => id === tab)?.[2] || 'Your workspace'}</h1></div><a className="cg-button cg-button-compact" href="#/jobs">Explore jobs <span aria-hidden="true">↗</span></a></header>
        {error && <p className="cg-inline-alert" role="alert">{error}</p>}
        {message && <p className="cg-inline-success" role="status">{message}</p>}

        {tab === 'overview' && <>
          <div className="cg-dash-welcome"><div><span className="cg-eyebrow">One step at a time</span><h2>Your skills have a place here.</h2><p>Keep your profile fresh and explore roles that fit your ambitions.</p><a className="cg-button cg-button-light" href="#/jobs">Find your next role <span aria-hidden="true">→</span></a></div><div className="cg-welcome-sparkle">✦</div></div>
          <div className="cg-stat-grid">
            <article><span>Profile completion</span><strong>{percent}%</strong><div className="cg-meter"><span style={{ width: `${percent}%` }} /></div><button type="button" onClick={() => setTab('profile')}>Complete profile →</button></article>
            <article><span>Applications sent</span><strong>{visibleApplications.length}</strong><button type="button" onClick={() => setTab('applications')}>Track applications →</button></article>
            <article><span>Profile views</span><strong>{profileViews}</strong><small>From recruiter accounts</small></article>
          </div>
          <div className="cg-dash-section-heading"><div><span className="cg-eyebrow">Thoughtful matches</span><h2>Recommended opportunities</h2></div><a className="cg-text-link" href="#/jobs">View all jobs →</a></div>
          <div className="cg-dash-job-list">{(jobs.length ? jobs.slice(0, 3) : demoJobs.slice(0, 3)).map((job) => <article key={job._id}><span className="cg-company-mark">{job.company.slice(0, 1)}</span><div><h3>{job.title}</h3><p>{job.company} · {job.employmentType} · {job.hoursPerWeek} hrs/week</p></div><a href="#/jobs">View role ↗</a></article>)}</div>
          {!jobs.length && <p className="cg-demo-notice">Sample listings—not verified real opportunities.</p>}
          <div className="cg-dash-callout"><span>▶</span><div><strong>Make your first impression</strong><p>A short introduction video can bring your profile to life.</p></div><button type="button" onClick={() => setTab('video')}>Visit video centre →</button></div>
        </>}

        {tab === 'applications' && <section className="cg-dashboard-panel"><div className="cg-dash-section-heading"><div><span className="cg-eyebrow">Stay in the loop</span><h2>Your applications</h2></div></div>{visibleApplications.length ? <div className="cg-table-wrap"><table><thead><tr><th>Role</th><th>Company</th><th>Applied</th><th>Status</th></tr></thead><tbody>{visibleApplications.map((application) => <tr key={application._id}><td>{application.job.title}</td><td>{application.job.company}</td><td>{new Date(application.createdAt).toLocaleDateString()}</td><td><span className="cg-status-pill">{application.status}</span></td></tr>)}</tbody></table></div> : <div className="cg-empty-state"><span>↗</span><h3>Your next opportunity is out there</h3><p>Applications you submit to live listings will appear here.</p><a className="cg-button" href="#/jobs">Explore live roles</a></div>}</section>}

        {tab === 'saved' && <section className="cg-dashboard-panel"><span className="cg-eyebrow">Keep your shortlist close</span><h2>Saved opportunities</h2>{savedJobs.length ? <div className="cg-dash-job-list">{savedJobs.map((job) => <article key={job._id}><span className="cg-company-mark">{job.company.slice(0, 1)}</span><div><h3>{job.title}</h3><p>{job.company} · {job.employmentType}</p></div><a href="#/jobs">View role ↗</a></article>)}</div> : <div className="cg-empty-state"><span>♡</span><h3>No saved roles just yet</h3><p>Save a job from the board to keep it here.</p><a className="cg-button" href="#/jobs">Browse jobs</a></div>}</section>}

        {tab === 'profile' && <section className="cg-dashboard-panel"><div className="cg-dash-section-heading"><div><span className="cg-eyebrow">Your story, your control</span><h2>Edit candidate profile</h2></div><span className="cg-status-pill">{percent}% complete</span></div>
          <form key={profile.updatedAt || profile._id || profile.id} className="cg-form-grid cg-profile-form" onSubmit={saveProfile}>
            <label>Full name<input name="name" required defaultValue={profile.name} /></label><label>Email address<input value={profile.email || ''} disabled /></label>
            <label>Phone<input name="phone" defaultValue={profile.phone || ''} /></label><label>Country<input name="country" defaultValue={profile.country || ''} /></label>
            <label>City<input name="city" defaultValue={profile.city || ''} /></label><label>Time zone<input name="timezone" defaultValue={profile.timezone || ''} /></label>
            <label>Professional title<input name="professionalTitle" defaultValue={candidateProfile.professionalTitle || ''} /></label><label>Technology category<input name="category" defaultValue={candidateProfile.category || ''} /></label>
            <label>Preferred job roles<input name="preferredRoles" defaultValue={(candidateProfile.preferredRoles || []).join(', ')} /></label><label>Years of experience<input type="number" min="0" name="yearsExperience" defaultValue={candidateProfile.yearsExperience || 0} /></label>
            <label className="cg-form-wide">Technical skills<input name="technicalSkills" defaultValue={(candidateProfile.technicalSkills || []).join(', ')} /></label>
            <label>Soft skills<input name="softSkills" defaultValue={(candidateProfile.softSkills || []).join(', ')} /></label><label>Languages<input name="languages" defaultValue={(candidateProfile.languages || []).join(', ')} /></label>
            <label>Countries eligible for work<input name="eligibleCountries" defaultValue={(candidateProfile.eligibleCountries || []).join(', ')} /></label><label>Time zones you can work with<input name="timezones" defaultValue={(candidateProfile.timezones || []).join(', ')} /></label>
            <label>Hours available weekly<input type="number" min="0" max="168" name="hoursPerWeek" defaultValue={candidateProfile.hoursPerWeek || 0} /></label><label>Availability<input name="availableFrom" defaultValue={candidateProfile.availableFrom || ''} /></label>
            <label>Preferred schedule<input name="preferredSchedule" defaultValue={candidateProfile.preferredSchedule || ''} /></label><label>Notice period<input name="noticePeriod" defaultValue={candidateProfile.noticePeriod || ''} /></label>
            <label className="cg-form-wide">Biography<textarea name="biography" maxLength="1500" rows="4" defaultValue={candidateProfile.biography || ''} /></label>
            <label>Portfolio URL<input type="url" name="portfolio" defaultValue={candidateProfile.portfolio || ''} /></label><label>LinkedIn profile<input type="url" name="linkedin" defaultValue={candidateProfile.linkedin || ''} /></label>
            <label>GitHub profile<input type="url" name="github" defaultValue={candidateProfile.github || ''} /></label><label>Education<input name="education" defaultValue={(candidateProfile.education || []).join(', ')} /></label>
            <label>Certifications<input name="certifications" defaultValue={(candidateProfile.certifications || []).join(', ')} /></label><label>Previous experience<input name="experience" defaultValue={(candidateProfile.experience || []).join(', ')} /></label>
            <label>Preferred industries<input name="preferredIndustries" defaultValue={(candidateProfile.preferredIndustries || []).join(', ')} /></label>
            <label>Preferred salary minimum<input type="number" min="0" name="salaryMin" defaultValue={candidateProfile.salaryMin ?? ''} /></label>
            <label>Preferred salary maximum<input type="number" min="0" name="salaryMax" defaultValue={candidateProfile.salaryMax ?? ''} /></label>
            <label>Preferred salary currency<input maxLength="3" name="salaryCurrency" defaultValue={candidateProfile.salaryCurrency || 'USD'} /></label>
            <label className="cg-form-wide">Career goals<textarea name="careerGoals" rows="3" maxLength="1000" defaultValue={candidateProfile.careerGoals || ''} /></label>
            <fieldset className="cg-form-wide cg-choice-field"><legend>Employment type</legend>{['Full-time', 'Part-time', 'Flexible schedule'].map((type) => <label className="cg-checkbox" key={type}><input type="checkbox" name="employmentTypes" value={type} defaultChecked={(candidateProfile.employmentTypes || []).includes(type)} />{type}</label>)}</fieldset>
            <label className="cg-checkbox cg-form-wide"><input type="checkbox" name="profileVisible" defaultChecked={candidateProfile.profileVisible !== false} />Allow signed-in recruiters to discover my profile</label>
            <label className="cg-checkbox cg-form-wide"><input type="checkbox" name="openToContract" defaultChecked={candidateProfile.openToContract} />Open to contract opportunities</label>
            <button type="submit" className="cg-button cg-form-wide" disabled={saving}>{saving ? 'Saving…' : 'Save profile changes'} <span aria-hidden="true">→</span></button>
          </form>
          <div className="cg-upload-grid"><UploadField title="Profile photo" kind="profilePhoto" current={candidateProfile.profilePhoto} onUpload={upload} /><UploadField title="CV or resume" kind="cv" current={candidateProfile.cv} onUpload={upload} /></div>
        </section>}

        {tab === 'video' && <VideoGuidePage user={profile} embedded />}
        {tab === 'settings' && <section className="cg-dashboard-panel"><span className="cg-eyebrow">Your account</span><h2>Account settings</h2><div className="cg-settings-list"><div><span>Account type</span><strong>Candidate</strong></div><div><span>Email address</span><strong>{profile.email}</strong></div><div><span>Recruiter discovery</span><strong>{candidateProfile.profileVisible === false ? 'Off' : 'On'}</strong></div></div><p className="cg-settings-note">Candidate profiles are discoverable to signed-in recruiters by default. Change this any time from Edit profile. Your email and CV are not shown in candidate search.</p><button className="cg-button cg-button-muted" type="button" onClick={() => setTab('profile')}>Manage profile privacy</button><button className="cg-button cg-settings-signout" type="button" onClick={onSignOut}>Sign out of Cyber Girl</button></section>}
        <div className="cg-sidebar-foot">© 2026 Cyber Girl · Candidate space</div>
      </section>
    </main>
  );
}

function UploadField({ title, kind, current, onUpload }) {
  return <label className="cg-mini-upload"><strong>{title}</strong><small>{current?.originalName || 'No file uploaded yet'}</small><input type="file" accept={kind === 'profilePhoto' ? 'image/jpeg,image/png' : '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document'} onChange={(event) => onUpload(kind, event.target.files?.[0])} /></label>;
}

export default CandidateDashboard;
