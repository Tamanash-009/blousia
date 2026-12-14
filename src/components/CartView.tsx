/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Trash2, ShoppingBag, ShieldCheck, Tag, CreditCard, ChevronRight, CheckCircle, Printer, Download, MessageSquare } from "lucide-react";
import { Address } from "../types";
import { UserAddress } from "./UserAddress";

export const CartView: React.FC = () => {
  const {
    cart, socialLinks,
    removeFromCart,
    updateCartQuantity,
    profile,
    applyCouponCode,
    removeCoupon,
    appliedCoupon,
    addAddress,
    setActiveTab,
    requireAuth,
  } = useApp();

  const [checkoutStep, setCheckoutStep] = useState<"bag" | "address" | "payment">("bag");
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(
    profile.addresses.find((a) => a.isDefault) || profile.addresses[0] || null
  );

  // Address creation state inside checkout
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  // Totals calculations
  const subtotal = cart.reduce((acc, item) => acc + item.product.sellingPrice * item.quantity, 0);
  const tax = Math.round(subtotal * 0.12); // 12% luxury IGST apparel tax
  const deliveryFee = subtotal > 2000 ? 0 : 150;
  
  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === "percentage") {
      couponDiscount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
    } else {
      couponDiscount = appliedCoupon.discountValue;
    }
  }

  const finalTotal = Math.max(0, subtotal + tax + deliveryFee - couponDiscount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    setCouponSuccess("");
    if (!couponInput.trim()) return;

    const result = applyCouponCode(couponInput, subtotal);
    if (result.success) {
      setCouponSuccess(result.message);
      setCouponInput("");
    } else {
      setCouponError(result.message);
    }
  };


  const draft = selectedAddress ? [
    "Hello Blousia! Could you confirm these pieces and the tailoring date?",
    ...cart.map(({product,quantity,selectedSize,selectedColor}) =>
      [product.name, product.id, selectedSize, selectedColor, "×" + quantity].join(" · ")),
    "Estimate: ₹" + finalTotal.toLocaleString("en-IN"),
    "Please confirm stock, the final price and payment options."
  ].join("\n") : "";
  async function copyDraft() {
    try { await navigator.clipboard.writeText(draft); setNotice("Enquiry copied"); }
    catch { setNotice("Select and copy the message above."); }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Checkout Progress Tracker */}
      <div className="mb-8 flex items-center justify-center gap-2 sm:gap-6 text-xs sm:text-sm">
        <button
          onClick={() => setCheckoutStep("bag")}
          className={`font-semibold transition-all ${checkoutStep === "bag" ? "text-gold-500 underline" : "text-gray-400"}`}
        >
          01. Boutique Bag
        </button>
        <ChevronRight size={14} className="text-gray-300" />
        <button
          onClick={() => cart.length > 0 && requireAuth(() => setCheckoutStep("address"))}
          disabled={cart.length === 0}
          className={`font-semibold transition-all ${checkoutStep === "address" ? "text-gold-500 underline" : "text-gray-400"}`}
        >
          02. Delivery
        </button>
        <ChevronRight size={14} className="text-gray-300" />
        <span className={`font-semibold ${checkoutStep === "payment" ? "text-gold-500 underline" : "text-gray-400"}`}>
          03. Review
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="py-20 text-center">
          <div className="flex justify-center text-gray-300">
            <ShoppingBag size={54} />
          </div>
          <h3 className="mt-4 font-serif text-xl font-bold text-gray-900 dark:text-white">Your Shopping Bag is Empty</h3>
          <p className="mt-1.5 text-xs text-gray-500">Discover premium blouses handcrafted to drape confidence.</p>
          <button
            onClick={() => setActiveTab("catalog")}
            className="mt-6 rounded-xl bg-gold-400 px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-gold-500"
          >
            Explore collections
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          
          {/* Main Left Stage */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* STEP 1: Bag Listing */}
            {checkoutStep === "bag" && (
              <div className="rounded-3xl border border-gray-100 bg-white p-6 dark:border-slate-900 dark:bg-slate-900/30">
                <h3 className="font-serif text-lg font-bold text-gray-900 dark:text-white">Your Selections</h3>
                <div className="mt-6 divide-y divide-gray-100 dark:divide-slate-900">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                      <div className="h-20 w-16 overflow-hidden rounded-xl bg-gray-50 dark:bg-slate-950">
                        <img src={item.product.images[0]} alt={item.product.name} className="h-full w-full object-cover object-top" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-serif text-sm font-semibold text-gray-900 dark:text-white">{item.product.name}</h4>
                        <div className="mt-1 flex gap-3 text-[11px] text-gray-400">
                          <span>Size: <strong>{item.selectedSize}</strong></span>
                          <span>Hue: <strong>{item.selectedColor}</strong></span>
                        </div>
                        <div className="mt-2 flex items-center gap-3">
                          <div className="flex items-center rounded-lg border border-gray-200 px-2 py-0.5 dark:border-slate-800">
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.selectedSize, item.selectedColor, Math.max(1, item.quantity - 1))}
                              className="text-gray-400 hover:text-gray-800 disabled:opacity-40"
                              disabled={item.quantity <= 1}
                            >
                              -
                            </button>
                            <span className="px-2.5 font-mono text-xs font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.product.id, item.selectedSize, item.selectedColor, Math.min(10, item.quantity + 1))}
                              className="text-gray-400 hover:text-gray-800 disabled:opacity-40"
                              disabled={item.quantity >= 10}
                            >
                              +
                            </button>
                          </div>
                          <button onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedColor)} className="text-rose-500 hover:text-rose-600">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-sm font-bold text-gray-900 dark:text-white">
                          ₹{(item.product.sellingPrice * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: Address Selection */}
            {checkoutStep === "address" && (
              <div className="rounded-3xl border border-gray-100 bg-white p-6 dark:border-slate-900 dark:bg-slate-900/30">
                <div className="flex justify-between items-center">
                  <h3 className="font-serif text-lg font-bold text-gray-900 dark:text-white">Select Shipping Address</h3>
                  <button
                    onClick={() => setShowNewAddressForm(!showNewAddressForm)}
                    className="text-xs font-semibold text-gold-500 hover:text-gold-600"
                  >
                    + Add New Address
                  </button>
                </div>

                {showNewAddressForm && (
                  <UserAddress
                    onSubmit={(newAddr) => {
                      const added: Address = {
                        id: `addr-${Date.now()}`,
                        ...newAddr,
                        type: newAddr.type as "Home" | "Work" | "Other",
                        isDefault: profile.addresses.length === 0,
                      };
                      addAddress(added);
                      setSelectedAddress(added);
                      setShowNewAddressForm(false);
                    }}
                    onCancel={() => setShowNewAddressForm(false)}
                  />
                )}

                <div className="mt-6 space-y-3">
                  {profile.addresses.map((addr) => (
                    <label
                      key={addr.id}
                      onClick={() => setSelectedAddress(addr)}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                        selectedAddress?.id === addr.id
                          ? "border-gold-400 bg-gold-50/10 dark:border-gold-500"
                          : "border-gray-100 bg-white hover:border-gray-200 dark:border-slate-900"
                      }`}
                    >
                      <input
                        type="radio"
                        name="checkout_address"
                        checked={selectedAddress?.id === addr.id}
                        onChange={() => setSelectedAddress(addr)}
                        className="mt-1 text-gold-500 focus:ring-gold-400"
                      />
                      <div className="text-xs">
                        <p className="font-bold text-gray-900 dark:text-white">
                          {addr.fullName} <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[9px] font-semibold text-gray-500 uppercase">{addr.type}</span>
                        </p>
                        <p className="mt-1 text-gray-500">{addr.streetAddress}, {addr.city}, {addr.state} - {addr.postalCode}</p>
                        <p className="mt-1 font-mono text-[10px] text-gray-400">Phone: {addr.phone}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="mt-6 flex justify-between">
                  <button onClick={() => setCheckoutStep("bag")} className="rounded-xl border border-gray-200 px-4 py-2 text-xs text-gray-500 hover:bg-gray-50">
                    Back to bag
                  </button>
                  <button
                    onClick={() => selectedAddress && setCheckoutStep("payment")}
                    disabled={!selectedAddress}
                    className="rounded-xl bg-gray-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
                  >
                    Review enquiry
                  </button>
                </div>
              </div>
            )}

            {checkoutStep === "payment" && selectedAddress && (
              <section aria-label="Review enquiry" className="overflow-hidden rounded-3xl border border-[#cdad82]/50 bg-[#fffaf2] text-[#391e29] shadow-sm">
                <div className="relative overflow-hidden bg-[#401c31] p-6 text-[#fff6e4] sm:p-9">
                  <div aria-hidden="true" className="absolute -right-16 -top-24 h-56 w-56 rounded-full border border-[#e5bb88]/40 ring-[16px] ring-[#e5bb88]/10" />
                  <p className="text-xs uppercase tracking-[.24em] text-[#f5cf98]">Blousia · Atelier</p>
                  <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Your fitting enquiry</h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed">The boutique will confirm availability, measurements and timing before you pay.</p>
                </div>
                <div className="p-5 sm:p-8">
                  {cart.map(({product,selectedSize,selectedColor,quantity},i) =>
                    <div className="flex items-center gap-4 border-b border-[#ddc6aa] py-3" key={i}>
                      <img className="h-16 w-14 rounded-lg object-cover" src={product.images[0]} alt=""/>
                      <div className="min-w-0 flex-1"><strong className="font-serif text-lg">{product.name}</strong><p className="text-sm">{selectedColor} · {selectedSize} × {quantity}</p></div>
                      <span>₹{(product.sellingPrice * quantity).toLocaleString("en-IN")}</span>
                    </div>)}
                  <div className="my-5 flex items-center justify-between"><span>Estimated total</span><strong className="font-serif text-2xl">₹{finalTotal.toLocaleString("en-IN")}</strong></div>
                  <details className="text-sm"><summary className="cursor-pointer py-2 font-semibold">Preview WhatsApp message</summary><p className="whitespace-pre-wrap break-words py-3">{draft}</p></details>
                  <p className="my-4 text-sm">Copy this enquiry, then paste it into the boutique chat. Your address stays private. Your bag stays here.</p>
                  {/^https:\/\/wa\.me\/\d{7,15}(?:\?|$)/.test(socialLinks.whatsapp) && <a className="block rounded-xl bg-[#401c31] p-4 text-center font-semibold text-white transition hover:bg-[#68314d]" href={socialLinks.whatsapp.split("?")[0]} target="_blank" rel="noreferrer">Open boutique chat ↗</a>}
                  <div className="mt-3 flex justify-between text-sm font-medium"><button className="py-3" onClick={()=>{setNotice("");setCheckoutStep("address")}}>← Edit delivery</button><button className="py-3" onClick={copyDraft}>Copy enquiry</button></div>
                  <div role="status" className="text-sm">{notice}</div>
                </div>
              </section>
            )}

          </div>

          {/* Right Summary Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Coupon Promo codes */}
            {checkoutStep === "bag" && (
              <div className="rounded-3xl border border-gray-100 bg-white p-6 dark:border-slate-900 dark:bg-slate-900/30">
                <span className="text-xs font-semibold tracking-wider text-gray-500 uppercase flex items-center gap-1">
                  <Tag size={14} className="text-gold-400" /> Have a Boutique Coupon?
                </span>
                <form onSubmit={handleApplyCoupon} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="E.g. FIRSTBUY"
                    className="flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold-300 dark:border-slate-800 dark:bg-slate-950"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-gray-950 px-4 py-2 text-xs font-medium text-white hover:bg-gray-800 dark:bg-slate-800"
                  >
                    Apply
                  </button>
                </form>

                {couponError && <p className="mt-1.5 text-[10px] text-rose-500">{couponError}</p>}
                {couponSuccess && <p className="mt-1.5 text-[10px] text-emerald-600 font-medium">✓ {couponSuccess}</p>}

                {appliedCoupon && (
                  <div className="mt-3.5 flex justify-between items-center rounded-xl bg-emerald-50 px-3 py-2 dark:bg-emerald-950/20">
                    <div className="text-[10px]">
                      <span className="font-bold text-emerald-700">{appliedCoupon.code}</span>
                      <p className="text-gray-400">{appliedCoupon.description}</p>
                    </div>
                    <button onClick={removeCoupon} className="text-xs font-semibold text-rose-500 hover:text-rose-600">
                      Remove
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Bill breakdown summary */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 dark:border-slate-900 dark:bg-slate-900/30">
              <h3 className="font-serif text-base font-bold text-gray-900 dark:text-white">Your estimate</h3>
              
              <div className="mt-4 divide-y divide-gray-100 text-xs space-y-3 font-mono dark:divide-slate-900">
                <div className="flex justify-between text-gray-500 pt-3 first:pt-0">
                  <span>Bag Subtotal:</span>
                  <span>₹{subtotal.toLocaleString()}</span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-rose-600 pt-3">
                    <span>Promo Coupon:</span>
                    <span>-₹{couponDiscount.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-500 pt-3">
                  <span>IGST Luxury Tax (12%):</span>
                  <span>₹{tax.toLocaleString()}</span>
                </div>

                <div className="flex justify-between text-gray-500 pt-3">
                  <span>Delivery courier fee:</span>
                  <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
                </div>

                <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-3 text-sm border-t border-dashed border-gray-200">
                  <span>Estimated total</span>
                  <span>₹{finalTotal.toLocaleString()}</span>
                </div>
              </div>

              {checkoutStep === "bag" && (
                <button
                  onClick={() => requireAuth(() => setCheckoutStep("address"))}
                  className="w-full mt-6 rounded-xl bg-gold-400 py-3 text-xs font-semibold text-white transition-colors hover:bg-gold-500 text-center block shadow-sm"
                >
                  Choose delivery area
                </button>
              )}
            </div>

          </div>

        </div>
      )}
    </div>
  );
};
