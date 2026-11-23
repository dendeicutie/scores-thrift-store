import React, { useState, useMemo, useEffect } from "react";
import { SlidersHorizontal } from "lucide-react";
import { INITIAL_USERS, INITIAL_PRODUCTS } from "./assets/mockCatalog";
import Navbar from "./components/Navbar";
import FilterSidebar from "./components/FilterSidebar";
import ProductCard from "./components/ProductCard";
import ProductDetailModal from "./components/ProductDetailModal";
import SellerStudio from "./components/SellerStudio";
import AdminConsole from "./components/AdminConsole";
import AdminLoginPage from "./components/AdminLoginPage";
import AuthModal from "./components/AuthModal";
import BagDrawer from "./components/BagDrawer";
import MessageModal from "./components/MessageModal";
import AiConciergeWidget from "./components/AiConciergeWidget";
import ContactModal from "./components/ContactModal";
import LegalSeoModal from "./components/LegalSeoModal";
import NotFoundPage from "./components/NotFoundPage";
import Footer from "./components/Footer";

export default function App() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(null);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [currency, setCurrency] = useState("PHP");
  const [adminOnline, setAdminOnline] = useState(false);

  const [activeView, setActiveView] = useState(() => {
    const path = window.location.pathname;
    if (path === "/admin") return "admin";
    if (path === "/seller") return "seller";
    return "store";
  });
  const [selectedMode, setSelectedMode] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(true);

  const [authOpen, setAuthOpen] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [bag, setBag] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);
  const [messagingProduct, setMessagingProduct] = useState(null);
  const [legalTab, setLegalTab] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [tickets, setTickets] = useState([]);

  const navigateTo = (view, path = "/") => {
    setActiveView(view);
    window.history.pushState({}, "", path);
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === "/admin") setActiveView("admin");
      else if (path === "/seller") setActiveView("seller");
      else setActiveView("store");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthOpen(false);
    setBagOpen(false);
    setActiveProduct(null);
    setMessagingProduct(null);
    setLegalTab(null);
    setContactOpen(false);
    setWishlist([]);
    setBag([]);
    navigateTo("store", "/");
  };

  const formatPrice = (phpAmount) => {
    if (currency === "PHP") return `₱${Number(phpAmount).toLocaleString()}`;
    return `$${(Number(phpAmount) / 56).toFixed(2)}`;
  };

  const visibleProducts = useMemo(() => {
    return products
      .filter((p) => p.approvalStatus === "approved")
      .filter((p) => (selectedMode === "all" ? true : p.mode === selectedMode))
      .filter((p) => (selectedCategory === "All" ? true : p.category === selectedCategory))
      .filter((p) => (selectedSize === "All" ? true : p.size === selectedSize))
      .filter((p) =>
        searchQuery
          ? p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category.toLowerCase().includes(searchQuery.toLowerCase())
          : true
      )
      .sort((a, b) => {
        const priceA = a.mode === "bidding" ? a.currentBidPhp : a.pricePhp;
        const priceB = b.mode === "bidding" ? b.currentBidPhp : b.pricePhp;
        if (sortBy === "price-asc") return priceA - priceB;
        if (sortBy === "price-desc") return priceB - priceA;
        return 0;
      });
  }, [products, selectedMode, selectedCategory, selectedSize, searchQuery, sortBy]);

  const pendingCount =
    users.filter((u) => u.role === "seller" && u.sellerStatus === "pending").length +
    products.filter((p) => p.approvalStatus === "pending").length;

  const handlePlaceBid = (productId, newBidPhp) => {
    if (!currentUser) {
      setActiveProduct(null);
      setAuthOpen(true);
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, currentBidPhp: newBidPhp } : p))
    );
    setActiveProduct((prev) =>
      prev && prev.id === productId ? { ...prev, currentBidPhp: newBidPhp } : prev
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <Navbar
        currentUser={currentUser}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
        currency={currency}
        onToggleCurrency={() => setCurrency((c) => (c === "PHP" ? "USD" : "PHP"))}
        adminOnline={adminOnline}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeMode={selectedMode}
        onSelectMode={setSelectedMode}
        activeView={activeView}
        onNavigate={(view) => navigateTo(view, view === "store" ? "/" : `/${view}`)}
        wishlistCount={wishlist.length}
        bagCount={bag.length}
        onOpenBag={() => setBagOpen(true)}
        pendingCount={pendingCount}
      />

      <main className="flex-1">
        {activeView === "store" && (
          <div className="max-w-[1440px] mx-auto px-4 md:px-10 py-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
              <h1 className="font-display text-xl md:text-2xl font-bold tracking-tight">
                {selectedCategory === "All" ? "Scores Thrift Catalog" : selectedCategory} ({visibleProducts.length})
              </h1>

              <div className="flex items-center gap-5 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setShowFilters((s) => !s)}
                  className="inline-flex items-center gap-2 hover:text-neutral-600 cursor-pointer"
                >
                  <span>{showFilters ? "Hide Filters" : "Show Filters"}</span>
                  <SlidersHorizontal className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1.5">
                  <label htmlFor="sortSelect" className="text-neutral-600">Sort By:</label>
                  <select
                    id="sortSelect"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="font-semibold bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: Low-High</option>
                    <option value="price-desc">Price: High-Low</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
              {showFilters && (
                <FilterSidebar
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  selectedMode={selectedMode}
                  onSelectMode={setSelectedMode}
                  selectedSize={selectedSize}
                  onSelectSize={setSelectedSize}
                />
              )}

              <section className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    formatPrice={formatPrice}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={(id) =>
                      setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
                    }
                    onSelectProduct={setActiveProduct}
                    onMessageSeller={(item) => {
                      if (!currentUser) {
                        setAuthOpen(true);
                        return;
                      }
                      setMessagingProduct(item);
                    }}
                  />
                ))}
              </section>
            </div>
          </div>
        )}

        {activeView === "seller" && (
          <SellerStudio
            currentUser={currentUser || { role: "guest", sellerStatus: "none" }}
            products={products}
            onCreateProduct={(item) => setProducts((prev) => [item, ...prev])}
          />
        )}

        {activeView === "admin" &&
          (currentUser?.role === "admin" ? (
            <AdminConsole
              currentUser={currentUser}
              users={users}
              products={products}
              tickets={tickets}
              adminOnline={adminOnline}
              onToggleAdminOnline={() => setAdminOnline((o) => !o)}
              onApproveSeller={(userId, status) =>
                setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, sellerStatus: status } : u)))
              }
              onModerateProduct={(prodId, status) =>
                setProducts((prev) => prev.map((p) => (p.id === prodId ? { ...p, approvalStatus: status } : p)))
              }
            />
          ) : (
            <AdminLoginPage
              users={users}
              onAdminAuthenticated={(adminUser) => setCurrentUser(adminUser)}
              onReturnStore={() => navigateTo("store", "/")}
            />
          ))}

        {activeView === "404" && <NotFoundPage onGoHome={() => navigateTo("store", "/")} />}
      </main>

      <Footer
        onOpenLegal={setLegalTab}
        onOpenContact={() => setContactOpen(true)}
        onTrigger404={() => navigateTo("404", "/404")}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        users={users}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          if (user.role === "seller") navigateTo("seller", "/seller");
        }}
        onRegisterUser={(newUser) => {
          setUsers((prev) => [...prev, newUser]);
          setCurrentUser(newUser);
          if (newUser.role === "seller") navigateTo("seller", "/seller");
        }}
      />

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        formatPrice={formatPrice}
        onAddToBag={(item) => {
          if (!currentUser) {
            setAuthOpen(true);
            return;
          }
          setBag((prev) => [...prev, item]);
        }}
        onPlaceBid={handlePlaceBid}
        onMessageSeller={(item) => {
          if (!currentUser) {
            setAuthOpen(true);
            return;
          }
          setMessagingProduct(item);
        }}
      />

      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        bag={bag}
        onRemoveItem={(idx) => setBag((prev) => prev.filter((_, i) => i !== idx))}
        onClearBag={() => setBag([])}
        formatPrice={formatPrice}
      />

      <MessageModal
        product={messagingProduct}
        currentUser={currentUser || { name: "Guest" }}
        onClose={() => setMessagingProduct(null)}
      />

      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        onSubmitTicket={(ticket) => setTickets((prev) => [ticket, ...prev])}
      />

      <LegalSeoModal tab={legalTab} onClose={() => setLegalTab(null)} />

      <AiConciergeWidget
        adminOnline={adminOnline}
        currentUser={currentUser || { role: "guest", name: "Visitor" }}
        onEscalateTicket={(ticket) => setTickets((prev) => [ticket, ...prev])}
      />
    </div>
  );
}