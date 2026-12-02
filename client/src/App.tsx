import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Books from "./pages/Books";
import Music from "./pages/Music";
import Portfolio from "./pages/Portfolio";
import SolarTrek from "./pages/SolarTrek";
import Blog, { BlogDetail } from "./pages/Blog";
import Contact from "./pages/Contact";
import Members from "./pages/Members";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Speaking from "./pages/Speaking";
import AdminSubscribers from "./pages/AdminSubscribers";
import AdminBlog from "./pages/AdminBlog";
import AdminBlogEditor from "./pages/AdminBlogEditor";
import AdminContact from "./pages/AdminContact";
import AdminFilmInquiries from "./pages/AdminFilmInquiries";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Film from "./pages/Film";
import FilmInquiry from "./pages/FilmInquiry";
import ContactTrackerPage from "./pages/admin/ContactTracker";
import MediaKitPage from "./pages/MediaKit";
import AdminMediaKit from "./pages/admin/MediaKit";
import FormsGuide from "./pages/admin/FormsGuide";
import MusicStore from "./pages/MusicStore";
import RadioPage from "./pages/Radio";
import Shop from "./pages/Shop";
import NewsletterPopup from "./components/NewsletterPopup";
import OrderSuccess from "./pages/OrderSuccess";
import BusinessProposals from "./pages/BusinessProposals";
import NavSettingsPage from "./pages/admin/NavSettings";
import PrivateContacts from "./pages/admin/PrivateContacts";
import MusicStoreAdmin from "./pages/admin/MusicStoreAdmin";
import PodcastAdmin from "./pages/admin/PodcastAdmin";

function Router() {
  const [location] = useLocation();
  const hideNewsletter = location === "/media-kit";
  return (
    <>
      <Navbar />
      <Switch>
        <Route path="/"          component={Home} />
        <Route path="/books"     component={Books} />
        <Route path="/music"     component={Music} />
        <Route path="/portfolio" component={Portfolio} />
        <Route path="/solartrek" component={SolarTrek} />
        <Route path="/blog/:id"  component={BlogDetail} />
        <Route path="/blog"      component={Blog} />
        <Route path="/contact"   component={Contact} />
        <Route path="/members"   component={Members} />
        <Route path="/privacy"   component={Privacy} />
        <Route path="/terms"     component={Terms} />
        <Route path="/speaking"  component={Speaking} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/contact" component={AdminContact} />
        <Route path="/admin/film-inquiries" component={AdminFilmInquiries} />
        <Route path="/admin/subscribers" component={AdminSubscribers} />
        <Route path="/admin/blog/new" component={() => <AdminBlogEditor />} />
        <Route path="/admin/blog/edit/:id" component={({ params }: { params: { id: string } }) => <AdminBlogEditor postId={Number(params.id)} />} />
        <Route path="/admin/blog" component={AdminBlog} />
        <Route path="/music-store"  component={MusicStore} />
        <Route path="/radio"        component={RadioPage} />
        <Route path="/podcast"      component={RadioPage} />
        <Route path="/shop"         component={Shop} />
        <Route path="/film"         component={Film} />
        <Route path="/film-inquiry" component={FilmInquiry} />
        <Route path="/admin/contact-tracker" component={ContactTrackerPage} />
        <Route path="/media-kit" component={MediaKitPage} />
        <Route path="/admin/media-kit" component={AdminMediaKit} />
        <Route path="/admin/forms-guide" component={FormsGuide} />
        <Route path="/order-success"    component={OrderSuccess} />
        <Route path="/proposals/pzpks2zcujnkljytrf9zl4hm" component={BusinessProposals} />
        <Route path="/admin/nav-settings" component={NavSettingsPage} />
        <Route path="/admin/private-contacts" component={PrivateContacts} />
        <Route path="/admin/music-store" component={MusicStoreAdmin} />
        <Route path="/admin/podcast" component={PodcastAdmin} />
        <Route path="/404"       component={NotFound} />
        <Route                   component={NotFound} />
      </Switch>
      <Footer hideNewsletter={hideNewsletter} />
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
