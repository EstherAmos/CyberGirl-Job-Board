import { useEffect, useState } from 'react';
import { api, apiFile } from '../lib/api.js';

const recruiterNav = [
  ['overview', '▦', 'Overview'],
  ['jobs', '▤', 'Manage jobs'],
  ['candidates', '◎', 'Find candidates'],
  ['post', '+', 'Post a job'],
];

const emptyJob = {
  title: '', category: '', location: 'Remote', eligibleCountries: 'Worldwide',
  employmentType: 'Full-time', schedule: '', hoursPerWeek: 40, timezone: '',
  salaryMin: '', salaryMax: '', currency: 'USD', payBasis: 'per year',
  description: '', requiredSkills: '', experience: '', deadline: '',
};

function RecruiterDashboard({ user, onSignOut }) {
  const [tab, setTab] = useState('overview');
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [jobForm, setJobForm] = useState(emptyJob);
  const [editingJob, setEditingJob] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadJobs() {
    const result = await api('/jobs/mine');
    setJobs(result.jobs);
  }

  useEffect(() => {
    loadJobs().catch((requestError) => setError(`Employer workspace could not be loaded: ${requestError.message}`));
  }, []);

  async function searchCandidates(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSelectedCandidate(null);
    try {
      const result = await api(`/candidates?search=${encodeURIComponent(search)}`);
      setCandidates(result.candidates);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function openCandidate(candidate) {
    setError('');
    setSelectedCandidate(candidate);
    try {
      await api(`/candidates/${candidate._id}/view`, { method: 'POST', body: {} });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function postJob(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    const body = {
      ...jobForm,
      hoursPerWeek: Number(jobForm.hoursPerWeek),
      salaryMin: jobForm.salaryMin ? Number(jobForm.salaryMin) : null,
      salaryMax: jobForm.salaryMax ? Number(jobForm.salaryMax) : null,
      eligibleCountries: jobForm.eligibleCountries.split(',').map((item) => item.trim()).filter(Boolean),
      requiredSkills: jobForm.requiredSkills.split(',').map((item) => item.trim()).filter(Boolean),
      deadline: jobForm.deadline || null,
    };
    try {
      if (editingJob) {
        await api(`/jobs/${editingJob._id}`, { method: 'PATCH', body });
        setMessage('Your job post has been updated.');
      } else {
        await api('/jobs', { method: 'POST', body });
        setMessage('Your job post is live on the Cyber Girl job board.');
      }
      setJobForm(emptyJob);
      setEditingJob(null);
      await loadJobs();
      setTab('jobs');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function closeJob(jobId) {
    setError('');
    try {
      await api(`/jobs/${jobId}`, { method: 'DELETE' });
      setJobs((current) => current.filter((job) => job._id !== jobId));
      setMessage('The job post has been closed.');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function editJob(job) {
    setEditingJob(job);
    setJobForm({
      ...emptyJob,
      ...job,
      eligibleCountries: (job.eligibleCountries || []).join(', '),
      requiredSkills: (job.requiredSkills || []).join(', '),
      deadline: job.deadline ? new Date(job.deadline).toISOString().slice(0, 10) : '',
    });
    setTab('post');
  }

  async function viewApplications(job) {
    setSelectedJob(job);
    setError('');
    setApplications([]);
    try {
      const result = await api(`/jobs/${job._id}/applications`);
      setApplications(result.applications);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateStatus(jobId, applicationId, status) {
    setError('');
    try {
      const result = await api(`/jobs/${jobId}/applications/${applicationId}/status`, { method: 'PATCH', body: { status } });
      setApplications((current) => current.map((item) => item._id === applicationId ? { ...item, status: result.application.status } : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const company = user.recruiterProfile?.companyName || 'Your company';
  return (
    <main className="cg-dashboard cg-recruiter-dashboard">
      <aside className="cg-dashboard-side">
        <a className="cg-dash-brand" href="#/">Cyber Girl<span>✳</span></a>
        <div className="cg-company-chip"><span>{company.slice(0, 1)}</span><div><strong>{company}</strong><small>Employer workspace</small></div></div>
        <p className="cg-side-label">WORKSPACE</p>
        <nav aria-label="Recruiter dashboard">
          {recruiterNav.map(([id, icon, label]) => <button key={id} type="button" className={tab === id ? 'is-active' : ''} onClick={() => { setTab(id); setSelectedJob(null); }}>{<span aria-hidden="true">{icon}</span>}{label}</button>)}
          <a href="#/about"><span aria-hidden="true">✦</span>About Cyber Girl</a>
        </nav>
        <button className="cg-side-signout" type="button" onClick={onSignOut}>↗ Sign out</button>
      </aside>

      <section className="cg-dashboard-main">
        <header className="cg-dash-topbar"><div><span className="cg-eyebrow">Recruiter workspace</span><h1>{tab === 'overview' ? `Good to see you, ${user.name?.split(' ')[0] || 'there'}.` : tab === 'post' && editingJob ? 'Edit job post' : recruiterNav.find(([id]) => id === tab)?.[2] || 'Employer workspace'}</h1></div><button className="cg-button cg-button-compact" type="button" onClick={() => { setEditingJob(null); setJobForm(emptyJob); setTab('post'); setSelectedJob(null); }}>Post a role <span aria-hidden="true">+</span></button></header>
        {error && <p className="cg-inline-alert" role="alert">{error}</p>}
        {message && <p className="cg-inline-success" role="status">{message}</p>}

        {tab === 'overview' && <>
          <div className="cg-dash-welcome cg-recruiter-welcome"><div><span className="cg-eyebrow">Talent is everywhere</span><h2>Find the perspective your team is missing.</h2><p>Share a transparent opportunity and meet women building the future of technology.</p><button className="cg-button cg-button-light" type="button" onClick={() => setTab('post')}>Create a job post <span aria-hidden="true">→</span></button></div><div className="cg-welcome-sparkle">✧</div></div>
          <div className="cg-stat-grid"><article><span>Active job posts</span><strong>{jobs.filter((job) => job.isActive).length}</strong><button type="button" onClick={() => setTab('jobs')}>Manage your roles →</button></article><article><span>Applications received</span><strong>{jobs.reduce((total, job) => total + (job.applicationCount || 0), 0)}</strong><small>Open a job to review applicants</small></article><article><span>Company</span><strong className="cg-stat-company">{company}</strong><button type="button" onClick={() => setTab('jobs')}>View workspace →</button></article></div>
          <div className="cg-dash-section-heading"><div><span className="cg-eyebrow">Your openings</span><h2>Recently posted roles</h2></div><button className="cg-text-link" type="button" onClick={() => setTab('jobs')}>Manage all →</button></div>
          <JobManagement jobs={jobs.slice(0, 3)} onClose={closeJob} onApplications={viewApplications} onEdit={editJob} />
          <div className="cg-dash-callout"><span>◎</span><div><strong>Candidate discovery is opt-in and recruiter-only</strong><p>Find visible candidate profiles, review their professional skills, and keep applicant conversations in your own process.</p></div><button type="button" onClick={() => setTab('candidates')}>Find talent →</button></div>
        </>}

        {tab === 'jobs' && <section className="cg-dashboard-panel"><div className="cg-dash-section-heading"><div><span className="cg-eyebrow">Your opportunities</span><h2>Manage job posts</h2></div><button className="cg-button cg-button-compact" type="button" onClick={() => { setEditingJob(null); setJobForm(emptyJob); setTab('post'); }}>Post a job +</button></div><JobManagement jobs={jobs} onClose={closeJob} onApplications={viewApplications} onEdit={editJob} />{selectedJob && <ApplicationsPanel job={selectedJob} applications={applications} onStatus={updateStatus} />}{!jobs.length && <div className="cg-empty-state"><span>▤</span><h3>Your next great hire starts with a clear role</h3><p>Create a job post with transparent hours, location, and schedule expectations.</p><button className="cg-button" type="button" onClick={() => setTab('post')}>Create a job post</button></div>}</section>}

        {tab === 'post' && <section className="cg-dashboard-panel"><span className="cg-eyebrow">Tell the story of the role</span><h2>{editingJob ? 'Edit opportunity' : 'Post an opportunity'}</h2><p className="cg-form-intro">Clear salary, location, and scheduling details help candidates understand if a role fits.</p><form className="cg-form-grid cg-profile-form" onSubmit={postJob}>
          <label>Job title<input required maxLength="140" value={jobForm.title} onChange={(event) => setJobForm({ ...jobForm, title: event.target.value })} /></label>
          <label>Technology category<input required placeholder="e.g. Cybersecurity" value={jobForm.category} onChange={(event) => setJobForm({ ...jobForm, category: event.target.value })} /></label>
          <label>Location<input value={jobForm.location} onChange={(event) => setJobForm({ ...jobForm, location: event.target.value })} /></label>
          <label>Eligible countries<input required placeholder="Worldwide or country list" value={jobForm.eligibleCountries} onChange={(event) => setJobForm({ ...jobForm, eligibleCountries: event.target.value })} /></label>
          <label>Employment type<select value={jobForm.employmentType} onChange={(event) => setJobForm({ ...jobForm, employmentType: event.target.value })}><option>Full-time</option><option>Part-time</option><option>Flexible schedule</option></select></label>
          <label>Expected hours per week<input type="number" min="20" max="168" required value={jobForm.hoursPerWeek} onChange={(event) => setJobForm({ ...jobForm, hoursPerWeek: event.target.value })} /><small>Set a minimum commitment of 20 hours weekly.</small></label>
          <label>Working schedule<input required placeholder="Fixed hours or self-scheduled details" value={jobForm.schedule} onChange={(event) => setJobForm({ ...jobForm, schedule: event.target.value })} /></label>
          <label>Required time zone<input required placeholder="e.g. UTC−5 to UTC+2" value={jobForm.timezone} onChange={(event) => setJobForm({ ...jobForm, timezone: event.target.value })} /></label>
          <label>Salary minimum<input type="number" min="0" value={jobForm.salaryMin} onChange={(event) => setJobForm({ ...jobForm, salaryMin: event.target.value })} /></label>
          <label>Salary maximum<input type="number" min="0" value={jobForm.salaryMax} onChange={(event) => setJobForm({ ...jobForm, salaryMax: event.target.value })} /></label>
          <label>Currency<input required maxLength="3" value={jobForm.currency} onChange={(event) => setJobForm({ ...jobForm, currency: event.target.value.toUpperCase() })} /></label>
          <label>Pay basis<input placeholder="per year, per month, per hour" value={jobForm.payBasis} onChange={(event) => setJobForm({ ...jobForm, payBasis: event.target.value })} /></label>
          <label>Experience<input placeholder="e.g. 3+ years" value={jobForm.experience} onChange={(event) => setJobForm({ ...jobForm, experience: event.target.value })} /></label>
          <label>Application deadline<input type="date" value={jobForm.deadline} onChange={(event) => setJobForm({ ...jobForm, deadline: event.target.value })} /></label>
          <label className="cg-form-wide">Required skills<input required placeholder="React, TypeScript, accessibility…" value={jobForm.requiredSkills} onChange={(event) => setJobForm({ ...jobForm, requiredSkills: event.target.value })} /></label>
          <label className="cg-form-wide">Role description<textarea required rows="6" maxLength="8000" value={jobForm.description} onChange={(event) => setJobForm({ ...jobForm, description: event.target.value })} /></label>
          <button type="submit" className="cg-button cg-form-wide" disabled={loading}>{loading ? 'Saving…' : editingJob ? 'Save job changes' : 'Publish opportunity'} <span aria-hidden="true">↗</span></button>
        </form></section>}

        {tab === 'candidates' && <section className="cg-dashboard-panel"><span className="cg-eyebrow">Discover talent on her terms</span><h2>Find candidates</h2><p className="cg-form-intro">Only profiles open to recruiter discovery appear here. Contact details and CV files stay private.</p><form className="cg-search-form" onSubmit={searchCandidates}><label className="cg-sr-only" htmlFor="candidate-search">Search candidates by role, skill, or name</label><input id="candidate-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search role, skill, or name" /><button className="cg-button" disabled={loading}>{loading ? 'Searching…' : 'Search talent'} <span aria-hidden="true">⌕</span></button></form>
          {candidates.length > 0 ? <div className="cg-candidate-grid">{candidates.map((candidate) => <article key={candidate._id}><span className="cg-candidate-avatar">{candidate.name.slice(0, 1)}</span><span className="cg-eyebrow">{candidate.candidateProfile?.category || 'Technology professional'}</span><h3>{candidate.name}</h3><p>{candidate.candidateProfile?.professionalTitle || 'Professional'} · {candidate.country || candidate.city || 'Location not specified'}</p><p>{candidate.candidateProfile?.yearsExperience || 0} years experience</p><div className="cg-skill-chips">{(candidate.candidateProfile?.technicalSkills || []).slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div><button className="cg-text-link" type="button" onClick={() => openCandidate(candidate)}>View profile →</button></article>)}</div> : <div className="cg-empty-state"><span>◎</span><h3>Search for your next teammate</h3><p>Enter a skill, role, or name to discover candidates who have chosen to be visible.</p></div>}
          {selectedCandidate && <CandidateDetails candidate={selectedCandidate} />}
        </section>}
        <div className="cg-sidebar-foot">© 2026 Cyber Girl · Employer space</div>
      </section>
    </main>
  );
}

function JobManagement({ jobs, onClose, onApplications, onEdit }) {
  if (!jobs.length) return null;
  return <div className="cg-dash-job-list cg-management-list">{jobs.map((job) => <article key={job._id}><span className="cg-company-mark">{job.title.slice(0, 1)}</span><div><h3>{job.title}</h3><p>{job.employmentType} · {job.hoursPerWeek} hrs/week · {job.isActive ? 'Active' : 'Closed'}</p></div><button type="button" onClick={() => onEdit(job)}>Edit</button><button type="button" onClick={() => onApplications(job)}>Applications ({job.applicationCount || 0})</button>{job.isActive && <button type="button" onClick={() => onClose(job._id)}>Close role</button>}</article>)}</div>;
}

function ApplicationsPanel({ job, applications, onStatus }) {
  return <section className="cg-applications-panel"><h3>Applicants for {job.title}</h3>{applications.length ? applications.map((application) => <article key={application._id}><div><strong>{application.candidate?.name || 'Candidate'}</strong><p>{application.candidate?.candidateProfile?.professionalTitle || ''} · {new Date(application.createdAt).toLocaleDateString()}</p></div><select aria-label={`Update status for ${application.candidate?.name || 'candidate'}`} value={application.status} onChange={(event) => onStatus(job._id, application._id, event.target.value)}><option>Submitted</option><option>In review</option><option>Interview</option><option>Not selected</option></select></article>) : <p>No applications have been received for this role yet.</p>}</section>;
}

function CandidateDetails({ candidate }) {
  const profile = candidate.candidateProfile || {};
  const photoId = typeof profile.profilePhoto === 'string' ? profile.profilePhoto : profile.profilePhoto?._id;
  const videoId = typeof profile.introVideo === 'string' ? profile.introVideo : profile.introVideo?._id;
  const [photoUrl, setPhotoUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [mediaError, setMediaError] = useState('');

  useEffect(() => {
    let active = true;
    const urls = [];
    async function loadMedia() {
      try {
        const [photo, video] = await Promise.all([
          photoId ? apiFile(`/uploads/${photoId}`) : Promise.resolve(null),
          videoId ? apiFile(`/uploads/${videoId}`) : Promise.resolve(null),
        ]);
        if (!active) return;
        if (photo) {
          const url = URL.createObjectURL(photo);
          urls.push(url);
          setPhotoUrl(url);
        }
        if (video) {
          const url = URL.createObjectURL(video);
          urls.push(url);
          setVideoUrl(url);
        }
      } catch (error) {
        if (active) setMediaError(error.message);
      }
    }
    loadMedia();
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [photoId, videoId]);

  return <article className="cg-candidate-details"><div className="cg-candidate-detail-head">{photoUrl ? <img src={photoUrl} alt="" /> : <span className="cg-candidate-avatar">{candidate.name.slice(0, 1)}</span>}<div><span className="cg-eyebrow">Candidate profile</span><h3>{candidate.name}</h3></div></div><p>{profile.professionalTitle} · {candidate.city}{candidate.country ? `, ${candidate.country}` : ''}</p><p>{profile.biography || 'This candidate has not added a biography yet.'}</p><h4>Technical skills</h4><div className="cg-skill-chips">{(profile.technicalSkills || []).map((skill) => <span key={skill}>{skill}</span>)}</div><h4>Preferred roles</h4><p>{(profile.preferredRoles || []).join(', ') || 'Not specified'}</p>{videoUrl && <><h4>Video introduction</h4><video className="cg-candidate-video" src={videoUrl} controls playsInline aria-label={`${candidate.name}'s video introduction`} /></>}{mediaError && <p className="cg-inline-alert" role="status">{mediaError}</p>}<p>Recruiter discovery is enabled for this profile. Candidate contact details and CV remain private.</p></article>;
}

export default RecruiterDashboard;
