import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, Heart, Menu, Minus,
  Plus, Search, ShoppingBag, X,
} from 'lucide-react';

type Product = {
  id: string;
  name: string;
  collection: string;
  image: string;
  tag: string;
  description: string;
  color: string;
};
type CartLine = { id: string; qty: number };
type View = { kind: 'home' } | { kind: 'product'; slug: string } | { kind: 'collection'; slug: string };

const images = {
  brand: `${import.meta.env.BASE_URL}images/cymplex-store-display.jpg`,
  shorts: `${import.meta.env.BASE_URL}images/reflective-shorts.jpg`,
  joggers: `${import.meta.env.BASE_URL}images/utility-joggers.jpg`,
  jackets: `${import.meta.env.BASE_URL}images/track-jackets.jpg`,
  greySet: `${import.meta.env.BASE_URL}images/grey-reflective-set.jpg`,
  blueSet: `${import.meta.env.BASE_URL}images/blue-colourblock-set.jpg`,
  logo: `${import.meta.env.BASE_URL}images/cymplex-logo.webp`,
};

const products: Product[] = [
  { id: 'reflective-shorts', name: 'Reflective Shorts', collection: 'Bottoms', image: images.shorts, tag: 'Shorts', description: 'Black and pink shorts with bright reflective panel detailing, elasticated waist and drawcord.', color: 'Black / pink' },
  { id: 'utility-joggers', name: 'Utility Joggers', collection: 'Bottoms', image: images.joggers, tag: 'Bottoms', description: 'Utility-style joggers shown in a range of black, camel and navy colourways.', color: 'Assorted colours' },
  { id: 'track-jackets', name: 'Zip Track Jackets', collection: 'Jackets', image: images.jackets, tag: 'Jackets', description: 'Zip-front track jackets with coordinating bottoms, shown in blue and taupe colourways.', color: 'Blue / taupe' },
  { id: 'grey-reflective-set', name: 'Reflective Tracksuit', collection: 'Tracksuits', image: images.greySet, tag: 'Tracksuit', description: 'Grey zip-up tracksuit with reflective piping, shown as a matching jacket and trouser set.', color: 'Grey' },
  { id: 'blue-colourblock-set', name: 'Colour-Block Tracksuit', collection: 'Tracksuits', image: images.blueSet, tag: 'Tracksuit', description: 'Blue and white colour-block tracksuit with reflective piping, shown as a matching set.', color: 'Blue / white' },
];

const readCart = (): CartLine[] => {
  try { return JSON.parse(localStorage.getItem('cymplex-product-enquiries') || '[]') as CartLine[]; }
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
  const [toast, setToast] = useState('');
  const [enquiryStatus, setEnquiryStatus] = useState('');

  useEffect(() => {
    const onPop = () => { setView(routeFromPath()); window.scrollTo(0, 0); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    if (view.kind !== 'collection') return;
    const nextCategory = view.slug === 'bottoms' ? 'Bottoms' : view.slug === 'jackets' ? 'Jackets' : view.slug === 'tracksuits' ? 'Tracksuits' : 'All pieces';
    setCategory(nextCategory);
    const timer = window.setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 80);
    return () => window.clearTimeout(timer);
  }, [view]);
  useEffect(() => { localStorage.setItem('cymplex-product-enquiries', JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2500);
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
    setMobileOpen(false);
    if (next.kind === 'collection') window.setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 80);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openShop = (value = 'All pieces') => {
    setCategory(value);
    setView({ kind: 'home' });
    if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
    setMobileOpen(false);
    window.setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };
  const addToCart = (id: string) => {
    setCart((old) => {
      const existing = old.find((line) => line.id === id);
      return existing ? old.map((line) => line.id === id ? { ...line, qty: line.qty + 1 } : line) : [...old, { id, qty: 1 }];
    });
    setToast(`${products.find((item) => item.id === id)?.name ?? 'Piece'} added to your bag`);
  };
  const updateQuantity = (id: string, delta: number) => setCart((old) => old.map((line) => line.id === id ? { ...line, qty: line.qty + delta } : line).filter((line) => line.qty > 0));
  const copyEnquiry = async () => {
    const lines = cart.map((line) => {
      const product = products.find((item) => item.id === line.id);
      return product ? `${line.qty} × ${product.name} (${product.color})` : '';
    }).filter(Boolean).join('\n');
    const message = `Hello Cymplex Fashion Wear, I would like to ask about:\n${lines}\nPlease confirm current pricing, sizes and availability.`;
    try {
      await navigator.clipboard.writeText(message);
      setEnquiryStatus('Enquiry copied. Share it with Cymplex to check pricing and availability.');
    } catch {
      setEnquiryStatus(message);
    }
  };

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
  const visibleProducts = useMemo(() => category === 'All pieces' ? products : products.filter((product) => product.collection === category), [category]);
  const currentProduct = view.kind === 'product' ? products.find((item) => item.id === view.slug) : undefined;
  const searchResults = searchValue.trim() ? products.filter((item) => `${item.name} ${item.collection} ${item.color}`.toLowerCase().includes(searchValue.toLowerCase())) : products.slice(0, 3);

  return (
    <>
      <div className="announcement"><span>CYMPLEX FASHION WEAR</span><span className="announcement-right">STREETWEAR · TRACKSUITS · EVERYDAY</span></div>
      <header className="site-header">
        <button className="icon-button mobile-toggle" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X /> : <Menu />}</button>
        <nav className="main-nav" aria-label="Main navigation"><a href="#shop" onClick={(event) => { event.preventDefault(); openShop(); }}>Shop</a><a href="#collections" onClick={(event) => { event.preventDefault(); document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' }); }}>Collections</a><a href="#story" onClick={(event) => { event.preventDefault(); document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }); }}>About</a></nav>
        <a className="wordmark logo-wordmark" href="/" aria-label="Cymplex Fashion Wear home" onClick={(event) => { event.preventDefault(); navigate({ kind: 'home' }); }}><img src={images.logo} alt="Cymplex Fashion Wear" /></a>
        <div className="header-actions"><button className="action-text search-trigger" onClick={() => setSearchOpen(true)}><Search size={17} /><span>Search</span></button><button className="bag-trigger" onClick={() => setCartOpen(true)} aria-label={`Open bag, ${cartCount} items`}><span>Bag</span><span className="bag-count">{cartCount}</span></button></div>
      </header>
      {mobileOpen && <div className="mobile-menu"><a href="#shop" onClick={(e) => { e.preventDefault(); openShop(); }}>Shop all <ArrowUpRight size={18} /></a><a href="#collections" onClick={(e) => { e.preventDefault(); setMobileOpen(false); document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' }); }}>Collections <ArrowUpRight size={18} /></a><a href="#story" onClick={(e) => { e.preventDefault(); setMobileOpen(false); document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }); }}>About Cymplex <ArrowUpRight size={18} /></a><p>Wear what moves you.</p></div>}

      <main id="main">
        {currentProduct ? <ProductDetail product={currentProduct} addToCart={addToCart} navigate={navigate} /> : view.kind === 'product' ? <div className="not-found"><p>Piece not found.</p><button className="button button-dark" onClick={() => navigate({ kind: 'home' })}>Back to shop <ArrowRight size={16} /></button></div> : <>
          <section className="hero" aria-label="Cymplex Fashion Wear collection">
            <img className="hero-image" src={images.brand} alt="Cymplex Fashion Wear shop display with reflective shorts" fetchPriority="high" />
            <div className="hero-shade" />
            <div className="hero-topline"><span>CYMPLEX FASHION WEAR</span><span>FIND YOUR EVERYDAY</span></div>
            <div className="hero-content"><p className="eyebrow hero-eyebrow"><span className="lime-dot" /> THE CURRENT COLLECTION</p><h1>Streetwear.<br /><em>Your way.</em></h1><p className="hero-copy">Reflective details, easy layers<br className="desktop-break" /> and sets made to move in.</p><button className="button button-lime" onClick={() => openShop()}>Shop the collection <ArrowRight size={17} /></button></div>
            <div className="hero-index"><span>01</span><i /><span>05</span></div><a className="hero-scroll" href="#collections" onClick={(e) => { e.preventDefault(); document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' }); }}>SCROLL TO EXPLORE <ArrowDown size={14} /></a>
            <div className="hero-seal"><span>CYMPLEX<br />FASHION<br />WEAR</span><span className="seal-star">✳</span></div>
          </section>

          <div className="ticker" aria-hidden="true"><div className="ticker-track">{Array.from({ length: 4 }, (_, index) => <span key={index}>CYMPLEX FASHION WEAR <b>✳</b> TRACKSUITS THAT MOVE <b>✳</b> REFLECTIVE DETAILS <b>✳</b></span>)}</div></div>

          <section className="intro section-wrap"><div className="section-kicker"><span>CYMPLEX FASHION WEAR</span><span>THE CURRENT RANGE</span></div><div className="intro-grid"><h2>Everyday fits.<br /><em>Standout details.</em></h2><div className="intro-aside"><span className="small-rule" /><p>Shop reflective tracksuits, jackets, shorts and joggers. Ask us about sizes, pricing and what’s in store.</p><button className="underlink" onClick={() => openShop()}>Explore the range <ArrowRight size={16} /></button></div></div></section>

          <section className="collections section-wrap" id="collections"><div className="section-heading"><div><p className="eyebrow">SHOP THE RANGE</p><h2>Find your <em>fit.</em></h2></div><button className="text-link" onClick={() => openShop()}>All pieces <ArrowRight size={16} /></button></div><div className="collection-grid"><button className="collection-card collection-large" onClick={() => navigate({ kind: 'collection', slug: 'bottoms' })}><img src={images.shorts} alt="Reflective black and pink shorts" loading="lazy" /><span className="collection-number">01 / BOTTOMS</span><span className="collection-title">Shorts<br />& joggers <ArrowUpRight /></span><span className="collection-bottom">Explore bottoms <ArrowRight size={16} /></span></button><button className="collection-card collection-small" onClick={() => navigate({ kind: 'collection', slug: 'tracksuits' })}><img src={images.greySet} alt="Grey reflective tracksuit on a model" loading="lazy" /><span className="collection-number">02 / MATCHING SETS</span><span className="collection-title">Track<br />sets <ArrowUpRight /></span><span className="collection-bottom">Explore tracksuits <ArrowRight size={16} /></span></button></div></section>

          <section className="shop-section" id="shop"><div className="section-wrap"><div className="section-heading shop-heading"><div><p className="eyebrow">CYMPLEX FASHION WEAR</p><h2>Shop the <em>collection.</em></h2></div><span className="catalog-note">Pricing and sizes on request</span></div><div className="filter-row" role="group" aria-label="Filter by collection">{['All pieces', 'Bottoms', 'Jackets', 'Tracksuits'].map((item) => <button className={`filter-chip ${category === item ? 'active' : ''}`} key={item} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}<span>{item === 'All pieces' ? products.length : products.filter((p) => p.collection === item).length}</span></button>)}</div><div className="product-grid">{visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} addToCart={addToCart} navigate={navigate} />)}</div><div className="shop-more"><p>Ask about current pricing, sizes and availability.</p><button className="button button-outline" onClick={() => setCartOpen(true)}>View your bag <ShoppingBag size={16} /></button></div></div></section>

          <section className="manifesto" id="story"><img src={images.blueSet} alt="Blue and white reflective tracksuit from the Cymplex range" loading="lazy" /><div className="manifesto-overlay" /><div className="manifesto-content"><p className="eyebrow"><span className="lime-dot" /> CYMPLEX FASHION WEAR</p><h2>Move how<br />you <em>move.</em></h2><p>Reflective touches and relaxed matching sets. Find a colourway that feels like you.</p><button className="button button-lime" onClick={() => openShop('Tracksuits')}>Shop tracksuits <ArrowRight size={17} /></button></div><span className="manifesto-side">CYMPLEX FASHION WEAR</span></section>

          <section className="newsletter section-wrap"><div className="newsletter-mark">✳</div><p className="eyebrow">THE CYMPLEX RANGE</p><h2>Find your <em>next fit.</em></h2><p className="newsletter-copy">Browse the collection and ask about sizes, prices and availability.</p><button className="button button-dark" onClick={() => openShop()}>Explore the collection <ArrowRight size={16} /></button></section>
        </>}
      </main>

      <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><a className="wordmark footer-wordmark" href="/" aria-label="Cymplex Fashion Wear home" onClick={(e) => { e.preventDefault(); navigate({ kind: 'home' }); }}><img src={images.logo} alt="Cymplex Fashion Wear" /></a><p>Reflective details.<br />Everyday streetwear.</p></div><div className="footer-column"><p className="footer-label">EXPLORE</p><a href="#shop" onClick={(e) => { e.preventDefault(); openShop(); }}>Shop all</a><a href="#collections" onClick={(e) => { e.preventDefault(); document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' }); }}>Collections</a><a href="#story" onClick={(e) => { e.preventDefault(); document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }); }}>About Cymplex</a></div><div className="footer-column"><p className="footer-label">SHOP BY CATEGORY</p><button onClick={() => openShop('Bottoms')}>Shorts & joggers</button><button onClick={() => openShop('Jackets')}>Track jackets</button><button onClick={() => openShop('Tracksuits')}>Tracksuits</button></div><div className="footer-note"><img src={images.logo} alt="" loading="lazy" /><p>CYMPLEX<br />FASHION WEAR</p></div></div><div className="footer-bottom"><span>© 2026 Cymplex Fashion Wear</span><span>Price and availability on request</span></div></footer>

      {cartOpen && <div className="drawer-backdrop" onMouseDown={(e) => { if (e.currentTarget === e.target) setCartOpen(false); }}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title"><div className="drawer-head"><div><p className="eyebrow">YOUR SELECTION</p><h2 id="cart-title">The bag <span>({cartCount})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><X /></button></div>{cart.length === 0 ? <div className="empty-cart"><span className="empty-bag"><ShoppingBag size={27} /></span><h3>Find your next fit.</h3><p>Your bag is empty. Explore the Cymplex collection.</p><button className="button button-dark" onClick={() => { setCartOpen(false); openShop(); }}>Shop the collection <ArrowRight size={16} /></button></div> : <><div className="cart-lines">{cart.map((line) => { const product = products.find((item) => item.id === line.id)!; return <div className="cart-line" key={line.id}><button className="cart-image" onClick={() => { setCartOpen(false); navigate({ kind: 'product', slug: product.id }); }}><img src={product.image} alt={product.name} /></button><div className="cart-line-info"><p className="cart-line-name">{product.name}</p><span>{product.color} · Price on request</span><div className="quantity-control"><button aria-label={`Remove one ${product.name}`} onClick={() => updateQuantity(line.id, -1)}><Minus size={13} /></button><span>{line.qty}</span><button aria-label={`Add one ${product.name}`} onClick={() => updateQuantity(line.id, 1)}><Plus size={13} /></button></div></div></div>; })}</div><div className="cart-foot"><p className="cart-tax">Pricing, size and availability are confirmed by enquiry.</p><button className="button button-dark checkout-button" onClick={copyEnquiry}>{enquiryStatus.startsWith('Enquiry copied') ? <><Check size={17} /> Enquiry copied</> : <>Copy order enquiry <ArrowRight size={17} /></>}</button>{enquiryStatus && <p className="checkout-note" role="status">{enquiryStatus}</p>}</div></>}</aside></div>}

      {searchOpen && <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search the collection"><div className="search-panel"><div className="search-top"><a className="wordmark search-wordmark" href="/" onClick={(e) => { e.preventDefault(); setSearchOpen(false); navigate({ kind: 'home' }); }}><img src={images.logo} alt="Cymplex Fashion Wear" /></a><button className="icon-button" aria-label="Close search" onClick={() => setSearchOpen(false)}><X /></button></div><div className="search-input-wrap"><Search size={21} /><input aria-label="Search products" placeholder="Search shorts, jackets, tracksuits…" autoFocus value={searchValue} onChange={(e) => setSearchValue(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setSearchOpen(false); }} /><button onClick={() => setSearchValue('')} aria-label="Clear search"><X size={17} /></button></div><div className="search-results"><p className="eyebrow">{searchValue ? `${searchResults.length} PIECES FOUND` : 'THE COLLECTION'}</p>{searchResults.length ? searchResults.map((item) => <button className="search-result" key={item.id} onClick={() => { setSearchOpen(false); setSearchValue(''); navigate({ kind: 'product', slug: item.id }); }}><img src={item.image} alt="" /><span><strong>{item.name}</strong><small>{item.collection} · Price on request</small></span><ArrowUpRight size={17} /></button>) : <p className="no-results">Nothing by that name yet. Try another search.</p>}</div><div className="search-footer">CYMPLEX FASHION WEAR</div></div></div>}
      {toast && <div className="toast" role="status"><span className="toast-check"><Check size={14} /></span>{toast}<button aria-label="Open your bag" onClick={() => setCartOpen(true)}>View bag <ArrowRight size={14} /></button></div>}
    </>
  );
}

function ProductCard({ product, index, addToCart, navigate }: { product: Product; index: number; addToCart: (id: string) => void; navigate: (view: View) => void }) {
  const [saved, setSaved] = useState(false);
  return <article className="product-card" style={{ animationDelay: `${index * 60}ms` }}><div className="product-image-wrap"><button className="product-image-button" aria-label={`View ${product.name}`} onClick={() => navigate({ kind: 'product', slug: product.id })}><img src={product.image} alt={product.name} loading="lazy" /><span className="product-tag">{product.tag}</span></button><button className={`wishlist-button ${saved ? 'saved' : ''}`} aria-label={saved ? `Remove ${product.name} from saved pieces` : `Save ${product.name}`} aria-pressed={saved} onClick={() => setSaved(!saved)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button><button className="quick-add" onClick={() => addToCart(product.id)}>Add to bag <Plus size={15} /></button></div><div className="product-meta"><button className="product-title" onClick={() => navigate({ kind: 'product', slug: product.id })}>{product.name}</button><span>Price on request</span></div><div className="product-submeta"><span>{product.collection}</span><span className="swatch-dot" aria-label={product.color} title={product.color} /></div></article>;
}

function ProductDetail({ product, addToCart, navigate }: { product: Product; addToCart: (id: string) => void; navigate: (view: View) => void }) {
  return <section className="product-detail section-wrap"><button className="back-link" onClick={() => navigate({ kind: 'home' })}><ArrowLeft size={16} /> Back to the collection</button><div className="detail-grid"><div className="detail-image"><img src={product.image} alt={product.name} /><span className="detail-image-caption">CYMPLEX FASHION WEAR</span></div><div className="detail-copy"><p className="eyebrow">{product.collection.toUpperCase()} · {product.tag.toUpperCase()}</p><h1>{product.name}</h1><p className="detail-price">Price on request</p><p className="detail-desc">{product.description}</p><div className="detail-color"><span>COLOUR</span><strong>{product.color}</strong><span className="color-swatch" /></div><p className="availability-note">Ask us about sizes, current pricing and availability.</p><button className="button button-dark detail-add" onClick={() => addToCart(product.id)}>Add to bag <span>Enquire for details</span> <ArrowRight size={17} /></button><div className="detail-perks"><p>Price confirmed by enquiry</p><p>Sizes and availability may vary</p></div><div className="product-description"><p className="eyebrow">PRODUCT DETAILS</p><p>{product.description}</p><div><span>Colourway: {product.color}</span><span>Collection: {product.collection}</span><span>Ask for current size availability</span></div></div></div></div></section>;
}
