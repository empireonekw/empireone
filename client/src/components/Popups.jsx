import { useEffect, useId, useRef, useState } from 'react';
import { company, enquiryTypes, roles } from '../content.js';
import { lockScroll } from '../lib/motion.js';
import { Button, Icon } from './ui.jsx';

// Both forms live in popup windows. Any link or button with data-popup="contact" or data-popup="resume" opens one.
// data-service and data-message fill in the contact form.

function useForm(send) {
  const [state, setState] = useState({ status: 'idle', fields: {} });
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ status: 'sending', fields: {} });
    try {
      const res = await send(new FormData(form));
      const body = await res.json().catch(() => ({}));
      if (res.ok) return setState({ status: 'sent', fields: {} });
      setState({ status: 'idle', error: body.error || `We could not send this. Please call ${company.phone}.`, fields: body.fields || {} });
      form.elements[Object.keys(body.fields || {})[0]]?.focus();
    } catch {
      setState({ status: 'idle', error: 'No connection. Check your internet and try again.', fields: {} });
    }
  };
  const reset = () => setState({ status: 'idle', fields: {} });
  return { ...state, submit, reset };
}

function Field({ label, name, error, as: Tag = 'input', optional, children, ...rest }) {
  const id = useId();
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}{optional && <small> (optional)</small>}</label>
      <Tag id={id} name={name} required={!optional} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...rest}>{children}</Tag>
      {error && <p id={`${id}-e`} className="error">{error}</p>}
    </div>
  );
}

const Trap = () => <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />;
const Options = ({ list }) => <><option value="">Choose one</option>{list.map((o) => <option key={o}>{o}</option>)}</>;

const MAX = 5 * 1024 * 1024;

function ResumeForm({ form }) {
  const [file, setFile] = useState(null);
  const [problem, setProblem] = useState('');
  const [over, setOver] = useState(false);
  const input = useRef();

  const choose = (f) => {
    if (!f) return;
    const issue = !/\.(pdf|docx?)$/i.test(f.name) ? 'Resume must be a PDF, DOC or DOCX file.' : f.size > MAX ? 'Resume must be smaller than 5 MB.' : '';
    setProblem(issue);
    setFile(issue ? null : f);
    if (issue) input.current.value = '';
  };
  const drop = (e) => {
    e.preventDefault();
    setOver(false);
    if (!e.dataTransfer.files.length) return;
    input.current.files = e.dataTransfer.files;
    choose(e.dataTransfer.files[0]);
  };

  return (
    <form className="panel-form" onSubmit={form.submit}>
      <Trap />
      <Field label="Full name" name="name" autoComplete="name" maxLength={100} error={form.fields.name} />
      <Field label="Role" name="role" as="select" defaultValue="" error={form.fields.role}><Options list={roles} /></Field>
      <Field label="Email" name="email" type="email" autoComplete="email" maxLength={160} error={form.fields.email} />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" maxLength={40} error={form.fields.phone} />
      <div className="wide field">
        <label className={`drop ${over ? 'is-over' : ''} ${file ? 'has-file' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
          <input ref={input} type="file" name="resume" required accept=".pdf,.doc,.docx" aria-describedby="resume-error" onChange={(e) => choose(e.target.files[0])} />
          <Icon name="file" />
          <span><b>{file ? file.name : 'Attach your resume'}</b>{file ? `${Math.max(1, Math.round(file.size / 1024))} KB. Click to replace.` : 'Drop a file here or click to choose. PDF, DOC or DOCX, up to 5 MB.'}</span>
        </label>
        <p id="resume-error" className="error">{problem || form.fields.resume}</p>
      </div>
      <div className="wide"><Field label="Portfolio link" name="portfolio" type="url" placeholder="https://" optional maxLength={300} error={form.fields.portfolio} /></div>
      <div className="wide"><Field label="Anything else we should know" name="note" as="textarea" rows={2} optional maxLength={2000} error={form.fields.note} /></div>
      <div className="wide form-end">
        <Button type="submit" disabled={form.status === 'sending'}>{form.status === 'sending' ? 'Sending' : 'Send resume'}</Button>
        <p className="error" role="alert">{form.error}</p>
      </div>
    </form>
  );
}

const ContactForm = ({ form }) => (
  <form className="panel-form" onSubmit={form.submit}>
    <Trap />
    <Field label="Your name" name="name" autoComplete="name" maxLength={100} error={form.fields.name} />
    <Field label="Email" name="email" type="email" autoComplete="email" maxLength={160} error={form.fields.email} />
    <Field label="Phone or WhatsApp" name="phone" type="tel" autoComplete="tel" optional maxLength={40} error={form.fields.phone} />
    <Field label="What do you need?" name="service" as="select" defaultValue="" optional error={form.fields.service}><Options list={enquiryTypes} /></Field>
    <div className="wide"><Field label="Message" name="message" as="textarea" rows={5} maxLength={4000} error={form.fields.message} /></div>
    <div className="wide form-end">
      <Button type="submit" disabled={form.status === 'sending'}>{form.status === 'sending' ? 'Sending' : 'Send message'}</Button>
      <p className="error" role="alert">{form.error}</p>
    </div>
  </form>
);

function Popup({ name, title, lead, open, onClose, form, sent, children }) {
  const ref = useRef();
  const id = useId();
  const pressed = useRef(false); // so dragging a text selection out of the window does not close it
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const closed = () => {
    if (form.status === 'sent') form.reset();
    onClose();
  };
  return (
    <dialog ref={ref} className="popup" id={`popup-${name}`} aria-labelledby={id} data-lenis-prevent onClose={closed}
      onPointerDown={(e) => { pressed.current = e.target === ref.current; }}
      onClick={(e) => { if (pressed.current && e.target === ref.current) ref.current.close(); }}>
      <div className="popup-body">
        <button type="button" className="popup-close" aria-label="Close" onClick={() => ref.current.close()}><Icon name="close" /></button>
        <h2 id={id}>{form.status === 'sent' ? sent[0] : title}</h2>
        {form.status === 'sent' ? <div className="sent" role="status"><p>{sent[1]}</p><button type="button" className="outline" onClick={() => ref.current.close()}>Close</button></div> : <><p className="popup-lead">{lead}</p>{children}</>}
      </div>
    </dialog>
  );
}

export default function Popups() {
  const [open, setOpen] = useState(null);
  const contact = useForm((data) => fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(data)) }));
  const resume = useForm((data) => fetch('/api/careers', { method: 'POST', body: data }));

  useEffect(() => {
    let filled = '';
    const click = (e) => {
      const from = e.target.closest?.('[data-popup]');
      if (!from || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const { popup, service, message } = from.dataset;
      const fields = document.querySelector('#popup-contact form')?.elements;
      if (popup === 'contact' && fields) {
        if (service) fields.service.value = service;
        // Never overwrite something the visitor typed.
        if (message && (!fields.message.value || fields.message.value === filled)) fields.message.value = filled = message;
      }
      setOpen(popup);
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  useEffect(() => { lockScroll(!!open); }, [open]);

  return (
    <>
      <Popup name="contact" title="Tell us what you need" lead={`We reply by email or phone. For anything urgent, call ${company.phone}.`} open={open === 'contact'} onClose={() => setOpen(null)} form={contact}
        sent={['Message received', `Thank you. We will get back to you soon. For anything urgent, call ${company.phone}.`]}><ContactForm form={contact} /></Popup>
      <Popup name="resume" title="Send your resume" lead="Tell us what you do and attach your resume. We contact you if there is a fit." open={open === 'resume'} onClose={() => setOpen(null)} form={resume}
        sent={['Resume received', 'Thank you. If there is a fit, we will contact you by phone or email.']}><ResumeForm form={resume} /></Popup>
    </>
  );
}
