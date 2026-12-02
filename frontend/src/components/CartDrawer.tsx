import { useEffect, useMemo, useState } from "react"
import { ArrowRight, Minus, Plus, Trash2, X } from "lucide-react"
import { checkoutDemo, fetchCart, removeCartItem, updateCartItem, type Cart } from "../lib/api"
import "./CartDrawer.css"
import { useLanguage } from "../lib/useLanguage"

type Props = { onClose: () => void; onCartChange?: (count: number) => void }
export default function CartDrawer({ onClose, onCartChange }: Props) {
  const { t, language } = useLanguage()
  const [cart, setCart] = useState<Cart | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [orderRef, setOrderRef] = useState("")
  const [orderTotal, setOrderTotal] = useState("")
  useEffect(() => {
    let active = true
    fetchCart().then((next) => { if (active) { setCart(next); onCartChange?.(next.items.reduce((n, item) => n + item.quantity, 0)) } }).catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Sign in to view your cart.") })
    return () => { active = false }
  }, [onCartChange])
  const subtotal = useMemo(() => cart?.items.reduce((sum, item) => sum + Number(item.unit_price) * item.quantity, 0) ?? 0, [cart])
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
    <aside className="cart-drawer" aria-label="Shopping bag">
      <div className="cart-head"><div><span>{t("cartKicker")}</span><h2>{t("cartTitle")}</h2></div><button onClick={onClose} aria-label="Close cart"><X /></button></div>
      {notice && <div className="cart-confirm"><strong>{t("demoOrderCreated")}</strong><p>{notice}</p><small>{t("reference")}: {orderRef}</small><b>{t("total")}: {orderTotal}</b></div>}
      {error && <div className="cart-error" role="alert">{error}</div>}
      <div className="cart-items">
        {cart?.items.map((item) => <article className="cart-item" key={item.id}>
          <div><h3>{item.product_name}</h3><span>{item.unit_price} {item.currency}</span><div className="cart-quantity"><button disabled={busy} onClick={() => void change(item.id, item.quantity - 1)} aria-label="Decrease quantity"><Minus size={13} /></button><b>{item.quantity}</b><button disabled={busy} onClick={() => void change(item.id, item.quantity + 1)} aria-label="Increase quantity"><Plus size={13} /></button></div></div>
          <button className="cart-remove" disabled={busy} onClick={() => void change(item.id, 0)} aria-label="Remove item"><Trash2 size={16} /></button>
        </article>)}
        {cart && cart.items.length === 0 && <div className="cart-empty"><span>{t("emptyBag")}</span><p>{t("emptyBagDesc")}</p></div>}
      </div>
      <div className="cart-foot"><div className="cart-subtotal"><span>{t("subtotal")}</span><strong>{subtotal.toLocaleString(language === "fa" ? "fa-IR" : language === "ar" ? "ar" : "en-US", { style: "currency", currency: cart?.items[0]?.currency || "USD" })}</strong></div><p>{t("checkoutNote")}</p><button disabled={busy || !cart?.items.length} onClick={() => void checkout()}>{busy ? t("processing") : t("demoCheckout")} <ArrowRight size={16} /></button></div>
    </aside>
  </div>
}
