import { useEffect, useState } from "react"
import { LogOut, X } from "lucide-react"
import { fetchOrders, type Account } from "../lib/api"
import { useLanguage } from "../lib/useLanguage"
import "./AccountDrawer.css"

type Order = { reference: string; status: string; total: string; currency: string; is_demo: boolean; created_at: string }
type Props = { account: Account; onClose: () => void; onSignOut: () => void }
export default function AccountDrawer({ account, onClose, onSignOut }: Props) {
  const { language } = useLanguage()
  const [orders, setOrders] = useState<Order[]>([])
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    fetchOrders().then((items) => { if (active) setOrders(items) }).catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load orders.") })
    return () => { active = false }
  }, [])
  const date = (value: string) => new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : language === "ar" ? "ar" : "en-GB", { dateStyle: "medium" }).format(new Date(value))
  return <div className="account-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <aside className="account-drawer" aria-label="Account details">
      <div className="account-head"><div><span>YOUR ACCOUNT</span><h2>Account overview</h2></div><button onClick={onClose} aria-label="Close"><X /></button></div>
      <section className="account-profile"><div className="account-avatar">{(account.first_name || account.username).slice(0,1).toUpperCase()}</div><div><h3>{[account.first_name, account.last_name].filter(Boolean).join(" ") || account.username}</h3><p>{account.email || account.username}</p><small>{account.role.toUpperCase()}</small></div></section>
      <section className="account-orders"><div className="account-section-title"><h3>Order history</h3><span>{orders.length.toString().padStart(2,"0")}</span></div>
        {error && <p className="account-error">{error}</p>}
        {orders.length === 0 && !error && <p className="account-empty">No orders yet. Your demo orders will appear here.</p>}
        {orders.map((order) => <article className="account-order" key={order.reference}><div><strong>{order.total} {order.currency}</strong><span>{date(order.created_at)}</span></div><div><small>{order.status.replaceAll("_"," ")}</small><b>DEMO</b></div><code>{order.reference.slice(0,8).toUpperCase()}</code></article>)}
      </section>
      <div className="account-drawer-foot"><p>Demo account. No real payment or fulfilment is connected.</p><button onClick={onSignOut}><LogOut size={15} /> Sign out</button></div>
    </aside>
  </div>
}
