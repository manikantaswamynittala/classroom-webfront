import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';

const Layout = ({
  children,
  showSidebar = true,
  showFooter = false,
  showBreadcrumb = true,
  breadcrumbItems = []
}) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        {showSidebar && <Sidebar />}
        <main className="flex-1 min-h-[calc(100vh-64px)]">
          <div className="p-6">
            {showBreadcrumb && <Breadcrumb customItems={breadcrumbItems} />}
            {children}
          </div>
          {showFooter && <Footer />}
        </main>
      </div>
    </div>
  );
};

export default Layout;