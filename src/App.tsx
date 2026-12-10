import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2,
  Heart, Instagram, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, Truck, X,
} from 'lucide-react';

type Product = {
  id: string;
  name: string;
  collection: string;
  price: number;
  image: string;
  tag: string;
  description: string;
  color: string;
  sizes: string[];
};
type CartLine = { id: string; size: string; qty: number };
type View = { kind: 'home' } | { kind: 'product'; slug: string } | { kind: 'collection'; slug: string };

const images = {
  campaign: '/manus-storage/public/async-images/yUczclVoiSqDjFeNaJlkiv/image-1.webp',
  outerwear: '/manus-storage/public/async-images/yUczclVoiSqDjFeNaJlkiv/image-2.webp',
  studio: '/manus-storage/public/async-images/yUczclVoiSqDjFeNaJlkiv/image-3.webp',
  tee: '/manus-storage/public/async-images/yUczclVoiSqDjFeNaJlkiv/image-4.webp',
};

const products: Product[] = [
  { id: 'form-tee', name: 'Form Heavyweight Tee', collection: 'Essentials', price: 58, image: images.tee, tag: 'Best seller', description: 'The tee you reach for before you know where the day is going. Cut from substantial, soft-touch cotton with room to move.', color: 'Washed black', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
  { id: 'still-coat', name: 'Still Wool Coat', collection: 'Outerwear', price: 248, image: images.outerwear, tag: 'New season', description: 'An oversized, single-breasted silhouette in a dense wool blend. Quiet structure, considered warmth, and an easy layer over everything.', color: 'Charcoal', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 'off-grid-sweat', name: 'Off-Grid Sweatshirt', collection: 'Essentials', price: 112, image: images.studio, tag: 'Limited run', description: 'A familiar form, pulled slightly out of line. Heavy loopback cotton, dropped shoulders, and a washed finish that gets better with time.', color: 'Oat', sizes: ['XS', 'S', 'M', 'L', 'XL'] },
  { id: 'frequency-overshirt', name: 'Frequency Overshirt', collection: 'Outerwear', price: 168, image: images.campaign, tag: 'New season', description: 'An everyday outer layer with a generous cut, a clean collar, and pockets where you need them. Made to wear open or buttoned up.', color: 'Ink / Stone', sizes: ['S', 'M', 'L', 'XL'] },
];

const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
const readCart = (): CartLine[] => {
  try { return JSON.parse(localStorage.getItem('cymplex-cart') || '[]') as CartLine[]; }
  catch { return []; }
};
function routeFromPath(): View {
  const path = window.location.pathname;
  if (path.startsWith('/products/')) return { kind: 'product', slug: path.replace('/products/', '') };
  if (path.startsWith('/collections/')) return { kind: 'collection', slug: path.replace('/collections/', '') };
  return { kind: 'home' };
}

export default function App() {
  const [view, setView] = useState<View>(routeFromPath);
  const [cart, setCart] = useState<CartLine[]>(readCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [category, setCategory] = useState('All pieces');
  const [sort, setSort] = useState('Featured');
  const [toast, setToast] = useState('');
  const [checkoutNotice, setCheckoutNotice] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const onPop = () => { setView(routeFromPath()); window.scrollTo(0, 0); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    if (view.kind !== 'collection') return;
    setCategory(view.slug === 'outerwear' ? 'Outerwear' : view.slug === 'essentials' ? 'Essentials' : 'All pieces');
    const timer = window.setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 80);
    return () => window.clearTimeout(timer);
  }, [view]);
  useEffect(() => { localStorage.setItem('cymplex-cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    document.body.style.overflow = cartOpen || searchOpen || mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [cartOpen, searchOpen, mobileOpen]);

  const navigate = (next: View) => {
    const path = next.kind === 'product' ? `/products/${next.slug}` : next.kind === 'collection' ? `/collections/${next.slug}` : '/';
    window.history.pushState({}, '', path);
    setView(next);
    if (next.kind === 'collection') setCategory(next.slug === 'outerwear' ? 'Outerwear' : next.slug === 'essentials' ? 'Essentials' : 'All pieces');
    setMobileOpen(false);
    if (next.kind === 'collection') {
      window.setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const addToCart = (id: string, size = 'M') => {
    setCart((old) => {
      const existing = old.find((line) => line.id === id && line.size === size);
      return existing ? old.map((line) => line === existing ? { ...line, qty: line.qty + 1 } : line) : [...old, { id, size, qty: 1 }];
    });
    setToast(`${products.find((item) => item.id === id)?.name ?? 'Piece'} added to your bag`);
  };
  const updateQuantity = (id: string, size: string, delta: number) => setCart((old) => old.map((line) => line.id === id && line.size === size ? { ...line, qty: line.qty + delta } : line).filter((line) => line.qty > 0));
  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
  const cartTotal = cart.reduce((sum, line) => sum + (products.find((item) => item.id === line.id)?.price ?? 0) * line.qty, 0);
  const visibleProducts = useMemo(() => {
    const filtered = category === 'All pieces' ? products : products.filter((product) => product.collection === category);
    if (sort === 'Price: low to high') return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === 'Price: high to low') return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [category, sort]);
  const currentProduct = view.kind === 'product' ? products.find((item) => item.id === view.slug) : undefined;
  const searchResults = searchValue.trim() ? products.filter((item) => `${item.name} ${item.collection}`.toLowerCase().includes(searchValue.toLowerCase())) : products.slice(0, 3);

  const openShop = (value = 'All pieces') => {
    setCategory(value);
    setView({ kind: 'home' });
    if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
    setMobileOpen(false);
    window.setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  return (
    <>
      <div className="announcement"><span>Considered clothes. Uncomplicated life.</span><span className="announcement-right">CYMPLEX STUDIO — A WAY OF WEARING</span></div>
      <header className="site-header">
        <button className="icon-button mobile-toggle" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X /> : <Menu />}</button>
        <nav className="main-nav" aria-label="Main navigation"><a href="#shop" onClick={(event) => { event.preventDefault(); openShop(); }}>Shop</a><a href="#collections" onClick={(event) => { event.preventDefault(); document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' }); }}>Collections</a><a href="#story" onClick={(event) => { event.preventDefault(); document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }); }}>Our point of view</a></nav>
        <a className="wordmark" href="/" aria-label="Cymplex home" onClick={(event) => { event.preventDefault(); navigate({ kind: 'home' }); }}><span className="logo-mark">C</span><span>CYMPLEX</span></a>
        <div className="header-actions"><button className="action-text search-trigger" onClick={() => setSearchOpen(true)}><Search size={17} /><span>Search</span></button><button className="bag-trigger" onClick={() => setCartOpen(true)} aria-label={`Open bag, ${cartCount} items`}><span>Bag</span><span className="bag-count">{cartCount}</span></button></div>
      </header>
      {mobileOpen && <div className="mobile-menu"><a href="#shop" onClick={(e) => { e.preventDefault(); openShop(); }}>Shop all <ArrowUpRight size={18} /></a><a href="#collections" onClick={(e) => { e.preventDefault(); setMobileOpen(false); document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' }); }}>Collections <ArrowUpRight size={18} /></a><a href="#story" onClick={(e) => { e.preventDefault(); setMobileOpen(false); document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }); }}>Our point of view <ArrowUpRight size={18} /></a><p>Wear your own frequency.</p></div>}

      <main id="main">
        {currentProduct ? <ProductDetail product={currentProduct} addToCart={addToCart} navigate={navigate} /> : view.kind === 'product' ? <div className="not-found"><p>Piece not found.</p><button className="button button-dark" onClick={() => navigate({ kind: 'home' })}>Back to shop <ArrowRight size={16} /></button></div> : <>
          <section className="hero" aria-label="Cymplex new season campaign">
            <img className="hero-image" src={images.campaign} alt="Cymplex campaign: two models in sculptural everyday layers" fetchPriority="high" />
            <div className="hero-shade" />
            <div className="hero-topline"><span>CYMPLEX STUDIO · 01 / 26</span><span>ISSUE NO. 04 — THE IN-BETWEEN</span></div>
            <div className="hero-content"><p className="eyebrow hero-eyebrow"><span className="lime-dot" /> A STUDY IN CONTRAST</p><h1>Wear your<br />own <em>frequency.</em></h1><p className="hero-copy">Everyday forms for the ones<br className="desktop-break" /> who don’t do everyday.</p><button className="button button-lime" onClick={() => openShop()}>Explore the collection <ArrowRight size={17} /></button></div>
            <div className="hero-index"><span>01</span><i /><span>04</span></div><a className="hero-scroll" href="#collections" onClick={(e) => { e.preventDefault(); document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' }); }}>SCROLL TO DISCOVER <ArrowDown size={14} /></a>
            <div className="hero-seal"><span>MADE TO<br />MOVE WITH<br />YOU</span><span className="seal-star">✳</span></div>
          </section>

          <div className="ticker" aria-hidden="true"><div className="ticker-track">{Array.from({ length: 4 }, (_, index) => <span key={index}>NOT HERE TO FIT IN <b>✳</b> HERE TO FEEL LIKE YOU <b>✳</b> CYMPLEX STUDIO <b>✳</b></span>)}</div></div>

          <section className="intro section-wrap"><div className="section-kicker"><span>THE CYMPLEX EDIT</span><span>EST. FOR EVERYWHERE</span></div><div className="intro-grid"><h2>Clothes with<br />room for <em>you.</em></h2><div className="intro-aside"><span className="small-rule" /><p>We take the familiar and shift it just enough. Thoughtful fabrics, no-fuss fits, and details that show up when you look closer.</p><a className="underlink" href="#story" onClick={(e) => { e.preventDefault(); document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }); }}>Get to know us <ArrowUpRight size={16} /></a></div></div></section>

          <section className="collections section-wrap" id="collections"><div className="section-heading"><div><p className="eyebrow">SHOP BY FEELING</p><h2>Find your <em>fit.</em></h2></div><button className="text-link" onClick={() => openShop()}>All pieces <ArrowRight size={16} /></button></div><div className="collection-grid"><button className="collection-card collection-large" onClick={() => navigate({ kind: 'collection', slug: 'outerwear' })}><img src={images.outerwear} alt="Model wearing the Still wool coat in an architectural setting" loading="lazy" /><span className="collection-number">01 / OUTER LAYERS</span><span className="collection-title">Outside<br />the lines <ArrowUpRight /></span><span className="collection-bottom">Explore outerwear <ArrowRight size={16} /></span></button><button className="collection-card collection-small" onClick={() => navigate({ kind: 'collection', slug: 'essentials' })}><img src={images.studio} alt="Soft essentials from the Cymplex everyday collection" loading="lazy" /><span className="collection-number">02 / EVERYDAY FORMS</span><span className="collection-title">In your<br />element <ArrowUpRight /></span><span className="collection-bottom">Explore essentials <ArrowRight size={16} /></span></button></div></section>

          <section className="shop-section" id="shop"><div className="section-wrap"><div className="section-heading shop-heading"><div><p className="eyebrow">THE CURRENT ROTATION</p><h2>Good things, <em>on repeat.</em></h2></div><div className="shop-controls"><label className="sort-select"><span className="sr-only">Sort products</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option>Featured</option><option>Price: low to high</option><option>Price: high to low</option></select><ChevronDown size={15} /></label></div></div><div className="filter-row" role="group" aria-label="Filter by collection">{['All pieces', 'Essentials', 'Outerwear'].map((item) => <button className={`filter-chip ${category === item ? 'active' : ''}`} key={item} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}<span>{item === 'All pieces' ? products.length : products.filter((p) => p.collection === item).length}</span></button>)}</div><div className="product-grid">{visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} addToCart={addToCart} navigate={navigate} />)}</div><div className="shop-more"><p>Good pieces don’t need a long introduction.</p><button className="button button-outline" onClick={() => setCategory(category === 'All pieces' ? 'Outerwear' : 'All pieces')}>{category === 'All pieces' ? 'Explore outerwear' : 'Shop everything'} <ArrowRight size={16} /></button></div></div></section>

          <section className="manifesto" id="story"><img src={images.campaign} alt="A quiet moment from the Cymplex campaign" loading="lazy" /><div className="manifesto-overlay" /><div className="manifesto-content"><p className="eyebrow"><span className="lime-dot" /> A NOTE FROM THE STUDIO</p><h2>Less noise.<br />More <em>you.</em></h2><p>We make pieces that leave space for whoever’s wearing them. No dress code. No right way. Just good clothes, considered from the first thread.</p><a href="#shop" className="button button-lime" onClick={(e) => { e.preventDefault(); openShop(); }}>Find your everyday <ArrowRight size={17} /></a></div><span className="manifesto-side">CYMPLEX / A WAY OF WEARING</span></section>

          <section className="newsletter section-wrap"><div className="newsletter-mark">✳</div><p className="eyebrow">A LETTER FROM CYMPLEX</p><h2>Good things, <em>occasionally.</em></h2><p className="newsletter-copy">New drops, studio notes, and the odd thing worth knowing. No noise.</p><form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); if (newsletterEmail.includes('@')) setSubscribed(true); }}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" required placeholder="Your email address" value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} disabled={subscribed} /><button aria-label="Join the newsletter" disabled={subscribed}>{subscribed ? <><Check size={18} /> Preview only — nothing sent</> : <>Count me in <ArrowRight size={16} /></>}</button></form><span className="newsletter-note">Email sign-up isn’t connected in this storefront preview.</span></section>
        </>}
      </main>

      <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><a className="wordmark footer-wordmark" href="/" onClick={(e) => { e.preventDefault(); navigate({ kind: 'home' }); }}><span className="logo-mark">C</span><span>CYMPLEX</span></a><p>Everyday forms for the<br />ones who do things differently.</p><a className="social-link" href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Cymplex on Instagram"><Instagram size={17} /> Follow the studio <ArrowUpRight size={14} /></a></div><div className="footer-column"><p className="footer-label">EXPLORE</p><a href="#shop" onClick={(e) => { e.preventDefault(); openShop(); }}>Shop all</a><a href="#collections" onClick={(e) => { e.preventDefault(); document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' }); }}>Collections</a><a href="#story" onClick={(e) => { e.preventDefault(); document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }); }}>Our point of view</a></div><div className="footer-column"><p className="footer-label">THE DETAILS</p><a href="#footer-note">Shipping & returns</a><a href="#footer-note">Care guide</a><a href="mailto:hello@cymplex.studio">Get in touch</a></div><div className="footer-note" id="footer-note"><span className="footer-orbit">C<span>✳</span></span><p>Designed with intention.<br />Made to live in.</p><span>CYMPLEX STUDIO · 2026</span></div></div><div className="footer-bottom"><span>© 2026 Cymplex Studio</span><div><a href="#footer-note">Privacy</a><a href="#footer-note">Terms</a></div><span className="footer-country"><Globe2 size={13} /> United States · USD $</span></div></footer>

      {cartOpen && <div className="drawer-backdrop" onMouseDown={(e) => { if (e.currentTarget === e.target) setCartOpen(false); }}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title"><div className="drawer-head"><div><p className="eyebrow">YOUR SELECTION</p><h2 id="cart-title">The bag <span>({cartCount})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><X /></button></div>{cart.length === 0 ? <div className="empty-cart"><span className="empty-bag"><ShoppingBag size={27} /></span><h3>Room for something good.</h3><p>Your bag is empty for now. Take a look around.</p><button className="button button-dark" onClick={() => { setCartOpen(false); openShop(); }}>Explore the collection <ArrowRight size={16} /></button></div> : <><div className="cart-lines">{cart.map((line) => { const product = products.find((item) => item.id === line.id)!; return <div className="cart-line" key={`${line.id}-${line.size}`}><button className="cart-image" onClick={() => { setCartOpen(false); navigate({ kind: 'product', slug: product.id }); }}><img src={product.image} alt={product.name} /></button><div className="cart-line-info"><p className="cart-line-name">{product.name}</p><span>{product.color} · {line.size}</span><div className="quantity-control"><button aria-label={`Remove one ${product.name}`} onClick={() => updateQuantity(line.id, line.size, -1)}><Minus size={13} /></button><span>{line.qty}</span><button aria-label={`Add one ${product.name}`} onClick={() => updateQuantity(line.id, line.size, 1)}><Plus size={13} /></button></div></div><span className="cart-line-price">{money(product.price * line.qty)}</span></div>; })}</div><div className="cart-foot"><p className="shipping-progress"><Truck size={16} /> Storefront preview — delivery details are not configured.</p><div className="cart-subtotal"><span>Subtotal</span><strong>{money(cartTotal)}</strong></div><span className="cart-tax">Shipping and taxes appear after Shopify is connected.</span><button className="button button-dark checkout-button" onClick={() => setCheckoutNotice(true)}>Continue to checkout <ArrowRight size={17} /></button>{checkoutNotice && <div className="checkout-note" role="status"><ShieldCheck size={16} /><span>Shopify is not connected. This sample catalog cannot accept orders; your bag remains saved.</span><button onClick={() => setCheckoutNotice(false)} aria-label="Dismiss checkout notice"><X size={14} /></button></div>}</div></>}</aside></div>}

      {searchOpen && <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search the collection"><div className="search-panel"><div className="search-top"><a className="wordmark" href="/" onClick={(e) => { e.preventDefault(); setSearchOpen(false); navigate({ kind: 'home' }); }}><span className="logo-mark">C</span><span>CYMPLEX</span></a><button className="icon-button" aria-label="Close search" onClick={() => setSearchOpen(false)}><X /></button></div><div className="search-input-wrap"><Search size={21} /><input aria-label="Search products" placeholder="What are you looking for?" autoFocus value={searchValue} onChange={(e) => setSearchValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setSearchOpen(false); }} /><button onClick={() => setSearchValue('')} aria-label="Clear search"><X size={17} /></button></div><div className="search-results"><p className="eyebrow">{searchValue ? `${searchResults.length} PIECES FOUND` : 'POPULAR RIGHT NOW'}</p>{searchResults.length ? searchResults.map((item) => <button className="search-result" key={item.id} onClick={() => { setSearchOpen(false); setSearchValue(''); navigate({ kind: 'product', slug: item.id }); }}><img src={item.image} alt="" /><span><strong>{item.name}</strong><small>{item.collection} · {money(item.price)}</small></span><ArrowUpRight size={17} /></button>) : <p className="no-results">Nothing by that name yet. Try another search.</p>}</div><div className="search-footer">TAKE YOUR TIME. FIND YOUR THING.</div></div></div>}
      {toast && <div className="toast" role="status"><span className="toast-check"><Check size={14} /></span>{toast}<button aria-label="Open your bag" onClick={() => setCartOpen(true)}>View bag <ArrowRight size={14} /></button></div>}
    </>
  );
}

function ProductCard({ product, index, addToCart, navigate }: { product: Product; index: number; addToCart: (id: string) => void; navigate: (view: View) => void }) {
  const [saved, setSaved] = useState(false);
  return <article className="product-card" style={{ animationDelay: `${index * 80}ms` }}><div className="product-image-wrap"><button className="product-image-button" aria-label={`View ${product.name}`} onClick={() => navigate({ kind: 'product', slug: product.id })}><img src={product.image} alt={`${product.name} in ${product.color}`} loading="lazy" /><span className="product-tag">{product.tag}</span></button><button className={`wishlist-button ${saved ? 'saved' : ''}`} aria-label={saved ? `Remove ${product.name} from saved pieces` : `Save ${product.name}`} aria-pressed={saved} onClick={() => setSaved(!saved)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button><button className="quick-add" onClick={() => addToCart(product.id)}>Add to bag <Plus size={15} /></button></div><div className="product-meta"><button className="product-title" onClick={() => navigate({ kind: 'product', slug: product.id })}>{product.name}</button><span>{money(product.price)}</span></div><div className="product-submeta"><span>{product.collection}</span><span className="swatch-dot" aria-label={product.color} title={product.color} /></div></article>;
}

function ProductDetail({ product, addToCart, navigate }: { product: Product; addToCart: (id: string, size: string) => void; navigate: (view: View) => void }) {
  const [selectedSize, setSelectedSize] = useState('');
  const [notice, setNotice] = useState(false);
  return <section className="product-detail section-wrap"><button className="back-link" onClick={() => navigate({ kind: 'home' })}><ArrowLeft size={16} /> Back to the collection</button><div className="detail-grid"><div className="detail-image"><img src={product.image} alt={`${product.name}, ${product.color}`} /><span className="detail-image-caption">CYMPLEX STUDIO / 01</span></div><div className="detail-copy"><p className="eyebrow">{product.collection.toUpperCase()} · {product.tag.toUpperCase()}</p><h1>{product.name}</h1><p className="detail-price">{money(product.price)} <span>USD</span></p><p className="detail-desc">{product.description}</p><div className="detail-color"><span>COLOR</span><strong>{product.color}</strong><span className="color-swatch" /></div><div className="size-heading"><span>SIZE</span><button onClick={() => setNotice(!notice)}>Find your fit <ArrowUpRight size={14} /></button></div>{notice && <p className="size-guide">A relaxed, slightly oversized fit. Choose your usual size for room to layer, or size down for a closer fit.</p>}<div className="size-list" role="group" aria-label="Choose a size">{product.sizes.map((size) => <button key={size} className={selectedSize === size ? 'selected' : ''} aria-pressed={selectedSize === size} onClick={() => setSelectedSize(size)}>{size}</button>)}</div>{!selectedSize && <p className="size-prompt">Select a size to add to your bag.</p>}<button className="button button-dark detail-add" disabled={!selectedSize} onClick={() => addToCart(product.id, selectedSize)}>Add to bag <span>{money(product.price)}</span> <ArrowRight size={17} /></button><div className="detail-perks"><p><Truck size={17} /> Sample catalog only — no live inventory</p><p><ShieldCheck size={17} /> Shopify checkout is not connected</p></div><div className="product-description"><p className="eyebrow">THE DETAILS</p><p>Good clothes, properly considered. Made with fabric chosen for how it feels, how it wears, and how long it stays in your rotation.</p><div><span>Thoughtful materials</span><span>Made to be worn often</span><span>Designed without a dress code</span></div></div></div></div></section>;
}
