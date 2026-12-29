import React, { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { contactLinks } from '../data/social-links';
import { SocialIcon } from './social-icon';

type SubmissionState = 'idle' | 'submitting' | 'success' | 'error' | 'unconfigured';

const Contact: React.FC = () => {
  const [submissionState, setSubmissionState] = useState<SubmissionState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const endpoint = import.meta.env.VITE_CONTACT_FORM_ENDPOINT?.trim() ?? '';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!endpoint) {
      setSubmissionState('unconfigured');
      return;
    }

    let parsedEndpoint: URL;
    try {
      parsedEndpoint = new URL(endpoint);
    } catch {
      setErrorMessage('The message service is not configured correctly. Please use a valid Formspree form URL.');
      setSubmissionState('error');
      return;
    }
    if (parsedEndpoint.protocol !== 'https:' || parsedEndpoint.hostname !== 'formspree.io' || !parsedEndpoint.pathname.startsWith('/f/')) {
      setErrorMessage('The message service is not configured correctly. Please use a valid Formspree form URL.');
      setSubmissionState('error');
      return;
    }

    setSubmissionState('submitting');
    setErrorMessage('');
    try {
      const response = await fetch(parsedEndpoint.toString(), {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      if (!response.ok) {
        setErrorMessage('Your message could not be sent. Please try again later.');
        setSubmissionState('error');
        return;
      }
      setSubmissionState('success');
      form.reset();
    } catch {
      setErrorMessage('A network error prevented your message from being sent. Please check your connection and try again.');
      setSubmissionState('error');
    }
  };

  return (
    <main id="main-content" className="page">
      <section className="card contact-card">
        <p className="eyebrow">Contact</p>
        <h1>Let&apos;s connect around research, engineering, and meaningful technology.</h1>
        <p className="body-copy">
          I am interested in conversations about AI engineering, mathematics, scientific research, student learning, responsible technology, and practical projects with real-world value.
        </p>
        <p className="contact-prompt">Choose the best way to reach me or explore my work.</p>

        <div className="contact-grid" aria-label="Contact and social profiles">
          {contactLinks.map(({ platform, label, handle, url, description }) => (
            <a key={platform} className="contact-link-card" href={url}
              target={platform === 'gmail' ? undefined : '_blank'}
              rel={platform === 'gmail' ? undefined : 'noopener noreferrer'}>
              <span className="social-icon"><SocialIcon platform={platform} /></span>
              <span className="contact-link-content">
                <strong>{label}</strong>
                <span className="contact-handle">{handle}</span>
                <span className="contact-description">{description}</span>
              </span>
              <span className="contact-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>

        {endpoint && <form className="contact-form" onSubmit={handleSubmit}>
          <label>
            Your name
            <input name="name" type="text" autoComplete="name" maxLength={100} placeholder="e.g. Hana Bekele" required />
          </label>
          <label>
            Your email
            <input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required />
          </label>
          <label>
            Message
            <textarea name="message" rows={6} maxLength={5000} placeholder="Hello Guta, I’m reaching out about…" required />
          </label>
          <label className="honeypot" aria-hidden="true">
            Leave this field empty
            <input name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
          </label>
          <button className="cta-button" type="submit" disabled={submissionState === 'submitting'}>
            {submissionState === 'submitting' ? 'Sending…' : 'Send message'}
          </button>
          <p className="form-status" role="status" aria-live="polite">
            {submissionState === 'success' && 'Your message was sent successfully.'}
            {submissionState === 'unconfigured' && 'The message form is not connected yet. Use the email address or social profiles above.'}
            {submissionState === 'error' && errorMessage}
          </p>
        </form>}

        <p className="note-text">Please do not include passwords, financial information, or other sensitive personal details in your message.</p>
      </section>
      <section className="stacked-section">
        <Link to="/" className="secondary-button">Return to home</Link>
      </section>
    </main>
  );
};

export default Contact;