/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppStateProvider } from './context/AppStateContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CreatorProfilePage } from './pages/CreatorProfilePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { ExecutorPage } from './pages/ExecutorPage';
import { GamePage } from './pages/GamePage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { ScriptDetailPage } from './pages/ScriptDetailPage';
import { SmartRescuePage } from './pages/SmartRescuePage';
import { StudioPage } from './pages/StudioPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary resetKey={pathname}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/game/:gameSlug" element={<GamePage />} />
        <Route path="/script/:slug" element={<ScriptDetailPage />} />
        <Route path="/executor" element={<ExecutorPage />} />
        <Route path="/creator/:slug" element={<CreatorProfilePage />} />
        <Route path="/about-us" element={<AboutPage />} />
        <Route path="/terms" element={<LegalPage kind="terms" />} />
        <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
        <Route path="/dmca" element={<LegalPage kind="dmca" />} />
        <Route path="/contact" element={<LegalPage kind="contact" />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/studio" element={<StudioPage />} />
        <Route path="*" element={<SmartRescuePage />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
      </BrowserRouter>
    </AppStateProvider>
  );
}
