import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { DEFAULT_ENVELOPE_ANCHORS } from './data/envelopeAnchors';
import {
  SEED_CALLIGRAPHY,
  SEED_CAMPAIGN_SETTINGS,
  SEED_COMBOS,
  SEED_FORTUNE_CONTENT,
  SEED_PRODUCTS,
} from './data/seedData';
import { auth, testFirestoreConnection } from './firebase/client';
import {
  buildDeterministicSavedId,
  deleteUserSavedItem,
  fetchCalligraphy,
  fetchCampaignSettings,
  fetchCombos,
  fetchEnvelopeAnchors,
  fetchFortuneContent,
  fetchProducts,
  fetchUserSavedItems,
  lookupGiftToken,
  markGiftTokenOpened,
  recordUserSessionSnapshot,
  resolveAdminRole,
  syncSignedInUserProfile,
  trackCampaignEvent,
  upsertUserSavedItem,
} from './services/firestoreService';
import { syncGaClientIdentityLink } from './services/ga4SyncService';
import type {
  AdminRole,
  CalligraphyItem,
  CampaignSettings,
  CartItem,
  Combo,
  EnvelopeAnchor,
  FortuneContentItem,
  GiftToken,
  Greeting,
  OrderItem,
  Product,
  UserSavedItemRecord,
} from './types/campaign';
import { initGoogleAnalytics, trackGaEvent, trackGaPageView } from './utils/analytics';
import { initUserSessionTracker, trackUserRoute } from './utils/userTracker';
import { applyPageSeo, applyStructuredData } from './utils/seo';
import { calculateCartTotals, formatGiftCodeDisplay } from './utils/logic';
import {
  getInitialMusicVolume,
  getInitialSfxMuted,
  getInitialSfxVolume,
  persistMusicVolume,
  persistSfxMuted,
  persistSfxVolume,
  playAddToCartSfx,
  playBrushStrokeSfx,
  playEnvelopeRustleSfx,
  playFavoriteSfx,
  playFortuneShakeSfx,
  playOrderCelebrationSfx,
  playSoftButtonClickSfx,
  playSoftRemoveSfx,
  playStepTickSfx,
  setSfxRuntimeState,
} from './utils/soundEngine';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AuthModal } from './components/AuthModal';
import { CalligraphyModal } from './components/CalligraphyModal';
import { CartDrawer } from './components/CartDrawer';
import { CategoryCatalogView } from './components/CategoryCatalogView';
import { CheckoutModal } from './components/CheckoutModal';
import { ComboCatalogView } from './components/ComboCatalogView';
import { ComboStoryShowcase } from './components/ComboStoryShowcase';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { TermsOfService } from './pages/TermsOfService';
import { ChildrenGamesHubModal, type ChildrenMiniGameId } from './components/ChildrenGamesHubModal';
import { CoupletMatchGameModal } from './components/CoupletMatchGameModal';
import { CreateGreetingView } from './components/CreateGreetingView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FallingPetalsOverlay } from './components/FallingPetalsOverlay';
import { Footer } from './components/Footer';
import { FortuneModal } from './components/FortuneModal';
import { GoatHurdleRunGameModal } from './components/GoatHurdleRunGameModal';
import { GoatWhackGameModal } from './components/GoatWhackGameModal';
import { GoldCrimsonConfettiBurst } from './components/GoldCrimsonConfettiBurst';
import { GreetingModal } from './components/GreetingModal';
import { Header, type AppRoute } from './components/Header';
import type { CharacterOriginRect } from './components/hero/GrandpaScholarDiorama';
import { HeroStage } from './components/hero/HeroStage';
import { LiXiQuizModal } from './components/LiXiQuizModal';
import { MyAccountHubView, type PersonalHubTab } from './components/MyAccountHubView';
import { PeachBranchScrollProgress } from './components/PeachBranchScrollProgress';
import { ProductDetailView, type DetailSelection } from './components/ProductDetailView';
import { SearchModal } from './components/SearchModal';
import { AIChatWidget } from './components/AIChatWidget';
import { TetMemoryGameModal } from './components/TetMemoryGameModal';
import { TetMusicPlayer } from './components/TetMusicPlayer';
import { ZodiacCardsPromoBanner } from './components/ZodiacCardsPromoBanner';
import { ZodiacGoatMotif } from './components/ZodiacGoatMotif';
import { ZodiacCardsGallery } from './pages/ZodiacCardsGallery';

const CART_STORAGE_KEY = 'orion_tet_2027_cart_v1';
const GUEST_FAVS_STORAGE_KEY = 'orion_tet_2027_guest_favs_v1';

function parseDetailSelectionFromPath(
  pathname: string,
  comboList: Combo[],
  productList: Product[]
): DetailSelection | null {
  if (pathname.startsWith('/combo/')) {
    const slug = pathname.slice('/combo/'.length).replace(/\/+$/, '');
    const matched = comboList.find((c) => c.slug === slug);
    return matched ? { type: 'combo', item: matched } : null;
  }
  if (pathname.startsWith('/san-pham/')) {
    const slug = pathname.slice('/san-pham/'.length).replace(/\/+$/, '');
    const matched = productList.find((p) => p.slug === slug);
    return matched ? { type: 'product', item: matched } : null;
  }
  return null;
}

function parseRouteFromPathname(pathname: string): AppRoute {
  if (pathname.startsWith('/combo/') || pathname.startsWith('/san-pham/')) {
    return 'product-detail';
  }
  switch (pathname) {
    case '/combo-tet':
      return 'combos';
    case '/snack':
      return 'snack';
    case '/banh-keo':
      return 'banh-keo';
    case '/thuc-uong':
      return 'thuc-uong';
    case '/gioi-thieu':
    case '/about':
      return 'about';
    case '/lien-he':
    case '/contact':
      return 'contact';
    case '/chinh-sach-bao-mat':
    case '/privacy-policy':
      return 'privacy-policy';
    case '/dieu-khoan-su-dung':
    case '/terms-of-service':
      return 'terms-of-service';
    case '/bo-the-12-con-giap':
    case '/the-12-con-giap':
    case '/the':
      return 'zodiac-cards';
    case '/gui-loi-chuc':
      return 'create-greeting';
    case '/don-hang-cua-toi':
      return 'my-orders';
    case '/tai-khoan':
      return 'account';
    case '/admin':
    case '/quan-tri':
      return 'admin';
    default:
      return 'home';
  }
}

function pathForRoute(route: AppRoute): string {
  switch (route) {
    case 'combos':
      return '/combo-tet';
    case 'snack':
      return '/snack';
    case 'banh-keo':
      return '/banh-keo';
    case 'thuc-uong':
      return '/thuc-uong';
    case 'zodiac-cards':
      return '/bo-the-12-con-giap';
    case 'about':
      return '/gioi-thieu';
    case 'contact':
      return '/lien-he';
    case 'privacy-policy':
      return '/chinh-sach-bao-mat';
    case 'terms-of-service':
      return '/dieu-khoan-su-dung';
    case 'create-greeting':
      return '/gui-loi-chuc';
    case 'my-orders':
      return '/don-hang-cua-toi';
    case 'account':
      return '/tai-khoan';
    case 'admin':
      return '/admin';
    default:
      return '/';
  }
}

function AppContent() {
  const [route, setRoute] = useState<AppRoute>(() => {
    const parsed = parseRouteFromPathname(window.location.pathname);
    if (parsed === 'product-detail') {
      const sel = parseDetailSelectionFromPath(window.location.pathname, SEED_COMBOS, SEED_PRODUCTS);
      return sel ? 'product-detail' : 'home';
    }
    return parsed;
  });
  const [accountInitialTab, setAccountInitialTab] = useState<PersonalHubTab>('orders');
  const [detailSelection, setDetailSelection] = useState<DetailSelection | null>(() =>
    parseDetailSelectionFromPath(window.location.pathname, SEED_COMBOS, SEED_PRODUCTS)
  );
  const [previousRoute, setPreviousRoute] = useState<AppRoute>('home');

  // Firebase Auth, Admin Role & Saved Items state
  const [user, setUser] = useState<User | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [savedItems, setSavedItems] = useState<UserSavedItemRecord[]>([]);
  const [guestFavs, setGuestFavs] = useState<UserSavedItemRecord[]>(() => {
    try {
      const raw = window.localStorage.getItem(GUEST_FAVS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserSavedItemRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [combos, setCombos] = useState<Combo[]>(SEED_COMBOS);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [calligraphy, setCalligraphy] = useState<CalligraphyItem[]>(SEED_CALLIGRAPHY);
  const [fortuneItems, setFortuneItems] = useState<FortuneContentItem[]>(SEED_FORTUNE_CONTENT);
  const [settings, setSettings] = useState<CampaignSettings>(SEED_CAMPAIGN_SETTINGS);
  const [envelopeAnchors, setEnvelopeAnchors] = useState<EnvelopeAnchor[]>(
    DEFAULT_ENVELOPE_ANCHORS
  );

  // Interactive Tree & Modals state
  const [calligraphyOpen, setCalligraphyOpen] = useState(false);
  const [calligraphyOrigin, setCalligraphyOrigin] = useState<CharacterOriginRect | null>(null);
  const [fortuneOpen, setFortuneOpen] = useState(false);
  const [fortuneOrigin, setFortuneOrigin] = useState<CharacterOriginRect | null>(null);
  const [isLiXiQuizOpen, setIsLiXiQuizOpen] = useState(false);
  const [liXiQuizOrigin, setLiXiQuizOrigin] = useState<CharacterOriginRect | null>(null);
  const [isChildrenHubOpen, setIsChildrenHubOpen] = useState(false);
  const [childrenHubOrigin, setChildrenHubOrigin] = useState<CharacterOriginRect | null>(null);
  const [activeChildGame, setActiveChildGame] = useState<ChildrenMiniGameId | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  // Auth & COD Checkout state (preserves pending purchase intent across AuthModal)
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authContextMsg, setAuthContextMsg] = useState<string | undefined>(undefined);
  const [pendingCheckout, setPendingCheckout] = useState<{
    items: OrderItem[];
    sourceMode: 'cart' | 'buy-now';
  } | null>(null);
  const [checkoutState, setCheckoutState] = useState<{
    isOpen: boolean;
    items: OrderItem[];
    sourceMode: 'cart' | 'buy-now';
  }>({ isOpen: false, items: [], sourceMode: 'buy-now' });

  // Greeting / QR Reveal state
  const [windTriggerCount, setWindTriggerCount] = useState(0);
  const [activeEnvelopeSlot, setActiveEnvelopeSlot] = useState<number | null>(null);
  const [openedAnchorIds, setOpenedAnchorIds] = useState<string[]>([]);
  const [openedGreeting, setOpenedGreeting] = useState<{
    greeting: Greeting;
    tokenDoc: GiftToken;
  } | null>(null);
  const [claimTokenForCreator, setClaimTokenForCreator] = useState<string | undefined>(undefined);
  const [initialCreatorSlot, setInitialCreatorSlot] = useState<number | undefined>(undefined);
  const [initialReceiverPrefill, setInitialReceiverPrefill] = useState<string | undefined>(
    undefined
  );
  const [initialMessagePrefill, setInitialMessagePrefill] = useState<string | undefined>(undefined);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Audio, SFX mute/volume & Confetti celebration state
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => getInitialSfxMuted());
  const [sfxVolume, setSfxVolume] = useState<number>(() => getInitialSfxVolume());
  const sfxMutedRef = useRef(sfxMuted);
  sfxMutedRef.current = sfxMuted;
  const sfxVolumeRef = useRef(sfxVolume);
  sfxVolumeRef.current = sfxVolume;
  const [musicVolume, setMusicVolume] = useState<number>(() => getInitialMusicVolume());
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);

  useEffect(() => {
    setSfxRuntimeState(sfxMuted, sfxVolume);
  }, [sfxMuted, sfxVolume]);

  // Subtle woody click SFX on any generic interactive button/tab that doesn't already play a signature sound
  useEffect(() => {
    const handleGlobalClick = (evt: MouseEvent) => {
      if (sfxMutedRef.current || sfxVolumeRef.current <= 0) return;
      const target = evt.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('[data-sfx="custom"]') ||
        target.closest('[data-sfx-container="panel"]') ||
        target.closest('[data-sfx-container="music"]')
      ) {
        return;
      }
      const interactive = target.closest('button, [role="tab"], summary');
      if (!interactive) return;
      if ((interactive as HTMLButtonElement).disabled) return;
      playSoftButtonClickSfx(sfxMutedRef.current);
    };
    document.addEventListener('click', handleGlobalClick, { capture: false });
    return () => document.removeEventListener('click', handleGlobalClick, { capture: false });
  }, []);

  const triggerConfetti = useCallback(() => {
    setConfettiBurstKey((k) => k + 1);
  }, []);

  const handleToggleSfxMute = useCallback(() => {
    setSfxMuted((prev) => {
      const next = !prev;
      persistSfxMuted(next);
      setSfxRuntimeState(next, sfxVolumeRef.current);
      return next;
    });
  }, []);

  const handleSfxVolumeChange = useCallback((vol: number) => {
    setSfxVolume(vol);
    persistSfxVolume(vol);
    setSfxRuntimeState(sfxMutedRef.current, vol);
  }, []);

  const handleMusicVolumeChange = useCallback((vol: number) => {
    setMusicVolume(vol);
    persistMusicVolume(vol);
  }, []);

  // Cart state persisted in localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const loadCatalogData = useCallback(async () => {
    const [c, p, cal, f, s, anchors] = await Promise.all([
      fetchCombos(),
      fetchProducts(),
      fetchCalligraphy(),
      fetchFortuneContent(),
      fetchCampaignSettings(),
      fetchEnvelopeAnchors(),
    ]);
    setCombos(c);
    setProducts(p);
    setCalligraphy(cal);
    setFortuneItems(f);
    setSettings(s);
    setEnvelopeAnchors(anchors);
  }, []);

  const handleProductSaved = useCallback((saved: Product) => {
    setProducts((prev) => {
      const idx = prev.findIndex((item) => item.id === saved.id);
      if (idx === -1) return [...prev, saved];
      const next = [...prev];
      next[idx] = saved;
      return next;
    });
    setDetailSelection((prev) =>
      prev && prev.type === 'product' && prev.item.id === saved.id
        ? { type: 'product', item: saved }
        : prev
    );
  }, []);

  const handleProductDeleted = useCallback((productId: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== productId));
    setDetailSelection((prev) =>
      prev && prev.type === 'product' && prev.item.id === productId ? null : prev
    );
  }, []);

  const handleComboSaved = useCallback((saved: Combo) => {
    setCombos((prev) => {
      const idx = prev.findIndex((item) => item.id === saved.id);
      if (idx === -1) return [...prev, saved];
      const next = [...prev];
      next[idx] = saved;
      return next;
    });
    setDetailSelection((prev) =>
      prev && prev.type === 'combo' && prev.item.id === saved.id
        ? { type: 'combo', item: saved }
        : prev
    );
  }, []);

  // Persist guest favorites locally until signed in
  useEffect(() => {
    try {
      window.localStorage.setItem(GUEST_FAVS_STORAGE_KEY, JSON.stringify(guestFavs));
    } catch {
      // ignore storage errors
    }
  }, [guestFavs]);

  // Sync dynamic SEO meta title, description, canonical URL, robots, OG tags, and JSON-LD per route
  useEffect(() => {
    applyPageSeo(route, detailSelection);
    applyStructuredData(route, combos, settings, detailSelection);
  }, [route, detailSelection, combos, settings]);

  // Initialize Google Analytics 4 whenever measurement ID is configured in Firestore settings or env
  useEffect(() => {
    const activeId = initGoogleAnalytics(settings.gaMeasurementId);
    if (activeId) {
      trackGaPageView(window.location.pathname, document.title);
      void syncGaClientIdentityLink();
      const stitchTimer = window.setTimeout(() => {
        void syncGaClientIdentityLink();
      }, 1600);
      return () => window.clearTimeout(stitchTimer);
    }
    return undefined;
  }, [settings.gaMeasurementId]);

  const refreshSavedItems = useCallback(async () => {
    if (!user) {
      setSavedItems([]);
      return;
    }
    const list = await fetchUserSavedItems(user.uid);
    setSavedItems(list);
  }, [user]);

  const initialHomeTrackedRef = useRef(false);
  const initialUrlQueryHandledRef = useRef(false);

  // Anonymous user session & active-time tracking (respects storefront-only rule)
  useEffect(() => initUserSessionTracker(recordUserSessionSnapshot), []);

  // Auth listener + role check + initial connection & data load
  useEffect(() => {
    testFirestoreConnection();
    loadCatalogData();
    if (!initialHomeTrackedRef.current && parseRouteFromPathname(window.location.pathname) === 'home') {
      initialHomeTrackedRef.current = true;
      trackCampaignEvent('view_home', '/');
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setAdminRole(null);
        setSavedItems([]);
        return;
      }

      void syncSignedInUserProfile(firebaseUser);
      const [roleRes, userSaved] = await Promise.all([
        resolveAdminRole({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          emailVerified: firebaseUser.emailVerified,
        }),
        fetchUserSavedItems(firebaseUser.uid),
      ]);
      setAdminRole(roleRes.role);
      setSavedItems(userSaved);
    });
    return () => unsubscribe();
  }, [loadCatalogData]);

  // Sync guest favorites to Firestore upon login
  useEffect(() => {
    if (!user || guestFavs.length === 0) return;
    let active = true;
    (async () => {
      const synced: UserSavedItemRecord[] = [];
      for (const fav of guestFavs) {
        try {
          const id = buildDeterministicSavedId(user.uid, fav.kind, fav.refId);
          const rec = await upsertUserSavedItem({
            id,
            userId: user.uid,
            kind: fav.kind,
            refId: fav.refId,
            title: fav.title,
            subtitle: fav.subtitle,
            image: fav.image,
          });
          synced.push(rec);
        } catch {
          // ignore non-critical sync error
        }
      }
      if (active) {
        setGuestFavs([]);
        if (synced.length > 0) {
          const latest = await fetchUserSavedItems(user.uid);
          setSavedItems(latest);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [user, guestFavs]);

  // Trigger wind -> camera zoom -> open envelope sequence
  const triggerOpenGreetingOnTree = useCallback(
    async (token: string, preferredSlot?: number, origin: 'qr_scan' | 'tree_click' = 'tree_click') => {
      setLookupError(null);
      setLookupLoading(true);
      try {
        const { tokenDoc, greeting } = await lookupGiftToken(token);
        if (!tokenDoc) {
          setLookupError('Không tìm thấy mã bao lì xì này. Vui lòng kiểm tra lại mã thẻ QR.');
          return;
        }
        if (tokenDoc.status === 'revoked') {
          setLookupError('Mã bao lì xì này đã được thu hồi.');
          return;
        }
        if (tokenDoc.status === 'activated' || tokenDoc.status === 'unactivated') {
          setClaimTokenForCreator(tokenDoc.token);
          setInitialCreatorSlot(tokenDoc.envelopeSlot);
          setInitialReceiverPrefill(undefined);
          setInitialMessagePrefill(undefined);
          setRoute('create-greeting');
          window.history.pushState({}, '', '/gui-loi-chuc');
          return;
        }
        if (!greeting) {
          setLookupError('Bao lì xì chưa có lời chúc.');
          return;
        }

        // Navigate home so user sees the 3-layer Peach Tree Wind + Zoom animation
        setRoute('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (origin === 'qr_scan') {
          trackCampaignEvent('scan_gift_qr', '/', tokenDoc.comboId);
        }

        const slot = preferredSlot ?? tokenDoc.envelopeSlot ?? 1;
        setWindTriggerCount((c) => c + 1);
        setActiveEnvelopeSlot(slot);

        const targetAnchor = envelopeAnchors.find((a) => a.slot === slot);
        if (targetAnchor) {
          setOpenedAnchorIds((prev) =>
            prev.includes(targetAnchor.id) ? prev : [...prev, targetAnchor.id]
          );
        }

        await markGiftTokenOpened(tokenDoc);
        trackCampaignEvent('open_gift', '/', tokenDoc.comboId);

        window.setTimeout(() => {
          setOpenedGreeting({
            greeting,
            tokenDoc: {
              ...tokenDoc,
              status: 'opened',
              openedCount: (tokenDoc.openedCount || 0) + 1,
            },
          });
          playEnvelopeRustleSfx(sfxMutedRef.current);
          triggerConfetti();
        }, 950);
      } finally {
        setLookupLoading(false);
      }
    },
    [envelopeAnchors, triggerConfetti]
  );

  // Handle URL query params (?token=..., ?claim=...) on load
  useEffect(() => {
    if (initialUrlQueryHandledRef.current) return;
    initialUrlQueryHandledRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get('token');
    const claimParam = params.get('claim');
    if (tokenParam) {
      triggerOpenGreetingOnTree(tokenParam, undefined, 'qr_scan');
    } else if (claimParam) {
      setClaimTokenForCreator(claimParam);
      setRoute('create-greeting');
    }
  }, [triggerOpenGreetingOnTree]);

  // Browser back/forward handling
  useEffect(() => {
    const onPopState = () => {
      const nextRoute = parseRouteFromPathname(window.location.pathname);
      if (nextRoute === 'product-detail') {
        const sel = parseDetailSelectionFromPath(window.location.pathname, combos, products);
        if (sel) {
          setDetailSelection(sel);
          setRoute('product-detail');
        } else {
          setRoute('home');
        }
      } else {
        setRoute(nextRoute);
      }
      trackUserRoute(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [combos, products]);

  const navigate = useCallback(
    (nextRoute: AppRoute, tabHint?: PersonalHubTab) => {
      if (tabHint) setAccountInitialTab(tabHint);
      else if (nextRoute === 'my-orders') setAccountInitialTab('orders');

      if (nextRoute === 'home' && route !== 'home') {
        trackCampaignEvent('view_home', '/');
      }

      setRoute(nextRoute);
      const nextPath = pathForRoute(nextRoute);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      trackGaPageView(nextPath);
      trackUserRoute(nextPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route]
  );

  const handleSelectCombo = (combo: Combo) => {
    setPreviousRoute(route);
    setDetailSelection({ type: 'combo', item: combo });
    setRoute('product-detail');
    const nextPath = `/combo/${combo.slug}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    trackCampaignEvent('view_combo', nextPath, combo.name);
    trackGaEvent('view_item', {
      currency: 'VND',
      value: combo.price,
      items: [{ item_id: combo.id, item_name: combo.name, item_category: combo.lineLabel, price: combo.price, quantity: 1 }],
    });
    trackGaPageView(nextPath, combo.name);
    trackUserRoute(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setPreviousRoute(route);
    setDetailSelection({ type: 'product', item: product });
    setRoute('product-detail');
    const nextPath = `/san-pham/${product.slug}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    trackCampaignEvent('view_product', nextPath, product.name);
    trackGaEvent('view_item', {
      currency: 'VND',
      value: product.price,
      items: [{ item_id: product.id, item_name: product.name, item_category: product.category, price: product.price, quantity: 1 }],
    });
    trackGaPageView(nextPath, product.name);
    trackUserRoute(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addComboToCart = (combo: Combo, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === combo.id);
      if (existing) {
        return prev.map((i) =>
          i.id === combo.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          itemType: 'combo',
          id: combo.id,
          slug: combo.slug,
          name: combo.name,
          subtitle: `Combo ${combo.lineLabel} · ${combo.hasTinBox ? 'Hộp thiếc' : 'Hộp quà'}`,
          price: combo.price,
          image: combo.image,
          quantity,
        },
      ];
    });
    trackCampaignEvent('add_to_cart', window.location.pathname, combo.name);
    trackGaEvent('add_to_cart', {
      currency: 'VND',
      value: combo.price * quantity,
      items: [{ item_id: combo.id, item_name: combo.name, item_category: combo.lineLabel, price: combo.price, quantity }],
    });
    playAddToCartSfx(sfxMutedRef.current);
    showToast(`Đã thêm ${combo.name} vào giỏ hàng`);
  };

  const addProductToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          itemType: 'product',
          id: product.id,
          slug: product.slug,
          name: product.name,
          subtitle: product.brandLine,
          price: product.price,
          image: product.image,
          quantity,
        },
      ];
    });
    trackCampaignEvent('add_to_cart', window.location.pathname, product.name);
    trackGaEvent('add_to_cart', {
      currency: 'VND',
      value: product.price * quantity,
      items: [{ item_id: product.id, item_name: product.name, item_category: product.category, price: product.price, quantity }],
    });
    playAddToCartSfx(sfxMutedRef.current);
    showToast(`Đã thêm ${product.name} vào giỏ hàng`);
  };

  const activeFavoritesSource = user
    ? savedItems.filter((i) => i.kind === 'favorite_combo' || i.kind === 'favorite_product')
    : guestFavs;
  const favoriteRefIds = new Set(activeFavoritesSource.map((i) => i.refId));

  const toggleFavoriteItem = useCallback(
    async (params: {
      kind: 'favorite_combo' | 'favorite_product';
      refId: string;
      title: string;
      subtitle: string;
      image?: string;
      price: number;
    }) => {
      if (!user) {
        const exists = guestFavs.some((f) => f.refId === params.refId);
        if (exists) {
          setGuestFavs((prev) => prev.filter((f) => f.refId !== params.refId));
          playFavoriteSfx(false, sfxMutedRef.current);
          showToast(`Đã bỏ "${params.title}" khỏi yêu thích`);
        } else {
          setGuestFavs((prev) => [
            {
              id: `guest_${params.kind}_${params.refId}`,
              userId: 'guest',
              kind: params.kind,
              refId: params.refId,
              title: params.title,
              subtitle: params.subtitle,
              image: params.image,
            },
            ...prev,
          ]);
          trackGaEvent('add_to_wishlist', {
            currency: 'VND',
            value: params.price,
            items: [{ item_id: params.refId, item_name: params.title, price: params.price, quantity: 1 }],
          });
          playFavoriteSfx(true, sfxMutedRef.current);
          showToast(`Đã thêm "${params.title}" vào mục yêu thích`);
        }
        return;
      }

      const id = buildDeterministicSavedId(user.uid, params.kind, params.refId);
      const exists = savedItems.some((s) => s.id === id);
      if (exists) {
        setSavedItems((prev) => prev.filter((s) => s.id !== id));
        await deleteUserSavedItem(id);
        playFavoriteSfx(false, sfxMutedRef.current);
        showToast(`Đã bỏ "${params.title}" khỏi yêu thích`);
      } else {
        const rec = await upsertUserSavedItem({
          id,
          userId: user.uid,
          kind: params.kind,
          refId: params.refId,
          title: params.title,
          subtitle: params.subtitle,
          image: params.image,
        });
        setSavedItems((prev) => [rec, ...prev.filter((s) => s.id !== rec.id)]);
        trackGaEvent('add_to_wishlist', {
          currency: 'VND',
          value: params.price,
          items: [{ item_id: params.refId, item_name: params.title, price: params.price, quantity: 1 }],
        });
        playFavoriteSfx(true, sfxMutedRef.current);
        showToast(`Đã lưu "${params.title}" vào Không gian cá nhân`);
      }
    },
    [user, guestFavs, savedItems, showToast]
  );

  const handleToggleFavoriteCombo = useCallback(
    (combo: Combo) => {
      void toggleFavoriteItem({
        kind: 'favorite_combo',
        refId: combo.id,
        title: combo.name,
        subtitle: `Combo ${combo.lineLabel} · ${combo.hasTinBox ? 'Hộp thiếc' : 'Hộp quà'}`,
        image: combo.image,
        price: combo.price,
      });
    },
    [toggleFavoriteItem]
  );

  const handleToggleFavoriteProduct = useCallback(
    (product: Product) => {
      void toggleFavoriteItem({
        kind: 'favorite_product',
        refId: product.id,
        title: product.name,
        subtitle: `${product.brandLine}${product.weight ? ` · ${product.weight}` : ''}`,
        image: product.image,
        price: product.price,
      });
    },
    [toggleFavoriteItem]
  );

  const handleToggleSavedCouplet = useCallback(
    async (couplet: { id: string; text: string; subtitle: string }) => {
      if (!user) {
        setAuthContextMsg('Đăng nhập để lưu câu đối Tết vào Không gian cá nhân của bạn.');
        setAuthModalOpen(true);
        return;
      }
      const id = buildDeterministicSavedId(user.uid, 'couplet', couplet.id);
      const exists = savedItems.some((s) => s.id === id);
      if (exists) {
        setSavedItems((prev) => prev.filter((s) => s.id !== id));
        await deleteUserSavedItem(id);
        playFavoriteSfx(false, sfxMutedRef.current);
        showToast('Đã bỏ lưu câu đối');
      } else {
        const rec = await upsertUserSavedItem({
          id,
          userId: user.uid,
          kind: 'couplet',
          refId: couplet.id,
          title: couplet.text,
          subtitle: couplet.subtitle,
          content: couplet.text,
        });
        setSavedItems((prev) => [rec, ...prev.filter((s) => s.id !== rec.id)]);
        playFavoriteSfx(true, sfxMutedRef.current);
        showToast('Đã lưu câu đối Tết vào Không gian cá nhân');
      }
    },
    [user, savedItems, showToast]
  );

  const handleDeleteSavedItem = useCallback(
    async (itemId: string) => {
      setSavedItems((prev) => prev.filter((s) => s.id !== itemId));
      await deleteUserSavedItem(itemId);
      playSoftRemoveSfx(sfxMutedRef.current);
      showToast('Đã xóa khỏi danh sách đã lưu');
    },
    [showToast]
  );

  const handleSelectAnchor = (anchor: EnvelopeAnchor) => {
    if (anchor.demoToken) {
      triggerOpenGreetingOnTree(anchor.demoToken, anchor.slot, 'tree_click');
    } else {
      setClaimTokenForCreator(undefined);
      setInitialCreatorSlot(anchor.slot);
      setInitialReceiverPrefill(undefined);
      setInitialMessagePrefill(undefined);
      navigate('create-greeting');
    }
  };

  const startPurchaseFlow = useCallback(
    (items: OrderItem[], sourceMode: 'cart' | 'buy-now', customAuthMessage?: string) => {
      if (items.length === 0) return;
      const totalValue = items.reduce((s, i) => s + i.price * i.quantity, 0);
      trackGaEvent('begin_checkout', {
        currency: 'VND',
        value: totalValue,
        items: items.map((i) => ({
          item_id: i.id,
          item_name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
      });
      if (user) {
        setCheckoutState({ isOpen: true, items, sourceMode });
      } else {
        setPendingCheckout({ items, sourceMode });
        setAuthContextMsg(
          customAuthMessage ||
            (sourceMode === 'cart'
              ? 'Giỏ hàng của bạn được giữ nguyên. Đăng nhập để nhập thông tin giao hàng COD.'
              : 'Vui lòng đăng nhập nhanh để nhập thông tin giao hàng COD cho sản phẩm bạn vừa chọn.')
        );
        setAuthModalOpen(true);
      }
    },
    [user]
  );

  const handleBuyComboNow = useCallback(
    (combo: Combo, quantity = 1) => {
      startPurchaseFlow(
        [
          {
            itemType: 'combo',
            id: combo.id,
            name: combo.name,
            price: combo.price,
            quantity,
            image: combo.image,
          },
        ],
        'buy-now'
      );
    },
    [startPurchaseFlow]
  );

  const handleBuyProductNow = useCallback(
    (product: Product, quantity = 1) => {
      startPurchaseFlow(
        [
          {
            itemType: 'product',
            id: product.id,
            name: product.name,
            price: product.price,
            quantity,
            image: product.image,
          },
        ],
        'buy-now'
      );
    },
    [startPurchaseFlow]
  );

  const { totalItems: cartCount } = calculateCartTotals(cart);

  const openedCombo = openedGreeting
    ? combos.find((c) => c.id === openedGreeting.greeting.comboId) ?? null
    : null;

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-clip">
      <ZodiacGoatMotif route={route} />
      <FallingPetalsOverlay />
      <PeachBranchScrollProgress />
      <GoldCrimsonConfettiBurst burstKey={confettiBurstKey} />
      <Header
        currentRoute={route}
        cartCount={cartCount}
        user={user}
        adminRole={adminRole}
        sfxMuted={sfxMuted}
        sfxVolume={sfxVolume}
        onToggleSfxMute={handleToggleSfxMute}
        onSfxVolumeChange={handleSfxVolumeChange}
        onNavigate={(nextRoute) => navigate(nextRoute)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => {
          setPendingCheckout(null);
          setAuthContextMsg(
            'Đăng nhập nhanh bằng Google hoặc Email để đặt hàng COD, lưu yêu thích và xem Không gian cá nhân.'
          );
          setAuthModalOpen(true);
        }}
      />

      <main className="relative z-10 flex-1">
        {route === 'home' && (
          <>
            <HeroStage
              anchors={envelopeAnchors}
              activeEnvelopeSlot={activeEnvelopeSlot}
              openedAnchorIds={openedAnchorIds}
              windTriggerCount={windTriggerCount}
              onSelectEnvelope={handleSelectAnchor}
              onOpenCalligraphy={(origin) => {
                setCalligraphyOrigin(origin ?? null);
                setCalligraphyOpen(true);
              }}
              onOpenFortune={(origin) => {
                setFortuneOrigin(origin ?? null);
                setFortuneOpen(true);
              }}
              onOpenFamilyEnvelope={(origin) => {
                setLiXiQuizOrigin(origin ?? null);
                setIsLiXiQuizOpen(true);
              }}
              onOpenChildrenPlay={(origin) => {
                setChildrenHubOrigin(origin ?? null);
                setIsChildrenHubOpen(true);
              }}
              onOpenCreateGreeting={() => {
                setClaimTokenForCreator(undefined);
                setInitialCreatorSlot(undefined);
                setInitialReceiverPrefill(undefined);
                setInitialMessagePrefill(undefined);
                navigate('create-greeting');
              }}
              onLookupToken={(tk) => triggerOpenGreetingOnTree(tk, undefined, 'qr_scan')}
              lookupLoading={lookupLoading}
              lookupError={lookupError}
            />

            <ComboStoryShowcase
              combos={combos}
              favoriteIds={favoriteRefIds}
              onToggleFavoriteCombo={handleToggleFavoriteCombo}
              onSelectCombo={handleSelectCombo}
              onAddCombo={(combo) => addComboToCart(combo, 1)}
              onBuyComboNow={(combo) => handleBuyComboNow(combo, 1)}
              onViewAllCombos={() => navigate('combos')}
            />

            <ZodiacCardsPromoBanner onViewCards={() => navigate('zodiac-cards')} />
          </>
        )}

        {route === 'combos' && (
          <ComboCatalogView
            combos={combos}
            favoriteIds={favoriteRefIds}
            onToggleFavoriteCombo={handleToggleFavoriteCombo}
            onSelectCombo={handleSelectCombo}
            onAddCombo={(combo) => addComboToCart(combo, 1)}
            onBuyComboNow={(combo) => handleBuyComboNow(combo, 1)}
          />
        )}

        {(route === 'snack' || route === 'banh-keo' || route === 'thuc-uong') && (
          <CategoryCatalogView
            category={route}
            products={products}
            favoriteIds={favoriteRefIds}
            onToggleFavoriteProduct={handleToggleFavoriteProduct}
            onSelectProduct={handleSelectProduct}
            onAddProduct={(p) => addProductToCart(p, 1)}
            onBuyProductNow={(p) => handleBuyProductNow(p, 1)}
            onNavigateCombos={() => navigate('combos')}
          />
        )}

        {route === 'product-detail' && detailSelection && (
          <ProductDetailView
            selection={detailSelection}
            combos={combos}
            products={products}
            isFavorite={favoriteRefIds.has(detailSelection.item.id)}
            onToggleFavorite={(sel) => {
              if (sel.type === 'combo') handleToggleFavoriteCombo(sel.item);
              else handleToggleFavoriteProduct(sel.item);
            }}
            onBack={() => navigate(previousRoute === 'product-detail' ? 'combos' : previousRoute)}
            onAddToCart={(sel, qty) => {
              if (sel.type === 'combo') {
                addComboToCart(sel.item, qty);
              } else {
                addProductToCart(sel.item, qty);
              }
            }}
            onBuyNow={(sel, qty) => {
              if (sel.type === 'combo') {
                handleBuyComboNow(sel.item, qty);
              } else {
                handleBuyProductNow(sel.item, qty);
              }
            }}
            onSelectRelated={(sel) => {
              setDetailSelection(sel);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCreateGreeting={() => navigate('create-greeting')}
          />
        )}

        {route === 'create-greeting' && (
          <CreateGreetingView
            combos={combos}
            isSignedIn={Boolean(user)}
            initialToken={claimTokenForCreator}
            initialSlot={initialCreatorSlot}
            initialReceiverName={initialReceiverPrefill}
            initialMessage={initialMessagePrefill}
            onBackHome={() => navigate('home')}
            onOpenOnTree={(token, slot) => triggerOpenGreetingOnTree(token, slot)}
            onOpenSavedWishes={() => navigate('account', 'wishes-fortune')}
            onGreetingCreated={async (token, info) => {
              trackCampaignEvent('create_greeting', '/gui-loi-chuc', token);
              if (user && info) {
                try {
                  const id = buildDeterministicSavedId(user.uid, 'qr_greeting', token);
                  const rec = await upsertUserSavedItem({
                    id,
                    userId: user.uid,
                    kind: 'qr_greeting',
                    refId: token,
                    title: `${info.senderName} → ${info.receiverName}`,
                    subtitle: `Mã QR: ${formatGiftCodeDisplay(token)} · Bao #${info.envelopeSlot}`,
                    content: info.message,
                    metaJson: JSON.stringify({
                      comboId: info.comboId,
                      envelopeSlot: info.envelopeSlot,
                    }),
                  });
                  setSavedItems((prev) => [rec, ...prev.filter((s) => s.id !== rec.id)]);
                } catch {
                  // Non-blocking save failure
                }
              }
            }}
          />
        )}

        {route === 'about' && (
          <About settings={settings} onNavigate={(nextRoute) => navigate(nextRoute)} />
        )}

        {route === 'contact' && (
          <Contact
            settings={settings}
            onSocialClick={(network) =>
              trackCampaignEvent('click_social_link', '/lien-he', network)
            }
          />
        )}

        {route === 'privacy-policy' && (
          <PrivacyPolicy settings={settings} onNavigate={(nextRoute) => navigate(nextRoute)} />
        )}

        {route === 'terms-of-service' && (
          <TermsOfService settings={settings} onNavigate={(nextRoute) => navigate(nextRoute)} />
        )}

        {route === 'zodiac-cards' && (
          <ZodiacCardsGallery onBackHome={() => navigate('home')} />
        )}

        {(route === 'account' || route === 'my-orders') && (
          <MyAccountHubView
            user={user}
            adminRole={adminRole}
            initialTab={route === 'my-orders' ? 'orders' : accountInitialTab}
            combos={combos}
            products={products}
            savedItems={savedItems}
            onRefreshSavedItems={refreshSavedItems}
            onToggleSavedCouplet={handleToggleSavedCouplet}
            onDeleteSavedItem={handleDeleteSavedItem}
            onSelectCombo={handleSelectCombo}
            onSelectProduct={handleSelectProduct}
            onAddCombo={(combo) => addComboToCart(combo, 1)}
            onAddProduct={(p) => addProductToCart(p, 1)}
            onBuyComboNow={(combo) => handleBuyComboNow(combo, 1)}
            onBuyProductNow={(p) => handleBuyProductNow(p, 1)}
            onOpenOnTree={(token, slot) => triggerOpenGreetingOnTree(token, slot)}
            onOpenCreateGreeting={() => navigate('create-greeting')}
            onOpenAdminDashboard={() => navigate('admin')}
            onRequestAuth={() => {
              setPendingCheckout(null);
              setAuthContextMsg(
                'Đăng nhập để xem đơn hàng COD, sản phẩm yêu thích, câu đối và lời chúc đã lưu.'
              );
              setAuthModalOpen(true);
            }}
            onExploreCombos={() => navigate('combos')}
          />
        )}

        {route === 'admin' && (
          <AdminDashboardView
            user={user}
            combos={combos}
            products={products}
            calligraphy={calligraphy}
            fortuneItems={fortuneItems}
            settings={settings}
            onRefreshData={loadCatalogData}
            onProductSaved={handleProductSaved}
            onProductDeleted={handleProductDeleted}
            onComboSaved={handleComboSaved}
            onOpenPersonalHub={() => navigate('account', 'orders')}
          />
        )}
      </main>

      <div className="relative z-10">
        <Footer
          settings={settings}
          onNavigate={navigate}
          onSocialClick={(network) =>
            trackCampaignEvent('click_social_link', window.location.pathname, network)
          }
        />
      </div>

      {/* Modals & Drawers */}
      <CalligraphyModal
        isOpen={calligraphyOpen}
        originRect={calligraphyOrigin}
        onClose={() => setCalligraphyOpen(false)}
        items={calligraphy}
        onCompleteCalligraphy={(label) => {
          trackCampaignEvent('complete_calligraphy', window.location.pathname, label);
          playBrushStrokeSfx(sfxMutedRef.current);
          triggerConfetti();
        }}
        onSaveCalligraphyToAccount={async (payload) => {
          if (!user) return;
          const refKey = `${payload.character}_${Date.now()}`;
          const id = buildDeterministicSavedId(user.uid, 'calligraphy', refKey);
          const rec = await upsertUserSavedItem({
            id,
            userId: user.uid,
            kind: 'calligraphy',
            refId: refKey,
            title: payload.character,
            subtitle: `${payload.reading}${payload.recipientName ? ` · Tặng: ${payload.recipientName}` : ''}`,
            content: `${payload.meaning}\n“${payload.blessing}”`,
          });
          setSavedItems((prev) => [rec, ...prev]);
          showToast(`Đã lưu chữ "${payload.character}" vào Không gian cá nhân`);
        }}
        onCreateQrFromWish={(prefill) => {
          setClaimTokenForCreator(undefined);
          setInitialCreatorSlot(undefined);
          setInitialReceiverPrefill(prefill.recipientName);
          setInitialMessagePrefill(prefill.message);
          navigate('create-greeting');
        }}
      />

      <FortuneModal
        isOpen={fortuneOpen}
        originRect={fortuneOrigin}
        onClose={() => setFortuneOpen(false)}
        items={fortuneItems}
        onStartFortune={(zodiac, aspect) => {
          trackCampaignEvent('start_fortune', window.location.pathname, `${zodiac}-${aspect}`);
          playFortuneShakeSfx(sfxMutedRef.current);
          triggerConfetti();
        }}
        onSaveFortuneToAccount={async (payload) => {
          if (!user) return;
          const refKey = `${payload.birthDateSolar}_${Date.now()}`;
          const id = buildDeterministicSavedId(user.uid, 'fortune', refKey);
          const rec = await upsertUserSavedItem({
            id,
            userId: user.uid,
            kind: 'fortune',
            refId: refKey,
            title: `${payload.fullName} · ${payload.canChi}`,
            subtitle: `Mệnh ${payload.napAmName} (${payload.element}) · Xuân 2027`,
            content: `${payload.reading2027}\nLời khuyên: ${payload.advice2027}\n“${payload.blessing2027}”`,
          });
          setSavedItems((prev) => [rec, ...prev]);
          showToast('Đã lưu lá số Luận Xuân 2027 vào Không gian cá nhân');
        }}
      />

      <LiXiQuizModal
        isOpen={isLiXiQuizOpen}
        originRect={liXiQuizOrigin}
        onClose={() => setIsLiXiQuizOpen(false)}
        onOpenCreateGreeting={() => {
          setIsLiXiQuizOpen(false);
          setClaimTokenForCreator(undefined);
          setInitialCreatorSlot(undefined);
          setInitialReceiverPrefill(undefined);
          setInitialMessagePrefill(undefined);
          navigate('create-greeting');
        }}
      />

      <ChildrenGamesHubModal
        isOpen={isChildrenHubOpen}
        originRect={childrenHubOrigin}
        onClose={() => setIsChildrenHubOpen(false)}
        onSelectGame={(gameId) => {
          setIsChildrenHubOpen(false);
          setActiveChildGame(gameId);
        }}
      />

      <TetMemoryGameModal
        isOpen={activeChildGame === 'memory'}
        originRect={childrenHubOrigin}
        onClose={() => setActiveChildGame(null)}
        onOpenCreateGreeting={() => {
          setActiveChildGame(null);
          setClaimTokenForCreator(undefined);
          setInitialCreatorSlot(undefined);
          setInitialReceiverPrefill(undefined);
          setInitialMessagePrefill(undefined);
          navigate('create-greeting');
        }}
      />

      <GoatWhackGameModal
        isOpen={activeChildGame === 'whack'}
        onClose={() => setActiveChildGame(null)}
      />

      <CoupletMatchGameModal
        isOpen={activeChildGame === 'couplet'}
        onClose={() => setActiveChildGame(null)}
      />

      <GoatHurdleRunGameModal
        isOpen={activeChildGame === 'runner'}
        onClose={() => setActiveChildGame(null)}
      />

      <GreetingModal
        isOpen={Boolean(openedGreeting)}
        onClose={() => {
          setOpenedGreeting(null);
          setActiveEnvelopeSlot(null);
        }}
        greeting={openedGreeting?.greeting ?? null}
        tokenDoc={openedGreeting?.tokenDoc ?? null}
        combo={openedCombo}
        onShareTracked={() =>
          trackCampaignEvent(
            'share_greeting',
            window.location.pathname,
            openedGreeting?.greeting.token
          )
        }
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        combos={combos}
        products={products}
        onSelect={(sel) => {
          if (sel.type === 'combo') handleSelectCombo(sel.item);
          else handleSelectProduct(sel.item);
        }}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={(id, delta) => {
          playStepTickSfx(delta > 0, sfxMutedRef.current);
          setCart((prev) =>
            prev
              .map((item) =>
                item.id === id ? { ...item, quantity: item.quantity + delta } : item
              )
              .filter((item) => item.quantity > 0)
          );
        }}
        onRemoveItem={(id) => {
          playSoftRemoveSfx(sfxMutedRef.current);
          setCart((prev) => prev.filter((item) => item.id !== id));
        }}
        onCheckout={() => {
          setCartOpen(false);
          const orderItems: OrderItem[] = cart.map((item) => ({
            itemType: item.itemType,
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            ...(item.image ? { image: item.image } : {}),
          }));
          startPurchaseFlow(
            orderItems,
            'cart',
            'Giỏ hàng của bạn được giữ nguyên. Đăng nhập để nhập thông tin giao hàng COD.'
          );
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        title={
          pendingCheckout ? 'Đăng nhập để hoàn tất đơn hàng' : 'Đăng nhập tài khoản MyOrion'
        }
        contextMessage={authContextMsg}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingCheckout(null);
        }}
        onSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setAuthModalOpen(false);
          trackGaEvent('login', { method: loggedInUser.providerData[0]?.providerId || 'email' });
          if (pendingCheckout) {
            setCheckoutState({
              isOpen: true,
              items: pendingCheckout.items,
              sourceMode: pendingCheckout.sourceMode,
            });
            setPendingCheckout(null);
          }
        }}
      />

      <CheckoutModal
        isOpen={checkoutState.isOpen}
        user={user}
        items={checkoutState.items}
        sourceMode={checkoutState.sourceMode}
        onClose={() =>
          setCheckoutState((prev) => ({
            ...prev,
            isOpen: false,
          }))
        }
        onOrderCreated={(order, sourceMode) => {
          if (sourceMode === 'cart') {
            setCart([]);
          }
          trackGaEvent('purchase', {
            transaction_id: order.orderCode,
            currency: 'VND',
            value: order.totalAmount,
            items: order.items.map((i) => ({
              item_id: i.id,
              item_name: i.name,
              price: i.price,
              quantity: i.quantity,
            })),
          });
          playOrderCelebrationSfx(sfxMutedRef.current);
          triggerConfetti();
          showToast('Đặt đơn hàng COD thành công!');
        }}
        onViewMyOrders={() => navigate('my-orders', 'orders')}
      />

      <AIChatWidget
        onNavigate={(nextRoute) => navigate(nextRoute)}
      />

      <TetMusicPlayer
        volume={musicVolume}
        onVolumeChange={handleMusicVolumeChange}
        sfxMuted={sfxMuted}
        onToggleSfxMute={handleToggleSfxMute}
      />

      {/* Non-blocking subtle confirmation toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-32 sm:bottom-36 right-2.5 sm:right-5 z-50 max-w-[calc(100vw-20px)] rounded-xl bg-[#4A0E19] text-[#FFF6E5] px-4 py-3 text-xs sm:text-sm font-medium shadow-lg border border-[#D4AF37]/70"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
