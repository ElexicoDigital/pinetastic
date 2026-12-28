import { Link, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { DeckLoading } from '@/pitch/DeckLoading';
import { ArrowRight, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { Brand } from '@/pitch/components/investor/Brand';
import { Button } from '@/pitch/components/ui/button';
import forest from '@/pitch/assets/Background/pine-forest.jpg';
import { unlockInvestor } from '@/pitch/lib/gate.functions';

export function Unlock() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');
  const unlock = useServerFn(unlockInvestor);
  const router = useRouter();
  if (opening) return <DeckLoading />;
  return <main className="access-page"><img className="access-background" src={forest} alt="" /><section className="access-panel"><header className="access-panel-header"><Brand /><Link className="access-close" to="/" aria-label="Close investor access" title="Close"><X strokeWidth={2.6} /></Link></header><h1>Investor Access</h1><p>Enter your password to open the pitch deck.</p><form onSubmit={async e => { e.preventDefault(); setBusy(true); setError(''); const password = String(new FormData(e.currentTarget).get('password') ?? ''); try { const result = await unlock({ data: { password } }); if (result.ok) { setOpening(true); await router.invalidate(); } else setError(result.message); } catch { setError('Access is temporarily unavailable. Please try again.'); } finally { setBusy(false); } }}><label htmlFor="password">Password</label><div className="password-field"><input id="password" name="password" type={show ? 'text' : 'password'} required autoComplete="current-password" placeholder="Enter password" /><Button type="button" variant="ghost" size="icon" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</Button></div>{error && <p className="access-error" role="alert">{error}</p>}<Button type="submit" disabled={busy} className="access-submit">{busy ? 'Verifying access…' : 'Open Pitch Deck'}<ArrowRight /></Button></form><div className="access-confidential"><ShieldCheck size={14} /> CONFIDENTIAL &middot; AUTHORIZED ACCESS ONLY</div></section></main>;
}