import { useState, type FormEvent } from "react"
import { ArrowRight, X } from "lucide-react"
import { login, register, type Account } from "../lib/api"
import "./AuthDialog.css"
import { useLanguage } from "../lib/useLanguage"

type Props = { onClose: () => void; onAuthenticated: (account: Account) => void }
export default function AuthDialog({ onClose, onAuthenticated }: Props) {
  const { t } = useLanguage()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setError("")
    try {
      const account = mode === "login"
        ? await login(username, password)
        : await register({ username, email, password, first_name: firstName, last_name: lastName })
      onAuthenticated(account)
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong.")
    } finally { setBusy(false) }
  }
  return <div className="auth-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="auth-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
      <span className="auth-kicker">{t("accountKicker")}</span>
      <h2 id="auth-title">{mode === "login" ? t("welcomeBack") : t("createHeadline")}</h2>
      <p>{mode === "login" ? t("loginDesc") : t("registerDesc")}</p>
      <form onSubmit={submit}>
        {mode === "register" && <>
          <div className="auth-two"><label>{t("firstName")}<input value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" /></label><label>{t("lastName")}<input value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" /></label></div>
          <label>{t("email")}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        </>}
        <label>{t("username")}<input required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" /></label>
        <label>{t("password")}<input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <button className="auth-submit" disabled={busy}>{busy ? t("pleaseWait") : mode === "login" ? t("signIn") : t("createAccount")} <ArrowRight size={16} /></button>
      </form>
      <div className="auth-switch">{mode === "login" ? t("newHere") : t("alreadyAccount")}<button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError("") }}>{mode === "login" ? t("switchCreate") : t("switchLogin")}</button></div>
      <small className="auth-demo-note">{t("authDemo")}</small>
    </section>
  </div>
}
