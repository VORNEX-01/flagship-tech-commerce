import { useEffect, useState } from "react"
import { ArrowLeft, ArrowUpRight, Check, ShieldCheck, Info, Laptop, Smartphone, Headphones, Watch, Camera } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { addToCart, fetchProduct, fetchProducts, type Product } from "../lib/api"
import "./ProductDetail.css"
import "./ProductMedia.css"
import { useLanguage } from "../lib/useLanguage"
import ProductMedia from "./ProductMedia"
import LoadingState from "./LoadingState"

const localeFor=(_language:string)=>"en-US"
type DetailResult={slug:string;product:Product|null;error:string}
function ProductDetail(){
  const {slug=""}=useParams()
  const {t,language}=useLanguage()
  const [result,setResult]=useState<DetailResult|null>(null)
  const [cartMessage,setCartMessage]=useState("")
  const [adding,setAdding]=useState(false)
  const [relatedProducts,setRelatedProducts]=useState<Product[]>([])
  const loading=result?.slug!==slug
  const error=loading?"":result.error
  const product=loading?null:result.product
  useEffect(()=>{
    const controller=new AbortController()
    fetchProduct(slug,controller.signal).then(data=>setResult({slug,product:data,error:""})).catch((reason:unknown)=>{
      if(reason instanceof Error&&reason.name==="AbortError")return
      setResult({slug,product:null,error:reason instanceof Error?reason.message:"Unable to load this product."})
    })
    return ()=>controller.abort()
  },[slug])
  useEffect(()=>{
    if(!product)return
    const controller=new AbortController()
    fetchProducts(controller.signal,{category:product.category.slug})
      .then(payload=>setRelatedProducts(payload.results.filter(item=>item.slug!==product.slug).slice(0,3)))
      .catch(()=>setRelatedProducts([]))
    return ()=>controller.abort()
  },[product])
  useEffect(()=>{
    if(!product)return
    const previous=document.title
    const description=document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previousDescription=description?.content
    document.title=product.name+" | KÆZØN"
    if(description)description.content=product.summary
    return ()=>{
      document.title=previous
      if(description&&previousDescription!==undefined)description.content=previousDescription
    }
  },[product])
  if(loading)return <main className="product-detail-page"><LoadingState label="Loading product details"/></main>
  if(error||!product)return <main className="detail-state"><span className="eyebrow">CATALOG / PRODUCT LOOKUP</span><h1>{t("productNotFound")}</h1><p>{error||"This product is not available in the current catalog."}</p><Link to="/" className="detail-back"><ArrowLeft size={15}/>{t("backStore")}</Link></main>
  const activeProduct=product
  const locale=localeFor(language)
  const dateLabel=(value:string)=>{const date=new Date(value);return Number.isNaN(date.getTime())?"—":new Intl.DateTimeFormat(locale,{day:"2-digit",month:"long",year:"numeric",timeZone:"UTC"}).format(date)}
  const formatPrice=()=>{try{return new Intl.NumberFormat(locale,{style:"currency",currency:product.currency,maximumFractionDigits:0}).format(Number(product.price))}catch{return `${Number(product.price).toLocaleString(locale)} ${product.currency}`}}
  async function handleAddToCart(){
    setAdding(true);setCartMessage("")
    try{await addToCart(activeProduct.slug);setCartMessage(t("addedToBag"));window.dispatchEvent(new Event("vornex:cart-updated"))}
    catch(reason){setCartMessage(reason instanceof Error&&reason.message.includes("401")?t("signInToAdd"):reason instanceof Error?reason.message:t("unableAdd"))}
    finally{setAdding(false)}
  }
  const gallery=product.images?.length?product.images:product.primary_image?[product.primary_image]:[]
  const Icon=product.category.slug==="computing"?Laptop:product.category.slug==="mobile"?Smartphone:product.category.slug==="audio"?Headphones:product.category.slug==="wearables"?Watch:Camera
  const stockKey=product.stock_status==="unknown"?"availabilityUnknown":product.stock_status==="in_stock"?"inStock":product.stock_status==="low_stock"?"lowStock":product.stock_status==="out_of_stock"?"outOfStock":product.stock_status==="preorder"?"preorder":"demoInventory"
  const priceKey=product.price_basis==="manufacturer_list"?"manufacturerPrice":product.price_basis==="retailer_observed"?"observedPrice":"demoPrice"
  return <main className="product-detail-page">
    <Link to="/" className="detail-back"><ArrowLeft size={15}/>{t("backStore")}</Link>
    <div className="detail-layout">
      <div className="detail-gallery">{gallery.length?gallery.map((image,index)=><ProductMedia key={image.image_url} src={image.image_url} alt={image.alt_text} loading={index===0?"eager":"lazy"}/>):<div className="detail-image-pending"><span className="detail-placeholder-icon"><Icon size={92} strokeWidth={1}/></span><span>{t("productImagePending")}</span></div>}</div>
      <div className="detail-information">
        <div className="eyebrow"><span className="eyebrow-line"/>{t(product.category.slug)}</div>
        <p className="detail-brand" dir="auto">{product.brand.name} / <bdi>{product.model_number||product.sku}</bdi></p>
        <h1 dir="auto">{product.name}</h1>
        <p className="detail-summary">{product.summary}</p>
        <div className="detail-price" dir="ltr">{formatPrice()}</div>
        <p className="detail-price-note">{t(priceKey)} · {t("referenceOnly")}</p>
        <div className="detail-stock">{product.stock_status==="unknown"?<Info size={14}/>:<Check size={14}/>} {t(stockKey)}</div>
        <button className="detail-add-button" onClick={()=>void handleAddToCart()} disabled={adding||product.stock_status==="out_of_stock"||product.stock_status==="preorder"}>{adding?t("processing"):t("addToBag")} <ArrowUpRight size={17}/></button>
        {cartMessage&&<p className="detail-cart-message" role="status">{cartMessage}</p>}
        <div className="detail-trust"><ShieldCheck size={18}/><span>{t("sourceTrust")}</span></div>
        <a className="detail-source" href={product.source_url} target="_blank" rel="noreferrer">{t("sourceLink")} <ArrowUpRight size={14}/></a>
        <p className="detail-verified">{t("infoChecked")} {dateLabel(product.source_checked_at)}</p>
        {product.description&&<div className="detail-description"><h2>{t("overview")}</h2><p>{product.description}</p></div>}
        {product.specifications&&Object.keys(product.specifications).length>0&&<div className="detail-specifications"><h2>{t("specifications")}</h2>{Object.entries(product.specifications).map(([key,value])=><div key={key}><span>{t("spec_"+key.replaceAll(" ","_"))==="spec_"+key.replaceAll(" ","_")?key:t("spec_"+key.replaceAll(" ","_"))}</span><strong dir="auto">{String(value)}</strong></div>)}</div>}
        <p className="detail-demo-note">{t("demoOnly")}</p>
      </div>
    </div>
    {relatedProducts.length>0&&<section className="related-products"><div className="related-heading"><div><span className="eyebrow">KEEP EXPLORING</span><h2>More from <i>{product.category.name}.</i></h2></div><Link to="/#all-products">VIEW ALL PRODUCTS <ArrowUpRight size={14}/></Link></div><div className="related-grid">{relatedProducts.map(item=><Link className="related-card" to={"/products/"+item.slug} key={item.slug}><div className="related-image">{item.primary_image?<ProductMedia src={item.primary_image.image_url} alt={item.primary_image.alt_text}/>:<Icon size={42}/>}</div><span>{item.brand.name}</span><h3>{item.name}</h3><b>{new Intl.NumberFormat(locale,{style:"currency",currency:item.currency,maximumFractionDigits:0}).format(Number(item.price))}</b></Link>)}</div></section>}
  </main>
}
export default ProductDetail
