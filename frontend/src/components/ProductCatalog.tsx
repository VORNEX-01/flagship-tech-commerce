import { useEffect, useState } from "react"
import { ArrowUpRight, RefreshCw, Laptop, Smartphone, Headphones, Watch, Camera, ArrowRight } from "lucide-react"
import { fetchProducts, type Product } from "../lib/api"
import "./ProductCatalog.css"
import "./ProductMedia.css"
import { useLanguage } from "../lib/useLanguage"
import ProductMedia from "./ProductMedia"
import LoadingState from "./LoadingState"

const localeFor=(_language:string)=>"en-US"
const currency=(amount:string,code:string,locale:string)=>{
  const value=Number(amount)
  if(!Number.isFinite(value))return `${amount} ${code}`
  try{return new Intl.NumberFormat(locale,{style:"currency",currency:code,maximumFractionDigits:0}).format(value)}
  catch{return `${value.toLocaleString(locale)} ${code}`}
}
const verifiedDate=(value:string,locale:string)=>{
  const date=new Date(value)
  return Number.isNaN(date.getTime())?"—":new Intl.DateTimeFormat(locale,{day:"2-digit",month:"short",year:"numeric",timeZone:"UTC"}).format(date)
}
type CatalogResult={key:string;products:Product[];total:number;error:string}
function ProductCatalog({searchQuery,activeCategory}:{searchQuery:string;activeCategory:string}){
  const {t,language}=useLanguage()
  const [result,setResult]=useState<CatalogResult|null>(null)
  const [attempt,setAttempt]=useState(0)
  const [sort,setSort]=useState("featured")
  const requestKey=JSON.stringify([searchQuery,activeCategory,attempt,sort])
  const loading=result?.key!==requestKey
  const products=loading?[]:result.products
  const total=loading?0:result.total
  const error=loading?"":result.error
  const locale=localeFor(language)
  useEffect(()=>{
    const controller=new AbortController()
    fetchProducts(controller.signal,{search:searchQuery,category:activeCategory==="All products"?undefined:activeCategory,ordering:sort==="featured"?undefined:sort})
      .then(payload=>setResult({key:requestKey,products:payload.results,total:payload.count,error:""}))
      .catch((reason:unknown)=>{
        if(reason instanceof Error&&reason.name==="AbortError")return
        setResult({key:requestKey,products:[],total:0,error:reason instanceof Error?reason.message:"Unable to load the catalog."})
      })
    return ()=>controller.abort()
  },[searchQuery,activeCategory,attempt,requestKey,sort])
  return <section className="product-catalog" id="all-products">
    <div className="catalog-topline"><span>THE COMPLETE SELECTION / 2026</span><span>CURATED TECHNOLOGY OBJECTS</span></div>
    <div className="section-heading catalog-heading"><div><div className="eyebrow"><span className="eyebrow-line"/>{t("catalogEyebrow")}</div><h2>{t("catalogTitle")}<i> / 01</i></h2><p className="catalog-intro">{t("catalogIntro")}</p></div><div className="catalog-count-wrap"><span className="catalog-count">{loading?t("syncing"):`${new Intl.NumberFormat(locale).format(total)} PRODUCTS`}</span><span className="catalog-count-note">SELECTED FOR EVERYDAY PERFORMANCE</span><label className="catalog-sort-label" htmlFor="catalog-sort">SORT BY<select id="catalog-sort" className="catalog-sort" value={sort} onChange={event=>setSort(event.target.value)}><option value="featured">Featured</option><option value="price">Price: low to high</option><option value="-price">Price: high to low</option><option value="name">Name: A to Z</option><option value="-created_at">Newest first</option></select></label></div></div>
    {loading?<LoadingState label="Curating the collection"/>:
    error?<div className="catalog-state catalog-error" role="alert"><div><strong>{t("catalogError")}</strong><p>{error}</p></div><button className="retry-button" onClick={()=>setAttempt(n=>n+1)}><RefreshCw size={14}/>{t("retry")}</button></div>:
    products.length===0?<div className="catalog-empty"><span className="catalog-empty-index">CATALOG / 001</span><h3>{t("noProducts")}</h3><p>{t("noProductsDesc")}</p><span className="catalog-empty-foot">{t("noPlaceholderProducts")}</span></div>:
    <div className="product-grid">{products.map((product,index)=>{
      const Icon=product.category.slug==="computing"?Laptop:product.category.slug==="mobile"?Smartphone:product.category.slug==="audio"?Headphones:product.category.slug==="wearables"?Watch:Camera
      const stockKey=product.stock_status==="unknown"?"availabilityUnknown":product.stock_status==="in_stock"?"inStock":product.stock_status==="low_stock"?"lowStock":product.stock_status==="out_of_stock"?"outOfStock":product.stock_status==="preorder"?"preorder":"demoInventory"
      const priceKey=product.price_basis==="manufacturer_list"?"manufacturerPrice":product.price_basis==="retailer_observed"?"observedPrice":"demoPrice"
      return <article className="product-card" key={product.slug} style={{"--card-index":index} as React.CSSProperties}>
        <a href={`/products/${product.slug}`} className="product-card-open" aria-label={`View ${product.name}`}>
          <div className="product-photo">{product.primary_image?<ProductMedia src={product.primary_image.image_url} alt={product.primary_image.alt_text}/>:<div className="product-no-image"><span className="product-placeholder-mark"><Icon size={62} strokeWidth={1}/></span><span>{t("imagePending")}</span></div>}{product.is_featured&&<span className="product-featured">{t("selectedTag")}</span>}<span className="product-card-index">0{index+1}</span></div>
          <div className="product-card-meta"><span>{product.brand.name}</span><span>{product.category.name}</span></div><h3 dir="auto">{product.name}</h3><p dir="auto">{product.summary}</p>
        </a>
        <div className="product-card-bottom"><strong dir="ltr">{currency(product.price,product.currency,locale)}</strong><span>{t(stockKey)}</span></div>
        <div className="product-price-note">{t(priceKey)} · {t("notLive")}</div>
        <div className="product-card-footer"><span>REF. {product.sku}</span><span>CHECKED {verifiedDate(product.source_checked_at,locale)}</span></div>
        <a href={`/products/${product.slug}`} className="product-detail-button">DETAILS <ArrowUpRight size={16}/></a>
      </article>
    })}</div>}
    {!loading&&!error&&products.length>0&&<div className="catalog-endline"><span>END OF CURRENT SELECTION</span><a href="#collections">EXPLORE CATEGORIES <ArrowRight size={14}/></a></div>}
  </section>
}
export default ProductCatalog
