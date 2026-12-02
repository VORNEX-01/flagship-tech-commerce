import { useEffect, useState } from "react"
import { ArrowLeft, ArrowUpRight, Check, ShieldCheck, Info, Laptop, Smartphone, Headphones, Watch, Camera } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { addToCart, fetchProduct, type Product } from "../lib/api"
import "./ProductDetail.css"
import { useLanguage } from "../lib/useLanguage"

function ProductDetail() {
  const { slug = "" } = useParams()
  const { t, language } = useLanguage()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [cartMessage, setCartMessage] = useState("")
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetchProduct(slug, controller.signal)
      .then(setProduct)
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name === "AbortError") return
        setError(reason instanceof Error ? reason.message : "Unable to load this product.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [slug])

  if (loading) return <main className="detail-state">Loading product details…</main>
  if (error || !product) return (
    <main className="detail-state">
      <h1>Product not found.</h1>
      <p>{error || "This product may no longer be available."}</p>
      <Link to="/" className="detail-back"><ArrowLeft size={15} /> {t("backStore")}</Link>
    </main>
  )

  const dateLabel = (value: string) => new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : language === "ar" ? "ar" : "en-GB", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(value))
  const currentProduct = product
  async function handleAddToCart() {
    setAdding(true); setCartMessage("")
    try { await addToCart(currentProduct.slug); setCartMessage("Added to your demo bag. Open the bag from the storefront to review it.") }
    catch (reason) { setCartMessage(reason instanceof Error && reason.message.includes("401") ? "Sign in from the storefront before adding items to your bag." : reason instanceof Error ? reason.message : "Unable to add this product.") }
    finally { setAdding(false) }
  }

  const gallery = product.images?.length ? product.images : product.primary_image ? [product.primary_image] : []

  return (
    <main className="product-detail-page">
      <Link to="/" className="detail-back"><ArrowLeft size={15} /> {t("backStore")}</Link>
      <div className="detail-layout">
        <div className="detail-gallery">
          {gallery.length ? gallery.map((image) => (
            <img key={image.image_url} src={image.image_url} alt={image.alt_text} />
          )) : <div className="detail-image-pending"><span className="detail-placeholder-icon">{product.category.slug === "computing" ? <Laptop size={92} strokeWidth={1} /> : product.category.slug === "mobile" ? <Smartphone size={92} strokeWidth={1} /> : product.category.slug === "audio" ? <Headphones size={92} strokeWidth={1} /> : product.category.slug === "wearables" ? <Watch size={92} strokeWidth={1} /> : <Camera size={92} strokeWidth={1} />}</span><span>{t("productImagePending")}</span></div>}
        </div>
        <div className="detail-information">
          <div className="eyebrow"><span className="eyebrow-line" /> {t(product.category.slug)}</div>
          <p className="detail-brand">{product.brand.name} / {product.model_number || product.sku}</p>
          <h1>{product.name}</h1>
          <p className="detail-summary">{product.summary}</p>
          <div className="detail-price">{new Intl.NumberFormat(language === "fa" ? "fa-IR" : language === "ar" ? "ar" : "en-US", { style: "currency", currency: product.currency }).format(Number(product.price))}</div>
          <p className="detail-price-note">{product.price_basis === "manufacturer_list" ? t("manufacturerPrice") : product.price_basis === "retailer_observed" ? t("observedPrice") : "Demo price"} · {t("referenceOnly")}</p>
          <div className="detail-stock">{product.stock_status === "unknown" ? <Info size={14} /> : <Check size={14} />} {product.stock_status === "unknown" ? t("availabilityUnknown") : t(product.stock_status === "in_stock" ? "inStock" : product.stock_status === "low_stock" ? "lowStock" : product.stock_status === "out_of_stock" ? "outOfStock" : product.stock_status === "preorder" ? "preorder" : "demoInventory")}</div>
          <button className="detail-add-button" onClick={() => void handleAddToCart()} disabled={adding || product.stock_status === "out_of_stock" || product.stock_status === "preorder"}>{adding ? "Adding…" : t("addToBag")}</button>
          {cartMessage && <p className="detail-cart-message" role="status">{cartMessage}</p>}
          <div className="detail-trust"><ShieldCheck size={17} /><span>Product information is linked to its source and verification date.</span></div>
          <a className="detail-source" href={product.source_url} target="_blank" rel="noreferrer">{t("sourceLink")} <ArrowUpRight size={14} /></a>
          <p className="detail-verified">{t("infoChecked")} {dateLabel(product.source_checked_at)}</p>
          {product.description && <div className="detail-description"><h2>{t("overview")}</h2><p>{product.description}</p></div>}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="detail-specifications">
              <h2>{t("specifications")}</h2>
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key}><span>{key.replaceAll("_", " ")}</span><strong>{String(value)}</strong></div>
              ))}
            </div>
          )}
          <p className="detail-demo-note">{t("demoOnly")}</p>
        </div>
      </div>
    </main>
  )
}

export default ProductDetail
