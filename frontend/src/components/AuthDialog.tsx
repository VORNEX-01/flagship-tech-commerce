import { useEffect, useState, type FormEvent } from "react"
import { ArrowRight, LockKeyhole, ShieldCheck, X } from "lucide-react"
import { login, type Account } from "../lib/api"
import "./AuthDialog.css"

type Props = { onClose: () => void; onAuthenticated: (account: Account) => void }
const DEMO_USERNAME = "kaezon.demo"
const DEMO_PASSWORD = "FormDemo!2026"

export default function AuthDialog({ onClose, onAuthenticated }: Props) {
  const [username, setUsername] = useState(DEMO_USERNAME)
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape" && !busy) onClose() }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [busy, onClose])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const account = await login(username.trim(), password)
      onAuthenticated(account)
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return <div className="auth-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) onClose() }}>
    <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="auth-close" onClick={onClose} aria-label="Close sign in"><X size={21}/></button>
      <div className="auth-visual">
        <span className="auth-visual-mark">KÆZØN<span>✳</span></span>
        <span className="auth-visual-caption">KÆZØN / PRIVATE ACCESS</span>
        <div><small>THE KÆZØN EDIT / 2026</small><strong>Explore<br/><i>what's next.</i></strong></div>
        <p>A considered demo experience. No real orders, charges or purchases.</p>
      </div>
      <div className="auth-content">
        <span className="auth-kicker"><LockKeyhole size={14}/> CUSTOMER ACCESS</span>
        <h2 id="auth-title">Welcome<br/><i>back.</i></h2>
        <p className="auth-intro">Sign in with the demo customer account to explore the store, save items and test the sample checkout.</p>
        <form onSubmit={submit}>
          <label htmlFor="demo-username">USERNAME<input id="demo-username" autoFocus value={username} onChange={event => setUsername(event.target.value)} autoComplete="username" required/></label>
          <label htmlFor="demo-password">PASSWORD<input id="demo-password" type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" required/></label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" disabled={busy}>{busy ? "SIGNING IN…" : "ENTER THE DEMO"} <ArrowRight size={18}/></button>
        </form>
        <div className="demo-credentials">
          <div className="demo-credentials-head"><span>DEMO CUSTOMER CREDENTIALS</span><ShieldCheck size={16}/></div>
          <div><small>USERNAME</small><b>{DEMO_USERNAME}</b></div>
          <div><small>PASSWORD</small><b>{DEMO_PASSWORD}</b></div>
          <button type="button" onClick={() => {setUsername(DEMO_USERNAME);setPassword(DEMO_PASSWORD);setError("")}}>USE DEMO CREDENTIALS</button>
        </div>
        <p className="auth-legal">Registration is disabled for this portfolio demo. Demo orders are simulated. No real payment method is connected and no real purchase can be made.</p>
      </div>
    </section>
  </div>
}
