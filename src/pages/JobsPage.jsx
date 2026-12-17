import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import demoJobs from '../data/demoJobs.js';
import cybersecurityImage from '../assets/images/pexels-thisisengineering-3861969.jpg';
import roboticsImage from '../assets/images/pexels-mikhail-nilov-9241716.jpg';
import supportImage from '../assets/images/pexels-yankrukov-8867198.jpg';
import designImage from '../assets/images/pexels-shkrabaanthony-4348401.jpg';
import architectureImage from '../assets/images/pexels-rdne-10375963.jpg';
import developerImage from '../assets/images/pexels-gustavo-fring-5621942.jpg';

const categoryImages = [
  ['security', cybersecurityImage],
  ['robot', roboticsImage],
  ['support', supportImage],
  ['design', designImage],
  ['architect', architectureImage],
  ['software', developerImage],
];

function jobImage(job) {
  const category = `${job.category} ${job.title}`.toLowerCase();
  return categoryImages.find(([term]) => category.includes(term))?.[1] || developerImage;
}

function compensation(job) {
  if (job.salaryMin == null && job.salaryMax == null) return 'Compensation not listed';
  const amount = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
  const range = job.salaryMin != null && job.salaryMax != null
    ? `${amount.format(job.salaryMin)}–${amount.format(job.salaryMax)}`
    : amount.format(job.salaryMin ?? job.salaryMax);
  return `${job.currency || 'USD'} ${range} ${job.payBasis || 'per year'}`;
}

function savedIds() {
  try {
    return JSON.parse(localStorage.getItem('cybergirl-saved-jobs') || '[]');
  } catch {
    return [];
  }
}

function JobsPage({ user }) {
  const [allJobs, setAllJobs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [country, setCountry] = useState('');
  const [salaryFloor, setSalaryFloor] = useState('');
  const [saved, setSaved] = useState(savedIds);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const queryCategory = new URLSearchParams(window.location.hash.split('?')[1] || '').get('category');
    if (queryCategory) setSearch(queryCategory);
    api('/jobs')
      .then(({ jobs }) => setAllJobs(jobs))
      .catch((requestError) => setError(`Live job listings could not be loaded: ${requestError.message}`))
      .finally(() => setLoading(false));
  }, []);

  const listings = useMemo(() => {
    const source = allJobs.length ? allJobs : demoJobs;
    const term = search.trim().toLowerCase();
    return source.filter((job) => {
      const text = `${job.title} ${job.company} ${job.category} ${(job.requiredSkills || []).join(' ')}`.toLowerCase();
      const matchesSearch = !term || text.includes(term);
      const matchesCategory = !category || job.category === category;
      const matchesType = !employmentType || job.employmentType === employmentType;
      const countries = job.eligibleCountries || ['Worldwide'];
      const matchesCountry = !country || countries.some((item) => item.toLowerCase() === 'worldwide' || item.toLowerCase().includes(country.toLowerCase()));
      const matchesSalary = !salaryFloor || (job.salaryMax != null && Number(job.salaryMax) >= Number(salaryFloor));
      return matchesSearch && matchesCategory && matchesType && matchesCountry && matchesSalary;
    });
  }, [allJobs, search, category, employmentType, country, salaryFloor]);

  function toggleSaved(jobId) {
    const next = saved.includes(jobId) ? saved.filter((id) => id !== jobId) : [...saved, jobId];
    setSaved(next);
    localStorage.setItem('cybergirl-saved-jobs', JSON.stringify(next));
    setNotice(next.includes(jobId) ? 'Job saved to your list.' : 'Job removed from your saved list.');
  }

  async function apply(job) {
    setNotice('');
    if (job.isSample || String(job._id).startsWith('sample-')) {
      setNotice('This is a sample listing, not a verified opportunity. Applications are not available.');
      return;
    }
    if (!user || user.role !== 'candidate') {
      window.location.hash = '#/signup/candidate';
      return;
    }
    try {
      await api(`/jobs/${job._id}/apply`, { method: 'POST', body: {} });
      setNotice(`Your application for ${job.title} has been submitted.`);
    } catch (requestError) {
      setNotice(requestError.message);
    }
  }

  return (
    <main className="cg-board-page">
      <section className="cg-board-hero">
        <div><span className="cg-eyebrow">The opportunity board</span><h1>Find work that <em>fits.</em></h1><p>Discover tech roles with schedules, hours, and expectations made clear.</p></div>
        <div className="cg-board-hero-note"><span>✦</span><strong>Every path is different.</strong><small>Explore full-time, part-time, and self-scheduled work.</small></div>
      </section>

      <div className="cg-board-layout">
        <aside className="cg-filter-panel">
          <div className="cg-filter-heading"><h2>Find your fit</h2><button type="button" onClick={() => { setSearch(''); setCategory(''); setEmploymentType(''); setCountry(''); setSalaryFloor(''); }}>Clear filters</button></div>
          <label htmlFor="job-search">Search roles, companies, skills</label>
          <input id="job-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="e.g. product designer" />
          <label htmlFor="job-category">Technology category</label>
          <select id="job-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {[...new Set((allJobs.length ? allJobs : demoJobs).map((job) => job.category))].map((item) => <option key={item}>{item}</option>)}
          </select>
          <label htmlFor="job-type">Employment type</label>
          <select id="job-type" value={employmentType} onChange={(event) => setEmploymentType(event.target.value)}>
            <option value="">All work types</option><option>Full-time</option><option>Part-time</option><option>Flexible schedule</option>
          </select>
          <label htmlFor="job-country">Eligible country</label>
          <input id="job-country" value={country} onChange={(event) => setCountry(event.target.value)} placeholder="e.g. Kenya" />
          <label htmlFor="job-salary">Minimum salary / hourly rate</label>
          <input id="job-salary" type="number" min="0" value={salaryFloor} onChange={(event) => setSalaryFloor(event.target.value)} placeholder="Any amount" />
          <div className="cg-filter-tip"><span>◎</span><p>Flexible roles include their minimum weekly commitment and schedule expectations.</p></div>
        </aside>

        <section className="cg-listing-column" aria-label="Job listings">
          <div className="cg-results-heading"><div><span className="cg-eyebrow">Your next move</span><h2>{listings.length} opportunities <em>to explore</em></h2></div><span>{loading ? 'Loading roles…' : 'Updated as roles are posted'}</span></div>
          {error && <p className="cg-inline-alert" role="status">{error} Showing clearly labelled sample listings instead.</p>}
          {notice && <p className="cg-inline-success" role="status">{notice}</p>}
          {!allJobs.length && !loading && <p className="cg-demo-notice">Sample listings below are illustrative—not verified real opportunities. They cannot accept applications.</p>}
          <div className="cg-job-list">
            {listings.map((job) => (
              <article className={`cg-job-card${selected?._id === job._id ? ' is-selected' : ''}`} key={job._id}>
                <img src={job.image || jobImage(job)} alt="" />
                <div className="cg-job-card-content">
                  <div className="cg-job-meta"><span>{job.category}</span><span className={job.isSample || String(job._id).startsWith('sample-') ? 'cg-sample-pill' : 'cg-live-pill'}>{job.isSample || String(job._id).startsWith('sample-') ? 'Sample listing' : 'Recruiter posted'}</span></div>
                  <h3><button type="button" className="cg-job-title" onClick={() => setSelected(selected?._id === job._id ? null : job)}>{job.title}</button></h3>
                  <p>{job.company} <span>·</span> {job.location}</p>
                  <div className="cg-job-chips"><span>{job.employmentType}</span><span>{job.hoursPerWeek}+ hrs / week</span><span>{job.timezone}</span></div>
                  <div className="cg-job-card-bottom"><strong>{compensation(job)}</strong><div><button type="button" className="cg-icon-button" onClick={() => toggleSaved(job._id)} aria-label={saved.includes(job._id) ? 'Remove saved job' : 'Save job'}>{saved.includes(job._id) ? '♥' : '♡'}</button><button type="button" className="cg-button cg-button-compact" onClick={() => setSelected(selected?._id === job._id ? null : job)}>View role</button></div></div>
                </div>
              </article>
            ))}
            {!listings.length && <div className="cg-empty-state"><span>⌕</span><h3>No matching opportunities yet</h3><p>Try adjusting your filters or search for a different skill.</p></div>}
          </div>
        </section>
      </div>

      {selected && (
        <section className="cg-job-detail" aria-labelledby="job-detail-title">
          <button className="cg-detail-close" type="button" onClick={() => setSelected(null)} aria-label="Close job details">×</button>
          <span className="cg-eyebrow">Role details</span>
          <h2 id="job-detail-title">{selected.title}</h2>
          <p className="cg-detail-company">{selected.company} · {selected.location}</p>
          <div className="cg-detail-facts"><span><small>Employment type</small>{selected.employmentType}</span><span><small>Weekly commitment</small>{selected.hoursPerWeek} hours</span><span><small>Schedule</small>{selected.schedule}</span><span><small>Time zone</small>{selected.timezone}</span><span><small>Salary</small>{compensation(selected)}</span><span><small>Experience</small>{selected.experience || 'See role description'}</span></div>
          <h3>About the role</h3><p>{selected.description}</p>
          <h3>Required skills</h3><div className="cg-skill-chips">{(selected.requiredSkills || []).map((skill) => <span key={skill}>{skill}</span>)}</div>
          <p><strong>Eligible locations:</strong> {(selected.eligibleCountries || ['Worldwide']).join(', ')}</p>
          {selected.deadline && <p><strong>Application deadline:</strong> {new Date(selected.deadline).toLocaleDateString()}</p>}
          <button className="cg-button" type="button" onClick={() => apply(selected)}>{selected.isSample || String(selected._id).startsWith('sample-') ? 'Sample role — applications unavailable' : 'Apply for this role'} <span aria-hidden="true">↗</span></button>
          {!user && <p className="cg-detail-hint">Sign in as a candidate to apply to recruiter-posted roles.</p>}
        </section>
      )}
    </main>
  );
}

export default JobsPage;
