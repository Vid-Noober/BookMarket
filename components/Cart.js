'use client';
/* ==========================================================
   Cart — dropdown panel opened from the Topbar's cart button.
   Shows every book the user has bought (added via the checkout
   flow on the book detail page). Also the entry point for the
   Ratings & Reviews and Dispute Resolution features on a
   purchased book.
   ========================================================== */
import { useCart } from '../lib/CartContext';
import { useLanguage } from '../lib/LanguageContext';

const COND_KEY = { new: 'cond_new', good: 'cond_good', fair: 'cond_fair', worn: 'cond_worn' };

export default function Cart({ open }) {
  const { items, removeFromCart, subtotal } = useCart();
  const { t } = useLanguage();

  return (
    <div className={`cart-panel${open ? ' open' : ''}`}>
      <div className="cart-panel-hdr">
        <h4>{t('your_cart')} ({items.length})</h4>
      </div>

      {items.length === 0 ? (
        <div className="cart-empty">
          <i className="fas fa-cart-shopping"></i>
          <p>{t('cart_empty')}</p>
          <span>{t('cart_empty_sub')}</span>
        </div>
      ) : (
        <>
          <div className="cart-panel-items">
            {items.map(item => (
              <div className="cart-item" key={item.id}>
                <img src={item.cover} alt={`${item.title} cover`} className="cart-item-cover" />
                <div className="cart-item-info">
                  <div className="cart-item-title">{item.title}</div>
                  <div className="cart-item-seller">
                    {item.seller?.name || item.seller} · {t(COND_KEY[item.cond]) || item.cond}
                  </div>
                </div>
                <div className="cart-item-price">${item.price.toFixed(2)}</div>
                <button className="cart-item-remove" onClick={() => removeFromCart(item.id)} aria-label="Remove from cart">
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            ))}
          </div>
          <div className="cart-panel-ftr">
            <div className="summary-row summary-total">
              <span>{t('subtotal')}</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
