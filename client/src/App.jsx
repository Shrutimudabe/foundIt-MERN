import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { Search, Plus, PackageSearch, MapPin, CalendarDays, ArrowRight, LogOut, UserRound, LayoutDashboard, X, CheckCircle2, Sparkles } from 'lucide-react';
import api from './services/api';
const categories = ['Electronics', 'Accessories', 'Bags', 'Documents', 'Clothing', 'Keys', 'Books', 'Other'];
const emptyForm = { type: 'lost', title: '', description: '', category: 'Electronics', location: '', eventDate: new Date().toISOString().slice(0, 10) };
function App() {
    const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('foundit_user')) } catch { return null } });
    const [toast, setToast] = useState(''); const navigate = useNavigate();
    const notify = msg => { setToast(msg); setTimeout(() => setToast(''), 3200) };
    const logout = () => { localStorage.removeItem('foundit_token'); localStorage.removeItem('foundit_user'); setUser(null); navigate('/'); notify('You have been signed out'); };
    return <><header className="topbar"><Link className="brand" to="/"><span className="brand-mark"><PackageSearch size={21} /></span>found<span>it.</span></Link><nav><NavLink to="/">Explore</NavLink>{user && <NavLink to="/dashboard">My dashboard</NavLink>}</nav><div className="top-actions">{user ? <><span className="welcome">Hi, {user.name.split(' ')[0]}</span><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={18} /></button></> : <><Link className="login-link" to="/login">Log in</Link><Link className="btn btn-dark btn-small" to="/register">Get started <ArrowRight size={15} /></Link></>}</div></header>
        <main><Routes><Route path="/" element={<Explore user={user} notify={notify} />} /><Route path="/login" element={<Auth mode="login" setUser={setUser} notify={notify} />} /><Route path="/register" element={<Auth mode="register" setUser={setUser} notify={notify} />} /><Route path="/report" element={<Report user={user} notify={notify} />} /><Route path="/dashboard" element={<Dashboard user={user} notify={notify} />} /><Route path="/items/:id" element={<ItemDetail user={user} notify={notify} />} /><Route path="*" element={<Explore user={user} notify={notify} />} /></Routes></main>
        <footer><span className="brand footer-brand">found<span>it.</span></span><span>Good things find their way back.</span><span>Built to reconnect people with their belongings.</span></footer>{toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}</>;
}
function Explore({ user, notify }) {
    const [items, setItems] = useState([]), [q, setQ] = useState(''), [type, setType] = useState('all'), [category, setCategory] = useState('all'), [loading, setLoading] = useState(true), [error, setError] = useState('');
    const load = async () => { setLoading(true); setError(''); try { const { data } = await api.get('/items', { params: { q, type: type === 'all' ? undefined : type, category: category === 'all' ? undefined : category } }); setItems(data.items) } catch (e) { setError(e.response?.data?.message || 'Could not load reports. Is the API running?') } finally { setLoading(false) } };
    useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [q, type, category]);
    return <><section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14} /> THE COMMUNITY LOST & FOUND</div><h1>Lost something?<br /><em>Found your people.</em></h1><p>A missing item shouldn't mean a missing connection. Search community reports or help someone get their belongings back.</p><div className="hero-buttons"><Link to={user ? '/report' : '/login'} className="btn btn-dark">Report an item <Plus size={17} /></Link><a href="#browse" className="btn btn-light">Browse reports <ArrowRight size={16} /></a></div><div className="hero-note"><span className="avatar-stack"><i>J</i><i>A</i><i>M</i></span><span>Small acts. Happy reunions.</span></div></div><div className="hero-art"><div className="art-circle"></div><div className="floating-card card-one"><span className="mini-icon yellow">⌁</span><div><b>Keys found!</b><small>Central Library · Today</small></div><span className="dot green"></span></div><div className="floating-card card-two"><span className="mini-icon lilac">▣</span><div><b>Blue backpack</b><small>Looking for its owner</small></div><span className="dot orange"></span></div><div className="art-tag"><span>✳</span> Reunited, one report at a time</div><div className="hero-object">⌕</div></div></section>
        <section className="stats-strip"><div><strong>01</strong><span>Report what you lost</span></div><div><strong>02</strong><span>Discover what was found</span></div><div><strong>03</strong><span>Make the reunion happen</span></div></section>
        <section className="browse-section" id="browse"><div className="section-heading"><div><div className="eyebrow">COMMUNITY BOARD</div><h2>Recent reports</h2><p>Every report is a chance to make someone's day.</p></div><Link to={user ? '/report' : '/login'} className="text-link">Post a report <ArrowRight size={16} /></Link></div>
            <div className="filters"><div className="searchbox"><Search size={18} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search items, places, details..." /></div><div className="segmented"><button className={type === 'all' ? 'active' : ''} onClick={() => setType('all')}>All</button><button className={type === 'lost' ? 'active' : ''} onClick={() => setType('lost')}>Lost</button><button className={type === 'found' ? 'active' : ''} onClick={() => setType('found')}>Found</button></div><select value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
            {loading ? <div className="empty-state">Loading community reports...</div> : error ? <div className="empty-state"><PackageSearch size={30} /><b>Can't reach FoundIt right now</b><span>{error}</span></div> : items.length === 0 ? <div className="empty-state"><PackageSearch size={34} /><b>No reports found</b><span>Try another search or be the first to post a report.</span></div> : <div className="item-grid">{items.map(item => <ItemCard key={item._id} item={item} />)}</div>}</section></>;
}
function ItemCard({ item }) { const image = item.imageUrl ? `http://localhost:5000${item.imageUrl}` : ''; return <Link to={`/items/${item._id}`} className="item-card"><div className="item-image" style={image ? { backgroundImage: `url(${image})` } : {}}>{!image && <span className="placeholder-symbol">{({ Electronics: '⌘', Accessories: '◈', Bags: '▱', Documents: '▤', Clothing: '◇', Keys: '⚿', Books: '▥', Other: '✳' })[item.category]}</span>}<span className={`type-pill ${item.type}`}>{item.type === 'lost' ? 'Lost item' : 'Found item'}</span></div><div className="item-content"><div className="item-top"><span className="category-label">{item.category}</span><span className="item-date">{new Date(item.eventDate).toLocaleDateString()}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="item-meta"><span><MapPin size={14} />{item.location}</span><span><UserRound size={14} />{item.owner?.name || 'Community member'}</span></div></div></Link> }
function Auth({ mode, setUser, notify }) { const nav = useNavigate(); const [form, setForm] = useState({ name: '', email: '', password: '' }); const [busy, setBusy] = useState(false); const submit = async e => { e.preventDefault(); setBusy(true); try { const { data } = await api.post(`/auth/${mode}`, form); localStorage.setItem('foundit_token', data.token); localStorage.setItem('foundit_user', JSON.stringify(data.user)); setUser(data.user); notify(mode === 'login' ? 'Welcome back!' : 'Your account is ready'); nav('/dashboard') } catch (err) { notify(err.response?.data?.message || 'Something went wrong') } finally { setBusy(false) } }; return <section className="auth-wrap"><div className="auth-card"><div className="eyebrow">YOUR COMMUNITY STARTS HERE</div><h1>{mode === 'login' ? 'Welcome back.' : 'Join the good-find club.'}</h1><p>{mode === 'login' ? 'Log in to manage your reports and claims.' : 'Create an account to report, discover and reconnect.'}</p><form onSubmit={submit}>{mode === 'register' && <label>Full name<input required minLength="2" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>}<label>Email address<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label>Password<input type="password" required minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></label><button disabled={busy} className="btn btn-dark full">{busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'} <ArrowRight size={16} /></button></form><div className="auth-switch">{mode === 'login' ? "New to FoundIt?" : "Already have an account?"} <Link to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create an account' : 'Log in'}</Link></div></div></section> }
function Report({ user, notify }) { const nav = useNavigate(); const [form, setForm] = useState(emptyForm); const [image, setImage] = useState(null); const [busy, setBusy] = useState(false); if (!user) return <Auth mode="login" setUser={() => { }} notify={notify} />; const update = (k, v) => setForm({ ...form, [k]: v }); const submit = async e => { e.preventDefault(); setBusy(true); try { const body = new FormData(); Object.entries(form).forEach(([k, v]) => body.append(k, v)); if (image) body.append('image', image); await api.post('/items', body); notify('Your report has been published'); nav('/dashboard') } catch (err) { notify(err.response?.data?.message || 'Could not publish report') } finally { setBusy(false) } }; return <section className="form-page"><div className="form-intro"><div className="eyebrow">ADD TO THE COMMUNITY BOARD</div><h1>Let's get it<br /><em>back where it belongs.</em></h1><p>The more details you share, the easier it is for the right person to recognize an item.</p></div><form className="report-form" onSubmit={submit}><div className="form-type"><button type="button" className={form.type === 'lost' ? 'selected' : ''} onClick={() => update('type', 'lost')}>I lost something</button><button type="button" className={form.type === 'found' ? 'selected' : ''} onClick={() => update('type', 'found')}>I found something</button></div><label>Item title<input required minLength="3" maxLength="100" value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. Navy blue water bottle" /></label><label>Description<textarea required minLength="10" maxLength="1000" value={form.description} onChange={e => update('description', e.target.value)} placeholder="Add identifying details such as brand, colour, stickers or condition..." rows="4" /></label><div className="form-row"><label>Category<select value={form.category} onChange={e => update('category', e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label>{form.type === 'lost' ? 'Where did you lose it?' : 'Where did you find it?'}<input required value={form.location} onChange={e => update('location', e.target.value)} placeholder="e.g. Main library" /></label></div><label>Date {form.type === 'lost' ? 'lost' : 'found'}<input type="date" required max={new Date().toISOString().slice(0, 10)} value={form.eventDate} onChange={e => update('eventDate', e.target.value)} /></label><label className="upload-label">Photo <span className="optional">(optional · JPG, PNG or WebP, max 3 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setImage(e.target.files[0])} /></label><button disabled={busy} className="btn btn-dark full">{busy ? 'Publishing...' : 'Publish report'} <ArrowRight size={16} /></button></form></section> }

function ItemDetail({ user, notify }) {
    const { id } = useParams(); const nav = useNavigate(); const [item, setItem] = useState(null), [matches, setMatches] = useState([]), [message, setMessage] = useState(''), [proof, setProof] = useState(''), [busy, setBusy] = useState(false), [loading, setLoading] = useState(true);
    useEffect(() => { api.get(`/items/${id}`).then(r => setItem(r.data.item)).catch(e => notify(e.response?.data?.message || 'Could not load report')).finally(() => setLoading(false)); if (localStorage.getItem('foundit_token')) api.get(`/items/${id}/matches`).then(r => setMatches(r.data.matches)).catch(() => { }); }, [id]);
    const claim = async e => { e.preventDefault(); if (!user) { nav('/login'); return; } setBusy(true); try { await api.post(`/claims/${id}`, { message, proof }); notify('Claim submitted. The reporter can now review it.'); setMessage(''); setProof('') } catch (e) { notify(e.response?.data?.message || 'Could not submit claim') } finally { setBusy(false) } };
    if (loading) return <div className="empty-state">Loading report...</div>; if (!item) return <div className="empty-state">This report could not be found. <Link to="/">Back to explore</Link></div>; const own = user && item.owner?._id === user.id; const image = item.imageUrl ? `http://localhost:5000${item.imageUrl}` : '';
    return <section className="detail-page"><Link to="/" className="back-link">← Back to community board</Link><div className="detail-layout"><div><div className="detail-image" style={image ? { backgroundImage: `url(${image})` } : {}}>{!image && <span className="placeholder-symbol">{item.category === 'Electronics' ? '⌘' : '◈'}</span>}</div><div className="detail-main"><div className="item-top"><span className={`type-pill-inline ${item.type}`}>{item.type === 'lost' ? 'Lost item' : 'Found item'}</span><span className={`status ${item.status}`}>{item.status}</span></div><h1>{item.title}</h1><p>{item.description}</p><div className="detail-meta"><span><MapPin size={16} />{item.location}</span><span><CalendarDays size={16} />{new Date(item.eventDate).toLocaleDateString()}</span><span>{item.category}</span></div><div className="reporter">Reported by <b>{item.owner?.name || 'Community member'}</b></div></div></div><aside className="detail-side">{item.type === 'found' && item.status === 'open' && !own ? <><div className="eyebrow">IS THIS YOURS?</div><h3>Help us verify it's yours.</h3><p>Share details only the rightful owner would know. The finder will review your claim.</p><form onSubmit={claim}><label>Why do you believe this is yours?<textarea required minLength="15" maxLength="600" rows="5" value={message} onChange={e => setMessage(e.target.value)} placeholder="Describe identifying details..." /></label><label>Additional proof <span className="optional">(optional)</span><input value={proof} maxLength="500" onChange={e => setProof(e.target.value)} placeholder="Receipt, unique mark, etc." /></label><button className="btn btn-dark full" disabled={busy}>{busy ? 'Submitting...' : 'Submit ownership claim'} <ArrowRight size={15} /></button></form></> : <><div className="eyebrow">REPORT DETAILS</div><h3>{own ? 'Your community report' : 'Looking for a reunion'}</h3><p>{own ? 'This report is visible to the community. Check your dashboard for incoming claims.' : 'If you recognize this item, sign in and submit a claim with details that establish ownership.'}</p>{!user && !own && <Link className="btn btn-dark full" to="/login">Log in to continue</Link>}</>}<div className="match-box"><div className="eyebrow"><Sparkles size={13} /> POTENTIAL MATCHES</div><b>{matches.length ? `${matches.length} possible ${matches.length === 1 ? 'match' : 'matches'} found` : 'No suggestions yet'}</b><small>FoundIt compares category, description, location and date. Suggestions are not proof of ownership.</small>{matches.slice(0, 3).map(m => <div className="match-line" key={m.item._id}><span>{m.item.title}</span><strong>{m.score}%</strong></div>)}</div></aside></div></section>
}


function Dashboard({ user, notify }) {
    const [items, setItems] = useState([]);
    const [claims, setClaims] = useState([]);
    const [received, setReceived] = useState([]);
    const [contacts, setContacts] = useState({});
    const [loading, setLoading] = useState(true);

    const nav = useNavigate();

    useEffect(() => {
        if (!user) {
            nav('/login');
            return;
        }

        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            const [itemsRes, claimsRes] = await Promise.all([
                api.get('/items/mine'),
                api.get('/claims/mine')
            ]);

            setItems(itemsRes.data.items);
            setClaims(claimsRes.data.claims);
            setReceived(claimsRes.data.received);
        } catch (error) {
            notify(
                error.response?.data?.message ||
                'Could not load dashboard'
            );
        } finally {
            setLoading(false);
        }
    };

    // Approve or reject a claim
    const review = async (id, status) => {
        try {
            await api.patch(`/claims/${id}`, { status });

            notify(`Claim ${status}`);

            await loadDashboard();
        } catch (error) {
            notify(
                error.response?.data?.message ||
                'Could not update claim'
            );
        }
    };

    // Fetch contact details after approval
    const loadContacts = async (claimId) => {
        try {
            const { data } = await api.get(
                `/claims/${claimId}/contacts`
            );

            setContacts(prev => ({
                ...prev,
                [claimId]: data
            }));
        } catch (error) {
            notify(
                error.response?.data?.message ||
                'Could not load contact details'
            );
        }
    };

    // Delete a report
    const remove = async (id) => {
        if (!confirm('Delete this report?')) return;

        try {
            await api.delete(`/items/${id}`);

            setItems(prev =>
                prev.filter(item => item._id !== id)
            );

            notify('Report deleted');
        } catch (error) {
            notify(
                error.response?.data?.message ||
                'Could not delete report'
            );
        }
    };

    if (loading) {
        return (
            <div className="empty-state">
                Loading your dashboard...
            </div>
        );
    }

    // Reusable contact information section
    const ContactDetails = ({ claimId }) => {
        const contact = contacts[claimId];

        if (!contact) {
            return (
                <button
                    className="subtle-btn"
                    onClick={() => loadContacts(claimId)}
                >
                    <UserRound size={15} />
                    View contact details
                </button>
            );
        }

        return (
            <div className="contact-details">
                <h4>Contact exchange</h4>

                <div className="contact-person">
                    <b>Finder</b>
                    <p>{contact.finder.name}</p>
                    <a href={`mailto:${contact.finder.email}`}>
                        {contact.finder.email}
                    </a>
                </div>

                <div className="contact-person">
                    <b>Claimant</b>
                    <p>{contact.claimant.name}</p>
                    <a href={`mailto:${contact.claimant.email}`}>
                        {contact.claimant.email}
                    </a>
                </div>

                <p className="contact-note">
                    Contact each other to arrange a safe handover.
                </p>
            </div>
        );
    };

    return (
        <section className="dashboard">

            {/* Dashboard heading */}
            <div className="section-heading">
                <div>
                    <div className="eyebrow">YOUR SPACE</div>
                    <h2>
                        Hey {user?.name?.split(' ')[0]}, here's your board.
                    </h2>
                    <p>
                        Keep track of your reports and incoming claims.
                    </p>
                </div>

                <Link to="/report" className="btn btn-dark">
                    <Plus size={16} />
                    New report
                </Link>
            </div>

            {/* Dashboard metrics */}
            <div className="metric-grid">
                <div className="metric">
                    <span>My reports</span>
                    <strong>{items.length}</strong>
                    <small>Items you've posted</small>
                </div>

                <div className="metric">
                    <span>Open reports</span>
                    <strong>
                        {items.filter(i => i.status === 'open').length}
                    </strong>
                    <small>Still looking for a reunion</small>
                </div>

                <div className="metric">
                    <span>Claims received</span>
                    <strong>{received.length}</strong>
                    <small>People reaching out</small>
                </div>
            </div>

            {/* My reports */}
            <div className="dashboard-block">
                <h3>My reports</h3>

                {items.length === 0 ? (
                    <p className="muted">
                        You haven't posted any reports yet.
                    </p>
                ) : (
                    items.map(item => (
                        <div className="dash-row" key={item._id}>
                            <div className={`dash-icon ${item.type}`}>
                                {item.type === 'lost' ? '?' : '!'}
                            </div>

                            <div className="dash-info">
                                <b>{item.title}</b>
                                <span>
                                    {item.type} · {item.location} · {item.category}
                                </span>
                            </div>

                            <span className={`status ${item.status}`}>
                                {item.status}
                            </span>

                            <button
                                className="subtle-btn"
                                onClick={() => remove(item._id)}
                            >
                                <X size={16} />
                            </button>
                        </div>
                    ))
                )}
            </div>

            {/* Claims received */}
            <div className="dashboard-block">
                <h3>Claims on your found items</h3>

                {received.length === 0 ? (
                    <p className="muted">
                        No claims yet. We'll show them here when someone reaches out.
                    </p>
                ) : (
                    received.map(claim => (
                        <div className="claim-row" key={claim._id}>
                            <div>
                                <b>
                                    {claim.claimant?.name || 'A community member'}
                                    {' '}claims {claim.item?.title}
                                </b>

                                <p>{claim.message}</p>

                                {claim.proof && (
                                    <small>
                                        Additional details: {claim.proof}
                                    </small>
                                )}
                            </div>

                            {claim.status === 'pending' ? (
                                <div className="claim-actions">
                                    <button
                                        onClick={() => review(claim._id, 'approved')}
                                    >
                                        Approve
                                    </button>

                                    <button
                                        onClick={() => review(claim._id, 'rejected')}
                                    >
                                        Decline
                                    </button>
                                </div>
                            ) : (
                                <div className="claim-result">
                                    <span className={`status ${claim.status}`}>
                                        {claim.status}
                                    </span>

                                    {claim.status === 'approved' && (
                                        <ContactDetails claimId={claim._id} />
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Claims submitted */}
            <div className="dashboard-block">
                <h3>Claims I've submitted</h3>

                {claims.length === 0 ? (
                    <p className="muted">
                        You haven't submitted any claims.
                    </p>
                ) : (
                    claims.map(claim => (
                        <div className="claim-row" key={claim._id}>
                            <div>
                                <b>{claim.item?.title || 'Item report'}</b>
                                <p>{claim.message}</p>
                            </div>

                            <div className="claim-result">
                                <span className={`status ${claim.status}`}>
                                    {claim.status}
                                </span>

                                {claim.status === 'approved' && (
                                    <ContactDetails claimId={claim._id} />
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

        </section>
    );
}
export default App;
