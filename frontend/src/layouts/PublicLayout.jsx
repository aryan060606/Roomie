
import React from "react";

import SiteHeader from "../components/layout/SiteHeader.jsx";
import SiteFooter from "../components/layout/SiteFooter.jsx";

function PublicLayout({ children }) {
  return (
    <div className="public-layout">
      <SiteHeader />

      <main className="public-main">
        {children}
      </main>

      <SiteFooter />
    </div>
  );
}

export default PublicLayout;
