import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, Camera, Headphones, Laptop,
  Menu, Search, ShoppingBag, Smartphone, Watch, X,
} from 'lucide-react'
import './App.css'
import ProductCatalog from './components/ProductCatalog'
import AuthDialog from './components/AuthDialog'
import CartDrawer from './components/CartDrawer'
import AccountDrawer from './components/AccountDrawer'
import { fetchCart } from './lib/api'
import { useLanguage } from './lib/useLanguage'
import { fetchCurrentUser, hasSession, logout, type Account } from './lib/api'

type Category = { name: string; count: string; image: string; icon: typeof Laptop }

const categories: Category[] = [
  { name: 'Computing', count: 'Laptops, displays & more', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85', icon: Laptop },
  { name: 'Mobile', count: 'Phones & essentials', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85', icon: Smartphone },
  { name: 'Audio', count: 'Sound, without compromise', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', icon: Headphones },
  { name: 'Photography', count: 'Cameras & optics', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85', icon: Camera },
  { name: 'Wearables', count: 'Watches & smart gear', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85', icon: Watch },
]

const collections = ['All products', 'Computing', 'Mobile', 'Audio', 'Photography', 'Wearables']

function App() {
  const { t, language, setLanguage } = useLanguage()
  const [query, setQuery] = useState('')
  const [activeCollection, setActiveCollection] = useState('All products')
  const [bagCount, setBagCount] = useState(0)
  const [cartOpen, setCartOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [account, setAccount] = useState<Account | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (hasSession()) { fetchCurrentUser().then(setAccount).catch(() => { logout(); setAccount(null) }); fetchCart().then((cart) => setBagCount(cart.items.reduce((n, item) => n + item.quantity, 0))).catch(() => setBagCount(0)) }
  }, [])

  const filteredCategories = useMemo(() => categories.filter((category) => {
    const matchesQuery = `${category.name} ${category.count}`.toLowerCase().includes(query.toLowerCase())
    const matchesCollection = activeCollection === 'All products' || category.name === activeCollection
    return matchesQuery && matchesCollection
  }), [query, activeCollection])

  const categoryLabel = (name: string) => t(name === "All products" ? "allProducts" : name.toLowerCase())

  const scrollToCollections = () => document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="site-shell">
      <div className="announcement"><span>{t("announcement")}</span></div>
      <header className="header">
        <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <a className="wordmark" href="#top" aria-label="Form home"><span>FORM</span><small>TECHNOLOGY, CONSIDERED.</small></a>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <a href="#collections" onClick={() => setMenuOpen(false)}>{t("shop")}</a>
          <a href="#edit" onClick={() => setMenuOpen(false)}>{t("edit")}</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>{t("approach")}</a>
          <a href="#journal" onClick={() => setMenuOpen(false)}>{t("journal")}</a>
        </nav>
        <div className="header-actions"><select className="language-select" aria-label="Language" value={language} onChange={(event) => setLanguage(event.target.value as "en" | "fa" | "ar")}><option value="en">EN</option><option value="fa">FA</option><option value="ar">AR</option></select>
          <button className="icon-button" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search size={19} /></button>
          <button className="account-button" onClick={() => account ? setAccountOpen(true) : setAuthOpen(true)}>{account ? t("signOut") : t("signIn")}</button><button className="bag-button" onClick={() => account ? setCartOpen(true) : setAuthOpen(true)} aria-label={`Shopping bag, ${bagCount} items`}><ShoppingBag size={18} /><span>{t("bag")}</span><b>{bagCount}</b></button>
        </div>
      </header>

      {searchOpen && <div className="search-panel"><Search size={18} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products and categories" /><button onClick={() => { setSearchOpen(false); setQuery('') }} aria-label="Close search"><X size={18} /></button></div>}

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> A MORE CONSIDERED TECHNOLOGY STORE</div>
            <h1>{t("heroLine1")}<br /><em>{t("heroLine2")}</em></h1>
            <p className="hero-description">{t("heroDesc")}</p>
            <div className="hero-actions"><button className="primary-button" onClick={scrollToCollections}>{t("explore")} <ArrowRight size={16} /></button><a className="text-link" href="#about">{t("why")} <ArrowUpRight size={14} /></a></div>
            <div className="hero-note"><span>01 / 03</span><span>{t("heroNote")}</span></div>
          </div>
          <div className="hero-visual">
            <img src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1800&q=90" alt="Minimal workspace with a laptop" />
            <div className="visual-caption"><span>THE WORKSPACE EDIT</span><span>01 — 05</span></div>
            <div className="image-index">A MORE<br />THOUGHTFUL<br />WAY TO TECH.</div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Store benefits"><div><span className="trust-number">01</span><span>Carefully researched</span></div><div><span className="trust-number">02</span><span>Manufacturer-linked details</span></div><div><span className="trust-number">03</span><span>Clear product information</span></div><div><span className="trust-number">04</span><span>Reference pricing, clearly labelled</span></div></section>

        <section className="collections-section" id="collections">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> {t("categoryEyebrow")}</div><h2>{t("categoryTitle")}</h2></div><a className="text-link desktop-link" href="#all-products">View all categories <ArrowUpRight size={14} /></a></div>
          <div className="collection-filters" role="group" aria-label="Filter categories">{collections.map((item) => <button key={item} className={activeCollection === item ? 'filter-chip active' : 'filter-chip'} onClick={() => setActiveCollection(item)}>{categoryLabel(item)}</button>)}</div>
          {filteredCategories.length > 0 ? <div className="category-grid">{filteredCategories.map((category, index) => {
            const Icon = category.icon
            return <a className="category-card" href="#all-products" key={category.name} onClick={() => setActiveCollection(category.name)}><div className="category-image"><img src={category.image} alt={category.name} loading="lazy" /><span className="category-icon"><Icon size={17} strokeWidth={1.6} /></span><span className="category-index">0{index + 1}</span></div><div className="category-meta"><div><h3>{categoryLabel(category.name)}</h3><p>{category.count}</p></div><span className="round-arrow"><ArrowUpRight size={17} /></span></div></a>
          })}</div> : <div className="empty-state">No categories match that search. Try another term.</div>}
        </section>

        <ProductCatalog searchQuery={query} activeCategory={activeCollection} />

        <section className="editorial" id="edit"><div className="editorial-image"><img src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85" alt="Carefully arranged technology workspace" loading="lazy" /></div><div className="editorial-copy"><div className="eyebrow"><span className="eyebrow-line" /> {t("editorialEyebrow")}</div><h2>{t("editorialTitle")}</h2><p>We believe the right piece of technology should earn its place. That means useful design, dependable performance, and details that make a difference long after unboxing.</p><a className="text-link" href="#about">{t("principles")} <ArrowUpRight size={14} /></a><span className="editorial-index">02 — THE EDIT</span></div></section>

        <section className="newsletter" id="journal"><div><div className="eyebrow"><span className="eyebrow-line" /> THE JOURNAL</div><h2>Useful notes, <em>without the noise.</em></h2><p>{t("newsletterDesc")}</p></div><form onSubmit={(event) => event.preventDefault()} className="newsletter-form"><label htmlFor="newsletter-email">{t("emailLabel")}</label><div><input id="newsletter-email" type="email" placeholder="you@example.com" required /><button type="submit" aria-label={t("subscribe")}><ArrowRight size={18} /></button></div><small>{t("newsletterDemo")}</small></form></section>
      </main>

      <footer className="footer" id="about"><div className="footer-top"><a className="wordmark footer-mark" href="#top"><span>FORM</span><small>TECHNOLOGY, CONSIDERED.</small></a><p>{t("footerLine")}</p><a className="back-top" href="#top">{t("backTop")} ↑</a></div><div className="footer-bottom"><span>© 2026 FORM — {t("demoStore")}</span><span>THOUGHTFULLY BUILT. CLEARLY SOURCED.</span><span>ENGLISH · PERSIAN · العربية</span></div></footer>
      {accountOpen && account && <AccountDrawer account={account} onClose={() => setAccountOpen(false)} onSignOut={() => { logout(); setAccount(null); setBagCount(0); setAccountOpen(false) }} />}
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} onCartChange={setBagCount} />}
      {authOpen && <AuthDialog onClose={() => setAuthOpen(false)} onAuthenticated={(user) => { setAccount(user); fetchCart().then((cart) => setBagCount(cart.items.reduce((n, item) => n + item.quantity, 0))).catch(() => setBagCount(0)) }} />}
      <div className="bag-toast" aria-live="polite">{bagCount > 0 && <span>{bagCount} item{bagCount > 1 ? 's' : ''} in your bag</span>}</div>
    </div>
  )
}

export default App
