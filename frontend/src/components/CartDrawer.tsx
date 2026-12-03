import { useEffect, useMemo, useState } from "react"
import { ArrowRight, Minus, Plus, Trash2, X } from "lucide-react"
import { checkoutDemo, fetchCart, removeCartItem, updateCartItem, type Cart } from "../lib/api"
import "./CartDrawer.css"
import { useLanguage } from "../lib/useLanguage"
import LoadingState from "./LoadingState"

type Props = { onClose: () => void; onCartChange?: (count: number) => void }
export default function CartDrawer({ onClose, onCartChange }: Props) {
  const { t } = useLanguage()
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [orderRef, setOrderRef] = useState("")
  const [orderTotal, setOrderTotal] = useState("")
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
  useEffect(() => {
    let active = true
    fetchCart().then((next) => { if (active) { setCart(next); onCartChange?.(next.items.reduce((n, item) => n + item.quantity, 0)) } }).catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Sign in to view your cart.") }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [onCartChange])
  const currencies = new Set(cart?.items.map((item) => item.currency) ?? [])
  const mixedCurrencies = currencies.size > 1
  const subtotal = useMemo(() => {
    const totals = new Map<string, number>()
    cart?.items.forEach((item) => totals.set(item.currency, (totals.get(item.currency) ?? 0) + Number(item.unit_price) * item.quantity))
    return Array.from(totals, ([currency, amount]) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount)).join(" / ")
  }, [cart])
  async function change(itemId: number, quantity: number) {
    setBusy(true); setError("")
    try { const next = quantity === 0 ? await removeCartItem(itemId) : await updateCartItem(itemId, quantity); setCart(next); onCartChange?.(next.items.reduce((n, item) => n + item.quantity, 0)) }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to update cart.") }
    finally { setBusy(false) }
  }
  async function checkout() {
    setBusy(true); setError(""); setNotice("")
    try { const result = await checkoutDemo(); setNotice(result.notice); setOrderRef(result.order.reference); setOrderTotal(result.order.total + " " + result.order.currency); const cartAfterCheckout = await fetchCart(); setCart(cartAfterCheckout); onCartChange?.(cartAfterCheckout.items.reduce((n, item) => n + item.quantity, 0)) }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Demo checkout failed.") }
    finally { setBusy(false) }
  }
  return <div className="cart-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={t("shoppingBag")}>
      <div className="cart-head"><div><span>{t("cartKicker")}</span><h2>{t("cartTitle")}</h2></div><button onClick={onClose} aria-label={t("close")}><X /></button></div>
      {notice && <div className="cart-confirm"><strong>{t("demoOrderCreated")}</strong><p>{notice}</p><small>{t("reference")}: {orderRef}</small><b>{t("total")}: {orderTotal}</b></div>}
      {error && <div className="cart-error" role="alert">{error}</div>}
      <div className="cart-items">
        {loading&&<LoadingState label="Loading your bag" compact/>}{!loading&&cart?.items.map((item) => <article className="cart-item" key={item.id}>
          <div><h3>{item.product_name}</h3><span>{item.unit_price} {item.currency}</span><div className="cart-quantity"><button disabled={busy} onClick={() => void change(item.id, item.quantity - 1)} aria-label={t("decreaseQuantity")}><Minus size={13} /></button><b>{item.quantity}</b><button disabled={busy} onClick={() => void change(item.id, item.quantity + 1)} aria-label={t("increaseQuantity")}><Plus size={13} /></button></div></div>
          <button className="cart-remove" disabled={busy} onClick={() => void change(item.id, 0)} aria-label={t("removeItem")}><Trash2 size={16} /></button>
        </article>)}
        {!loading && cart && cart.items.length === 0 && <div className="cart-empty"><span>{t("emptyBag")}</span><p>{t("emptyBagDesc")}</p></div>}
      </div>
      <div className="cart-foot">{mixedCurrencies&&<p className="cart-error" role="status">Your bag contains multiple currencies. Demo checkout requires one currency per order; remove items until only one currency remains.</p>}<div className="cart-subtotal"><span>{t("subtotal")}</span><strong>{subtotal || "—"}</strong></div><p>{t("checkoutNote")}</p><button disabled={busy || !cart?.items.length || mixedCurrencies} onClick={() => void checkout()}>{busy ? t("processing") : t("demoCheckout")} <ArrowRight size={16} /></button></div>
    </aside>
  </div>
}
