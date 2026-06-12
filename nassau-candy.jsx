import { useState, useEffect, useRef, useCallback } from "react";

/* ─── DESIGN TOKENS ─────────────────────────────────────────────────────────
   Candy-shop palette: deep cherry, bubblegum pink, golden caramel, mint cream, chocolate
   Not the typical cream+terracotta — leans into the brand's actual world
*/
const C = {
  cherry:   "#C0152B",   // deep red — primary brand
  candy:    "#E8346A",   // hot pink — CTA accent
  caramel:  "#D4820F",   // golden amber — warmth
  mint:     "#00A878",   // fresh green — secondary
  choc:     "#3B1F0A",   // dark chocolate — text/bg
  cream:    "#FFF8F0",   // warm white — bg
  blush:    "#FFE4EC",   // light pink — card bg
  sky:      "#EAF6FF",   // pale blue — alt section
  white:    "#FFFFFF",
  gray:     "#6B7280",
  lightgray:"#F3F4F6",
};

/* ─── HOOKS ─────────────────────────────────────────────────────────────────*/
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); o.disconnect(); } }, { threshold });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, [threshold]);
  return [ref, vis];
}

function Reveal({ children, delay = 0, dir = "up", className = "" }) {
  const [ref, vis] = useInView();
  const t = { up:"translateY(36px)", left:"translateX(-36px)", right:"translateX(36px)", fade:"scale(0.95)" };
  return (
    <div ref={ref} className={className} style={{
      opacity: vis ? 1 : 0,
      transform: vis ? "none" : t[dir],
      transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
    }}>{children}</div>
  );
}

/* ─── TOAST ──────────────────────────────────────────────────────────────── */
function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{
      position:"fixed", bottom:24, right:24, zIndex:9999,
      background: C.choc, color: C.white, padding:"14px 22px",
      borderRadius:12, fontSize:14, fontWeight:600, boxShadow:"0 8px 30px rgba(0,0,0,0.25)",
      display:"flex", alignItems:"center", gap:10,
      animation:"slideup 0.3s ease",
    }}>
      <span style={{fontSize:18}}>✓</span> {msg}
      <button onClick={onClose} style={{background:"none",border:"none",color:"rgba(255,255,255,0.6)",cursor:"pointer",marginLeft:8,fontSize:18}}>×</button>
    </div>
  );
}

/* ─── MODAL ──────────────────────────────────────────────────────────────── */
function Modal({ title, children, onClose }) {
  useEffect(() => { document.body.style.overflow="hidden"; return () => { document.body.style.overflow=""; }; }, []);
  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{
      position:"fixed",inset:0,zIndex:8000,background:"rgba(0,0,0,0.6)",
      display:"flex",alignItems:"center",justifyContent:"center",padding:20,
      animation:"fadein 0.2s ease",
    }}>
      <div style={{
        background:C.white, borderRadius:20, maxWidth:560, width:"100%",
        maxHeight:"85vh", overflow:"auto", boxShadow:"0 24px 64px rgba(0,0,0,0.3)",
        animation:"scalein 0.25s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 24px",borderBottom:`2px solid ${C.blush}`}}>
          <h3 style={{margin:0,fontSize:20,fontWeight:700,color:C.choc,fontFamily:"Georgia,serif"}}>{title}</h3>
          <button onClick={onClose} style={{
            background:"none",border:"none",cursor:"pointer",fontSize:22,color:C.gray,
            width:36,height:36,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",
            transition:"background 0.2s",
          }} onMouseEnter={e=>e.currentTarget.style.background=C.lightgray}
             onMouseLeave={e=>e.currentTarget.style.background="none"}>×</button>
        </div>
        <div style={{padding:24}}>{children}</div>
      </div>
    </div>
  );
}

/* ─── PRODUCTS DATA ──────────────────────────────────────────────────────── */
const PRODUCTS = [
  { id:1, name:"Assorted Gummy Bears", cat:"Bulk Candy", price:24.99, unit:"5 lb bag", emoji:"🐻", badge:"Bestseller", color:"#FFD6E0" },
  { id:2, name:"Dark Chocolate Truffles", cat:"Bulk Chocolate", price:39.99, unit:"3 lb box", emoji:"🍫", badge:"Premium", color:"#D4A574" },
  { id:3, name:"Freeze Dried Skittles", cat:"Freeze Dried", price:18.99, unit:"2 lb bag", emoji:"🌈", badge:"Trending", color:"#C7F2A4" },
  { id:4, name:"Nostalgic Candy Mix", cat:"Nostalgia", price:22.49, unit:"4 lb bag", emoji:"🍬", badge:"Fan Fave", color:"#FDE68A" },
  { id:5, name:"Artisan Trail Mix", cat:"Nuts & Mixes", price:31.99, unit:"5 lb bag", emoji:"🥜", badge:"Healthy", color:"#D1FAE5" },
  { id:6, name:"Gourmet Caramels", cat:"Gourmet Bars", price:27.99, unit:"2 lb box", emoji:"🍮", badge:"New", color:"#FED7AA" },
  { id:7, name:"Sour Worms XL", cat:"Peg Bags", price:15.99, unit:"3 lb bag", emoji:"🪱", badge:"Kids Fave", color:"#BBF7D0" },
  { id:8, name:"Belgian Waffle Cones", cat:"Gourmet Food", price:19.99, unit:"24 ct box", emoji:"🧇", badge:"Import", color:"#FEF3C7" },
];

const CATEGORIES = [
  { name:"Confections",  icon:"🍬", sub:["Bulk Candy","Bulk Chocolate","Freeze Dried","Nostalgia","Asian Candy","Hispanic Candy","Children's Novelties","Gourmet Bars"] },
  { name:"Gourmet Food", icon:"🧀", sub:["Cheese","Charcuterie","Crackers","Oils & Vinegars","Pasta","Spices","Preserves","Coffee & Tea"] },
  { name:"Nuts & Fruit", icon:"🥜", sub:["Nuts & Seeds","Dried Fruits","Trail Mixes","Granola","Glacé"] },
  { name:"Beverages",    icon:"☕", sub:["Coffee","Tea","Specialty Soda","Energy Drinks","Juice & Water","Wellness Tonics"] },
  { name:"Refrigerated", icon:"❄️", sub:["Cheese","Charcuterie","Fresh Pasta","Seafood","Olive Bar","Yogurt & Cream"] },
  { name:"Personal Care",icon:"🌿", sub:["Bath","Hair Care","Skin Care","Essential Oils","Oral Care","Soaps"] },
];

const NAV_LINKS = ["What's New","Grab & Go","Nostalgia","Gluten Free","Organic","Island Natural","PA Dutch","Hospitality"];
const AFFILIATES = [
  { name:"NC Custom", desc:"Custom branded confections for your business", emoji:"🎨", url:"http://www.nccustom.com/" },
  { name:"Amusemints", desc:"Fun novelty mints and candy with a twist", emoji:"🎪", url:"http://amusemints.com/" },
  { name:"ACE USA", desc:"Wholesale confection solutions nationwide", emoji:"🏭", url:"https://www.aceusa.net/" },
];

/* ─── NAV ────────────────────────────────────────────────────────────────── */
function Nav({ cartCount, onCartClick, onSignIn, onSearch, searchVal, setSearchVal, scrolled }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(null);

  return (
    <>
      {/* Top bar */}
      <div style={{background:C.cherry,color:C.white,fontSize:12,padding:"6px 5vw",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span>🍬 Wholesale B2B · Est. Long Island, NY · Nationwide Delivery</span>
        <div style={{display:"flex",gap:16}}>
          <a href="#" onClick={e=>{e.preventDefault();onSignIn();}} style={{color:"rgba(255,255,255,0.85)",textDecoration:"none"}}>Sign In</a>
          <a href="#" onClick={e=>{e.preventDefault();onSignIn();}} style={{color:"rgba(255,255,255,0.85)",textDecoration:"none"}}>Create Account</a>
          <a href="https://www.nassaucandy.com/registration/" target="_blank" rel="noreferrer" style={{color:"rgba(255,255,255,0.85)",textDecoration:"none"}}>Become a Vendor</a>
        </div>
      </div>

      {/* Main nav */}
      <nav style={{
        position:"sticky",top:0,zIndex:500,
        background: scrolled ? "rgba(255,255,255,0.97)" : C.white,
        backdropFilter: scrolled ? "blur(12px)" : "none",
        boxShadow: scrolled ? "0 2px 20px rgba(0,0,0,0.1)" : "0 1px 0 #eee",
        transition:"all 0.3s ease",
      }}>
        <div style={{maxWidth:1280,margin:"0 auto",padding:"0 5vw",display:"flex",alignItems:"center",gap:16,height:68}}>
          {/* Logo */}
          <div style={{display:"flex",alignItems:"center",gap:10,marginRight:16,flexShrink:0}}>
            <div style={{
              width:44,height:44,borderRadius:12,
              background:`linear-gradient(135deg,${C.cherry},${C.candy})`,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:22,boxShadow:"0 4px 12px rgba(192,21,43,0.35)",
              animation:"spin-slow 8s linear infinite",
            }}>🍭</div>
            <div>
              <div style={{fontFamily:"Georgia,serif",fontWeight:700,fontSize:18,color:C.choc,lineHeight:1.1}}>Nassau Candy</div>
              <div style={{fontSize:10,color:C.cherry,letterSpacing:"0.1em",textTransform:"uppercase",fontWeight:600}}>Wholesale · Fine Food</div>
            </div>
          </div>

          {/* Search */}
          <div style={{flex:1,position:"relative",maxWidth:400}}>
            <input
              value={searchVal}
              onChange={e=>setSearchVal(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&onSearch(searchVal)}
              placeholder="Search candy, gourmet food, beverages..."
              style={{
                width:"100%",padding:"10px 44px 10px 16px",borderRadius:100,
                border:`2px solid ${searchVal?C.cherry:"#e5e7eb"}`,
                fontSize:14,outline:"none",background:C.cream,
                transition:"border 0.2s",boxSizing:"border-box",
              }}
            />
            <button onClick={()=>onSearch(searchVal)} style={{
              position:"absolute",right:4,top:"50%",transform:"translateY(-50%)",
              background:C.cherry,border:"none",borderRadius:"50%",
              width:34,height:34,cursor:"pointer",fontSize:14,color:C.white,
              display:"flex",alignItems:"center",justifyContent:"center",
              transition:"background 0.2s",
            }}
            onMouseEnter={e=>e.currentTarget.style.background=C.candy}
            onMouseLeave={e=>e.currentTarget.style.background=C.cherry}>🔍</button>
          </div>

          {/* Nav links */}
          <div style={{display:"flex",gap:4,alignItems:"center"}}>
            {NAV_LINKS.slice(0,4).map(l=>(
              <a key={l} href={`https://www.nassaucandy.com/${l.toLowerCase().replace(/[^a-z]/g,"")}/`} target="_blank" rel="noreferrer"
                style={{padding:"6px 10px",fontSize:13,color:C.choc,textDecoration:"none",borderRadius:8,whiteSpace:"nowrap",transition:"all 0.2s"}}
                onMouseEnter={e=>{e.currentTarget.style.background=C.blush;e.currentTarget.style.color=C.cherry;}}
                onMouseLeave={e=>{e.currentTarget.style.background="none";e.currentTarget.style.color=C.choc;}}
              >{l}</a>
            ))}
          </div>

          {/* Cart */}
          <button onClick={onCartClick} style={{
            position:"relative",background:"none",border:"none",cursor:"pointer",
            padding:8,borderRadius:12,transition:"background 0.2s",
          }}
          onMouseEnter={e=>e.currentTarget.style.background=C.blush}
          onMouseLeave={e=>e.currentTarget.style.background="none"}>
            <span style={{fontSize:22}}>🛒</span>
            {cartCount>0 && (
              <span style={{
                position:"absolute",top:2,right:2,background:C.candy,color:C.white,
                fontSize:10,fontWeight:700,width:18,height:18,borderRadius:"50%",
                display:"flex",alignItems:"center",justifyContent:"center",
                animation:"pop 0.3s cubic-bezier(0.34,1.56,0.64,1)",
              }}>{cartCount}</span>
            )}
          </button>

          <button onClick={()=>setMenuOpen(v=>!v)} style={{
            padding:"8px 16px",borderRadius:100,background:C.cherry,color:C.white,
            border:"none",cursor:"pointer",fontSize:13,fontWeight:700,
            transition:"all 0.2s",
          }}
          onMouseEnter={e=>e.currentTarget.style.background=C.candy}
          onMouseLeave={e=>e.currentTarget.style.background=C.cherry}>
            {menuOpen?"✕ Close":"☰ Menu"}
          </button>
        </div>

        {/* Mega menu */}
        {menuOpen && (
          <div style={{
            position:"absolute",top:"100%",left:0,right:0,
            background:C.white,boxShadow:"0 16px 48px rgba(0,0,0,0.15)",
            borderTop:`3px solid ${C.cherry}`,zIndex:400,
            animation:"dropdown 0.25s ease",
          }}>
            <div style={{maxWidth:1280,margin:"0 auto",padding:"28px 5vw",display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:20}}>
              {CATEGORIES.map(cat=>(
                <div key={cat.name}
                  onMouseEnter={()=>setActiveCat(cat.name)}
                  onMouseLeave={()=>setActiveCat(null)}
                >
                  <div style={{
                    fontWeight:700,fontSize:13,color:activeCat===cat.name?C.cherry:C.choc,
                    marginBottom:10,display:"flex",alignItems:"center",gap:6,
                    cursor:"pointer",transition:"color 0.2s",
                  }}>
                    <span style={{fontSize:18}}>{cat.icon}</span> {cat.name}
                  </div>
                  {cat.sub.map(s=>(
                    <a key={s} href={`https://www.nassaucandy.com/${cat.name.toLowerCase().replace(/[^a-z]/g,"-")}/${s.toLowerCase().replace(/[^a-z]/g,"-")}.html`}
                      target="_blank" rel="noreferrer"
                      onClick={()=>setMenuOpen(false)}
                      style={{
                        display:"block",fontSize:12,color:C.gray,textDecoration:"none",
                        padding:"3px 0",transition:"color 0.15s",
                      }}
                      onMouseEnter={e=>e.currentTarget.style.color=C.cherry}
                      onMouseLeave={e=>e.currentTarget.style.color=C.gray}
                    >→ {s}</a>
                  ))}
                </div>
              ))}
            </div>
            <div style={{borderTop:"1px solid #eee",padding:"14px 5vw",background:C.cream,display:"flex",gap:24}}>
              {["Grab & Go","Nostalgia","Gluten Free","Organic","What's New","Island Natural","PA Dutch Candies","Hospitality & Foodservice"].map(l=>(
                <a key={l} href={`https://www.nassaucandy.com/${l.toLowerCase().replace(/[^a-z]/g,"")}/`}
                  target="_blank" rel="noreferrer" onClick={()=>setMenuOpen(false)}
                  style={{fontSize:12,color:C.cherry,fontWeight:600,textDecoration:"none",whiteSpace:"nowrap"}}>{l}</a>
              ))}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}

/* ─── HERO ───────────────────────────────────────────────────────────────── */
function Hero({ onShopNow, onLearnMore }) {
  const [slide, setSlide] = useState(0);
  const slides = [
    { headline:"America's Sweetheart", sub:"Wholesale Candy Distributor", body:"75+ years supplying the finest confections, gourmet food, and specialty items to retailers nationwide.", cta:"Shop Confections", emoji:"🍭", bg:`linear-gradient(135deg,${C.cherry} 0%,#8B0A1A 100%)` },
    { headline:"Gourmet Fine Foods", sub:"Curated for Specialty Retailers", body:"Premium cheeses, charcuterie, artisan crackers, oils, and pantry essentials from around the world.", cta:"Shop Gourmet", emoji:"🧀", bg:`linear-gradient(135deg,${C.caramel} 0%,#8B5000 100%)` },
    { headline:"What's New", sub:"Fresh Arrivals Every Week", body:"Discover the latest trends — freeze dried candy, Asian imports, wellness tonics, and more.", cta:"See What's New", emoji:"✨", bg:`linear-gradient(135deg,${C.mint} 0%,#005A3C 100%)` },
  ];
  useEffect(()=>{ const t=setInterval(()=>setSlide(s=>(s+1)%slides.length),5000); return()=>clearInterval(t); },[]);
  const s = slides[slide];
  return (
    <section style={{position:"relative",overflow:"hidden",minHeight:520,display:"flex",alignItems:"center",background:s.bg,transition:"background 1s ease"}}>
      {/* Candy rain */}
      {["🍬","🍭","🍫","🧁","🍰","🎂","🍮","🍩"].map((e,i)=>(
        <div key={i} style={{
          position:"absolute",fontSize:28+i*4,opacity:0.12,userSelect:"none",pointerEvents:"none",
          left:`${(i*12+5)%95}%`,top:"-10%",
          animation:`rain ${4+i*0.7}s linear ${i*0.4}s infinite`,
        }}>{e}</div>
      ))}
      <div style={{maxWidth:1280,margin:"0 auto",padding:"80px 5vw",display:"grid",gridTemplateColumns:"1fr 1fr",gap:48,alignItems:"center",width:"100%",zIndex:2}}>
        <div>
          <div style={{fontSize:11,letterSpacing:"0.2em",textTransform:"uppercase",color:"rgba(255,255,255,0.7)",marginBottom:14,fontWeight:600}}>Nassau Candy · Wholesale B2B</div>
          <div style={{fontSize:13,color:"rgba(255,255,255,0.8)",marginBottom:8,fontWeight:500}}>{s.sub}</div>
          <h1 style={{
            fontFamily:"Georgia,serif",fontSize:"clamp(38px,6vw,68px)",
            color:C.white,margin:"0 0 20px",lineHeight:1.05,fontWeight:700,
            animation:"hero-text 0.6s ease",
          }}>{s.headline}</h1>
          <p style={{fontSize:17,color:"rgba(255,255,255,0.85)",lineHeight:1.7,maxWidth:460,margin:"0 0 36px"}}>{s.body}</p>
          <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
            <Btn onClick={onShopNow} style={{background:C.white,color:C.cherry,padding:"15px 32px",fontSize:15,fontWeight:700}}>
              {s.cta} →
            </Btn>
            <Btn onClick={onLearnMore} style={{background:"rgba(255,255,255,0.15)",color:C.white,padding:"15px 32px",fontSize:15,border:"2px solid rgba(255,255,255,0.4)"}}>
              Learn More
            </Btn>
          </div>
        </div>
        <div style={{display:"flex",justifyContent:"center",alignItems:"center"}}>
          <div style={{
            fontSize:"clamp(100px,15vw,180px)",
            animation:"float 3s ease-in-out infinite",
            filter:"drop-shadow(0 20px 40px rgba(0,0,0,0.3))",
          }}>{s.emoji}</div>
        </div>
      </div>
      {/* Slide dots */}
      <div style={{position:"absolute",bottom:24,left:"50%",transform:"translateX(-50%)",display:"flex",gap:8}}>
        {slides.map((_,i)=>(
          <button key={i} onClick={()=>setSlide(i)} style={{
            width:i===slide?28:8,height:8,borderRadius:100,border:"none",cursor:"pointer",
            background:i===slide?"rgba(255,255,255,0.95)":"rgba(255,255,255,0.4)",
            transition:"all 0.3s ease",padding:0,
          }}/>
        ))}
      </div>
    </section>
  );
}

/* ─── REUSABLE BUTTON ────────────────────────────────────────────────────── */
function Btn({ children, onClick, href, style = {}, disabled=false }) {
  const base = {
    display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,
    padding:"11px 22px",borderRadius:100,border:"none",cursor:disabled?"not-allowed":"pointer",
    fontSize:14,fontWeight:600,textDecoration:"none",
    transition:"transform 0.18s, box-shadow 0.18s, opacity 0.18s",
    opacity:disabled?0.6:1,
    ...style,
  };
  const props = {
    style:base, onClick:disabled?undefined:onClick,
    onMouseEnter:e=>{ if(!disabled){e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,0.18)";}},
    onMouseLeave:e=>{ e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none";},
  };
  return href
    ? <a href={href} target="_blank" rel="noreferrer" {...props}>{children}</a>
    : <button {...props}>{children}</button>;
}

/* ─── PRODUCT CARD ───────────────────────────────────────────────────────── */
function ProductCard({ p, onAddToCart, onQuickView }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      background:C.white,borderRadius:20,overflow:"hidden",
      border:`2px solid ${hov?C.cherry:"transparent"}`,
      boxShadow:hov?"0 16px 40px rgba(192,21,43,0.15)":"0 2px 12px rgba(0,0,0,0.06)",
      transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
      transform:hov?"translateY(-6px)":"none",
      cursor:"pointer",
    }}>
      <div style={{
        background:`linear-gradient(135deg,${p.color}88,${p.color})`,
        height:160,display:"flex",alignItems:"center",justifyContent:"center",
        fontSize:72,position:"relative",
        transition:"transform 0.3s",
        transform:hov?"scale(1.04)":"none",
      }}>
        <span style={{filter:"drop-shadow(0 8px 16px rgba(0,0,0,0.15))",transition:"transform 0.3s",transform:hov?"scale(1.15) rotate(-5deg)":"none"}}>{p.emoji}</span>
        {p.badge && (
          <div style={{
            position:"absolute",top:10,right:10,
            background:p.badge==="New"?C.mint:p.badge==="Trending"?C.candy:C.caramel,
            color:C.white,fontSize:10,fontWeight:700,padding:"3px 10px",
            borderRadius:100,letterSpacing:"0.06em",textTransform:"uppercase",
          }}>{p.badge}</div>
        )}
      </div>
      <div style={{padding:16}}>
        <div style={{fontSize:10,color:C.cherry,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>{p.cat}</div>
        <div style={{fontWeight:700,fontSize:15,color:C.choc,marginBottom:2,fontFamily:"Georgia,serif"}}>{p.name}</div>
        <div style={{fontSize:12,color:C.gray,marginBottom:12}}>{p.unit}</div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <span style={{fontSize:20,fontWeight:800,color:C.cherry}}>${p.price}</span>
          <div style={{display:"flex",gap:6}}>
            <button onClick={()=>onQuickView(p)} style={{
              background:"none",border:`1.5px solid ${C.cherry}`,borderRadius:8,
              padding:"5px 10px",fontSize:11,color:C.cherry,cursor:"pointer",fontWeight:600,
              transition:"all 0.2s",
            }}
            onMouseEnter={e=>{e.currentTarget.style.background=C.blush;}}
            onMouseLeave={e=>{e.currentTarget.style.background="none";}}>View</button>
            <button onClick={()=>onAddToCart(p)} style={{
              background:`linear-gradient(135deg,${C.cherry},${C.candy})`,
              border:"none",borderRadius:8,padding:"5px 12px",
              fontSize:11,color:C.white,cursor:"pointer",fontWeight:700,
              transition:"all 0.2s",
            }}
            onMouseEnter={e=>e.currentTarget.style.opacity="0.88"}
            onMouseLeave={e=>e.currentTarget.style.opacity="1"}>+ Cart</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── CART PANEL ─────────────────────────────────────────────────────────── */
function CartPanel({ items, onRemove, onClose, onCheckout, onUpdateQty }) {
  const total = items.reduce((s,i)=>s+i.price*i.qty,0);
  return (
    <div style={{
      position:"fixed",inset:0,zIndex:7000,
      display:"flex",justifyContent:"flex-end",
    }}>
      <div onClick={onClose} style={{flex:1,background:"rgba(0,0,0,0.45)"}}/>
      <div style={{
        width:400,background:C.white,height:"100%",overflow:"auto",
        boxShadow:"-8px 0 40px rgba(0,0,0,0.2)",
        animation:"slidein 0.3s ease",
        display:"flex",flexDirection:"column",
      }}>
        <div style={{padding:"20px 24px",borderBottom:`2px solid ${C.blush}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h3 style={{margin:0,fontFamily:"Georgia,serif",fontSize:20,color:C.choc}}>🛒 Cart ({items.reduce((s,i)=>s+i.qty,0)})</h3>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:C.gray}}>×</button>
        </div>
        <div style={{flex:1,overflow:"auto",padding:16}}>
          {items.length===0
            ? <div style={{textAlign:"center",padding:48,color:C.gray}}>
                <div style={{fontSize:64,marginBottom:16}}>🍬</div>
                <p>Your cart is empty.<br/>Start adding sweet items!</p>
              </div>
            : items.map(item=>(
              <div key={item.id} style={{display:"flex",gap:12,padding:"12px 0",borderBottom:"1px solid #f3f4f6",alignItems:"center"}}>
                <div style={{fontSize:32,width:44,textAlign:"center"}}>{item.emoji}</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:14,color:C.choc}}>{item.name}</div>
                  <div style={{fontSize:12,color:C.gray}}>{item.unit}</div>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginTop:6}}>
                    <button onClick={()=>onUpdateQty(item.id,-1)} style={{width:24,height:24,borderRadius:"50%",border:`1px solid ${C.cherry}`,background:"none",cursor:"pointer",color:C.cherry,fontWeight:700,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
                    <span style={{fontSize:14,fontWeight:700,minWidth:20,textAlign:"center"}}>{item.qty}</span>
                    <button onClick={()=>onUpdateQty(item.id,1)} style={{width:24,height:24,borderRadius:"50%",border:`1px solid ${C.cherry}`,background:C.cherry,cursor:"pointer",color:C.white,fontWeight:700,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
                  </div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontWeight:700,color:C.cherry}}>${(item.price*item.qty).toFixed(2)}</div>
                  <button onClick={()=>onRemove(item.id)} style={{background:"none",border:"none",color:"#ccc",cursor:"pointer",fontSize:12,marginTop:4}}
                  onMouseEnter={e=>e.currentTarget.style.color=C.cherry}
                  onMouseLeave={e=>e.currentTarget.style.color="#ccc"}>Remove</button>
                </div>
              </div>
            ))
          }
        </div>
        {items.length>0 && (
          <div style={{padding:20,borderTop:`2px solid ${C.blush}`}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
              <span style={{fontWeight:600,fontSize:16}}>Total</span>
              <span style={{fontWeight:800,fontSize:20,color:C.cherry}}>${total.toFixed(2)}</span>
            </div>
            <Btn onClick={onCheckout} style={{background:`linear-gradient(135deg,${C.cherry},${C.candy})`,color:C.white,width:"100%",padding:"15px 0",fontSize:16,fontWeight:700,borderRadius:12}}>
              Checkout →
            </Btn>
            <Btn onClick={onClose} style={{background:C.lightgray,color:C.choc,width:"100%",padding:"12px 0",fontSize:14,marginTop:10,borderRadius:12}}>
              Continue Shopping
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── STATS STRIP ────────────────────────────────────────────────────────── */
function StatsStrip() {
  const stats = [
    { n:"75+", label:"Years in Business", icon:"🏆" },
    { n:"10K+", label:"Products Available", icon:"📦" },
    { n:"50+", label:"States Delivered", icon:"🚚" },
    { n:"B2B", label:"Wholesale Only", icon:"🤝" },
  ];
  return (
    <div style={{background:`linear-gradient(135deg,${C.choc},#1A0D00)`,padding:"36px 5vw"}}>
      <div style={{maxWidth:1280,margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20}}>
        {stats.map((s,i)=>(
          <Reveal key={s.label} delay={i*100}>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:32,marginBottom:8}}>{s.icon}</div>
              <div style={{fontSize:36,fontWeight:800,color:C.caramel,fontFamily:"Georgia,serif"}}>{s.n}</div>
              <div style={{fontSize:13,color:"rgba(255,255,255,0.6)",letterSpacing:"0.06em"}}>{s.label}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/* ─── NEWSLETTER ─────────────────────────────────────────────────────────── */
function Newsletter({ onSubscribe }) {
  const [email,setEmail]=useState("");
  const [done,setDone]=useState(false);
  const handle=()=>{ if(email.includes("@")){ onSubscribe(email); setDone(true); setEmail(""); }};
  return (
    <section style={{background:`linear-gradient(135deg,${C.candy},${C.cherry})`,padding:"64px 5vw",textAlign:"center"}}>
      <Reveal>
        <div style={{fontSize:40,marginBottom:12}}>📧</div>
        <h2 style={{fontFamily:"Georgia,serif",color:C.white,fontSize:32,margin:"0 0 10px"}}>Exclusive Offers & New Arrivals</h2>
        <p style={{color:"rgba(255,255,255,0.85)",fontSize:16,marginBottom:28}}>Subscribe for wholesale deals, trend alerts, and seasonal picks.</p>
        {done
          ? <div style={{fontSize:18,color:C.white,fontWeight:700}}>🎉 You're subscribed! Sweet deals incoming.</div>
          : <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
              <input value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handle()}
                placeholder="your@email.com"
                style={{padding:"14px 22px",borderRadius:100,border:"none",fontSize:15,width:300,outline:"none"}}/>
              <Btn onClick={handle} style={{background:C.choc,color:C.white,padding:"14px 28px",fontSize:15}}>Subscribe</Btn>
            </div>
        }
      </Reveal>
    </section>
  );
}

/* ─── AFFILIATES ─────────────────────────────────────────────────────────── */
function Affiliates() {
  return (
    <section style={{background:C.lightgray,padding:"72px 5vw"}}>
      <div style={{maxWidth:1280,margin:"0 auto"}}>
        <Reveal>
          <div style={{textAlign:"center",marginBottom:48}}>
            <div style={{fontSize:11,letterSpacing:"0.16em",textTransform:"uppercase",color:C.cherry,marginBottom:10,fontWeight:700}}>Our Affiliate Companies</div>
            <h2 style={{fontFamily:"Georgia,serif",fontSize:32,color:C.choc,margin:0}}>Part of a Larger Family</h2>
          </div>
        </Reveal>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:24}}>
          {AFFILIATES.map((a,i)=>(
            <Reveal key={a.name} delay={i*120}>
              <a href={a.url} target="_blank" rel="noreferrer" style={{
                display:"block",textDecoration:"none",
                background:C.white,borderRadius:20,padding:"32px 28px",
                border:`2px solid transparent`,
                transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
                boxShadow:"0 2px 12px rgba(0,0,0,0.06)",
              }}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-6px)";e.currentTarget.style.borderColor=C.cherry;e.currentTarget.style.boxShadow=`0 16px 40px rgba(192,21,43,0.15)`;}}
              onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.borderColor="transparent";e.currentTarget.style.boxShadow="0 2px 12px rgba(0,0,0,0.06)";}}>
                <div style={{fontSize:44,marginBottom:16}}>{a.emoji}</div>
                <div style={{fontFamily:"Georgia,serif",fontSize:20,fontWeight:700,color:C.choc,marginBottom:8}}>{a.name}</div>
                <div style={{fontSize:14,color:C.gray,lineHeight:1.6,marginBottom:16}}>{a.desc}</div>
                <span style={{fontSize:13,color:C.cherry,fontWeight:700}}>Visit Site →</span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── FOOTER ─────────────────────────────────────────────────────────────── */
function Footer({ onContact, onAbout }) {
  const cols = [
    { label:"Shop", links:[
      {t:"Confections",u:"https://www.nassaucandy.com/confections.html"},
      {t:"Gourmet Food",u:"https://www.nassaucandy.com/gourmet-food.html"},
      {t:"Nuts & Fruit",u:"https://www.nassaucandy.com/nuts-fruit-mixes.html"},
      {t:"Beverages",u:"https://www.nassaucandy.com/beverages.html"},
      {t:"Refrigerated",u:"https://www.nassaucandy.com/perishable.html"},
      {t:"Personal Care",u:"https://www.nassaucandy.com/personal-care.html"},
    ]},
    { label:"Explore", links:[
      {t:"What's New",u:"https://www.nassaucandy.com/whatsnew/"},
      {t:"Grab & Go",u:"https://www.nassaucandy.com/grabandgo/"},
      {t:"Organic",u:"https://www.nassaucandy.com/organic/"},
      {t:"Gluten Free",u:"https://www.nassaucandy.com/glutenfree/"},
      {t:"Island Natural",u:"https://www.nassaucandy.com/island-natural/"},
      {t:"PA Dutch Candies",u:"https://www.nassaucandy.com/pennsylvania-dutch-candies/"},
    ]},
    { label:"Company", links:[
      {t:"About Us",u:"https://www.nassaucandy.com/about-us/"},
      {t:"The Dish (Blog)",u:"https://www.nassaucandy.com/blog"},
      {t:"Press",u:"https://www.nassaucandy.com/press/"},
      {t:"Careers",u:"https://workforcenow.adp.com/mascsr/default/mdf/recruitment/recruitment.html?cid=5e2ffa09-e13f-4495-b27a-51cc23870349"},
      {t:"Become a Vendor",u:"https://www.nassaucandy.com/site/vendor/application/"},
      {t:"Reviews",u:"https://www.nassaucandy.com/reviews/"},
    ]},
    { label:"Help", links:[
      {t:"Contact Us",u:"https://www.nassaucandy.com/contact/"},
      {t:"Help & FAQs",u:"https://www.nassaucandy.com/faq/"},
      {t:"Delivery Info",u:"https://www.nassaucandy.com/delivery-information/"},
      {t:"Make a Payment",u:"https://www.nassaucandy.com/site/payment/"},
      {t:"Privacy Policy",u:"https://www.nassaucandy.com/privacy-policy-cookie-restriction-mode/"},
      {t:"Terms of Use",u:"https://www.nassaucandy.com/terms-of-use/"},
    ]},
  ];
  const socials = [
    {icon:"📘",label:"Facebook",u:"https://www.facebook.com/NassauCandy"},
    {icon:"📸",label:"Instagram",u:"https://www.instagram.com/nassau.candy"},
    {icon:"🐦",label:"Twitter/X",u:"https://twitter.com/nassaucandy"},
    {icon:"💼",label:"LinkedIn",u:"https://www.linkedin.com/company/nassau-candy-distributors-inc."},
    {icon:"📰",label:"Blog",u:"https://www.nassaucandy.com/blog"},
  ];
  return (
    <footer style={{background:C.choc,color:C.white,padding:"64px 5vw 28px"}}>
      <div style={{maxWidth:1280,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"1.5fr repeat(4,1fr)",gap:40,marginBottom:48}}>
          {/* Brand */}
          <div>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
              <div style={{width:44,height:44,borderRadius:12,background:`linear-gradient(135deg,${C.cherry},${C.candy})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🍭</div>
              <div>
                <div style={{fontFamily:"Georgia,serif",fontWeight:700,fontSize:18}}>Nassau Candy</div>
                <div style={{fontSize:10,color:C.candy,letterSpacing:"0.1em",textTransform:"uppercase"}}>Wholesale · Fine Food</div>
              </div>
            </div>
            <p style={{fontSize:13,color:"rgba(255,255,255,0.55)",lineHeight:1.7,marginBottom:20}}>
              Leading candy manufacturer and wholesale food distributor specializing in handmade confections and gourmet food. B2B only.
            </p>
            <p style={{fontSize:12,color:"rgba(255,255,255,0.4)"}}>📍 Long Island, NY</p>
            <div style={{display:"flex",gap:10,marginTop:16}}>
              {socials.map(s=>(
                <a key={s.label} href={s.u} target="_blank" rel="noreferrer" title={s.label}
                  style={{
                    width:36,height:36,borderRadius:10,background:"rgba(255,255,255,0.08)",
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,
                    textDecoration:"none",transition:"background 0.2s",
                  }}
                  onMouseEnter={e=>e.currentTarget.style.background=C.cherry}
                  onMouseLeave={e=>e.currentTarget.style.background="rgba(255,255,255,0.08)"}>{s.icon}</a>
              ))}
            </div>
          </div>
          {/* Link columns */}
          {cols.map(col=>(
            <div key={col.label}>
              <div style={{fontSize:11,letterSpacing:"0.14em",textTransform:"uppercase",color:C.candy,marginBottom:18,fontWeight:700}}>{col.label}</div>
              {col.links.map(l=>(
                <a key={l.t} href={l.u} target="_blank" rel="noreferrer"
                  style={{display:"block",fontSize:13,color:"rgba(255,255,255,0.5)",textDecoration:"none",marginBottom:10,transition:"color 0.15s"}}
                  onMouseEnter={e=>e.currentTarget.style.color=C.white}
                  onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.5)"}
                >{l.t}</a>
              ))}
            </div>
          ))}
        </div>
        <div style={{borderTop:"1px solid rgba(255,255,255,0.1)",paddingTop:24,display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
          <span style={{fontSize:12,color:"rgba(255,255,255,0.3)"}}>© 2017–2026 Nassau Candy. All rights reserved.</span>
          <div style={{display:"flex",gap:20}}>
            {["Privacy Policy","Terms of Use","Item Transitions"].map(l=>(
              <a key={l} href={`https://www.nassaucandy.com/${l.toLowerCase().replace(/[&\s]/g,"-")}/`} target="_blank" rel="noreferrer"
                style={{fontSize:12,color:"rgba(255,255,255,0.35)",textDecoration:"none"}}
                onMouseEnter={e=>e.currentTarget.style.color=C.candy}
                onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.35)"}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─── MAIN APP ───────────────────────────────────────────────────────────── */
export default function NassauCandy() {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [filterCat, setFilterCat] = useState("All");
  const [signInOpen, setSignInOpen] = useState(false);
  const [signInData, setSignInData] = useState({email:"",pass:""});
  const [quickView, setQuickView] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactData, setContactData] = useState({name:"",email:"",msg:""});
  const [aboutOpen, setAboutOpen] = useState(false);
  const [searchResults, setSearchResults] = useState(null);

  useEffect(()=>{
    const onScroll=()=>setScrolled(window.scrollY>60);
    window.addEventListener("scroll",onScroll);
    return()=>window.removeEventListener("scroll",onScroll);
  },[]);

  const showToast = useCallback(msg => { setToast(msg); }, []);

  const addToCart = useCallback(p => {
    setCart(prev => {
      const ex = prev.find(i=>i.id===p.id);
      return ex ? prev.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i) : [...prev,{...p,qty:1}];
    });
    showToast(`🍬 ${p.name} added to cart!`);
  }, [showToast]);

  const removeFromCart = id => setCart(prev=>prev.filter(i=>i.id!==id));

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i=>i.id===id?{...i,qty:Math.max(1,i.qty+delta)}:i));
  };

  const handleSearch = (q) => {
    if (!q.trim()) { setSearchResults(null); return; }
    const r = PRODUCTS.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.cat.toLowerCase().includes(q.toLowerCase()));
    setSearchResults({q, results:r});
    document.getElementById("products-section")?.scrollIntoView({behavior:"smooth"});
  };

  const handleCheckout = () => {
    setCartOpen(false);
    setModal({
      title:"Checkout",
      content:(
        <div>
          <p style={{color:C.gray,marginBottom:20}}>Nassau Candy is a <strong>wholesale B2B platform</strong>. To complete your order, please sign in or create an account.</p>
          <div style={{background:C.blush,borderRadius:12,padding:16,marginBottom:20}}>
            {cart.map(i=>(
              <div key={i.id} style={{display:"flex",justifyContent:"space-between",marginBottom:8,fontSize:14}}>
                <span>{i.emoji} {i.name} ×{i.qty}</span>
                <strong>${(i.price*i.qty).toFixed(2)}</strong>
              </div>
            ))}
            <div style={{borderTop:"1px solid #ddd",paddingTop:8,display:"flex",justifyContent:"space-between",fontWeight:800,fontSize:16}}>
              <span>Total</span>
              <span style={{color:C.cherry}}>${cart.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2)}</span>
            </div>
          </div>
          <Btn href="https://www.nassaucandy.com/customer/account/login/" style={{background:`linear-gradient(135deg,${C.cherry},${C.candy})`,color:C.white,width:"100%",padding:"14px 0",fontSize:15}}>
            Sign In to Complete Order →
          </Btn>
        </div>
      )
    });
  };

  const handleSignIn = (e) => {
    if (e) e.preventDefault();
    showToast("Redirecting to Nassau Candy login...");
    setTimeout(()=>{ window.open("https://www.nassaucandy.com/customer/account/login/","_blank"); },600);
    setSignInOpen(false);
  };

  const handleContact = () => {
    if (!contactData.name || !contactData.email || !contactData.msg) return;
    showToast("✉️ Message sent! We'll be in touch soon.");
    setContactOpen(false);
    setContactData({name:"",email:"",msg:""});
  };

  const filteredProducts = searchResults
    ? searchResults.results
    : filterCat === "All" ? PRODUCTS : PRODUCTS.filter(p=>p.cat.includes(filterCat) || p.name.includes(filterCat));

  const catFilters = ["All","Bestseller","New","Trending","Premium"];

  return (
    <div style={{fontFamily:"system-ui,-apple-system,sans-serif",background:C.cream,minHeight:"100vh"}}>
      <style>{`
        @keyframes rain { from{transform:translateY(-60px) rotate(0deg);opacity:0.12} to{transform:translateY(110vh) rotate(360deg);opacity:0} }
        @keyframes float { 0%,100%{transform:translateY(0) rotate(-3deg)} 50%{transform:translateY(-18px) rotate(3deg)} }
        @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes hero-text { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:none} }
        @keyframes slideup { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:none} }
        @keyframes slidein { from{transform:translateX(100%)} to{transform:none} }
        @keyframes dropdown { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:none} }
        @keyframes fadein { from{opacity:0} to{opacity:1} }
        @keyframes scalein { from{opacity:0;transform:scale(0.9)} to{opacity:1;transform:none} }
        @keyframes pop { 0%{transform:scale(0)} 70%{transform:scale(1.25)} 100%{transform:scale(1)} }
        @keyframes marquee { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:6px } ::-webkit-scrollbar-thumb { background:#ddd; border-radius:3px }
      `}</style>

      <Nav cartCount={cart.reduce((s,i)=>s+i.qty,0)} onCartClick={()=>setCartOpen(true)} onSignIn={()=>setSignInOpen(true)} onSearch={handleSearch} searchVal={search} setSearchVal={setSearch} scrolled={scrolled}/>

      {/* Marquee */}
      <div style={{background:C.cherry,overflow:"hidden",whiteSpace:"nowrap",padding:"10px 0"}}>
        <div style={{display:"inline-block",animation:"marquee 30s linear infinite"}}>
          {["🍬 Bulk Candy","🍫 Fine Chocolates","🧀 Artisan Cheese","🥜 Premium Nuts","☕ Gourmet Coffee","🌿 Organic Products","❄️ Refrigerated Goods","🎁 Custom Confections"].concat(["🍬 Bulk Candy","🍫 Fine Chocolates","🧀 Artisan Cheese","🥜 Premium Nuts","☕ Gourmet Coffee","🌿 Organic Products","❄️ Refrigerated Goods","🎁 Custom Confections"]).map((t,i)=>(
            <span key={i} style={{display:"inline-block",marginRight:48,fontSize:12,fontWeight:700,letterSpacing:"0.12em",color:C.white}}>✦ {t}</span>
          ))}
        </div>
      </div>

      <Hero onShopNow={()=>document.getElementById("products-section")?.scrollIntoView({behavior:"smooth"})} onLearnMore={()=>setAboutOpen(true)}/>
      <StatsStrip/>

      {/* Products section */}
      <section id="products-section" style={{padding:"80px 5vw",background:C.cream}}>
        <div style={{maxWidth:1280,margin:"0 auto"}}>
          <Reveal>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:16,marginBottom:40}}>
              <div>
                {searchResults && <div style={{fontSize:12,color:C.cherry,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8}}>Search: "{searchResults.q}" · {searchResults.results.length} results</div>}
                <h2 style={{fontFamily:"Georgia,serif",fontSize:"clamp(26px,4vw,40px)",color:C.choc,margin:0}}>
                  {searchResults ? "Search Results" : "Featured Products"}
                </h2>
              </div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                {catFilters.map(f=>(
                  <button key={f} onClick={()=>{setFilterCat(f);setSearchResults(null);}}
                    style={{
                      padding:"8px 18px",borderRadius:100,border:`2px solid ${filterCat===f?C.cherry:"#e5e7eb"}`,
                      background:filterCat===f?C.cherry:"none",color:filterCat===f?C.white:C.gray,
                      cursor:"pointer",fontSize:13,fontWeight:600,transition:"all 0.2s",
                    }}>
                    {f}
                  </button>
                ))}
                {searchResults && (
                  <button onClick={()=>setSearchResults(null)} style={{padding:"8px 18px",borderRadius:100,border:`2px solid ${C.caramel}`,background:"none",color:C.caramel,cursor:"pointer",fontSize:13,fontWeight:600}}>
                    Clear ×
                  </button>
                )}
              </div>
            </div>
          </Reveal>
          {filteredProducts.length === 0
            ? <div style={{textAlign:"center",padding:"60px 20px",color:C.gray}}>
                <div style={{fontSize:64,marginBottom:16}}>🔍</div>
                <p style={{fontSize:18}}>No products found for your search.<br/>Try a different term or browse categories above.</p>
                <Btn onClick={()=>setSearchResults(null)} style={{background:C.cherry,color:C.white,marginTop:16}}>Browse All Products</Btn>
              </div>
            : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:24}}>
                {filteredProducts.map((p,i)=>(
                  <Reveal key={p.id} delay={i*60}>
                    <ProductCard p={p} onAddToCart={addToCart} onQuickView={setQuickView}/>
                  </Reveal>
                ))}
              </div>
          }
          <Reveal>
            <div style={{textAlign:"center",marginTop:48}}>
              <Btn href="https://www.nassaucandy.com/confections.html" style={{background:`linear-gradient(135deg,${C.cherry},${C.candy})`,color:C.white,padding:"16px 36px",fontSize:16}}>
                Browse All 10,000+ Products →
              </Btn>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Category grid */}
      <section style={{background:C.sky,padding:"72px 5vw"}}>
        <div style={{maxWidth:1280,margin:"0 auto"}}>
          <Reveal>
            <div style={{textAlign:"center",marginBottom:48}}>
              <div style={{fontSize:11,letterSpacing:"0.16em",textTransform:"uppercase",color:C.cherry,marginBottom:10,fontWeight:700}}>Everything You Need</div>
              <h2 style={{fontFamily:"Georgia,serif",fontSize:34,color:C.choc,margin:0}}>Shop by Category</h2>
            </div>
          </Reveal>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:16}}>
            {CATEGORIES.map((cat,i)=>(
              <Reveal key={cat.name} delay={i*80}>
                <a href={`https://www.nassaucandy.com/${cat.name.toLowerCase().replace(/[^a-z]/g,"-")}.html`}
                  target="_blank" rel="noreferrer"
                  style={{
                    display:"block",textDecoration:"none",
                    background:C.white,borderRadius:16,padding:"28px 20px",textAlign:"center",
                    border:"2px solid transparent",
                    transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
                    boxShadow:"0 2px 8px rgba(0,0,0,0.06)",
                  }}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-6px)";e.currentTarget.style.borderColor=C.cherry;e.currentTarget.style.boxShadow=`0 16px 36px rgba(192,21,43,0.13)`;}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.borderColor="transparent";e.currentTarget.style.boxShadow="0 2px 8px rgba(0,0,0,0.06)";}}>
                  <div style={{fontSize:40,marginBottom:12}}>{cat.icon}</div>
                  <div style={{fontWeight:700,fontSize:15,color:C.choc,marginBottom:4,fontFamily:"Georgia,serif"}}>{cat.name}</div>
                  <div style={{fontSize:11,color:C.gray}}>{cat.sub.length} subcategories</div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Quick actions bar */}
      <div style={{background:`linear-gradient(135deg,${C.caramel},#8B5000)`,padding:"32px 5vw"}}>
        <div style={{maxWidth:1280,margin:"0 auto",display:"flex",gap:16,justifyContent:"center",flexWrap:"wrap"}}>
          {[
            {label:"📦 My Reorder Pad", u:"https://www.nassaucandy.com/site/orderpad"},
            {label:"❤️ My Wish List", u:"https://www.nassaucandy.com/wishlist/"},
            {label:"📱 Scan to Cart", u:"https://www.nassaucandy.com/site/cart/scan"},
            {label:"💳 Make a Payment", u:"https://www.nassaucandy.com/site/payment/"},
            {label:"🚚 Delivery Info", u:"https://www.nassaucandy.com/delivery-information/"},
            {label:"❓ Help & FAQs", u:"https://www.nassaucandy.com/faq/"},
          ].map(b=>(
            <Btn key={b.label} href={b.u} style={{background:"rgba(255,255,255,0.2)",color:C.white,padding:"12px 20px",fontSize:13,border:"1.5px solid rgba(255,255,255,0.35)"}}>
              {b.label}
            </Btn>
          ))}
        </div>
      </div>

      <Newsletter onSubscribe={email=>showToast(`📧 Subscribed: ${email}`)}/>
      <Affiliates/>

      {/* Contact & About quick links */}
      <section style={{background:C.white,padding:"64px 5vw"}}>
        <div style={{maxWidth:1280,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:32}}>
          <Reveal dir="left">
            <div style={{background:C.blush,borderRadius:24,padding:"40px 36px"}}>
              <div style={{fontSize:40,marginBottom:16}}>📞</div>
              <h3 style={{fontFamily:"Georgia,serif",fontSize:24,color:C.choc,margin:"0 0 12px"}}>Get in Touch</h3>
              <p style={{color:C.gray,lineHeight:1.7,marginBottom:24}}>Questions about wholesale pricing, accounts, or custom confections? Our team is ready to help.</p>
              <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
                <Btn onClick={()=>setContactOpen(true)} style={{background:C.cherry,color:C.white}}>Contact Us</Btn>
                <Btn href="https://www.nassaucandy.com/faq/" style={{background:"none",color:C.cherry,border:`2px solid ${C.cherry}`}}>View FAQs</Btn>
              </div>
            </div>
          </Reveal>
          <Reveal dir="right">
            <div style={{background:"#EBF5EC",borderRadius:24,padding:"40px 36px"}}>
              <div style={{fontSize:40,marginBottom:16}}>🏭</div>
              <h3 style={{fontFamily:"Georgia,serif",fontSize:24,color:C.choc,margin:"0 0 12px"}}>About Nassau Candy</h3>
              <p style={{color:C.gray,lineHeight:1.7,marginBottom:24}}>75+ years of wholesale excellence. A leading manufacturer and distributor of handmade confections and fine gourmet food across America.</p>
              <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
                <Btn onClick={()=>setAboutOpen(true)} style={{background:C.mint,color:C.white}}>Our Story</Btn>
                <Btn href="https://www.nassaucandy.com/press/" style={{background:"none",color:C.mint,border:`2px solid ${C.mint}`}}>Press</Btn>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer onContact={()=>setContactOpen(true)} onAbout={()=>setAboutOpen(true)}/>

      {/* ── OVERLAYS ───────────────────────────────────────────────────── */}
      {cartOpen && <CartPanel items={cart} onRemove={removeFromCart} onClose={()=>setCartOpen(false)} onCheckout={handleCheckout} onUpdateQty={updateQty}/>}

      {signInOpen && (
        <Modal title="Sign In to Nassau Candy" onClose={()=>setSignInOpen(false)}>
          <p style={{color:C.gray,marginBottom:20,fontSize:14}}>Nassau Candy is a wholesale B2B platform. An approved account is required to view pricing and place orders.</p>
          <div style={{marginBottom:12}}>
            <label style={{display:"block",fontSize:13,fontWeight:600,marginBottom:6,color:C.choc}}>Email</label>
            <input value={signInData.email} onChange={e=>setSignInData(d=>({...d,email:e.target.value}))}
              placeholder="your@company.com"
              style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"2px solid #e5e7eb",fontSize:14,outline:"none"}}
              onFocus={e=>e.target.style.borderColor=C.cherry} onBlur={e=>e.target.style.borderColor="#e5e7eb"}/>
          </div>
          <div style={{marginBottom:20}}>
            <label style={{display:"block",fontSize:13,fontWeight:600,marginBottom:6,color:C.choc}}>Password</label>
            <input type="password" value={signInData.pass} onChange={e=>setSignInData(d=>({...d,pass:e.target.value}))}
              placeholder="••••••••"
              style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"2px solid #e5e7eb",fontSize:14,outline:"none"}}
              onFocus={e=>e.target.style.borderColor=C.cherry} onBlur={e=>e.target.style.borderColor="#e5e7eb"}/>
          </div>
          <Btn onClick={handleSignIn} style={{background:`linear-gradient(135deg,${C.cherry},${C.candy})`,color:C.white,width:"100%",padding:"14px 0",fontSize:15}}>Sign In</Btn>
          <div style={{textAlign:"center",marginTop:16,fontSize:13,color:C.gray}}>
            Don't have an account?{" "}
            <a href="https://www.nassaucandy.com/registration/" target="_blank" rel="noreferrer" style={{color:C.cherry,fontWeight:700}}>Create Account</a>
          </div>
        </Modal>
      )}

      {quickView && (
        <Modal title={quickView.name} onClose={()=>setQuickView(null)}>
          <div style={{display:"flex",gap:24,alignItems:"flex-start",flexWrap:"wrap"}}>
            <div style={{
              width:140,height:140,borderRadius:16,flexShrink:0,
              background:`linear-gradient(135deg,${quickView.color}99,${quickView.color})`,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:72,
            }}>{quickView.emoji}</div>
            <div style={{flex:1,minWidth:180}}>
              <div style={{fontSize:11,color:C.cherry,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>{quickView.cat}</div>
              <div style={{fontSize:22,fontWeight:700,color:C.choc,fontFamily:"Georgia,serif",marginBottom:4}}>{quickView.name}</div>
              <div style={{fontSize:14,color:C.gray,marginBottom:12}}>{quickView.unit}</div>
              {quickView.badge && <span style={{background:C.candy,color:C.white,fontSize:11,padding:"3px 12px",borderRadius:100,fontWeight:700}}>{quickView.badge}</span>}
              <div style={{fontSize:28,fontWeight:800,color:C.cherry,marginTop:16,marginBottom:20}}>${quickView.price}</div>
              <div style={{display:"flex",gap:12}}>
                <Btn onClick={()=>{addToCart(quickView);setQuickView(null);}} style={{background:`linear-gradient(135deg,${C.cherry},${C.candy})`,color:C.white,padding:"13px 24px",fontSize:15}}>
                  Add to Cart
                </Btn>
                <Btn href={`https://www.nassaucandy.com/confections.html`} style={{background:C.lightgray,color:C.choc,padding:"13px 24px",fontSize:15}}>
                  View Full Category
                </Btn>
              </div>
            </div>
          </div>
          <div style={{marginTop:24,padding:16,background:C.cream,borderRadius:12}}>
            <p style={{fontSize:13,color:C.gray,margin:0,lineHeight:1.7}}>
              This product is available for wholesale B2B purchase only. Sign in to view full pricing, bulk discounts, and place an order. Nassau Candy serves retailers, specialty food stores, gift shops, and hospitality businesses nationwide.
            </p>
          </div>
        </Modal>
      )}

      {modal && (
        <Modal title={modal.title} onClose={()=>setModal(null)}>
          {modal.content}
        </Modal>
      )}

      {contactOpen && (
        <Modal title="Contact Nassau Candy" onClose={()=>setContactOpen(false)}>
          <div style={{marginBottom:12}}>
            <label style={{display:"block",fontSize:13,fontWeight:600,marginBottom:6,color:C.choc}}>Your Name</label>
            <input value={contactData.name} onChange={e=>setContactData(d=>({...d,name:e.target.value}))}
              placeholder="John Smith"
              style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"2px solid #e5e7eb",fontSize:14,outline:"none"}}
              onFocus={e=>e.target.style.borderColor=C.cherry} onBlur={e=>e.target.style.borderColor="#e5e7eb"}/>
          </div>
          <div style={{marginBottom:12}}>
            <label style={{display:"block",fontSize:13,fontWeight:600,marginBottom:6,color:C.choc}}>Email</label>
            <input value={contactData.email} onChange={e=>setContactData(d=>({...d,email:e.target.value}))}
              placeholder="your@company.com"
              style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"2px solid #e5e7eb",fontSize:14,outline:"none"}}
              onFocus={e=>e.target.style.borderColor=C.cherry} onBlur={e=>e.target.style.borderColor="#e5e7eb"}/>
          </div>
          <div style={{marginBottom:20}}>
            <label style={{display:"block",fontSize:13,fontWeight:600,marginBottom:6,color:C.choc}}>Message</label>
            <textarea value={contactData.msg} onChange={e=>setContactData(d=>({...d,msg:e.target.value}))}
              placeholder="Tell us about your business and what you're looking for..."
              rows={4}
              style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"2px solid #e5e7eb",fontSize:14,outline:"none",resize:"vertical"}}
              onFocus={e=>e.target.style.borderColor=C.cherry} onBlur={e=>e.target.style.borderColor="#e5e7eb"}/>
          </div>
          <Btn onClick={handleContact} style={{background:`linear-gradient(135deg,${C.cherry},${C.candy})`,color:C.white,width:"100%",padding:"14px 0",fontSize:15}}>
            Send Message
          </Btn>
          <div style={{textAlign:"center",marginTop:12}}>
            <a href="https://www.nassaucandy.com/contact/" target="_blank" rel="noreferrer" style={{fontSize:13,color:C.gray}}>
              Or fill out the full contact form on nassaucandy.com →
            </a>
          </div>
        </Modal>
      )}

      {aboutOpen && (
        <Modal title="About Nassau Candy" onClose={()=>setAboutOpen(false)}>
          <div style={{textAlign:"center",marginBottom:20}}>
            <div style={{fontSize:64}}>🍭</div>
          </div>
          <h3 style={{fontFamily:"Georgia,serif",color:C.choc,margin:"0 0 12px",fontSize:20}}>75+ Years of Wholesale Excellence</h3>
          <p style={{color:C.gray,lineHeight:1.75,marginBottom:16,fontSize:14}}>
            Nassau Candy is a leading wholesale candy manufacturer and fine food distributor based in Long Island, NY. We specialize in handmade confections, gourmet food, bulk nuts, beverages, personal care, and specialty products — all exclusively B2B.
          </p>
          <p style={{color:C.gray,lineHeight:1.75,marginBottom:20,fontSize:14}}>
            We serve specialty food retailers, gift shops, hotels, restaurants, and grocery chains across all 50 states with over 10,000 curated products from the world's finest brands.
          </p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20}}>
            {[
              {label:"Affiliate: NC Custom",u:"http://www.nccustom.com/"},
              {label:"Affiliate: Amusemints",u:"http://amusemints.com/"},
              {label:"Affiliate: ACE USA",u:"https://www.aceusa.net/"},
              {label:"Read Our Blog",u:"https://www.nassaucandy.com/blog"},
              {label:"Press & Media",u:"https://www.nassaucandy.com/press/"},
              {label:"Careers",u:"https://workforcenow.adp.com/mascsr/default/mdf/recruitment/recruitment.html?cid=5e2ffa09-e13f-4495-b27a-51cc23870349"},
            ].map(l=>(
              <Btn key={l.label} href={l.u} style={{background:C.lightgray,color:C.choc,fontSize:13,justifyContent:"flex-start"}}>→ {l.label}</Btn>
            ))}
          </div>
          <Btn href="https://www.nassaucandy.com/about-us/" style={{background:`linear-gradient(135deg,${C.cherry},${C.candy})`,color:C.white,width:"100%",padding:"14px 0",fontSize:15}}>
            Full About Page →
          </Btn>
        </Modal>
      )}

      {toast && <Toast msg={toast} onClose={()=>setToast(null)}/>}
    </div>
  );
}
