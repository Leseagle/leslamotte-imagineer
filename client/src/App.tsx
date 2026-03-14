import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import NewsletterPopup from "./components/NewsletterPopup";

// ── Eagerly loaded (always needed on first paint) ──────────────────────────
import Home from "./pages/Home";
import NotFound from "@/pages/NotFound";

// ── Lazily loaded pages (split into separate chunks) ──────────────────────
const Books            = lazy(() => import("./pages/Books"));
const Music            = lazy(() => import("./pages/Music"));
const Portfolio        = lazy(() => import("./pages/Portfolio"));
const SolarTrek        = lazy(() => import("./pages/SolarTrek"));
const Blog             = lazy(() => import("./pages/Blog").then(m => ({ default: m.default })));
const BlogDetail       = lazy(() => import("./pages/Blog").then(m => ({ default: m.BlogDetail })));
const Contact          = lazy(() => import("./pages/Contact"));
const Members          = lazy(() => import("./pages/Members"));
const Privacy          = lazy(() => import("./pages/Privacy"));
const Terms            = lazy(() => import("./pages/Terms"));
const Speaking         = lazy(() => import("./pages/Speaking"));
const MusicStore       = lazy(() => import("./pages/MusicStore"));
const RadioPage        = lazy(() => import("./pages/Radio"));
const Shop             = lazy(() => import("./pages/Shop"));
const Film             = lazy(() => import("./pages/Film"));
const FilmInquiry      = lazy(() => import("./pages/FilmInquiry"));
const OrderSuccess     = lazy(() => import("./pages/OrderSuccess"));
const Orders           = lazy(() => import("./pages/Orders"));

// ── Admin pages (heavy — TipTap editor, tables — lazy loaded separately) ──
const AdminSubscribers    = lazy(() => import("./pages/AdminSubscribers"));
const AdminContact        = lazy(() => import("./pages/AdminContact"));
const AdminBlog           = lazy(() => import("./pages/AdminBlog"));
const AdminBlogEditor     = lazy(() => import("./pages/AdminBlogEditor"));
const AdminFilmInquiries  = lazy(() => import("./pages/AdminFilmInquiries"));

// ── Minimal page-level loading skeleton ───────────────────────────────────
function PageLoader() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "var(--color-background)" }}
    >
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: "var(--color-gold) transparent var(--color-gold) var(--color-gold)" }}
        />
        <span
          className="font-display text-sm tracking-widest uppercase"
          style={{ color: "var(--color-muted-foreground)" }}
        >
          Loading…
        </span>
      </div>
    </div>
  );
}

function Router() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<PageLoader />}>
        <Switch>
          <Route path="/"                    component={Home} />
          <Route path="/books"               component={Books} />
          <Route path="/music"               component={Music} />
          <Route path="/portfolio"           component={Portfolio} />
          <Route path="/solartrek"           component={SolarTrek} />
          <Route path="/blog/:id"            component={BlogDetail} />
          <Route path="/blog"                component={Blog} />
          <Route path="/contact"             component={Contact} />
          <Route path="/members"             component={Members} />
          <Route path="/privacy"             component={Privacy} />
          <Route path="/terms"               component={Terms} />
          <Route path="/speaking"            component={Speaking} />
          <Route path="/admin/subscribers"   component={AdminSubscribers} />
          <Route path="/admin/contact"       component={AdminContact} />
          <Route path="/admin/blog/new"      component={() => <AdminBlogEditor />} />
          <Route
            path="/admin/blog/edit/:id"
            component={({ params }: { params: { id: string } }) => (
              <AdminBlogEditor postId={Number(params.id)} />
            )}
          />
          <Route path="/admin/blog"          component={AdminBlog} />
          <Route path="/music-store"         component={MusicStore} />
          <Route path="/radio"               component={RadioPage} />
          <Route path="/shop"                component={Shop} />
          <Route path="/film"                component={Film} />
          <Route path="/film-inquiry"        component={FilmInquiry} />
          <Route path="/admin/film-inquiries" component={AdminFilmInquiries} />
          <Route path="/order-success"       component={OrderSuccess} />
          <Route path="/orders"              component={Orders} />
          <Route path="/404"                 component={NotFound} />
          <Route                             component={NotFound} />
        </Switch>
      </Suspense>
      <Footer />
      <NewsletterPopup />
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
