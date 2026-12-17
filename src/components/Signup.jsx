import { useState } from 'react';
import Reveal from './Reveal.jsx';

// Set this to your form endpoint (Formspree, Getform, etc.) to start sending sign-ups.
// While it is '#', the form shows a "not connected yet" message instead of sending.
const FORM_ACTION = '#';

export const ROLE_TALENT = 'Woman in tech looking for opportunities';
export const ROLE_RECRUITER = 'Recruiter looking for talent';

function Signup({ role, onRoleChange }) {
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    if (FORM_ACTION === '#') {
      setMessage('The form is not connected yet, so nothing was sent.');
      return;
    }

    setMessage('Sending...');
    try {
      const response = await fetch(FORM_ACTION, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Request failed');
      form.reset();
      onRoleChange(ROLE_TALENT);
      setMessage('Thank you! Your sign-up has been sent.');
    } catch (error) {
      setMessage('Something went wrong. Please try again.');
    }
  }

  return (
    <section id="signup" className="signup">
      <Reveal><div className="signup-copy">
        <p className="eyebrow">Your next chapter</p>
        <h2>Let's build<br />something <span>brilliant.</span></h2>
        <p>Join the community connecting ambitious women in tech with teams ready to grow.</p>
      </div></Reveal>
      <Reveal delay={120}><form action={FORM_ACTION} method="POST" onSubmit={handleSubmit}>
        <h2>Get connected</h2>
        <p className="form-intro">Tell us a little about yourself and we'll take it from here.</p>

        <label htmlFor="role">I am a</label>
        <select id="role" name="role" value={role} onChange={(e) => onRoleChange(e.target.value)}>
          <option value={ROLE_TALENT}>{ROLE_TALENT}</option>
          <option value={ROLE_RECRUITER}>{ROLE_RECRUITER}</option>
        </select>

        <label htmlFor="name">Full name</label>
        <input type="text" id="name" name="name" required />

        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" required />

        <label htmlFor="details">Your skills, or the role you are hiring for</label>
        <input type="text" id="details" name="details" required />

        <button type="submit" className="btn">Sign up</button>
        <p id="message" role="status">{message}</p>
      </form></Reveal>
    </section>
  );
}

export default Signup;
