import { useEffect, useState } from "react"
import { ArrowUpRight, RefreshCw, Laptop, Smartphone, Headphones, Watch, Camera } from "lucide-react"
import { fetchProducts, type Product } from "../lib/api"
import "./ProductCatalog.css"
import { useLanguage } from "../lib/useLanguage"

const currency = (amount: string, code: string) => {
  const value = Number(amount)
  if (!Number.isFinite(value)) return `${amount} ${code}`
  return new Intl.NumberFormat("en-US", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(value)
}

const verifiedDate = (value: string) => new Intl.DateTimeFormat("en-GB", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
}).format(new Date(value))

function ProductCatalog({ searchQuery, activeCategory }: { searchQuery: string; activeCategory: string }) {
  const { t } = useLanguage()
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    fetchProducts(controller.signal, { search: searchQuery, category: activeCategory === "All products" ? undefined : activeCategory })
      .then((payload) => {
        setProducts(payload.results)
        setTotal(payload.count)
        setError("")
      })
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name === "AbortError") return
        setError(reason instanceof Error ? reason.message : "Unable to load the catalog.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [searchQuery, activeCategory])

  return (
    <section className="product-catalog" id="all-products">
      <div className="section-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> {t("catalogEyebrow")}</div>
          <h2>{t("catalogTitle")}</h2>
          <p className="catalog-intro">{t("catalogIntro")}</p>
        </div>
        <span className="catalog-count">{loading ? t("syncing") : `${total.toString().padStart(2, "0")} PRODUCTS`}</span>
      </div>

      {loading ? (
        <div className="catalog-state" role="status"><span className="loading-indicator" /> {t("connecting")}</div>
      ) : error ? (
        <div className="catalog-state catalog-error" role="alert">
          <div><strong>Catalog connection unavailable.</strong><p>{error}</p></div>
          <button className="retry-button" onClick={() => window.location.reload()}><RefreshCw size={14} /> Retry</button>
        </div>
      ) : products.length === 0 ? (
        <div className="catalog-empty">
          <span className="catalog-empty-index">CATALOG / 001</span>
          <h3>{t("noProducts")}</h3>
          <p>{t("noProductsDesc")}</p>
          <span className="catalog-empty-foot">NO PLACEHOLDER PRODUCTS · NO UNVERIFIED PRICES</span>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.slug}>
              <div className="product-photo">
                {product.primary_image ? <img src={product.primary_image.image_url} alt={product.primary_image.alt_text} loading="lazy" /> : <div className="product-no-image"><span className="product-placeholder-mark">{product.category.slug === "computing" ? <Laptop size={62} strokeWidth={1} /> : product.category.slug === "mobile" ? <Smartphone size={62} strokeWidth={1} /> : product.category.slug === "audio" ? <Headphones size={62} strokeWidth={1} /> : product.category.slug === "wearables" ? <Watch size={62} strokeWidth={1} /> : <Camera size={62} strokeWidth={1} />}</span><span>PRODUCT IMAGE AWAITING RIGHTS CLEARANCE</span></div>}
                {product.is_featured && <span className="product-featured">SELECTED</span>}
              </div>
              <div className="product-card-meta"><span>{product.brand.name}</span><span>{product.sku}</span></div>
              <h3>{product.name}</h3>
              <p>{product.summary || product.model_number}</p>
              <div className="product-card-bottom"><strong>{currency(product.price, product.currency)}</strong><span>{product.stock_status === "unknown" ? t("availabilityUnknown") : t(product.stock_status === "in_stock" ? "inStock" : product.stock_status === "low_stock" ? "lowStock" : product.stock_status === "out_of_stock" ? "outOfStock" : product.stock_status === "preorder" ? "preorder" : "demoInventory")}</span></div><div className="product-price-note">{product.price_basis === "manufacturer_list" ? t("manufacturerPrice") : product.price_basis === "retailer_observed" ? t("observedPrice") : "Demo price"} · Not live-synced</div>
              <div className="product-source-meta">
                <a href={product.source_url} target="_blank" rel="noreferrer">{t("source")} <ArrowUpRight size={11} /></a>
                <span>{t("checked")} {verifiedDate(product.source_checked_at)}</span>
              </div>
              <a href={`/products/${product.slug}`} className="product-detail-link" aria-label={`View ${product.name}`}><ArrowUpRight size={17} /></a>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default ProductCatalog
