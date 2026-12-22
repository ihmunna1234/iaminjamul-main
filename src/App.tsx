import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import { ErrorBoundary } from "./components/ErrorBoundary";
const BlogList = lazy(() => import("./pages/BlogList"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const ServicePage = lazy(() => import("./pages/ServicePage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));

const NotFound = lazy(() => import("./pages/NotFound"));

import { SpeedInsights } from "@vercel/speed-insights/react";

const queryClient = new QueryClient();

// Scroll to the #hash target after route change (e.g. "Start a project" -> /#contact).
// Without this, landing on /#contact from a service page stayed at the top/preloader
// because the contact section is not rendered yet when the browser handles the anchor.
function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    const timer = window.setInterval(() => {
      const el = document.getElementById(id);
      tries += 1;
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        window.clearInterval(timer);
      } else if (tries > 30) {
        window.clearInterval(timer);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [pathname, hash]);
  return null;
}


const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <ErrorBoundary>
      <BrowserRouter>
        <ScrollToHash />
        <Suspense fallback={<div className="min-h-screen bg-background" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/seo-services-saudi-arabia" element={<ServicePage kind="seo" />} />
          <Route path="/web-development-saudi-arabia" element={<ServicePage kind="web" />} />
          <Route path="/ai-expert-saudi-arabia" element={<ServicePage kind="ai" />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/blogs" element={<BlogList />} />
          <Route path="/blog/:id" element={<BlogPost />} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>

      </BrowserRouter>
      </ErrorBoundary>
      <SpeedInsights />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
