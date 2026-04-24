import React from 'react';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card text-text theme-transition">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-card shadow-card">
              <span className="text-sm font-bold">CL</span>
            </div>
            <div>
              <span className="block text-lg font-semibold">Classroom LMS</span>
              <span className="block text-sm text-text-muted">Theme-aware school platform</span>
            </div>
          </div>
          <p className="max-w-xl text-sm leading-6 text-text-muted">
            Empowering schools with a flexible, maintainable learning interface that can adapt to brand identity,
            staff preference, and student accessibility needs.
          </p>
          <div className="mt-5 flex gap-3">
            {[FaFacebook, FaTwitter, FaInstagram, FaLinkedin].map((Icon, index) => (
              <a
                key={index}
                href="#"
                className="theme-transition rounded-full border border-border bg-card-alt p-3 text-text-muted hover:border-primary hover:bg-primary-soft hover:text-primary"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-text-muted">Quick Links</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {['About Us', 'Contact', 'Support', 'Privacy Policy', 'Terms of Service'].map((item) => (
              <li key={item}>
                <a href="#" className="theme-transition text-text hover:text-primary">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-text-muted">Contact</h3>
          <div className="mt-4 space-y-3 text-sm text-text-muted">
            <p>Email: support@classroom.com</p>
            <p>Phone: +1 (555) 123-4567</p>
            <p>Address: 123 Education St, Learning City, LC 12345</p>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-card-alt px-4 py-4 text-center text-sm text-text-muted">
        <p>&copy; 2026 Classroom LMS. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
