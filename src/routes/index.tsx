import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { readOwnAdminRole } from "@/data/admin";
import { approvedProfessionalsQueryOptions } from "@/data/professionals";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/glowmo/auth-context";
import { AuthForm } from "@/components/glowmo/auth-form";
import { AccountProfile } from "@/components/glowmo/account-profile";
import { BusinessApplication } from "@/components/glowmo/business-application";
import type { BusinessType } from "@/data/applications";
import {
  consumeApplicationReturn,
  rememberApplicationReturn,
  clearApplicationReturn,
} from "@/data/application-return";
import { ThemeToggle, useTheme } from "@/components/glowmo/theme";
import {
  Sparkles,
  Search,
  Heart,
  ShoppingBag,
  Menu,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  Check,
  SlidersHorizontal,
  LayoutGrid,
  WandSparkles,
  Instagram,
  Mail,
  Phone,
  Globe,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { ProductCard, ProCard } from "@/components/glowmo/catalog-cards";
import {
  categories,
  cities,
  products,
  pros,
  heroImage,
  filterProducts,
  filterPros,
  usd,
  type CategoryFilter,
  type Pro,
} from "@/data/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Glowmo — Shop beauty kits & find your local pro" },
      {
        name: "description",
        content:
          "Your next glow-up starts here. Shop lashes, hair, nails, polish and spa essentials, or discover beauty professionals near you on Glowmo.",
      },
      { property: "og:title", content: "Glowmo — Your next glow-up starts here" },
      {
        property: "og:description",
        content:
          "Your monthly beauty ritual, all in one place. Discover at-home beauty kits and local salons and freelancers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: heroImage },
      { name: "twitter:image", content: heroImage },
    ],
  }),
  component: Home,
});

type Modal = "login" | "account" | "cart" | "saved" | "seller" | "menu" | "info" | null;
function Home() {
  const { user, loading } = useAuth();
  const { queryClient } = Route.useRouteContext();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [signingOut, setSigningOut] = useState(false);
  const [mode, setMode] = useState<"diy" | "pro">("diy");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState<string>(cities[0]);
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("all");
  const [saved, setSaved] = useState<string[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [modal, setModal] = useState<Modal>(null);
  const [profile, setProfile] = useState<Pro | null>(null);
  const [sellerType, setSellerType] = useState<BusinessType>("brand");
  const [info, setInfo] = useState("About Glowmo");
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [showAllPros, setShowAllPros] = useState(false);
  useEffect(() => {
    if (!user) return;
    const applicationType = consumeApplicationReturn();
    if (applicationType) {
      setSellerType(applicationType);
      setModal("seller");
    } else if (modal === "login") setModal(null);
  }, [user, modal]);
  async function signOut() {
    setSigningOut(true);
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setCart({});
      setSaved([]);
      setModal(null);
      await navigate({ to: "/auth", replace: true });
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Unable to sign out.");
    } finally {
      setSigningOut(false);
    }
  }
  const adminRole = useQuery({
    queryKey: ["admin-role", user?.id],
    enabled: Boolean(user),
    queryFn: () => (user ? readOwnAdminRole(user.id) : Promise.resolve(false)),
  });
  const approvedPros = useQuery(approvedProfessionalsQueryOptions);
  const directoryPros = [...(approvedPros.data ?? []), ...pros];
  const directoryCities = [...new Set([...cities, ...directoryPros.map((pro) => pro.city)])];
  const maxPrice = price === "all" ? Infinity : Number(price);
  const filteredProducts = filterProducts(category, query, maxPrice);
  const filteredPros = filterPros(
    category,
    query,
    location || (showAllPros ? "" : city),
    maxPrice,
    directoryPros,
  );
  const visibleProducts = filteredProducts.slice(0, showAllProducts ? 24 : 8);
  const visiblePros = filteredPros.slice(0, showAllPros ? undefined : 6);
  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const cartProducts = products.filter((product) => (cart[product.id] ?? 0) > 0);
  const cartTotal = cartProducts.reduce(
    (sum, product) => sum + product.price * (cart[product.id] ?? 0),
    0,
  );
  const addToCart = (id: string) => {
    setCart((previous) => ({ ...previous, [id]: (previous[id] ?? 0) + 1 }));
    toast.success("Added to cart");
  };
  const toggleSaved = (id: string) =>
    setSaved((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const chooseCategory = (value: CategoryFilter) => {
    setCategory(value);
    scrollTo(mode === "diy" ? "products" : "pros");
  };
  const applySeller = (type: BusinessType) => {
    setSellerType(type);
    setModal("seller");
  };
  const showInfo = (title: string) => {
    setInfo(title);
    setModal("info");
  };
  const changeQuantity = (id: string, amount: number) =>
    setCart((previous) => ({ ...previous, [id]: Math.max(0, (previous[id] ?? 0) + amount) }));

  return (
    <>
      <header className="site-header">
        <div className="page-width header-inner">
          <a href="#" className="wordmark" aria-label="Glowmo home">
            Glowmo
            <Sparkles className="size-6" strokeWidth={1.7} />
          </a>
          <label className="search-field header-search">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              aria-label="Search products and professionals"
              placeholder="Search lashes, nails, salons..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") scrollTo(mode === "diy" ? "products" : "pros");
              }}
            />
          </label>
          <nav className="ml-auto flex items-center gap-1 md:gap-2" aria-label="Main navigation">
            <Button
              variant="link"
              className="hidden px-2 text-xs lg:inline-flex"
              onClick={() => applySeller("brand")}
            >
              Sell on Glowmo
            </Button>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Saved items, ${saved.length}`}
              title="Saved items"
              onClick={() => setModal("saved")}
            >
              <Heart />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={`Cart, ${cartCount} items`}
              title="Shopping cart"
              onClick={() => setModal("cart")}
            >
              <ShoppingBag />
              <span className="cart-badge">{cartCount}</span>
            </Button>
            <Button
              className="ml-2 hidden min-w-20 md:inline-flex"
              size="sm"
              disabled={loading}
              onClick={() => setModal(user ? "account" : "login")}
            >
              {loading ? "…" : user ? "Account" : "Sign in"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              title="Open menu"
              aria-label="Open menu"
              onClick={() => setModal("menu")}
            >
              <Menu />
            </Button>
          </nav>
        </div>
      </header>
      <main>
        <section className="hero">
          <img
            className="hero-photo"
            src={heroImage}
            alt="Pink beauty essentials, nail polish and lashes on a pink and orchid studio backdrop"
            fetchPriority="high"
          />
          <div className="page-width hero-content">
            <div className="hero-eyebrow">
              <Sparkles className="size-3" />
              Your beauty. Your way.
            </div>
            <h1>
              Your next glow-up
              <br />
              starts here.
            </h1>
            <p className="hero-subtitle">
              Shop at-home beauty kits or book time with a pro near you.
            </p>
            <div className="hero-controls">
              <div className="mode-switch" role="group" aria-label="Shopping mode">
                <Button
                  variant={mode === "diy" ? "modeActive" : "mode"}
                  size="sm"
                  aria-pressed={mode === "diy"}
                  onClick={() => setMode("diy")}
                >
                  <ShoppingBag />
                  Shop DIY
                </Button>
                <Button
                  variant={mode === "pro" ? "modeActive" : "mode"}
                  size="sm"
                  aria-pressed={mode === "pro"}
                  onClick={() => setMode("pro")}
                >
                  <MapPin />
                  Find a Pro
                </Button>
              </div>
              <form
                className="hero-search"
                onSubmit={(event) => {
                  event.preventDefault();
                  scrollTo(mode === "diy" ? "products" : "pros");
                }}
              >
                <label className="search-field">
                  <Search className="size-4 shrink-0 text-muted-foreground" />
                  <input
                    aria-label="Explore beauty products or services"
                    placeholder={
                      mode === "diy"
                        ? "What’s your next beauty ritual?"
                        : "Search salons, pros or services..."
                    }
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </label>
                {mode === "pro" && (
                  <input
                    className="hero-city"
                    aria-label="City or ZIP"
                    placeholder="City or ZIP"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  />
                )}
                <Button type="submit" size="sm">
                  Explore
                  <ArrowRight />
                </Button>
              </form>
            </div>
            <div className="hero-note">
              <span className="flex items-center gap-1">
                <Check className="size-3" />
                Beauty for every budget
              </span>
              <span className="flex items-center gap-1">
                <Check className="size-3" />
                Your monthly glow, sorted
              </span>
            </div>
          </div>
        </section>
        <section className="page-width section" aria-labelledby="category-heading">
          <div className="section-heading">
            <div>
              <h2 id="category-heading">A little upkeep. A lot of glow.</h2>
              <p className="section-subtitle">
                Find your favorites, from lashes to a little me-time.
              </p>
            </div>
            <Sparkles className="hidden size-6 text-primary sm:block" />
          </div>
          <div className="category-grid">
            {categories.map((item) => (
              <Button
                key={item.name}
                variant="category"
                className={`category-card ${category === item.name ? "category-active" : ""}`}
                aria-label={`Browse ${item.name}`}
                aria-pressed={category === item.name}
                onClick={() => chooseCategory(item.name)}
              >
                <img src={item.image} alt={`${item.name} beauty essentials`} />
                <div className="category-label">
                  <strong>{item.name}</strong>
                  <span>{products.filter((p) => p.category === item.name).length} products</span>
                </div>
              </Button>
            ))}
          </div>
        </section>
        <section id="products" className="page-width section" aria-labelledby="products-heading">
          <div className="section-heading">
            <div>
              <h2 id="products-heading">Trending DIY products</h2>
              <p className="section-subtitle">
                Your at-home glow-up essentials. No appointment needed.
              </p>
            </div>
            <Button
              variant="link"
              size="sm"
              className="px-0"
              onClick={() => setShowAllProducts((value) => !value)}
            >
              {showAllProducts ? "Show less" : "Shop all"}
              <ArrowRight />
            </Button>
          </div>
          <div className="catalog-tools">
            <div className="category-tabs" role="group" aria-label="Product categories">
              {(["All", ...categories.map((c) => c.name)] as CategoryFilter[]).map((item) => (
                <Button
                  key={item}
                  size="sm"
                  variant={category === item ? "tabActive" : "tab"}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <SlidersHorizontal className="size-3" />
              <select
                className="price-select"
                aria-label="Price range"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              >
                <option value="all">All prices</option>
                <option value="20">$20 & under</option>
                <option value="35">$35 & under</option>
                <option value="50">$50 & under</option>
                <option value="100">$100 & under</option>
                <option value="180">$180 & under</option>
              </select>
            </label>
          </div>
          {visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  saved={saved.includes(product.id)}
                  onSave={() => toggleSaved(product.id)}
                  onAdd={() => addToCart(product.id)}
                />
              ))}
            </div>
          ) : (
            <p className="empty-state">Nothing here yet, check back soon!</p>
          )}
        </section>
        <section id="pros" className="page-width section" aria-labelledby="pros-heading">
          <div className="section-heading">
            <div>
              <h2 id="pros-heading">Top pros near you</h2>
              <p className="section-subtitle">Good hands. Great results. Meet your new go-to.</p>
            </div>
            <label className="flex items-center gap-1">
              <MapPin className="hidden size-4 text-primary sm:block" />
              <select
                className="city-select"
                aria-label="Choose city"
                value={showAllPros ? "all" : city}
                onChange={(event) => {
                  if (event.target.value === "all") setShowAllPros(true);
                  else {
                    setCity(event.target.value);
                    setLocation("");
                    setShowAllPros(false);
                  }
                }}
              >
                <option value="all">All cities</option>
                {directoryCities.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          {approvedPros.isError && (
            <p role="alert" className="mb-4 text-sm text-destructive">
              Approved professionals could not be loaded.{" "}
              <Button variant="link" size="sm" onClick={() => approvedPros.refetch()}>
                Try again
              </Button>
            </p>
          )}
          {visiblePros.length ? (
            <div className="pro-grid">
              {visiblePros.map((pro) => (
                <ProCard key={pro.id} pro={pro} onView={() => setProfile(pro)} />
              ))}
            </div>
          ) : (
            <p className="empty-state">Nothing here yet, check back soon!</p>
          )}
          <div className="mt-6 text-center">
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                setShowAllPros((value) => !value);
                setLocation("");
              }}
            >
              {showAllPros ? "Show local pros" : "Explore all pros"}
              <ArrowRight />
            </Button>
          </div>
        </section>
        <section className="how-section">
          <div className="page-width">
            <h2 className="text-2xl font-semibold">How Glowmo works</h2>
            <p className="section-subtitle">Your beauty routine, a little more you.</p>
            <div className="steps">
              <div>
                <div className="step-icon">
                  <LayoutGrid />
                </div>
                <h3>1. Pick your category</h3>
                <p>Lashes, hair, nails, polish, or a spa moment.</p>
              </div>
              <div>
                <div className="step-icon bg-soft-orchid text-secondary">
                  <ShoppingBag />
                </div>
                <h3>2. Shop a kit or find a pro</h3>
                <p>Make it a DIY day or leave it to the experts.</p>
              </div>
              <div>
                <div className="step-icon">
                  <WandSparkles />
                </div>
                <h3>3. Glow</h3>
                <p>A fresh look. A little confidence. All you.</p>
              </div>
            </div>
          </div>
        </section>
        <section className="seller-band">
          <div className="page-width seller-inner">
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs sm:justify-start">
                <Sparkles className="size-4" />
                GROW WITH GLOWMO
              </p>
              <h2>Sell to people who glow every month.</h2>
              <p className="mt-3 text-xs opacity-90">
                Your products. Your talent. A whole new community.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="hero" size="sm" onClick={() => applySeller("brand")}>
                Apply as a brand
                <ArrowUpRight />
              </Button>
              <Button variant="seller" size="sm" onClick={() => applySeller("salon")}>
                Apply as a salon
                <ArrowUpRight />
              </Button>
              <Button variant="seller" size="sm" onClick={() => applySeller("freelancer")}>
                Apply as a freelancer
                <ArrowUpRight />
              </Button>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="page-width">
          <div className="footer-top">
            <a className="wordmark" href="#">
              Glowmo
              <Sparkles className="size-5" />
            </a>
            <nav className="flex flex-wrap justify-center gap-2" aria-label="Footer">
              {["About", "Help", "Terms", "Privacy"].map((item) => (
                <Button key={item} variant="ghost" size="sm" onClick={() => showInfo(item)}>
                  {item}
                </Button>
              ))}
              <Button variant="link" size="sm" onClick={() => applySeller("brand")}>
                Sell on Glowmo
              </Button>
            </nav>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                title="Glowmo on Instagram"
                aria-label="Instagram"
                onClick={() => showInfo("Instagram")}
              >
                <Instagram />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Contact Glowmo"
                aria-label="Email Glowmo"
                onClick={() => showInfo("Contact Glowmo")}
              >
                <Mail />
              </Button>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Glowmo. All rights reserved.</span>
            <span className="flex items-center gap-1">
              A little beauty. A lot of you.
              <Heart className="size-3 text-primary" />
            </span>
          </div>
        </div>
      </footer>
      <Toaster position="bottom-right" richColors theme={theme} />

      <Dialog
        open={modal !== null}
        onOpenChange={(open) => {
          if (!open) {
            clearApplicationReturn();
            setModal(null);
          }
        }}
      >
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {modal === "login"
                ? "Your glow belongs here"
                : modal === "account"
                  ? "Your Glowmo account"
                  : modal === "cart"
                    ? `Your bag (${cartCount})`
                    : modal === "saved"
                      ? "Your saved favorites"
                      : modal === "seller"
                        ? "Your business application"
                        : modal === "menu"
                          ? "Welcome to Glowmo"
                          : info}
            </DialogTitle>
            <DialogDescription>
              {modal === "login"
                ? "A little beauty. A lot of you."
                : modal === "account"
                  ? "Welcome back to your monthly glow."
                  : modal === "cart"
                    ? "Your beauty essentials, all in one place."
                    : modal === "saved"
                      ? "The little things you have your eye on."
                      : modal === "seller"
                        ? "Join a community that makes everyday beauty feel special."
                        : modal === "menu"
                          ? "Your beauty. Your way."
                          : "More from Glowmo, coming soon."}
            </DialogDescription>
          </DialogHeader>
          {modal === "login" && <AuthForm />}
          {modal === "account" && (
            <div className="space-y-5">
              <p className="break-all text-sm">{user?.email}</p>
              <AccountProfile />
              {adminRole.data && (
                <Button asChild variant="outline">
                  <Link to="/admin">Review seller applications</Link>
                </Button>
              )}
              <Button variant="outline" disabled={signingOut} onClick={signOut}>
                {signingOut ? "Signing out…" : "Sign out"}
              </Button>
            </div>
          )}
          {modal === "cart" && (
            <>
              {cartProducts.length ? (
                <>
                  <div className="divide-y divide-border">
                    {cartProducts.map((product) => (
                      <div key={product.id} className="flex items-center gap-3 py-4">
                        <img
                          className="size-16 rounded-xl object-cover"
                          src={product.image}
                          alt={product.name}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{product.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {usd(product.price)} each
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Decrease ${product.name} quantity`}
                              onClick={() => changeQuantity(product.id, -1)}
                            >
                              <Minus />
                            </Button>
                            <span className="text-sm">{cart[product.id]}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Increase ${product.name} quantity`}
                              onClick={() => changeQuantity(product.id, 1)}
                            >
                              <Plus />
                            </Button>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => setCart((previous) => ({ ...previous, [product.id]: 0 }))}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between border-t border-border pt-4 font-semibold">
                    <span>Subtotal</span>
                    <span>{usd(cartTotal)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Checkout isn’t available in this preview. No payment will be taken.
                  </p>
                  <Button onClick={() => setModal(null)}>
                    Continue shopping
                    <ArrowRight />
                  </Button>
                </>
              ) : (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  Your bag is ready for a little glow.
                </p>
              )}
            </>
          )}
          {modal === "saved" && (
            <>
              {saved.length ? (
                products
                  .filter((product) => saved.includes(product.id))
                  .map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 border-b border-border py-3"
                    >
                      <img
                        className="size-16 rounded-xl object-cover"
                        src={product.image}
                        alt={product.name}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{usd(product.price)}</p>
                      </div>
                      <Button
                        variant="cart"
                        size="icon"
                        title="Add to cart"
                        aria-label={`Add saved ${product.name} to cart`}
                        onClick={() => addToCart(product.id)}
                      >
                        <Plus />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Unsave ${product.name}`}
                        onClick={() => toggleSaved(product.id)}
                      >
                        <Heart className="saved-heart" />
                      </Button>
                    </div>
                  ))
              ) : (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  Your next favorite is waiting. Save a little inspiration.
                </p>
              )}
            </>
          )}
          {modal === "seller" && (
            <BusinessApplication
              initialType={sellerType}
              onSignIn={() => {
                rememberApplicationReturn(sellerType);
                setModal("login");
              }}
            />
          )}
          {modal === "menu" && (
            <div className="flex flex-col gap-2 py-3">
              <Button
                variant="outline"
                disabled={loading}
                onClick={() => setModal(user ? "account" : "login")}
              >
                {loading ? "Loading…" : user ? "Account" : "Sign in"}
              </Button>
              <Button onClick={() => applySeller("brand")}>
                Sell on Glowmo
                <ArrowUpRight />
              </Button>
            </div>
          )}
          {modal === "info" && (
            <p className="py-6 text-sm leading-7 text-muted-foreground">
              {info === "About"
                ? "Glowmo brings together at-home beauty essentials and local beauty professionals for your monthly upkeep. Lashes, hair, nails, polish, and spa—your beauty, your way."
                : "This page isn’t available in the home-page preview yet. Purchases and bookings are not available."}
            </p>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={profile !== null}
        onOpenChange={(open) => {
          if (!open) setProfile(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-2xl">
          {profile && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl">{profile.name}</DialogTitle>
                <DialogDescription>
                  {profile.type} · {profile.city} {profile.zip}
                </DialogDescription>
              </DialogHeader>
              {profile.isDemo !== false && <span className="demo-badge w-fit">Demo</span>}
              {profile.image ? (
                <img
                  className="h-48 w-full rounded-xl object-cover"
                  src={profile.image}
                  alt={profile.name}
                />
              ) : (
                <div className="pro-identity rounded-xl">
                  <Sparkles />
                  <span>{profile.name}</span>
                </div>
              )}
              <p className="text-sm leading-6 text-muted-foreground">{profile.bio}</p>
              <h3 className="text-sm font-semibold">Services & starting prices</h3>
              <div className="divide-y divide-border">
                {profile.services.map((service) => (
                  <div key={service.name} className="flex justify-between gap-2 py-3 text-sm">
                    <span>{service.name}</span>
                    <strong>{usd(service.price)}</strong>
                  </div>
                ))}
              </div>
              {profile.contact ? (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      label: "Call",
                      icon: Phone,
                      href: profile.contact.phone ? `tel:${profile.contact.phone}` : "",
                    },
                    { label: "Email", icon: Mail, href: `mailto:${profile.contact.email}` },
                    {
                      label: "Instagram",
                      icon: Instagram,
                      href: profile.contact.instagram
                        ? `https://www.instagram.com/${profile.contact.instagram.replace(/^@/, "")}/`
                        : "",
                    },
                    { label: "Website", icon: Globe, href: profile.contact.website },
                  ]
                    .filter((contact) => contact.href)
                    .map((contact) => (
                      <Button key={contact.label} variant="outline" asChild>
                        <a
                          href={contact.href}
                          target={contact.href.startsWith("http") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                        >
                          <contact.icon />
                          {contact.label}
                        </a>
                      </Button>
                    ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Demo profile. Contact information is not available.
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Arrange appointments directly with your pro.
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
