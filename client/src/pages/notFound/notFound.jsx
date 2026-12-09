import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Nav from "../../components/nav/nav";
import Footer from "../../components/footer/footer";
import Button from "../../components/button/button";
import "./notFound.css";

/**
 * Shown for any address that doesn't match a route.
 * In App.jsx it is the LAST route:  <Route path="*" element={<NotFound />} />
 */
export default function NotFound() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const previous = document.title;
    document.title = "Page not found | DarkZon";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <>
      <Nav />
      <main className="not-found container py-5">
        <div className="text-center">
          <p className="not-found__code" aria-hidden="true">404</p>
          <h1 className="not-found__title">Page not found</h1>
          <p className="not-found__text">
            The page you are looking for doesn't exist, or it was moved. Check the address,
            or use one of the buttons below.
          </p>
          <code className="not-found__path">{pathname}</code>

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
            <Button variant="outline" onClick={() => navigate("/")}>Back to home</Button>
            <Button variant="outline" onClick={() => navigate("/product")}>Browse products</Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}