import { useState } from 'react';
import { api, saveSession } from '../lib/api.js';

const initialCandidate = {
  name: '', email: '', password: '', phone: '', country: '', city: '', timezone: '',
  professionalTitle: '', preferredRoles: '', category: '', yearsExperience: '',
  technicalSkills: '', softSkills: '', education: '', certifications: '', experience: '',
  linkedin: '', github: '', portfolio: '', employmentTypes: ['Full-time'],
  hoursPerWeek: '20', timezones: '', salaryMin: '', salaryMax: '', salaryCurrency: 'USD',
  eligibleCountries: '', openToContract: false, preferredSchedule: '', availableFrom: '',
  biography: '', careerGoals: '', languages: '', preferredIndustries: '', noticePeriod: '',
};

const fieldsByStep = [
  ['Your account', 'Personal details', 'Add the essentials so you can create your account.'],
  ['Your experience', 'Your professional story', 'Help recruiters understand what you do best.'],
  ['Your preferences', 'Work on your terms', 'Tell us about the roles and schedules that fit your life.'],
];

function splitList(value) {
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

function AccountPage({ mode, role, onAuthenticated }) {
  const registering = mode === 'signup';
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(initialCandidate);
  const [loginValues, setLoginValues] = useState({ email: '', password: '' });
  const [recruiter, setRecruiter] = useState({ name: '', email: '', password: '', companyName: '', website: '', companyDescription: '', hiringNeeds: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isCandidate = role === 'candidate';
  const currentUser = isCandidate ? values : recruiter;

  function update(field, value) {
    if (isCandidate) setValues((current) => ({ ...current, [field]: value }));
    else setRecruiter((current) => ({ ...current, [field]: value }));
  }

  function nextStep() {
    const form = document.getElementById('cg-account-form');
    if (!form.reportValidity()) return;
    setStep((current) => Math.min(current + 1, fieldsByStep.length - 1));
  }

  async function submitRegistration(event) {
    event.preventDefault();
    setError('');
    if (isCandidate && values.employmentTypes.length === 0) {
      setError('Choose at least one preferred employment type.');
      return;
    }
    if (isCandidate && values.salaryMin && values.salaryMax && Number(values.salaryMin) > Number(values.salaryMax)) {
      setError('Your preferred salary maximum must be greater than or equal to the minimum.');
      return;
    }
    setLoading(true);
    try {
      const profile = {
        professionalTitle: values.professionalTitle,
        preferredRoles: splitList(values.preferredRoles),
        category: values.category,
        yearsExperience: Number(values.yearsExperience) || 0,
        technicalSkills: splitList(values.technicalSkills),
        softSkills: splitList(values.softSkills),
        education: splitList(values.education),
        certifications: splitList(values.certifications),
        experience: splitList(values.experience),
        linkedin: values.linkedin,
        github: values.github,
        portfolio: values.portfolio,
        employmentTypes: values.employmentTypes,
        hoursPerWeek: Number(values.hoursPerWeek),
        timezones: splitList(values.timezones),
        salaryMin: values.salaryMin ? Number(values.salaryMin) : null,
        salaryMax: values.salaryMax ? Number(values.salaryMax) : null,
        salaryCurrency: values.salaryCurrency,
        eligibleCountries: splitList(values.eligibleCountries),
        openToContract: values.openToContract,
        preferredSchedule: values.preferredSchedule,
        availableFrom: values.availableFrom,
        biography: values.biography,
        careerGoals: values.careerGoals,
        languages: splitList(values.languages),
        preferredIndustries: splitList(values.preferredIndustries),
        noticePeriod: values.noticePeriod,
        profileVisible: true,
      };
      const body = isCandidate
        ? { name: values.name, email: values.email, password: values.password, role, phone: values.phone, country: values.country, city: values.city, timezone: values.timezone, candidateProfile: profile }
        : { ...recruiter, role };
      const result = await api('/auth/register', { method: 'POST', body });
      saveSession(result);
      onAuthenticated(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitLogin(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await api('/auth/login', { method: 'POST', body: loginValues });
      if (result.user.role !== role) {
        setError(`This is a ${result.user.role} account. Use the ${result.user.role} sign-in page.`);
        return;
      }
      saveSession(result);
      onAuthenticated(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  const accountName = isCandidate ? 'Candidate' : 'Recruiter';
  return (
    <main className="cg-auth-page">
      <section className="cg-auth-aside">
        <a className="cg-auth-brand" href="#/">Cyber Girl<span>✳</span></a>
        <div>
          <span className="cg-eyebrow">{registering ? 'A new chapter begins' : 'Welcome back'}</span>
          <h1>{registering ? isCandidate ? 'Make your next move a confident one.' : 'Meet the talent shaping what’s next.' : 'Your next opportunity is waiting.'}</h1>
          <p>{isCandidate ? 'Create a profile, find work that fits, and let your skills lead the way.' : 'Bring your company story to life and connect with exceptional tech professionals.'}</p>
        </div>
        <div className="cg-auth-aside-bottom"><span>✦</span> A community built for women in technology</div>
      </section>

      <section className="cg-auth-main">
        <div className="cg-auth-form-wrap">
          <a className="cg-back-link" href="#/">← Back to Cyber Girl</a>
          <div className="cg-auth-heading">
            <span className="cg-eyebrow">{accountName} {registering ? 'registration' : 'sign in'}</span>
            <h2>{registering ? isCandidate ? 'Create your profile' : 'Create your employer account' : `Sign in to your ${accountName.toLowerCase()} account`}</h2>
            <p>{registering ? 'Your account opens the door; you can fill out more of your profile later.' : 'Enter your email and password to continue.'}</p>
          </div>

          {registering && isCandidate && (
            <div className="cg-progress" aria-label={`Step ${step + 1} of 3`}>
              {fieldsByStep.map(([label], index) => <div className={index <= step ? 'is-current' : ''} key={label}><span>{index < step ? '✓' : `0${index + 1}`}</span><small>{label}</small></div>)}
            </div>
          )}

          {!registering && (
            <form className="cg-form-grid" onSubmit={submitLogin}>
              <label>Email address<input type="email" autoComplete="email" required value={loginValues.email} onChange={(event) => setLoginValues({ ...loginValues, email: event.target.value })} /></label>
              <label>Password<input type="password" autoComplete="current-password" required value={loginValues.password} onChange={(event) => setLoginValues({ ...loginValues, password: event.target.value })} /></label>
              {error && <p className="cg-inline-alert cg-form-wide" role="alert">{error}</p>}
              <button className="cg-button cg-form-wide" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span></button>
            </form>
          )}

          {registering && isCandidate && (
            <form className="cg-form-grid" id="cg-account-form" onSubmit={submitRegistration}>
              {step === 0 && <>
                <h3 className="cg-form-wide">{fieldsByStep[0][1]}</h3><p className="cg-form-wide cg-form-intro">{fieldsByStep[0][2]}</p>
                <label>Full name<input autoComplete="name" required minLength="2" maxLength="120" value={values.name} onChange={(event) => update('name', event.target.value)} /></label>
                <label>Email address<input type="email" autoComplete="email" required value={values.email} onChange={(event) => update('email', event.target.value)} /></label>
                <label>Password<input type="password" autoComplete="new-password" required minLength="10" value={values.password} onChange={(event) => update('password', event.target.value)} /><small>Use at least 10 characters.</small></label>
                <label>Phone number<input type="tel" autoComplete="tel" value={values.phone} onChange={(event) => update('phone', event.target.value)} /></label>
                <label>Country of residence<input autoComplete="country-name" required value={values.country} onChange={(event) => update('country', event.target.value)} /></label>
                <label>City<input autoComplete="address-level2" value={values.city} onChange={(event) => update('city', event.target.value)} /></label>
                <label className="cg-form-wide">Time zone<input required placeholder="e.g. Africa/Nairobi or UTC+3" value={values.timezone} onChange={(event) => update('timezone', event.target.value)} /></label>
              </>}

              {step === 1 && <>
                <h3 className="cg-form-wide">{fieldsByStep[1][1]}</h3><p className="cg-form-wide cg-form-intro">{fieldsByStep[1][2]}</p>
                <label>Current professional title<input required placeholder="e.g. Frontend Engineer" value={values.professionalTitle} onChange={(event) => update('professionalTitle', event.target.value)} /></label>
                <label>Technology category<input required placeholder="e.g. Software development" value={values.category} onChange={(event) => update('category', event.target.value)} /></label>
                <label>Preferred job roles<input required placeholder="Separate roles with commas" value={values.preferredRoles} onChange={(event) => update('preferredRoles', event.target.value)} /></label>
                <label>Years of experience<input type="number" min="0" max="60" value={values.yearsExperience} onChange={(event) => update('yearsExperience', event.target.value)} /></label>
                <label className="cg-form-wide">Technical skills<input required placeholder="React, Python, cloud security…" value={values.technicalSkills} onChange={(event) => update('technicalSkills', event.target.value)} /><small>Separate skills with commas.</small></label>
                <label>Soft skills<input placeholder="Communication, mentoring…" value={values.softSkills} onChange={(event) => update('softSkills', event.target.value)} /></label>
                <label>Education<input placeholder="Degree, institution, year" value={values.education} onChange={(event) => update('education', event.target.value)} /></label>
                <label>Certifications<input placeholder="Relevant certifications" value={values.certifications} onChange={(event) => update('certifications', event.target.value)} /></label>
                <label>Previous experience<input placeholder="Role, company, achievement" value={values.experience} onChange={(event) => update('experience', event.target.value)} /></label>
                <label>LinkedIn profile<input type="url" placeholder="https://linkedin.com/in/…" value={values.linkedin} onChange={(event) => update('linkedin', event.target.value)} /></label>
                <label>GitHub profile<input type="url" placeholder="https://github.com/…" value={values.github} onChange={(event) => update('github', event.target.value)} /></label>
                <label className="cg-form-wide">Portfolio or website<input type="url" placeholder="https://…" value={values.portfolio} onChange={(event) => update('portfolio', event.target.value)} /></label>
              </>}

              {step === 2 && <>
                <h3 className="cg-form-wide">{fieldsByStep[2][1]}</h3><p className="cg-form-wide cg-form-intro">{fieldsByStep[2][2]}</p>
                <fieldset className="cg-form-wide cg-choice-field"><legend>Employment type (choose all that apply)</legend>{['Full-time', 'Part-time', 'Flexible schedule'].map((type) => <label className="cg-checkbox" key={type}><input type="checkbox" checked={values.employmentTypes.includes(type)} onChange={(event) => update('employmentTypes', event.target.checked ? [...values.employmentTypes, type] : values.employmentTypes.filter((item) => item !== type))} />{type}</label>)}</fieldset>
                <label>Hours available per week<input type="number" min="20" max="168" required value={values.hoursPerWeek} onChange={(event) => update('hoursPerWeek', event.target.value)} /><small>Flexible roles generally require at least 20 hours weekly.</small></label>
                <label>Time zones you can work with<input required placeholder="UTC−5, UTC+0, UTC+3…" value={values.timezones} onChange={(event) => update('timezones', event.target.value)} /></label>
                <label>Preferred salary minimum<input type="number" min="0" value={values.salaryMin} onChange={(event) => update('salaryMin', event.target.value)} /></label>
                <label>Preferred salary maximum<input type="number" min="0" value={values.salaryMax} onChange={(event) => update('salaryMax', event.target.value)} /></label>
                <label>Salary currency<input maxLength="3" value={values.salaryCurrency} onChange={(event) => update('salaryCurrency', event.target.value.toUpperCase())} /></label>
                <label>Countries eligible for work<input placeholder="Separate countries with commas" value={values.eligibleCountries} onChange={(event) => update('eligibleCountries', event.target.value)} /></label>
                <label className="cg-form-wide">Preferred working schedule<input placeholder="e.g. Flexible hours, UTC−5 to UTC+2" value={values.preferredSchedule} onChange={(event) => update('preferredSchedule', event.target.value)} /></label>
                <label>When can you start?<input placeholder="Immediately, 1 June, in 4 weeks…" value={values.availableFrom} onChange={(event) => update('availableFrom', event.target.value)} /></label>
                <label>Notice period<input placeholder="e.g. 2 weeks" value={values.noticePeriod} onChange={(event) => update('noticePeriod', event.target.value)} /></label>
                <label className="cg-checkbox cg-form-wide"><input type="checkbox" checked={values.openToContract} onChange={(event) => update('openToContract', event.target.checked)} />I’m open to contract opportunities</label>
                <label className="cg-form-wide">Short professional biography<textarea required rows="3" maxLength="1500" value={values.biography} onChange={(event) => update('biography', event.target.value)} placeholder="Introduce your strengths and the work you enjoy." /></label>
                <label>Career goals<textarea rows="2" maxLength="1000" value={values.careerGoals} onChange={(event) => update('careerGoals', event.target.value)} /></label>
                <label>Languages spoken<input placeholder="English, French…" value={values.languages} onChange={(event) => update('languages', event.target.value)} /></label>
                <label className="cg-form-wide">Preferred industries<input placeholder="Climate tech, health, fintech…" value={values.preferredIndustries} onChange={(event) => update('preferredIndustries', event.target.value)} /></label>
                <p className="cg-form-wide cg-privacy-note">Your profile is discoverable by signed-in recruiters by default. You can turn discovery off in your account settings.</p>
              </>}
              {error && <p className="cg-inline-alert cg-form-wide" role="alert">{error}</p>}
              <div className="cg-form-actions cg-form-wide">
                {step > 0 && <button className="cg-button cg-button-muted" type="button" onClick={() => setStep((current) => current - 1)}>← Back</button>}
                {step < 2
                  ? <button className="cg-button" type="button" onClick={nextStep}>Continue <span aria-hidden="true">→</span></button>
                  : <button className="cg-button" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create candidate account'} <span aria-hidden="true">→</span></button>}
              </div>
            </form>
          )}

          {registering && !isCandidate && (
            <form className="cg-form-grid" onSubmit={submitRegistration}>
              <label>Full name<input autoComplete="name" required minLength="2" value={currentUser.name} onChange={(event) => update('name', event.target.value)} /></label>
              <label>Work email<input type="email" autoComplete="email" required value={currentUser.email} onChange={(event) => update('email', event.target.value)} /></label>
              <label>Password<input type="password" autoComplete="new-password" required minLength="10" value={currentUser.password} onChange={(event) => update('password', event.target.value)} /><small>Use at least 10 characters.</small></label>
              <label>Company name<input required value={currentUser.companyName} onChange={(event) => update('companyName', event.target.value)} /></label>
              <label className="cg-form-wide">Company website<input type="url" placeholder="https://…" value={currentUser.website} onChange={(event) => update('website', event.target.value)} /></label>
              <label className="cg-form-wide">About your organisation<textarea rows="3" maxLength="2000" value={currentUser.companyDescription} onChange={(event) => update('companyDescription', event.target.value)} /></label>
              <label className="cg-form-wide">Current hiring needs<textarea rows="3" maxLength="1000" value={currentUser.hiringNeeds} onChange={(event) => update('hiringNeeds', event.target.value)} placeholder="Roles, skills, locations, and schedules…" /></label>
              {error && <p className="cg-inline-alert cg-form-wide" role="alert">{error}</p>}
              <button className="cg-button cg-form-wide" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create recruiter account'} <span aria-hidden="true">→</span></button>
            </form>
          )}

          <p className="cg-auth-switch">{registering ? 'Already have an account?' : 'New to Cyber Girl?'} <a href={`#/${registering ? 'login' : 'signup'}/${role}`}>{registering ? 'Sign in' : `Create a ${accountName.toLowerCase()} account`}</a></p>
          {!registering && <p className="cg-auth-switch">Signing in as a different role? <a href={`#/login/${role === 'candidate' ? 'recruiter' : 'candidate'}`}>Switch to {role === 'candidate' ? 'recruiter' : 'candidate'}</a></p>}
        </div>
      </section>
    </main>
  );
}

export default AccountPage;
