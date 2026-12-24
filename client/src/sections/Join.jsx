import { Button } from '../components/ui.jsx';
import { company } from '../content.js';

// Two separate invitations. Each button opens its own popup window.
export default function Join() {
  return (
    <div className="wrap join">
      <section id="contact" className="glass join-card join-contact">
        <h2>Tell us what you want to build</h2>
        <address>
          <a href={company.tel}><small>Call</small>{company.phone}</a>
          <a href={company.whatsapp} target="_blank" rel="noopener"><small>WhatsApp</small>{company.whatsappNumber}</a>
          <a className="join-wide" href={`mailto:${company.email}`}><small>Email</small>{company.email}</a>
          <p><small>{company.legalName}</small>{company.address}</p>
          <p><small>Bahawalpur office and classes</small>{company.office}</p>
        </address>
        <Button type="button" data-popup="contact">Send a message</Button>
      </section>
      <section id="careers" className="glass join-card join-careers">
        <h2>Work with us</h2>
        <p>Developers, designers, SEO specialists and students looking for an internship are all welcome.</p>
        <Button type="button" data-popup="resume">Send your resume</Button>
      </section>
    </div>
  );
}
