import { useRef, useState, type FormEvent } from 'react';
import { profile } from '../../content/profile';
import { showDialog } from '../../store/dialog';
import { MenuBar } from '../../components/ui/MenuBar';
import { StatusBar } from '../../components/ui/StatusBar';
import './contact.css';

const FORM_ENDPOINT = 'https://formspree.io/f/movldvvk';

/** The contact form as an Outlook Express "New Message" window. */
export function Contact() {
  const [sending, setSending] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    const f = form.current;
    if (!f || !f.reportValidity()) return;
    setSending(true);
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body: new FormData(f),
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        f.reset();
        showDialog({ kind: 'info', title: 'Outlook Express', message: "Your message has been sent. Thank you! I'll get back to you soon." });
      } else {
        const data = await res.json().catch(() => ({}));
        showDialog({
          kind: 'error',
          title: 'Outlook Express',
          message: data.error ?? 'The message could not be sent. Please try again.',
        });
      }
    } catch {
      showDialog({ kind: 'error', title: 'Outlook Express', message: 'The message could not be sent because the server could not be reached.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="oe" ref={form} onSubmit={submit}>
      <MenuBar items={['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Message', 'Help']} />
      <div className="oe-toolbar">
        <button type="submit" className="oe-tool" disabled={sending}>
          <span className="oe-icon oe-icon-send" aria-hidden />
          <span>Send</span>
        </button>
        <span className="oe-tool-sep" />
        <button type="reset" className="oe-tool">
          <span className="oe-icon oe-icon-clear" aria-hidden />
          <span>Clear</span>
        </button>
        <span className="oe-tool-sep" />
        <a className="oe-tool" href={`mailto:${profile.email}`}>
          <span className="oe-icon oe-icon-mail" aria-hidden />
          <span>E-mail</span>
        </a>
        <a className="oe-tool" href={profile.links.linkedin} target="_blank" rel="noreferrer">
          <span className="oe-icon oe-icon-web" aria-hidden />
          <span>LinkedIn</span>
        </a>
        <a className="oe-tool" href={profile.links.github} target="_blank" rel="noreferrer">
          <span className="oe-icon oe-icon-web" aria-hidden />
          <span>GitHub</span>
        </a>
      </div>
      <div className="oe-headers">
        <label htmlFor="oe-to">To:</label>
        <input id="oe-to" type="text" value={`${profile.name} <${profile.email}>`} readOnly />
        <label htmlFor="oe-name">From:</label>
        <input id="oe-name" name="name" type="text" placeholder="Your name" required />
        <label htmlFor="oe-email">Reply to:</label>
        <input id="oe-email" name="email" type="email" placeholder="you@example.com" required />
        <label htmlFor="oe-subject">Subject:</label>
        <input id="oe-subject" name="subject" type="text" required />
      </div>
      <textarea
        className="oe-body"
        name="message"
        required
        aria-label="Message"
        placeholder="I'd love to hear from you! Write about projects, collaborations, or just say hello."
      />
      <StatusBar fields={[sending ? 'Sending message...' : 'Ready', 'Online']} />
    </form>
  );
}
