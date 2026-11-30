import { useState, type FormEvent } from 'react';
import { profile } from '../../content/profile';
import { showDialog } from '../../store/dialog';

const FORM_ENDPOINT = 'https://formspree.io/f/movldvvk';

export function Contact() {
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        form.reset();
        showDialog({ kind: 'success', title: 'Message Sent', message: "Thank you for contacting me! I'll get back to you soon." });
      } else {
        const data = await res.json().catch(() => ({}));
        showDialog({
          kind: 'error',
          title: 'Submission Error',
          message: data.error ?? 'Oops! There was a problem submitting your form.',
        });
      }
    } catch {
      showDialog({ kind: 'error', title: 'Network Error', message: 'Oops! There was a problem submitting your form.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <article className="doc">
      <h1>Get In Touch</h1>
      <p>I'd love to hear from you! Feel free to reach out about projects, collaborations, or just to say hello.</p>
      <form className="contact-form" onSubmit={submit}>
        <div className="field-row-stacked">
          <label htmlFor="contact-name">Name:</label>
          <input id="contact-name" name="name" type="text" required />
        </div>
        <div className="field-row-stacked">
          <label htmlFor="contact-email">Email:</label>
          <input id="contact-email" name="email" type="email" required />
        </div>
        <div className="field-row-stacked">
          <label htmlFor="contact-subject">Subject:</label>
          <input id="contact-subject" name="subject" type="text" required />
        </div>
        <div className="field-row-stacked">
          <label htmlFor="contact-message">Message:</label>
          <textarea id="contact-message" name="message" rows={6} required />
        </div>
        <div className="doc-actions">
          <button type="submit" disabled={sending}>
            {sending ? 'Sending…' : 'Send Message'}
          </button>
          <button type="reset">Clear Form</button>
        </div>
      </form>
      <fieldset>
        <legend>Other Ways to Reach Me</legend>
        <div className="doc-actions">
          <a className="xp-link-button" href={`mailto:${profile.email}`}>
            Direct Email
          </a>
          <a className="xp-link-button" href={profile.links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="xp-link-button" href={profile.links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </fieldset>
    </article>
  );
}
