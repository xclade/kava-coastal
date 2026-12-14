"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { siteConfig, type CurrencyCode } from "@/config/site";
import { browserGraphQL } from "@/lib/xclade/client";
import {
  ADD_CART_LINE_ITEMS_BULK_MUTATION,
  ADD_CART_LINE_ITEM_MUTATION,
  ADD_CART_PROMOTIONS_MUTATION,
  CREATE_CART_MUTATION,
  LOGIN_CUSTOMER_MUTATION,
  REGISTER_CUSTOMER_MUTATION,
  REMOVE_CART_LINE_ITEM_MUTATION,
  REMOVE_CART_PROMOTIONS_MUTATION,
  UPDATE_CART_LINE_ITEM_MUTATION,
  UPDATE_CART_MUTATION,
} from "@/lib/xclade/mutations";
import { GET_CART_QUERY } from "@/lib/xclade/queries";
import type { Product, XcladeCart, XcladeCustomer } from "@/lib/xclade/types";

export interface CartItem {
  key: string;
  lineId?: string;
  variantId: string;
  productId: string;
  slug: string;
  title: string;
  image: string;
  color: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
}

export interface AddToCartInput {
  product: Product;
  variantId?: string;
  color?: string;
  size?: string;
  quantity?: number;
  openDrawer?: boolean;
}

interface ToastMessage {
  id: number;
  text: string;
}

interface StoreContextValue {
  mode: "live" | "demo";
  cartId: string | null;
  regionId: string | null;
  busyCart: boolean;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  total: number;
  promoCode: string | null;
  promoLabel: string | null;
  orderNote: string;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  currency: CurrencyCode;
  wishlistIds: string[];
  customer: XcladeCustomer | null;
  customerToken: string | null;
  toast: ToastMessage | null;

  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  setCurrency: (code: CurrencyCode) => void;
  setOrderNote: (note: string) => void;
  addToCart: (input: AddToCartInput) => Promise<void>;
  addManyToCart: (inputs: AddToCartInput[], autoPromoCode?: string) => Promise<void>;
  updateQuantity: (key: string, quantity: number) => Promise<void>;
  removeFromCart: (key: string) => Promise<void>;
  clearCart: () => void;
  applyPromoCode: (rawCode: string) => Promise<{ ok: boolean; message: string }>;
  removePromoCode: () => Promise<void>;
  toggleWishlist: (productId: string, title?: string) => void;
  isWishlisted: (productId: string) => boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (input: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  showToast: (text: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_CART_KEY = "xclade_starter_cart_v1";
const STORAGE_CART_ID_KEY = "xclade_starter_cart_id_v1";
const STORAGE_WISHLIST_KEY = "xclade_starter_wishlist_v1";
const STORAGE_CURRENCY_KEY = "xclade_starter_currency_v1";
const STORAGE_AUTH_KEY = "xclade_starter_auth_v1";

function mapXcladeCartItems(cart: XcladeCart): CartItem[] {
  return (cart.items ?? []).map((line) => {
    const parts = String(line.variant_title || "")
      .split("/")
      .map((s) => s.trim());
    return {
      key: line.id,
      lineId: line.id,
      variantId: line.variant_id,
      productId: line.product_id || line.variant_id,
      slug: line.product_handle || "all",
      title: line.product_title || line.title,
      image: line.thumbnail || "/images/products/jacket-corduroy-bark.jpg",
      color: parts.length >= 2 ? parts[0] : "Standard",
      size: parts.length >= 2 ? parts[1] : parts[0] || "OS",
      price: Number(line.unit_price) || 0,
      compareAtPrice: line.compare_at_unit_price ?? undefined,
      quantity: Number(line.quantity) || 1,
    };
  });
}

export function StoreProvider({
  children,
  mode,
  defaultRegionId,
}: {
  children: React.ReactNode;
  mode: "live" | "demo";
  defaultRegionId?: string | null;
}) {
  const [cartId, setCartId] = useState<string | null>(null);
  const [liveCart, setLiveCart] = useState<XcladeCart | null>(null);
  const [busyCart, setBusyCart] = useState(false);

  const [demoItems, setDemoItems] = useState<CartItem[]>([]);
  const [demoPromoCode, setDemoPromoCode] = useState<string | null>(null);
  const [orderNote, setOrderNoteState] = useState<string>("");

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [customer, setCustomer] = useState<XcladeCustomer | null>(null);
  const [customerToken, setCustomerToken] = useState<string | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted state & live Xclade cart
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const savedWish = window.localStorage.getItem(STORAGE_WISHLIST_KEY);
        if (savedWish) {
          const parsed = JSON.parse(savedWish);
          if (Array.isArray(parsed)) setWishlistIds(parsed);
        }

        const savedCurrency = window.localStorage.getItem(
          STORAGE_CURRENCY_KEY
        ) as CurrencyCode | null;
        if (
          savedCurrency &&
          siteConfig.currencies.some((c) => c.code === savedCurrency)
        ) {
          setCurrencyState(savedCurrency);
        }

        const savedAuth = window.localStorage.getItem(STORAGE_AUTH_KEY);
        let restoredToken: string | null = null;
        if (savedAuth) {
          const parsed = JSON.parse(savedAuth) as {
            token?: string;
            customer?: XcladeCustomer;
          };
          if (parsed.token && parsed.customer) {
            restoredToken = parsed.token;
            setCustomerToken(parsed.token);
            setCustomer(parsed.customer);
          }
        }

        if (mode === "live") {
          const savedCartId = window.localStorage.getItem(STORAGE_CART_ID_KEY);
          if (savedCartId) {
            const res = await browserGraphQL<{ cart?: XcladeCart | null }>(
              GET_CART_QUERY,
              { id: savedCartId },
              restoredToken
            );
            if (!cancelled && res.ok && res.data?.cart) {
              setCartId(res.data.cart.id);
              setLiveCart(res.data.cart);
              const note = res.data.cart.metadata?.order_note;
              if (typeof note === "string") setOrderNoteState(note);
            }
          }
        } else {
          const savedCart = window.localStorage.getItem(STORAGE_CART_KEY);
          if (savedCart) {
            const parsed = JSON.parse(savedCart) as {
              items?: CartItem[];
              promoCode?: string | null;
              orderNote?: string;
            };
            if (Array.isArray(parsed.items)) setDemoItems(parsed.items);
            if (parsed.promoCode) setDemoPromoCode(parsed.promoCode);
            if (parsed.orderNote) setOrderNoteState(parsed.orderNote);
          }
        }
      } catch {
        // Ignore storage errors in private browsing
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [mode]);

  useEffect(() => {
    if (!hydrated || mode !== "demo") return;
    try {
      window.localStorage.setItem(
        STORAGE_CART_KEY,
        JSON.stringify({ items: demoItems, promoCode: demoPromoCode, orderNote })
      );
    } catch {
      // Ignore
    }
  }, [demoItems, demoPromoCode, orderNote, hydrated, mode]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore
    }
  }, [wishlistIds, hydrated]);

  // Global Cmd+K / Ctrl+K shortcut for search & Escape to close overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsCartOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2600);
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem(STORAGE_CURRENCY_KEY, code);
    } catch {
      // Ignore
    }
  }, []);

  const ensureLiveCartId = useCallback(async (): Promise<string | null> => {
    if (cartId) return cartId;
    const input: Record<string, unknown> = {
      currency_code: currency.toLowerCase(),
    };
    if (defaultRegionId) input.region_id = defaultRegionId;

    const res = await browserGraphQL<{ createCart?: XcladeCart }>(
      CREATE_CART_MUTATION,
      { input },
      customerToken
    );
    const created = res.data?.createCart;
    if (res.ok && created?.id) {
      setCartId(created.id);
      setLiveCart(created);
      try {
        window.localStorage.setItem(STORAGE_CART_ID_KEY, created.id);
      } catch {
        // Ignore
      }
      return created.id;
    }
    showToast(res.error || "Unable to create cart");
    return null;
  }, [cartId, currency, defaultRegionId, customerToken, showToast]);

  const resolveVariant = useCallback((input: AddToCartInput): CartItem => {
    const chosenColor = input.color ?? input.product.colors[0]?.name ?? "Default";
    const chosenSize = input.size ?? input.product.sizes[0] ?? "OS";
    const matchedVar =
      (input.variantId
        ? input.product.variants.find((v) => v.id === input.variantId)
        : undefined) ??
      input.product.variants.find(
        (v) => v.color === chosenColor && v.size === chosenSize
      ) ??
      input.product.variants[0];

    const colorMatch = input.product.colors.find((c) => c.name === chosenColor);
    const variantId = matchedVar?.id ?? `${input.product.id}_${chosenColor}_${chosenSize}`;
    const key = `${input.product.id}__${chosenColor}__${chosenSize}`;

    return {
      key,
      variantId,
      productId: input.product.id,
      slug: input.product.slug,
      title: input.product.title,
      image: colorMatch?.image ?? input.product.gallery[0],
      color: chosenColor,
      size: chosenSize,
      price: matchedVar?.price ?? input.product.price,
      compareAtPrice: matchedVar?.compareAtPrice ?? input.product.compareAtPrice,
      quantity: input.quantity ?? 1,
    };
  }, []);

  const addToCart = useCallback(
    async (input: AddToCartInput) => {
      const next = resolveVariant(input);

      if (mode === "live") {
        setBusyCart(true);
        try {
          const activeId = await ensureLiveCartId();
          if (!activeId) return;
          const res = await browserGraphQL<{ addCartLineItem?: XcladeCart }>(
            ADD_CART_LINE_ITEM_MUTATION,
            {
              cart_id: activeId,
              input: { variant_id: next.variantId, quantity: next.quantity },
            },
            customerToken
          );
          if (res.ok && res.data?.addCartLineItem) {
            setLiveCart(res.data.addCartLineItem);
            if (input.openDrawer !== false) setIsCartOpen(true);
            else showToast(`Added ${next.title} (${next.size}) to bag`);
          } else {
            showToast(res.error || "Could not add item to bag");
          }
        } finally {
          setBusyCart(false);
        }
        return;
      }

      setDemoItems((prev) => {
        const existing = prev.find((i) => i.key === next.key);
        if (existing) {
          return prev.map((i) =>
            i.key === next.key ? { ...i, quantity: i.quantity + next.quantity } : i
          );
        }
        return [...prev, next];
      });
      if (input.openDrawer !== false) setIsCartOpen(true);
      else showToast(`Added ${next.title} (${next.size}) to bag`);
    },
    [mode, resolveVariant, ensureLiveCartId, customerToken, showToast]
  );

  const addManyToCart = useCallback(
    async (inputs: AddToCartInput[], autoPromoCode?: string) => {
      const resolved = inputs.map(resolveVariant);

      if (mode === "live") {
        setBusyCart(true);
        try {
          const activeId = await ensureLiveCartId();
          if (!activeId) return;
          const res = await browserGraphQL<{ addCartLineItemsBulk?: XcladeCart }>(
            ADD_CART_LINE_ITEMS_BULK_MUTATION,
            {
              cart_id: activeId,
              items: resolved.map((r) => ({
                variant_id: r.variantId,
                quantity: r.quantity,
              })),
            },
            customerToken
          );
          if (res.ok && res.data?.addCartLineItemsBulk) {
            setLiveCart(res.data.addCartLineItemsBulk);
            if (autoPromoCode) {
              const promoRes = await browserGraphQL<{ addCartPromotions?: XcladeCart }>(
                ADD_CART_PROMOTIONS_MUTATION,
                { cart_id: activeId, promo_codes: [autoPromoCode] },
                customerToken
              );
              if (promoRes.ok && promoRes.data?.addCartPromotions) {
                setLiveCart(promoRes.data.addCartPromotions);
              }
            }
            setIsCartOpen(true);
          } else {
            showToast(res.error || "Could not add items to bag");
          }
        } finally {
          setBusyCart(false);
        }
        return;
      }

      setDemoItems((prev) => {
        const map = new Map(prev.map((i) => [i.key, { ...i }]));
        for (const item of resolved) {
          const existing = map.get(item.key);
          if (existing) existing.quantity += item.quantity;
          else map.set(item.key, item);
        }
        return Array.from(map.values());
      });
      if (autoPromoCode && siteConfig.promo.demoCodes[autoPromoCode]) {
        setDemoPromoCode(autoPromoCode);
      }
      setIsCartOpen(true);
    },
    [mode, resolveVariant, ensureLiveCartId, customerToken, showToast]
  );

  const updateQuantity = useCallback(
    async (key: string, quantity: number) => {
      if (mode === "live" && cartId) {
        setBusyCart(true);
        try {
          if (quantity <= 0) {
            const res = await browserGraphQL<{ removeCartLineItem?: XcladeCart }>(
              REMOVE_CART_LINE_ITEM_MUTATION,
              { cart_id: cartId, line_id: key },
              customerToken
            );
            if (res.ok && res.data?.removeCartLineItem) {
              setLiveCart(res.data.removeCartLineItem);
            }
          } else {
            const res = await browserGraphQL<{ updateCartLineItem?: XcladeCart }>(
              UPDATE_CART_LINE_ITEM_MUTATION,
              { cart_id: cartId, line_id: key, input: { quantity } },
              customerToken
            );
            if (res.ok && res.data?.updateCartLineItem) {
              setLiveCart(res.data.updateCartLineItem);
            }
          }
        } finally {
          setBusyCart(false);
        }
        return;
      }

      setDemoItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => i.key !== key)
          : prev.map((i) => (i.key === key ? { ...i, quantity } : i))
      );
    },
    [mode, cartId, customerToken]
  );

  const removeFromCart = useCallback(
    async (key: string) => {
      await updateQuantity(key, 0);
    },
    [updateQuantity]
  );

  const clearCart = useCallback(() => {
    setDemoItems([]);
    setDemoPromoCode(null);
    setOrderNoteState("");
    setLiveCart(null);
    setCartId(null);
    try {
      window.localStorage.removeItem(STORAGE_CART_ID_KEY);
      window.localStorage.removeItem(STORAGE_CART_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const setOrderNote = useCallback(
    (note: string) => {
      setOrderNoteState(note);
      if (mode === "live" && cartId) {
        void browserGraphQL(
          UPDATE_CART_MUTATION,
          { id: cartId, input: { metadata: { order_note: note } } },
          customerToken
        );
      }
    },
    [mode, cartId, customerToken]
  );

  const applyPromoCode = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, message: "Enter a promo code." };

      if (mode === "live") {
        const activeId = await ensureLiveCartId();
        if (!activeId) return { ok: false, message: "Unable to initialize cart." };
        const res = await browserGraphQL<{ addCartPromotions?: XcladeCart }>(
          ADD_CART_PROMOTIONS_MUTATION,
          { cart_id: activeId, promo_codes: [code] },
          customerToken
        );
        if (res.ok && res.data?.addCartPromotions) {
          setLiveCart(res.data.addCartPromotions);
          return { ok: true, message: `${code} applied` };
        }
        return { ok: false, message: res.error || "Promo code not valid." };
      }

      const match = siteConfig.promo.demoCodes[code];
      if (!match) {
        return {
          ok: false,
          message: "Code not recognized. Try COAST20 or WELCOME15.",
        };
      }
      setDemoPromoCode(code);
      return { ok: true, message: `${code} applied (${match.percentOff}% off)` };
    },
    [mode, ensureLiveCartId, customerToken]
  );

  const removePromoCode = useCallback(async () => {
    if (mode === "live" && cartId && liveCart?.promotions?.[0]?.code) {
      const code = liveCart.promotions[0].code;
      const res = await browserGraphQL<{ removeCartPromotions?: XcladeCart }>(
        REMOVE_CART_PROMOTIONS_MUTATION,
        { cart_id: cartId, promo_codes: [code] },
        customerToken
      );
      if (res.ok && res.data?.removeCartPromotions) {
        setLiveCart(res.data.removeCartPromotions);
      }
      return;
    }
    setDemoPromoCode(null);
  }, [mode, cartId, liveCart, customerToken]);

  const toggleWishlist = useCallback(
    (productId: string, title?: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (title) showToast(`Removed ${title} from saved items`);
          return prev.filter((id) => id !== productId);
        }
        if (title) showToast(`Saved ${title} to wishlist`);
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      if (mode === "live") {
        const res = await browserGraphQL<{
          login?: { token?: string; customer?: XcladeCustomer };
        }>(LOGIN_CUSTOMER_MUTATION, { email, password });
        if (res.ok && res.data?.login?.token && res.data.login.customer) {
          setCustomerToken(res.data.login.token);
          setCustomer(res.data.login.customer);
          try {
            window.localStorage.setItem(
              STORAGE_AUTH_KEY,
              JSON.stringify({
                token: res.data.login.token,
                customer: res.data.login.customer,
              })
            );
          } catch {
            // Ignore
          }
          showToast(`Welcome back, ${res.data.login.customer.first_name || email}`);
          return { ok: true };
        }
        return { ok: false, error: res.error || "Invalid email or password" };
      }

      const demoUser: XcladeCustomer = {
        id: "demo_cust_1",
        email,
        first_name: email.split("@")[0] || "Guest",
        last_name: "Demo",
      };
      setCustomer(demoUser);
      setCustomerToken("demo_token");
      try {
        window.localStorage.setItem(
          STORAGE_AUTH_KEY,
          JSON.stringify({ token: "demo_token", customer: demoUser })
        );
      } catch {
        // Ignore
      }
      showToast(`Signed in (Demo Mode) as ${demoUser.first_name}`);
      return { ok: true };
    },
    [mode, showToast]
  );

  const register = useCallback(
    async (input: {
      email: string;
      password: string;
      first_name: string;
      last_name: string;
    }) => {
      if (mode === "live") {
        const created = await browserGraphQL<{ createCustomer?: XcladeCustomer }>(
          REGISTER_CUSTOMER_MUTATION,
          { input }
        );
        if (!created.ok || !created.data?.createCustomer) {
          return { ok: false, error: created.error || "Unable to create account" };
        }
        return login(input.email, input.password);
      }
      return login(input.email, input.password);
    },
    [mode, login]
  );

  const logout = useCallback(() => {
    setCustomer(null);
    setCustomerToken(null);
    try {
      window.localStorage.removeItem(STORAGE_AUTH_KEY);
    } catch {
      // Ignore
    }
    showToast("Signed out");
  }, [showToast]);

  // Derived totals (live Xclade cart vs local Demo Mode)
  const items = useMemo(
    () => (mode === "live" && liveCart ? mapXcladeCartItems(liveCart) : demoItems),
    [mode, liveCart, demoItems]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const subtotal = useMemo(() => {
    if (mode === "live" && liveCart) return Number(liveCart.subtotal) || 0;
    return items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }, [mode, liveCart, items]);

  const promoCode =
    mode === "live" ? liveCart?.promotions?.[0]?.code ?? null : demoPromoCode;

  const promoInfo =
    mode === "demo" && demoPromoCode
      ? siteConfig.promo.demoCodes[demoPromoCode]
      : null;

  const discountAmount = useMemo(() => {
    if (mode === "live" && liveCart) return Number(liveCart.discount_total) || 0;
    return promoInfo
      ? Math.round(subtotal * (promoInfo.percentOff / 100) * 100) / 100
      : 0;
  }, [mode, liveCart, promoInfo, subtotal]);

  const total = useMemo(() => {
    if (mode === "live" && liveCart) return Number(liveCart.total) || 0;
    return Math.max(0, subtotal - discountAmount);
  }, [mode, liveCart, subtotal, discountAmount]);

  const value: StoreContextValue = {
    mode,
    cartId,
    regionId: liveCart?.region_id ?? defaultRegionId ?? null,
    busyCart,
    items,
    itemCount,
    subtotal,
    discountAmount,
    total,
    promoCode,
    promoLabel: promoInfo?.label ?? (promoCode ? "Promotion" : null),
    orderNote,
    isCartOpen,
    isSearchOpen,
    currency,
    wishlistIds,
    customer,
    customerToken,
    toast,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    openSearch: () => setIsSearchOpen(true),
    closeSearch: () => setIsSearchOpen(false),
    setCurrency,
    setOrderNote,
    addToCart,
    addManyToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
    toggleWishlist,
    isWishlisted,
    login,
    register,
    logout,
    showToast,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="animate-pop-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-pine px-5 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          {toast.text}
        </div>
      ) : null}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
