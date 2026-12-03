import React, { useCallback, useEffect, useState } from 'react';
import { CommandSearch } from './components/CommandSearch';
import { FooterBar } from './components/FooterBar';
import { GuideWorkspace } from './components/GuideWorkspace';
import { HomePortal } from './components/HomePortal';
import { MarketView } from './components/MarketView';
import { PostListingModal } from './components/PostListingModal';
import { ActiveRoute, TopNav } from './components/TopNav';
import { GuideCategoryId } from './data/guideData';
import { fetchListings } from './services/marketStore';
import type { MarketListing } from './types/market';

const THEME_STORAGE_KEY = 'ncwu-urfu-theme';

interface ParsedHash {
  route: ActiveRoute;
  guideCat: GuideCategoryId;
  marketItemId: string | null;
}

const VALID_GUIDE_CATS: GuideCategoryId[] = [
  'predeparture',
  'apps',
  'procedures',
  'resources',
  'academic',
  'safety',
];

function parseHash(): ParsedHash {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');

  if (segments[0] === 'market') {
    return {
      route: 'market',
      guideCat: 'predeparture',
      marketItemId: params.get('item'),
    };
  }
  if (segments[0] === 'safety') {
    return { route: 'safety', guideCat: 'safety', marketItemId: null };
  }
  if (segments[0] === 'guide') {
    const maybeCat = segments[1] as GuideCategoryId | undefined;
    const guideCat = maybeCat && VALID_GUIDE_CATS.includes(maybeCat) ? maybeCat : 'predeparture';
    return { route: guideCat === 'safety' ? 'safety' : 'guide', guideCat, marketItemId: null };
  }
  return { route: 'home', guideCat: 'predeparture', marketItemId: null };
}

function updateHash(route: ActiveRoute, guideCat?: GuideCategoryId, itemId?: string | null) {
  let next = '#/';
  if (route === 'market') {
    next = itemId ? `#/market?item=${encodeURIComponent(itemId)}` : '#/market';
  } else if (route === 'safety') {
    next = '#/safety';
  } else if (route === 'guide') {
    next = `#/guide/${guideCat || 'predeparture'}`;
  }
  if (window.location.hash !== next) {
    window.history.pushState(null, '', next);
  }
}

export const App: React.FC = () => {
  const initial = parseHash();
  const [route, setRoute] = useState<ActiveRoute>(initial.route);
  const [guideCat, setGuideCat] = useState<GuideCategoryId>(initial.guideCat);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(initial.marketItemId);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [listings, setListings] = useState<MarketListing[]>([]);
  const [loadingMarket, setLoadingMarket] = useState<boolean>(true);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [postOpen, setPostOpen] = useState<boolean>(false);

  // Apply theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#070c14' : '#f6f7f9');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Load market listings
  const loadListings = useCallback(async () => {
    setLoadingMarket(true);
    try {
      const items = await fetchListings();
      setListings(items);
    } finally {
      setLoadingMarket(false);
    }
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  // Listen to browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      setGuideCat(parsed.guideCat);
      setSelectedItemId(parsed.marketItemId);
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = (nextRoute: ActiveRoute) => {
    if (nextRoute === 'safety') {
      setRoute('safety');
      setGuideCat('safety');
      setSelectedItemId(null);
      updateHash('safety');
      return;
    }
    if (nextRoute === 'guide') {
      const cat = guideCat === 'safety' ? 'predeparture' : guideCat;
      setRoute('guide');
      setGuideCat(cat);
      setSelectedItemId(null);
      updateHash('guide', cat);
      return;
    }
    if (nextRoute === 'market') {
      setRoute('market');
      updateHash('market', undefined, null);
      setSelectedItemId(null);
      return;
    }
    setRoute('home');
    setSelectedItemId(null);
    updateHash('home');
  };

  const handleOpenGuide = (cat: GuideCategoryId) => {
    setGuideCat(cat);
    const nextRoute: ActiveRoute = cat === 'safety' ? 'safety' : 'guide';
    setRoute(nextRoute);
    setSelectedItemId(null);
    updateHash(nextRoute, cat);
  };

  const handleOpenMarket = (itemId?: string) => {
    setRoute('market');
    const nextId = itemId || null;
    setSelectedItemId(nextId);
    updateHash('market', undefined, nextId);
  };

  const handleSelectMarketItemId = (itemId: string | null) => {
    setSelectedItemId(itemId);
    if (route === 'market') {
      updateHash('market', undefined, itemId);
    }
  };

  const activeMarketCount = listings.filter((x) => x.status !== 'sold').length;
  const isViewportLockedOnDesktop = route === 'home' || route === 'guide' || route === 'safety';

  return (
    <div
      className={`bg-dot-matrix relative flex min-h-[100dvh] flex-col ${
        isViewportLockedOnDesktop ? 'lg:h-[100dvh] lg:overflow-hidden' : ''
      }`}
    >
      {/* Subtle Blue & Orange Ambient Atmosphere */}
      <div className="ambient-glow" aria-hidden="true" />

      <TopNav
        activeRoute={route}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenPostModal={() => setPostOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        activeMarketCount={activeMarketCount}
      />

      {route === 'home' && (
        <>
          <HomePortal
            listings={listings}
            onOpenGuide={handleOpenGuide}
            onOpenMarket={handleOpenMarket}
            onOpenPostModal={() => setPostOpen(true)}
          />
          <FooterBar compact onOpenSafety={() => handleOpenGuide('safety')} />
        </>
      )}

      {(route === 'guide' || route === 'safety') && (
        <>
          <GuideWorkspace
            activeCategory={guideCat}
            onSelectCategory={handleOpenGuide}
            onBackHome={() => handleNavigate('home')}
          />
          <FooterBar compact onOpenSafety={() => handleOpenGuide('safety')} />
        </>
      )}

      {route === 'market' && (
        <MarketView
          listings={listings}
          loading={loadingMarket}
          selectedItemId={selectedItemId}
          onSelectItemId={handleSelectMarketItemId}
          onOpenPostModal={() => setPostOpen(true)}
          onRefresh={loadListings}
          onOpenSafety={() => handleOpenGuide('safety')}
        />
      )}

      <CommandSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        listings={listings}
        onSelectGuide={handleOpenGuide}
        onSelectMarketItem={handleOpenMarket}
      />

      <PostListingModal
        open={postOpen}
        onClose={() => setPostOpen(false)}
        onPublished={(newItem) => {
          setListings((prev) => [newItem, ...prev.filter((x) => x.id !== newItem.id)]);
          handleOpenMarket(newItem.id);
        }}
      />
    </div>
  );
};

export default App;
