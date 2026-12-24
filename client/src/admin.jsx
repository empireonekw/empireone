import '@fontsource-variable/archivo/wdth.css';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Logo } from './components/ui.jsx';
import './styles.css';

const when = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' });

function Admin() {
  const [token, setToken] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('messages');
  const call = (path) => fetch(`/api/admin/${path}`, { headers: { Authorization: `Bearer ${token}` } });

  const open = async (e) => {
    e?.preventDefault();
    setError('');
    const res = await call('inbox').catch(() => null);
    const body = await res?.json().catch(() => null);
    if (res?.ok) setData(body);
    else setError(body?.error || 'The server did not answer.');
  };
  const download = async (a) => {
    setError('');
    const res = await call(`resume/${a._id}`).catch(() => null);
    if (!res?.ok) return setError('Could not download that resume.');
    const url = URL.createObjectURL(await res.blob());
    Object.assign(document.createElement('a'), { href: url, download: a.resume.filename }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!data)
    return (
      <form className="admin-login glass panel" onSubmit={open}>
        <Logo className="logo" />
        <div className="field"><label htmlFor="t">Admin token</label><input id="t" type="password" autoComplete="current-password" value={token} onChange={(e) => setToken(e.target.value)} required autoFocus /></div>
        <Button type="submit">Open inbox</Button>
        <p className="error" role="alert">{error}</p>
      </form>
    );
  const list = data[tab];
  return (
    <main className="admin wrap">
      <header>
        <Logo className="logo" />
        <button className={tab === 'messages' ? 'is-on' : ''} onClick={() => setTab('messages')}>Messages ({data.messages.length})</button>
        <button className={tab === 'applications' ? 'is-on' : ''} onClick={() => setTab('applications')}>Resumes ({data.applications.length})</button>
        <button onClick={open}>Refresh</button>
      </header>
      <p className="error" role="alert">{error}</p>
      {!list.length && <p>Nothing here yet.</p>}
      <ul>
        {list.map((x) => (
          <li key={x._id} className="glass panel">
            <h2>{x.name}<small>{x.role || x.service}</small></h2>
            <p><a href={`mailto:${x.email}`}>{x.email}</a>{x.phone && <a href={`tel:${x.phone}`}>{x.phone}</a>}{x.portfolio && <a href={x.portfolio} target="_blank" rel="noopener noreferrer">Portfolio</a>}<time>{when(x.createdAt)}</time></p>
            <p className="pre">{x.message || x.note}</p>
            {x.resume && <button className="outline" onClick={() => download(x)}>Download {x.resume.filename}</button>}
          </li>
        ))}
      </ul>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<Admin />);
