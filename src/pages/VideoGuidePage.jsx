import { useEffect, useRef, useState } from 'react';
import { api, apiFile } from '../lib/api.js';

const script = 'Hello, my name is [Name]. I am a [Professional Role] with experience in [Skills or Industry]. I specialise in [Strengths]. I have worked on [Relevant Experience or Projects], and I am currently looking for opportunities in [Preferred Role]. I would love to bring my skills and experience to a team where I can contribute and continue growing.';

function VideoGuidePage({ user, embedded = false }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [savedVideo, setSavedVideo] = useState(user?.candidateProfile?.introVideo || null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const storedVideoId = typeof savedVideo === 'string' ? savedVideo : savedVideo?._id || savedVideo?.id;

  useEffect(() => {
    let active = true;
    let objectUrl = '';
    if (file) {
      objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    if (!storedVideoId) {
      setPreview('');
      return undefined;
    }
    apiFile(`/uploads/${storedVideoId}`)
      .then((blob) => {
        if (active) {
          objectUrl = URL.createObjectURL(blob);
          setPreview(objectUrl);
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, storedVideoId]);

  async function uploadVideo(event) {
    event.preventDefault();
    if (!file) return;
    setError('');
    setMessage('');
    setUploading(true);
    const formData = new FormData();
    formData.append('kind', 'introVideo');
    formData.append('file', file);
    try {
      const { upload } = await api('/uploads', { method: 'POST', body: formData });
      setSavedVideo(upload);
      setMessage('Your video introduction has been saved to your candidate profile.');
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <Container className="cg-guide-page" embedded={embedded}>
      <section className="cg-guide-hero">
        <div><span className="cg-eyebrow">Your video introduction</span><h1>Make your first impression <em>memorable.</em></h1><p>A short, genuine introduction helps recruiters connect your skills with the person behind the profile.</p></div>
        <div className="cg-guide-mark">✦<span>Be<br />yourself</span></div>
      </section>

      <section className="cg-guide-content">
        <div className="cg-video-card">
          <div className="cg-video-placeholder">
            {preview ? <video src={preview} controls playsInline aria-label="Preview your video introduction" /> : <div><span>▶</span><strong>Example introduction video</strong><small>No example video is currently included with this project.</small></div>}
          </div>
          <div className="cg-video-card-copy">
            <div><span className="cg-eyebrow">Simple, sincere, and you</span><h2>Keep it to 60–90 seconds.</h2><p>Lead with your role, share one or two strengths, and finish with the kind of opportunity you’re looking for.</p></div>
            <a className="cg-text-link" href="#/video">Read the recording guide <span aria-hidden="true">↓</span></a>
          </div>
        </div>

        <div className="cg-guide-grid">
          <article><span>01</span><h3>Choose a calm setting</h3><p>Face a window or soft light source. Avoid strong backlighting and check that your face is clearly visible.</p></article>
          <article><span>02</span><h3>Make audio easy to hear</h3><p>Choose a quiet space, silence notifications, and test your microphone before recording.</p></article>
          <article><span>03</span><h3>Set up your camera</h3><p>Place the camera at eye level, frame your head and shoulders, and keep the background tidy.</p></article>
          <article><span>04</span><h3>Show up professionally</h3><p>Wear what helps you feel confident and comfortable. A warm, natural introduction is more memorable than a perfect script.</p></article>
          <article><span>05</span><h3>Share evidence of your impact</h3><p>Mention a project, result, or skill you can explain clearly. Use real examples and measurable outcomes where you can.</p></article>
          <article><span>06</span><h3>Be concise and role-aware</h3><p>Speak naturally, tailor your examples to your target role, and keep your message focused on how you can contribute.</p></article>
        </div>

        <div className="cg-script-card">
          <span className="cg-eyebrow">A starting point, not a script to memorise</span>
          <h2>Your introduction, <em>your voice.</em></h2>
          <blockquote>“{script}”</blockquote>
          <p>Make it your own. Choose a real achievement, mention the work you want to do, and keep the tone conversational.</p>
        </div>

        <div className="cg-recruiter-tips">
          <span className="cg-eyebrow">How to get recruiters interested</span>
          <h2>Show the value you <em>bring.</em></h2>
          <ul>
            <li><strong>Demonstrate measurable achievements.</strong> Explain what changed because of your work.</li>
            <li><strong>Make your technical skills concrete.</strong> Say how you use a tool or approach to solve a problem.</li>
            <li><strong>Show relevant projects.</strong> Pick one example that aligns with the roles you want.</li>
            <li><strong>Communicate professionally.</strong> Keep your introduction respectful, clear, and authentic.</li>
            <li><strong>Be concise and confident.</strong> A focused story is easier to remember than a full career history.</li>
            <li><strong>Tailor your introduction to the role.</strong> Highlight the experience that matters most for that opportunity.</li>
          </ul>
        </div>

        <section className="cg-upload-card">
          <div><span className="cg-eyebrow">Ready when you are</span><h2>Upload your introduction.</h2><p>Accepted formats: MP4 or WebM, up to 100 MB. Preview your video before submitting. You can replace it whenever you like.</p>{savedVideo && <p className="cg-upload-name">Current introduction: {savedVideo.originalName || 'Saved introduction'}</p>}</div>
          {user?.role === 'candidate' ? (
            <form onSubmit={uploadVideo}>
              <label className="cg-file-pick">Choose video<input ref={inputRef} type="file" accept="video/mp4,video/webm" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>
              {file && <p className="cg-upload-name">{file.name}</p>}
              {error && <p className="cg-inline-alert" role="alert">{error}</p>}
              {message && <p className="cg-inline-success" role="status">{message}</p>}
              <button className="cg-button" type="submit" disabled={!file || uploading}>{uploading ? 'Uploading…' : savedVideo ? 'Replace introduction' : 'Save introduction'} <span aria-hidden="true">↗</span></button>
            </form>
          ) : <a className="cg-button" href="#/signup/candidate">Create a candidate profile <span aria-hidden="true">↗</span></a>}
        </section>
        <p className="cg-video-placement">To include a project-owned example clip later, place it in <code>public/videos/</code> and reference it from this page. No example video URL is configured.</p>
      </section>
    </Container>
  );
}

function Container({ children, className, embedded }) {
  const Element = embedded ? 'section' : 'main';
  return <Element className={className} aria-label={embedded ? 'Video introduction centre' : undefined}>{children}</Element>;
}

export default VideoGuidePage;
