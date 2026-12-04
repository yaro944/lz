import React, { useCallback, useEffect, useState } from 'react';
import { CommandSearch } from './components/CommandSearch';
import { FooterBar } from './components/FooterBar';
import { GuideWorkspace } from './components/GuideWorkspace';
import { HomePortal } from './components/HomePortal';
import { MarketView } from './components/MarketView';
import { PostListingModal } from './components/PostListingModal';
import { ActiveRoute, TopNav } from './components/TopNav';
import { GuideCategoryId } from './data/guideData';
import { fetchListings, isInviteUnlocked } from './services/marketStore';
import type { MarketListing } from './types/market';
import { assetUrl } from './utils/assetUrl';

interface ParsedHash {
  route: ActiveRoute;
  guideCat: GuideCategoryId | null;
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
      guideCat: null,
      marketItemId: params.get('item'),
    };
  }
  if (segments[0] === 'safety') {
    return { route: 'safety', guideCat: 'safety', marketItemId: null };
  }
  if (segments[0] === 'guide') {
    const maybeCat = segments[1] as GuideCategoryId | undefined;
    if (maybeCat && VALID_GUIDE_CATS.includes(maybeCat)) {
      return {
        route: maybeCat === 'safety' ? 'safety' : 'guide',
        guideCat: maybeCat,
        marketItemId: null,
      };
    }
    return { route: 'guide', guideCat: null, marketItemId: null };
  }
  return { route: 'home', guideCat: null, marketItemId: null };
}

function updateHash(
  route: ActiveRoute,
  guideCat?: GuideCategoryId | null,
  itemId?: string | null,
) {
  let next = '#/';
  if (route === 'market') {
    next = itemId ? `#/market?item=${encodeURIComponent(itemId)}` : '#/market';
  } else if (route === 'safety') {
    next = '#/safety';
  } else if (route === 'guide') {
    next = guideCat ? `#/guide/${guideCat}` : '#/guide';
  }
  if (window.location.hash !== next) {
    window.history.pushState(null, '', next);
  }
}

export const App: React.FC = () => {
  const initial = parseHash();
  const [route, setRoute] = useState<ActiveRoute>(initial.route);
  const [guideCat, setGuideCat] = useState<GuideCategoryId | null>(initial.guideCat);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(initial.marketItemId);

  const [listings, setListings] = useState<MarketListing[]>([]);
  const [loadingMarket, setLoadingMarket] = useState<boolean>(true);
  const [inviteUnlocked, setInviteUnlocked] = useState<boolean>(() => isInviteUnlocked());
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [postOpen, setPostOpen] = useState<boolean>(false);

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

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', route === 'home' ? '#EEF0E4' : '#FFFFFF');
    }
    window.scrollTo(0, 0);
  }, [route, guideCat]);

  const handleNavigate = (nextRoute: ActiveRoute) => {
    if (nextRoute === 'safety') {
      setRoute('safety');
      setGuideCat('safety');
      setSelectedItemId(null);
      updateHash('safety');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (nextRoute === 'guide') {
      setRoute('guide');
      setGuideCat(null);
      setSelectedItemId(null);
      updateHash('guide', null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (nextRoute === 'market') {
      setRoute('market');
      updateHash('market', undefined, null);
      setSelectedItemId(null);
      return;
    }
    setRoute('home');
    setGuideCat(null);
    setSelectedItemId(null);
    updateHash('home');
  };

  const handleOpenGuideIndex = () => {
    setRoute('guide');
    setGuideCat(null);
    setSelectedItemId(null);
    updateHash('guide', null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenGuide = (cat: GuideCategoryId) => {
    setGuideCat(cat);
    const nextRoute: ActiveRoute = cat === 'safety' ? 'safety' : 'guide';
    setRoute(nextRoute);
    setSelectedItemId(null);
    updateHash(nextRoute, cat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
  const isHome = route === 'home';
  const isMarket = route === 'market';
  const isGuide = route === 'guide' || route === 'safety';

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col ${
        isHome
          ? 'bg-[var(--sage-bg)] text-[var(--sage-ink)] lg:h-[100dvh] lg:overflow-hidden'
          : isMarket
            ? 'bg-white text-[#111111] lg:h-[100dvh] lg:overflow-hidden'
            : 'bg-white text-[#111111]'
      }`}
    >
      {/* Full-Bleed Sunlit UrFU Mira 17 + Birch Morning Wash Background (Home Only) */}
      {isHome && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${assetUrl('images/hero-bg.webp')})` }}
          />
          {/* Soft upper-center pale-sage luminous veil guaranteeing effortless headline readability */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 48% at 50% 24%, rgba(238,240,228,0.68) 0%, rgba(238,240,228,0.22) 60%, rgba(238,240,228,0.06) 100%)',
            }}
          />
        </>
      )}

      <TopNav
        activeRoute={route}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        activeMarketCount={activeMarketCount}
      />

      {isHome && (
        <>
          <HomePortal
            listings={listings}
            onOpenGuideIndex={handleOpenGuideIndex}
            onOpenGuide={handleOpenGuide}
            onOpenMarket={handleOpenMarket}
          />
          <FooterBar transparent onOpenSafety={() => handleOpenGuide('safety')} />
        </>
      )}

      {isGuide && (
        <>
          <GuideWorkspace
            activeCategory={guideCat}
            onSelectCategory={(cat) => {
              if (cat === null) {
                handleOpenGuideIndex();
              } else {
                handleOpenGuide(cat);
              }
            }}
          />
          <FooterBar onOpenSafety={() => handleOpenGuide('safety')} />
        </>
      )}

      {isMarket && (
        <MarketView
          listings={listings}
          loading={loadingMarket}
          selectedItemId={selectedItemId}
          inviteUnlocked={inviteUnlocked}
          onInviteUnlocked={() => setInviteUnlocked(true)}
          onSelectItemId={handleSelectMarketItemId}
          onOpenPostModal={() => setPostOpen(true)}
          onRefresh={loadListings}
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
        inviteUnlocked={inviteUnlocked}
        onInviteUnlocked={() => setInviteUnlocked(true)}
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
