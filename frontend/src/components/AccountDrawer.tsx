import { useEffect, useState } from "react"
import { LogOut, X } from "lucide-react"
import { fetchOrders, type Account } from "../lib/api"
import { useLanguage } from "../lib/useLanguage"
import "./AccountDrawer.css"
import LoadingState from "./LoadingState"

type Order={reference:string;status:string;total:string;currency:string;is_demo:boolean;created_at:string}
type Props={account:Account;onClose:()=>void;onSignOut:()=>void}
export default function AccountDrawer({account,onClose,onSignOut}:Props){
  const {t}=useLanguage()
  const [orders,setOrders]=useState<Order[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState("")
  useEffect(()=>{
    let active=true
    fetchOrders().then(items=>{if(active)setOrders(items)}).catch((reason)=>{if(active)setError(reason instanceof Error?reason.message:"Unable to load orders.")}).finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[])
  const locale="en-GB"
  const date=(value:string)=>{const parsed=new Date(value);return Number.isNaN(parsed.getTime())?"—":new Intl.DateTimeFormat(locale,{dateStyle:"medium"}).format(parsed)}
  return <div className="account-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}>
    <aside className="account-drawer" aria-label={t("accountOverview")}><div className="account-head"><div><span>{t("accountKicker")}</span><h2>{t("accountOverview")}</h2></div><button onClick={onClose} aria-label={t("close")}><X/></button></div>
      <section className="account-profile"><div className="account-avatar">{(account.first_name||account.username).slice(0,1).toUpperCase()}</div><div><h3>{[account.first_name,account.last_name].filter(Boolean).join(" ")||account.username}</h3><p dir="ltr">{account.email||account.username}</p><small>{account.role.toUpperCase()}</small></div></section>
      <section className="account-orders"><div className="account-section-title"><h3>{t("orderHistory")}</h3><span>{new Intl.NumberFormat(locale).format(orders.length).padStart(2,"0")}</span></div>
        {loading&&<LoadingState label="Loading order history" compact/>}{error&&<p className="account-error">{error}</p>}{!loading&&orders.length===0&&!error&&<p className="account-empty">{t("noOrders")}</p>}
        {!loading&&orders.map(order=><article className="account-order" key={order.reference}><div><strong dir="ltr">{new Intl.NumberFormat(locale,{style:"currency",currency:order.currency,maximumFractionDigits:0}).format(Number(order.total))}</strong><span>{date(order.created_at)}</span></div><div><small>{order.status.replaceAll("_"," ")}</small><b>DEMO</b></div><code>{order.reference.slice(0,8).toUpperCase()}</code></article>)}
      </section>
      <div className="account-drawer-foot"><p>{t("demoAccountNote")}</p><button onClick={onSignOut}><LogOut size={15}/>{t("signOut")}</button></div>
    </aside>
  </div>
}
