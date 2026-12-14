"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Lock, ShieldCheck, Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useStore } from "@/context/store-context";
import { browserGraphQL } from "@/lib/xclade/client";
import {
  ADD_CART_SHIPPING_METHOD_MUTATION,
  CALCULATE_CART_TAXES_MUTATION,
  COMPLETE_CART_MUTATION,
  CREATE_PAYMENT_COLLECTION_MUTATION,
  INITIALIZE_PAYMENT_SESSION_MUTATION,
  UPDATE_CART_MUTATION,
} from "@/lib/xclade/mutations";
import {
  PAYMENT_PROVIDERS_QUERY,
  SHIPPING_OPTIONS_QUERY,
} from "@/lib/xclade/queries";
import type {
  XcladePaymentProvider,
  XcladeShippingOption,
} from "@/lib/xclade/types";
import { cn, formatMoney } from "@/lib/utils";

export default function CheckoutPage() {
  const {
    mode,
    cartId,
    regionId,
    customerToken,
    items,
    subtotal,
    discountAmount,
    total,
    promoCode,
    currency,
    orderNote,
    applyPromoCode,
    clearCart,
  } = useStore();

  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">(
    "standard"
  );
  const [liveShippingOptions, setLiveShippingOptions] = useState<
    XcladeShippingOption[]
  >([]);
  const [selectedLiveOptionId, setSelectedLiveOptionId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [orderPlaced, setOrderPlaced] = useState<{
    orderNumber: string;
    email: string;
    totalPaid: number;
    live: boolean;
  } | null>(null);

  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
  });

  // Load real Xclade GraphQL shipping options when connected to a live store
  useEffect(() => {
    if (mode !== "live" || !cartId) return;
    let cancelled = false;
    async function loadShipping() {
      const res = await browserGraphQL<{
        shippingOptions?: { shipping_options?: XcladeShippingOption[] };
      }>(SHIPPING_OPTIONS_QUERY, { cart_id: cartId }, customerToken);
      const opts = res.data?.shippingOptions?.shipping_options ?? [];
      if (!cancelled && opts.length > 0) {
        setLiveShippingOptions(opts);
        setSelectedLiveOptionId(opts[0].id);
      }
    }
    void loadShipping();
    return () => {
      cancelled = true;
    };
  }, [mode, cartId, customerToken]);

  const qualifiesFree = total >= siteConfig.shipping.freeThreshold;
  const activeLiveShipping = liveShippingOptions.find(
    (o) => o.id === selectedLiveOptionId
  );
  const shippingCost =
    mode === "live" && activeLiveShipping
      ? Number(
          activeLiveShipping.calculated_price?.calculated_amount ??
            activeLiveShipping.amount ??
            0
        )
      : qualifiesFree
        ? 0
        : shippingMethod === "express"
          ? siteConfig.shipping.expressRate
          : siteConfig.shipping.standardRate;

  const estimatedTax = Math.round(total * 0.0825 * 100) / 100;
  const grandTotal = total + shippingCost + estimatedTax;

  const handlePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await applyPromoCode(promoInput);
    setPromoMsg(res.message);
    if (res.ok) setPromoInput("");
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    if (mode === "live" && cartId) {
      setSubmitting(true);
      try {
        const addressPayload = {
          first_name: form.firstName,
          last_name: form.lastName,
          address_1: form.address,
          city: form.city,
          province: form.state,
          postal_code: form.postalCode,
          country_code: "us",
        };

        // 1. Attach customer email & shipping/billing address to cart
        const updateRes = await browserGraphQL(
          UPDATE_CART_MUTATION,
          {
            id: cartId,
            input: {
              email: form.email,
              shipping_address: addressPayload,
              billing_address: addressPayload,
            },
          },
          customerToken
        );
        if (!updateRes.ok) {
          throw new Error(updateRes.error || "Failed to save shipping address");
        }

        // 2. Attach selected shipping option if available
        if (selectedLiveOptionId) {
          await browserGraphQL(
            ADD_CART_SHIPPING_METHOD_MUTATION,
            { cart_id: cartId, input: { option_id: selectedLiveOptionId } },
            customerToken
          );
        }

        // 3. Calculate live store taxes
        await browserGraphQL(
          CALCULATE_CART_TAXES_MUTATION,
          { cart_id: cartId },
          customerToken
        );

        // 4. Create payment collection & initialize default enabled payment provider
        const pcRes = await browserGraphQL<{
          createPaymentCollection?: { id: string };
        }>(CREATE_PAYMENT_COLLECTION_MUTATION, { cart_id: cartId }, customerToken);
        const pcId = pcRes.data?.createPaymentCollection?.id;

        if (pcId && regionId) {
          const provRes = await browserGraphQL<{
            paymentProviders?: { payment_providers?: XcladePaymentProvider[] };
          }>(PAYMENT_PROVIDERS_QUERY, { region_id: regionId }, customerToken);
          const enabledProvider =
            provRes.data?.paymentProviders?.payment_providers?.find(
              (p) => p.is_enabled !== false
            ) ?? provRes.data?.paymentProviders?.payment_providers?.[0];
          if (enabledProvider?.id) {
            await browserGraphQL(
              INITIALIZE_PAYMENT_SESSION_MUTATION,
              {
                payment_collection_id: pcId,
                input: { provider_id: enabledProvider.id },
              },
              customerToken
            );
          }
        }

        // 5. Complete cart -> Order
        const completeRes = await browserGraphQL<{
          completeCart?: {
            id?: string;
            display_id?: number;
            custom_display_id?: string;
            total?: number;
          };
        }>(COMPLETE_CART_MUTATION, { cart_id: cartId }, customerToken);

        if (!completeRes.ok || !completeRes.data?.completeCart) {
          throw new Error(
            completeRes.error ||
              "Order completion requires an active payment session (e.g. Stripe Elements or manual/PO provider enabled in Xclade Admin)."
          );
        }

        const order = completeRes.data.completeCart;
        setOrderPlaced({
          orderNumber:
            order.custom_display_id ||
            (order.display_id ? `#${order.display_id}` : order.id || "CONFIRMED"),
          email: form.email,
          totalPaid: Number(order.total) || grandTotal,
          live: true,
        });
        clearCart();
      } catch (err) {
        setCheckoutError(
          err instanceof Error ? err.message : "Checkout could not be completed"
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Demo Mode simulation
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setOrderPlaced({
      orderNumber: `KOVA-${randomNum}`,
      email: form.email || "guest@example.com",
      totalPaid: grandTotal,
      live: false,
    });
    clearCart();
  };

  if (orderPlaced) {
    return (
      <div className="container-store py-20">
        <div className="mx-auto max-w-lg rounded-3xl border border-hairline bg-surface p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-5 text-xs font-bold tracking-[0.14em] text-pine uppercase">
            {orderPlaced.live ? "ORDER CONFIRMED" : "DEMO ORDER CONFIRMED"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink">
            Thank you for your order
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Order{" "}
            <strong className="font-semibold text-ink">
              {orderPlaced.orderNumber}
            </strong>{" "}
            for{" "}
            <strong className="font-semibold tabular-nums text-ink">
              {formatMoney(orderPlaced.totalPaid, currency)}
            </strong>{" "}
            {orderPlaced.live
              ? `has been placed via Xclade GraphQL. Confirmation sent to ${orderPlaced.email}.`
              : `has been simulated locally (Demo Mode). Set XCLADE_STORE_URL in .env.local to place live orders.`}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/collections/all"
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-pine"
            >
              Continue Shopping
            </Link>
            <Link
              href="/"
              className="rounded-full border border-hairline bg-white px-6 py-3 text-sm font-semibold text-ink hover:border-ink"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-store py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">
          Your bag is currently empty
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Add garments to your bag before proceeding to checkout.
        </p>
        <Link
          href="/collections/all"
          className="mt-6 inline-flex rounded-full bg-ink px-7 py-3 text-sm font-semibold text-white hover:bg-pine"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="container-store py-10 pb-20">
      <div className="mb-8 flex items-center justify-between border-b border-hairline pb-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] text-pine uppercase">
            {mode === "live"
              ? "XCLADE GRAPHQL CHECKOUT"
              : "DEMO CHECKOUT FLOW"}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">
            Checkout
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
          <Lock className="h-3.5 w-3.5 text-pine" />
          {mode === "live" ? "Live Store GraphQL" : "Demo Sandbox"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <form
          onSubmit={(e) => void handleSubmitOrder(e)}
          className="space-y-8 lg:col-span-7"
        >
          {checkoutError ? (
            <div className="rounded-2xl border border-sale/30 bg-sale/5 p-4 text-sm text-sale">
              {checkoutError}
            </div>
          ) : null}

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              1. Contact Information
            </h2>
            <div className="mt-4">
              <label
                htmlFor="checkout-email"
                className="block text-xs font-semibold text-ink-secondary"
              >
                Email address
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="alex@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-hairline bg-white px-4 text-sm text-ink outline-none focus:border-pine"
              />
            </div>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              2. Shipping Address
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  First name
                </label>
                <input
                  type="text"
                  required
                  value={form.firstName}
                  onChange={(e) =>
                    setForm({ ...form, firstName: e.target.value })
                  }
                  placeholder="Alex"
                  className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-4 text-sm outline-none focus:border-pine"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Last name
                </label>
                <input
                  type="text"
                  required
                  value={form.lastName}
                  onChange={(e) =>
                    setForm({ ...form, lastName: e.target.value })
                  }
                  placeholder="Rivera"
                  className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-4 text-sm outline-none focus:border-pine"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-secondary">
                  Street address
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  placeholder="742 Ocean View Ave"
                  className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-4 text-sm outline-none focus:border-pine"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Santa Barbara"
                  className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-4 text-sm outline-none focus:border-pine"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) =>
                      setForm({ ...form, state: e.target.value })
                    }
                    placeholder="CA"
                    className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-4 text-sm outline-none focus:border-pine"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary">
                    ZIP
                  </label>
                  <input
                    type="text"
                    required
                    value={form.postalCode}
                    onChange={(e) =>
                      setForm({ ...form, postalCode: e.target.value })
                    }
                    placeholder="93101"
                    className="mt-1.5 h-11 w-full rounded-xl border border-hairline px-4 text-sm outline-none focus:border-pine"
                  />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              3. Delivery Method
            </h2>
            {mode === "live" && liveShippingOptions.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {liveShippingOptions.map((opt) => {
                  const amt = Number(
                    opt.calculated_price?.calculated_amount ?? opt.amount ?? 0
                  );
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedLiveOptionId(opt.id)}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border p-4 text-left transition-colors",
                        selectedLiveOptionId === opt.id
                          ? "border-pine bg-pine/5"
                          : "border-hairline hover:border-ink/40"
                      )}
                    >
                      <span className="text-sm font-semibold text-ink">
                        {opt.name}
                      </span>
                      <span className="text-sm font-bold tabular-nums text-ink">
                        {amt === 0 ? "Free" : formatMoney(amt, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setShippingMethod("standard")}
                  className={cn(
                    "flex items-center justify-between rounded-2xl border p-4 text-left transition-colors",
                    shippingMethod === "standard"
                      ? "border-pine bg-pine/5"
                      : "border-hairline hover:border-ink/40"
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Carbon-Neutral Ground
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      3–5 business days
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-ink">
                    {qualifiesFree
                      ? "Free"
                      : formatMoney(siteConfig.shipping.standardRate, currency)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShippingMethod("express")}
                  className={cn(
                    "flex items-center justify-between rounded-2xl border p-4 text-left transition-colors",
                    shippingMethod === "express"
                      ? "border-pine bg-pine/5"
                      : "border-hairline hover:border-ink/40"
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">Express Air</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      1–2 business days
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-ink">
                    {qualifiesFree
                      ? "Free"
                      : formatMoney(siteConfig.shipping.expressRate, currency)}
                  </span>
                </button>
              </div>
            )}
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-ink">
              4. Payment ({mode === "live" ? "Xclade Payment Session" : "Demo Sandbox"})
            </h2>
            <div className="mt-4 rounded-2xl border border-hairline bg-surface/60 p-5 text-xs leading-relaxed text-ink-secondary">
              <div className="flex items-center gap-2 font-semibold text-ink">
                <ShieldCheck className="h-4 w-4 text-pine" />
                <span>
                  {mode === "live"
                    ? "Runs createPaymentCollection -> initializePaymentSession -> completeCart"
                    : "Zero-setup Demo Mode — configure XCLADE_STORE_URL for live payments"}
                </span>
              </div>
              <p className="mt-1.5">
                {mode === "live"
                  ? "If your store uses Stripe Elements, mount Stripe PaymentElement using the client_secret returned by initializePaymentSession before calling completeCart."
                  : "Click below to test the full order confirmation experience locally without charging a card."}
              </p>
            </div>
          </section>

          <button
            type="submit"
            disabled={submitting}
            className="h-12 w-full rounded-full bg-ink text-sm font-semibold text-white transition-colors duration-150 hover:bg-pine disabled:opacity-50"
          >
            {submitting
              ? "Completing Order..."
              : `${mode === "live" ? "Place Order" : "Place Demo Order"} · ${formatMoney(grandTotal, currency)}`}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="rounded-3xl border border-hairline bg-surface/60 p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold text-ink">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>

            <ul className="mt-5 divide-y divide-hairline">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3.5 py-3.5">
                  <div className="relative h-18 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                    <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-pine px-1 text-[10px] font-bold text-white tabular-nums">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {item.color} · {item.size}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-ink">
                    {formatMoney(item.price * item.quantity, currency)}
                  </span>
                </li>
              ))}
            </ul>

            {orderNote ? (
              <div className="mt-3 rounded-xl bg-white p-3 text-xs text-ink-secondary">
                <span className="font-semibold text-ink">Order note:</span>{" "}
                {orderNote}
              </div>
            ) : null}

            <form
              onSubmit={(e) => void handlePromo(e)}
              className="mt-5 flex gap-2"
            >
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (COAST20, WELCOME15)"
                className="h-10 min-w-0 flex-1 rounded-full border border-hairline bg-white px-4 text-xs outline-none focus:border-pine"
              />
              <button
                type="submit"
                className="h-10 rounded-full bg-pine px-4 text-xs font-semibold text-white hover:bg-pine-hover"
              >
                Apply
              </button>
            </form>
            {promoMsg ? (
              <p className="mt-2 text-xs font-medium text-pine">{promoMsg}</p>
            ) : null}

            <dl className="mt-6 space-y-2.5 border-t border-hairline pt-5 text-sm tabular-nums">
              <div className="flex justify-between text-ink-secondary">
                <dt>Subtotal</dt>
                <dd>{formatMoney(subtotal, currency)}</dd>
              </div>
              {discountAmount > 0 ? (
                <div className="flex justify-between text-success">
                  <dt>Discount ({promoCode})</dt>
                  <dd>-{formatMoney(discountAmount, currency)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between text-ink-secondary">
                <dt>Shipping</dt>
                <dd>
                  {shippingCost === 0
                    ? "Free"
                    : formatMoney(shippingCost, currency)}
                </dd>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <dt>Estimated Tax</dt>
                <dd>{formatMoney(estimatedTax, currency)}</dd>
              </div>
              <div className="flex justify-between border-t border-hairline pt-3 font-display text-lg font-bold text-ink">
                <dt>Total</dt>
                <dd>{formatMoney(grandTotal, currency)}</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-center gap-2 text-xs text-ink-muted">
              <Truck className="h-4 w-4 text-pine" />
              <span>30-day free returns &amp; lifetime repair included</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
