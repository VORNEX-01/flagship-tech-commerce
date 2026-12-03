import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Headphones, Laptop, Menu, Search, ShoppingBag, Smartphone, Watch, X, Pause, Play, ArrowUp } from "lucide-react"
import "./App.css"
import "./Enhancements.css"
import "./ShowcaseScale.css"
import ProductCatalog from "./components/ProductCatalog"
import ProductMedia from "./components/ProductMedia"
import AuthDialog from "./components/AuthDialog"
import CartDrawer from "./components/CartDrawer"
import AccountDrawer from "./components/AccountDrawer"
import { fetchCart, fetchCurrentUser, hasSession, logout, type Account } from "./lib/api"
import { useLanguage } from "./lib/useLanguage"

const categories = [
  { name:"Computing", countKey:"computingDesc", image:"https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1400&q=90", icon:Laptop },
  { name:"Mobile", countKey:"mobileDesc", image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1400&q=90", icon:Smartphone },
  { name:"Audio", countKey:"audioDesc", image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=90", icon:Headphones },
  { name:"Photography", countKey:"photographyDesc", image:"https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=90", icon:Camera },
  { name:"Wearables", countKey:"wearablesDesc", image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=90", icon:Watch },
]
const collections = ["All products","Computing","Mobile","Audio","Photography","Wearables"]
const slides = [
  { kicker:"kicker1", line1:"heroTitle1a", line2:"heroTitle1b", body:"heroDesc1", image:"https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=2400&q=92", tag:"01 / COMPUTE", note:"slide1" },
  { kicker:"kicker2", line1:"heroTitle2a", line2:"heroTitle2b", body:"heroDesc2", image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=2400&q=92", tag:"02 / LISTEN", note:"slide2" },
  { kicker:"kicker3", line1:"heroTitle3a", line2:"heroTitle3b", body:"heroDesc3", image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=2400&q=92", tag:"03 / MOVE", note:"slide3" },
]

function App() {
  const { t } = useLanguage()
  const [query,setQuery] = useState("")
  const [activeCollection,setActiveCollection] = useState("All products")
  const [bagCount,setBagCount] = useState(0)
  const [cartOpen,setCartOpen] = useState(false)
  const [accountOpen,setAccountOpen] = useState(false)
  const [account,setAccount] = useState<Account|null>(null)
  const [authOpen,setAuthOpen] = useState(false)
  const [searchOpen,setSearchOpen] = useState(false)
  const [menuOpen,setMenuOpen] = useState(false)
  const [slide,setSlide] = useState(0)
  const [scrolled,setScrolled] = useState(false)
  const [scrollProgress,setScrollProgress] = useState(0)
  const [paused,setPaused] = useState(false)
  const [showTop,setShowTop] = useState(false)
  const [newsletterMessage,setNewsletterMessage] = useState("")

  useEffect(() => {
    const refreshBag = () => { if (hasSession()) fetchCart().then(c=>setBagCount(c.items.reduce((n,i)=>n+i.quantity,0))).catch(()=>setBagCount(0)) }
    window.addEventListener("vornex:cart-updated", refreshBag)
    return () => window.removeEventListener("vornex:cart-updated", refreshBag)
  },[])
  useEffect(() => {
    if (!hasSession()) return
    fetchCurrentUser().then(setAccount).catch(()=>{logout();setAccount(null)})
    fetchCart().then(c=>setBagCount(c.items.reduce((n,i)=>n+i.quantity,0))).catch(()=>setBagCount(0))
  },[])
  useEffect(() => {
    if (paused) return
    const timer=window.setTimeout(()=>setSlide(s=>(s+1)%slides.length),7000)
    return ()=>window.clearTimeout(timer)
  },[slide,paused])
  useEffect(() => {
    let ticking=false
    const update=()=>{
      if(ticking)return
      ticking=true
      window.requestAnimationFrame(()=>{
        const max=document.documentElement.scrollHeight-window.innerHeight
        const y=window.scrollY
        setScrolled(y>28)
        setShowTop(y>650)
        setScrollProgress(max>0?Math.min(100,y/max*100):0)
        ticking=false
      })
    }
    update()
    window.addEventListener("scroll",update,{passive:true})
    return ()=>window.removeEventListener("scroll",update)
  },[])
  useEffect(()=>{
    const onKey=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){setMenuOpen(false);setSearchOpen(false);setCartOpen(false);setAccountOpen(false);setAuthOpen(false)}
      if(event.key==="ArrowRight" && !["INPUT","TEXTAREA"].includes((event.target as HTMLElement)?.tagName)) setSlide(s=>(s+1)%slides.length)
      if(event.key==="ArrowLeft" && !["INPUT","TEXTAREA"].includes((event.target as HTMLElement)?.tagName)) setSlide(s=>(s+slides.length-1)%slides.length)
    }
    window.addEventListener("keydown",onKey)
    return ()=>window.removeEventListener("keydown",onKey)
  },[])
  const filteredCategories=useMemo(()=>categories.filter(c=>(c.name+" "+t(c.countKey)).toLowerCase().includes(query.toLowerCase())&&(activeCollection==="All products"||c.name===activeCollection)),[query,activeCollection,t])
  const categoryLabel=(name:string)=>t(name==="All products"?"allProducts":name.toLowerCase())
  const current=slides[slide]
  const explore=()=>document.getElementById("collections")?.scrollIntoView({behavior:"smooth"})
  const selectCategory=(name:string)=>{
    setActiveCollection(name)
    window.setTimeout(()=>document.getElementById("all-products")?.scrollIntoView({behavior:"smooth",block:"start"}),80)
  }
  return <div className="site-shell">
    <div className="announcement"><span>{t("announcement")}</span><b>✳</b><a href="#all-products">{t("announcementLink")} <ArrowUpRight size={13}/></a></div>
    <div className="header-wrap">
      <div className="scroll-progress" role="progressbar" aria-label={t("scrollProgress")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(scrollProgress)}><span style={{width:scrollProgress+"%"}}/></div>
      <header className={"header "+(scrolled?"is-scrolled":"")}>
        <button className="icon-button mobile-menu" aria-label={menuOpen?t("menuClose"):t("menuOpen")} aria-expanded={menuOpen} onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button>
        <a className="wordmark" href="#top" onClick={()=>setMenuOpen(false)}><span>KÆZØN<span className="wordmark-dot">✳</span></span><small>OBJECTS FOR WHAT'S NEXT</small></a>
        <nav className={"main-nav "+(menuOpen?"is-open":"")} aria-label="Main navigation">
          <a href="#collections" onClick={()=>setMenuOpen(false)}>{t("allProducts")}</a><a href="#all-products" onClick={()=>setMenuOpen(false)}>{t("shop")}</a><a href="#edit" onClick={()=>setMenuOpen(false)}>{t("edit")}</a><a href="#journal" onClick={()=>setMenuOpen(false)}>{t("journal")}</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label={t("search")} aria-expanded={searchOpen} onClick={()=>{setSearchOpen(!searchOpen);setMenuOpen(false)}}><Search size={19}/></button>
          <button className="account-button" onClick={()=>account?setAccountOpen(true):setAuthOpen(true)}>{account?t("account"):t("signIn")}</button>
          <button className="bag-button" onClick={()=>account?setCartOpen(true):setAuthOpen(true)} aria-label={t("bag")+", "+bagCount+" items"}><ShoppingBag size={18}/><span>{t("bag")}</span><b>{String(bagCount).padStart(2,"0")}</b></button>
        </div>
      </header>
      {searchOpen&&<form className="search-panel" role="search" onSubmit={e=>{e.preventDefault();document.getElementById("all-products")?.scrollIntoView({behavior:"smooth"});setSearchOpen(false)}}><Search size={18}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("searchPlaceholder")}/><button type="button" onClick={()=>{setSearchOpen(false);setQuery("")}} aria-label={t("closeSearch")}><X size={18}/></button></form>}
    </div>
    <div className="demo-store-ribbon"><b>DEMO ENVIRONMENT</b><span>Registration is closed. Sign in with the demo customer account to explore.</span></div>
    <main id="top">
      <section className="hero-stage" aria-label={t("slideLabel")} onFocusCapture={()=>setPaused(true)} onBlurCapture={()=>setPaused(false)}>
        {slides.map((item,index)=><div key={item.tag} className={"hero-slide "+(slide===index?"is-active":"")} aria-hidden={slide!==index}><ProductMedia src={item.image} alt="" loading="eager" className="hero-media"/><span className="hero-image-overlay" aria-hidden="true"/></div>)}
        <div className="hero-grain"/>
        <div className="hero-content" key={slide}><div className="hero-kicker"><span/>{t(current.kicker)}</div><h1>{t(current.line1)}<br/><i>{t(current.line2)}</i></h1><p>{t(current.body)}</p><div className="hero-actions"><button className="primary-button" onClick={explore}>{t("heroExplore")} <ArrowUpRight size={17}/></button><a className="hero-secondary" href="#all-products">MORE PRODUCTS <ArrowUpRight size={14}/></a></div></div>
        <aside className="hero-aside"><span>THE KÆZØN EDIT / 2026</span><strong>0{slide+1}</strong><p>{t(current.note)}</p><div className="hero-aside-rule"><i/></div><small>{t("selected")}</small></aside>
        <div className="hero-bottom"><span className="hero-slide-tag">{current.tag}</span><span className="hero-slide-note">{t(current.note)}</span><div className="hero-controls"><button aria-label={t("previousSlide")} onClick={()=>setSlide((slide+slides.length-1)%slides.length)}><ArrowLeft size={17}/></button><span>0{slide+1}<i>/</i>0{slides.length}</span><button aria-label={t("nextSlide")} onClick={()=>setSlide((slide+1)%slides.length)}><ArrowRight size={17}/></button><button className="pause-slide" aria-label={paused?t("playSlideshow"):t("pauseSlideshow")} onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button></div></div>
        <div className="hero-progress"><span style={{width:((slide+1)/slides.length*100)+"%"}}/></div><div className="hero-vertical">KÆZØN / CURATED TECHNOLOGY / EST. 2026</div>
      </section>
      <section className="manifesto-strip"><span>{t("lessBetter")}</span><p>{t("manifesto")} <i>{t("manifestoAccent")}</i></p><span>01 / 03 · OUR STANDARD</span></section>
      <section className="collections-section" id="collections"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> {t("exploreIntent")}</div><h2>{t("findNext")} <i>{t("nextThing")}</i></h2></div><a className="text-link desktop-link" href="#all-products">MORE PRODUCTS <ArrowUpRight size={15}/></a></div>
        <div className="collection-filters" role="group" aria-label={t("allProducts")}>{collections.map(item=><button key={item} className={activeCollection===item?"filter-chip active":"filter-chip"} aria-pressed={activeCollection===item} onClick={()=>setActiveCollection(item)}>{categoryLabel(item)}</button>)}</div>
        {filteredCategories.length>0?<div className="category-grid">{filteredCategories.map((category,index)=>{const Icon=category.icon;return <button type="button" className={"category-card category-card-"+(index+1)} key={category.name} onClick={()=>selectCategory(category.name)}><div className="category-image"><ProductMedia src={category.image} alt="" loading="lazy"/><span className="category-icon"><Icon size={20} strokeWidth={1.5}/></span><span className="category-index">0{index+1}</span><span className="category-discover">{t("discover")} <ArrowUpRight size={18}/></span></div><div className="category-meta"><div><h3>{categoryLabel(category.name)}</h3><p>{t(category.countKey)}</p></div><span className="round-arrow"><ArrowUpRight size={19}/></span></div></button>})}</div>:<div className="empty-state">{t("noCategories")}</div>}
      </section>
      <div className="ticker-band" aria-label={t("designTicker")}><div className="ticker-track">{Array.from({length:4},(_,i)=><span key={i}>{t("designTicker")} <b>✳</b> {t("technologyTicker")} <b>✳</b> {t("signalTicker")} <b>✳</b></span>)}</div></div>
      <div className="catalog-banner"><span>{t("index")}</span><p>{t("selectedIntent")}<br/><i>{t("presented")}</i></p><span>{t("scrollExplore")}</span></div>
      <ProductCatalog searchQuery={query} activeCategory={activeCollection}/>
      <section className="editorial" id="edit"><div className="editorial-image"><ProductMedia src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1800&q=90" alt="A focused creative technology workspace" loading="lazy"/><span>{t("fieldNotes")}</span></div><div className="editorial-copy"><div className="eyebrow"><span className="eyebrow-line"/> {t("editorialEyebrow")}</div><h2>{t("editorialTitle")}<br/><i>{t("editorialAccent")}</i></h2><p>{t("editorialDesc")}</p><a className="text-link" href="#about">{t("principles")} <ArrowUpRight size={16}/></a><span className="editorial-index">A MORE HUMAN APPROACH TO TECHNOLOGY.</span></div></section>
      <section className="statement-panel"><span>{t("filter")}</span><h2>{t("useful")}<br/><i>{t("exceptional")}</i></h2><p>{t("filterDesc")}</p><a href="#all-products">{t("selection")} <ArrowUpRight size={16}/></a><b>K / 026</b></section>
      <section className="newsletter" id="journal"><div><div className="eyebrow"><span className="eyebrow-line"/> {t("journalEyebrow")}</div><h2>{t("signal")} <i>{t("noise")}</i></h2><p>{t("journalDesc")}</p></div><form onSubmit={e=>{e.preventDefault();setNewsletterMessage(t("newsletterDemo"))}} className="newsletter-form"><label htmlFor="newsletter-email">{t("email")}</label><div><input id="newsletter-email" type="email" placeholder={t("emailPlaceholder")} required/><button type="submit" aria-label={t("subscribe")}><ArrowUpRight size={20}/></button></div><small>{newsletterMessage||t("newsletterDemo")}</small></form></section>
    </main>
    <footer className="footer" id="about"><div className="footer-top"><a className="wordmark footer-mark" href="#top"><span>KÆZØN<span className="wordmark-dot">✳</span></span><small>OBJECTS FOR WHAT'S NEXT</small></a><p>{t("footerLine")}<br/><i>{t("footerAccent")}</i></p><a className="back-top" href="#top">{t("backTop")} ↑</a></div><div className="footer-bottom"><span>© 2026 KÆZØN · {t("demoStore")}</span><span>{t("footerStandard")}</span><span>ENGLISH EDITION</span></div><div className="made-by-vornex">Made by <strong>VORNEX</strong></div></footer>
    {showTop&&<button className="floating-top" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} aria-label={t("backTop")}><ArrowUp size={18}/></button>}
    {accountOpen&&account&&<AccountDrawer account={account} onClose={()=>setAccountOpen(false)} onSignOut={()=>{logout();setAccount(null);setBagCount(0);setAccountOpen(false)}}/>}
    {cartOpen&&<CartDrawer onClose={()=>setCartOpen(false)} onCartChange={setBagCount}/>}
    {authOpen&&<AuthDialog onClose={()=>setAuthOpen(false)} onAuthenticated={user=>{setAccount(user);fetchCart().then(c=>setBagCount(c.items.reduce((n,i)=>n+i.quantity,0))).catch(()=>setBagCount(0))}}/>}
    <div className="bag-toast" aria-live="polite">{bagCount>0&&<span>{bagCount} items in your bag</span>}</div>
  </div>
}
export default App
