import styles from "./recording.module.css";
import { useEffect, useRef, useState } from "react";
import { EventPayload } from "@/lib/schemas/recording";
import { shippingCountries } from "@/lib/demo/elements";

type DemoShopProps = { onEvent: (event: EventPayload) => void; resetKey: number };

export default function DemoShop({ onEvent, resetKey }: DemoShopProps) {
  return <Shop key={resetKey} onEvent={onEvent} />;
}

function Shop({ onEvent }: Pick<DemoShopProps, "onEvent">) {
  const [cartCount, setCartCount] = useState(0);
  const [isCheckout, setIsCheckout] = useState(false);
  const [country, setCountry] = useState<string>(shippingCountries[0]);
  const previousCartCount = useRef(cartCount);

  useEffect(() => {
    if (previousCartCount.current === cartCount) {
      return;
    }

    onEvent({
      type: "observation",
      target: "cart-count",
      previousValue: String(previousCartCount.current),
      currentValue: String(cartCount)
    });

    previousCartCount.current = cartCount;
  }, [cartCount, onEvent])

  function addToCart() {
    onEvent({ type: "click", target: "add-to-cart" });
    setCartCount(prev => prev + 1);
  }

  function openCheckout(target: "checkout" | "cart-button") {
    onEvent({ type: "click", target });
    setIsCheckout(true);
  }

  function changeCountry(value: string) {
    onEvent({ type: "select", target: "shipping-country", value });
    setCountry(value);

    // Intentional demo defect
    setCartCount(0);
  }

  return (
    <section className={styles.demo} aria-label="Demo application">
      <div className={styles.demoLabel}>
        <span><span className={styles.windowIcon} aria-hidden="true" /> Demo application</span>
        <span className={styles.localBadge}>Local demo</span>
      </div>
      <div className={styles.shop}>
        <header className={styles.shopHeader}>
          <span className={styles.shopBrand}>DemoShop<span aria-hidden="true">.</span></span>
          <button className={styles.cart} data-testid="cart-button" onClick={() => openCheckout("cart-button")}>Cart (<span data-testid="cart-count">{cartCount}</span>)</button>
        </header>
        {isCheckout ? (
          <div className={styles.checkout}>
            <button className={styles.backButton} onClick={() => {
              setIsCheckout(false);
              onEvent({ type: "navigation", path: "products" });
            }}>← Back to product</button>
            <h2>Checkout</h2>
            <p className={styles.checkoutIntro}>One last stop before the everyday.</p>
            <div className={styles.orderLine}><span>Everyday canvas tote <small>Quantity: {cartCount}</small></span><strong>${(cartCount * 29.99).toFixed(2)}</strong></div>
            <label className={styles.countryLabel} htmlFor="shipping-country">Shipping country</label>
            <select id="shipping-country" className={styles.countrySelect} data-testid="shipping-country" value={country} onChange={event => changeCountry(event.target.value)}>
              {shippingCountries.map(option => <option key={option}>{option}</option>)}
            </select>
            {cartCount === 0 && <p className={styles.emptyCart} role="status">Your cart is empty. Return to the product to add an item.</p>}
            <div className={styles.orderTotal}><span>Subtotal</span><strong>${(cartCount * 29.99).toFixed(2)}</strong></div>
            <p className={styles.shopNote}>Demo checkout only. No payment details needed.</p>
          </div>
        ) : <div className={styles.product}>
          <div className={styles.productArt}>
            <svg viewBox="0 0 340 340" role="img" aria-label="Blue canvas tote with a stitched pocket">
              <ellipse cx="170" cy="292" rx="102" ry="12" fill="#c2cddc" opacity=".45" />
              <path d="M122 116V84c0-63 96-63 96 0v32" fill="none" stroke="#2d4c7d" strokeWidth="14" />
              <path d="M88 104h164l21 166q-103 28-206 0Z" fill="#5378ae" />
              <path d="m88 104 12 165q70 22 140 0l12-165" fill="#6387ba" />
              <path d="m88 104 12 165m152-165-12 165M103 119h134" fill="none" stroke="#a9bed8" strokeWidth="1.5" strokeDasharray="3 3" />
              <path d="M143 111V82c0-34 54-34 54 0v29" fill="none" stroke="#89a5c9" strokeWidth="10" />
              <path d="M134 180h72v59q-36 12-72 0Z" fill="#587cae" stroke="#b0c5df" strokeWidth="1.5" />
              <path d="M163 198h14v20h-14z" fill="none" stroke="#dce7f2" strokeWidth="2" />
              <path d="m167 194 9 9m-11 8 9 9" stroke="#dce7f2" strokeWidth="2" />
            </svg>
            <span className={styles.artCaption}>Made for the everyday.</span>
          </div>
          <div className={styles.productInfo}>
            <span className={styles.collection}>Everyday essentials</span>
            <h2>Everyday canvas tote</h2>
            <p className={styles.productDescription}>A little room for everything. Durable cotton canvas, a handy inside pocket, and an easy shoulder fit.</p>
            <p className={styles.price}>$29.99 <span>USD</span></p>
            <div className={styles.colorChoice}><span aria-hidden="true" /> Coastal blue</div>
            <button className={styles.shopPrimary} data-testid="add-to-cart" onClick={addToCart}>Add to cart</button>
            <button className={styles.shopSecondary} data-testid="checkout" onClick={() => openCheckout("checkout")}>Checkout</button>
            <p className={styles.shopNote}>A small shop. A reproducible bug.</p>
          </div>
        </div>}
        <footer className={styles.shopFooter}><span>DemoShop is a controlled test environment.</span><span>Nothing here is purchased.</span></footer>
      </div>
      <p className={styles.demoHint}><span aria-hidden="true">↳</span> Try adding an item, then change the shipping country at checkout.</p>
    </section>
  );
}
