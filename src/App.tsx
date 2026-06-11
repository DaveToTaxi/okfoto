import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Home from "@/pages/Home";
import Editor from "@/pages/Editor";
import Upgrade from "@/pages/Upgrade";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Cookies from "@/pages/Cookies";
import NotFound from "@/pages/NotFound";
import Admin from "@/pages/Admin";
import { PhotosProvider } from "@/context/PhotosContext";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <PhotosProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-background">
          <ScrollToTop />
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/editor/:id" element={<Editor />} />
              <Route path="/upgrade" element={<Upgrade />} />
              <Route path="/privacidad" element={<Privacy />} />
              <Route path="/terminos" element={<Terms />} />
              <Route path="/cookies" element={<Cookies />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "hsl(222,40%,12%)",
              border: "1px solid hsl(222,35%,20%)",
              color: "hsl(210,40%,96%)",
            },
          }}
        />
      </BrowserRouter>
    </PhotosProvider>
  );
}
