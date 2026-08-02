'use client';
/* Converts #page-detail + js/detail.js + the offer/checkout modals.
   The offer/checkout modals only ever appear from this page, so they
   live here as local state instead of in the shared UIContext. */
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useBooks } from '../../../../lib/BooksContext';
import { useUI } from '../../../../lib/UIContext';
import { useCart } from '../../../../lib/CartContext';
import { useConversations } from '../../../../lib/ConversationsContext';
import { useNotifications } from '../../../../lib/NotificationsContext';
import { useLanguage } from '../../../../lib/LanguageContext';
import { CONDITION_LABELS } from '../../../../lib/data';

const COND_KEY = { new: 'cond_new', good: 'cond_good', fair: 'cond_fair', worn: 'cond_worn' };

export default function DetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { getBook, toggleWish } = useBooks();
  const { toast } = useUI();
  const { addToCart } = useCart();
  const { sendOffer, startConversation } = useConversations();
  const { push } = useNotifications();
  const { t } = useLanguage();
  const book = getBook(id);

  const [offerOpen, setOfferOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMsg, setOfferMsg] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('meetup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  if (!book) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
        <p>{t('listing_not_found')}</p>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 12, display: 'inline-flex' }}>{t('back_to_listings')}</Link>
      </div>
    );
  }

  const fee = book.price * 0.05;
  const total = book.price + fee;

  function openOffer() {
    setOfferAmount(book.price.toFixed(2));
    setOfferMsg('');
    setOfferOpen(true);
  }

  function openCheckout() {
    setDeliveryMethod('meetup');
    setDeliveryAddress('');
    setPhoneNumber('');
    setCheckoutOpen(true);
  }

  function onWish() {
    toggleWish(book.id);
    toast(!book.saved ? t('added_to_wishlist') : t('removed_from_wishlist'));
  }

  return (
    <div>
      <button className="detail-back" onClick={() => router.push('/')}><i className="fas fa-arrow-left"></i> {t('back_to_listings')}</button>

      <div className="detail-layout">
        <div className="detail-cover-wrap">
          <img src={book.cover} alt={`${book.title} cover`} />
        </div>
        <div className="detail-info">
          <div className="detail-category">{book.category}</div>
          <div className="detail-title">{book.title}</div>
          <div className="detail-author">{book.author}</div>
          <div className="detail-price-row">
            <span className="detail-price">${book.price.toFixed(2)}</span>
            <span className={`cond cond-${book.cond}`} style={{ fontSize: 13, padding: '4px 12px' }}>{t(COND_KEY[book.cond])} {t('condition')}</span>
          </div>
          <div className="detail-meta">
            <div className="meta-item"><div className="meta-label">{t('edition')}</div><div className="meta-val">{book.edition}</div></div>
            <div className="meta-item"><div className="meta-label">{t('isbn')}</div><div className="meta-val">{book.isbn}</div></div>
            <div className="meta-item"><div className="meta-label">{t('location')}</div><div className="meta-val">{book.location}</div></div>
            <div className="meta-item"><div className="meta-label">{t('listed')}</div><div className="meta-val">{book.listed}</div></div>
          </div>
          <div className="detail-desc">{book.desc}</div>
          <div className="seller-box">
            <div className="seller-av">{book.seller.initials}</div>
            <div style={{ flex: 1 }}>
              <div className="seller-name">{book.seller.name}</div>
              <div className="seller-rating"><i className="fas fa-star"></i> {book.seller.rating} · {book.seller.sales} {t('completed_sales')}</div>
            </div>
            <button
              className="btn btn-outline"
              onClick={() => {
                const convId = startConversation(book);
                router.push(`/messages?open=${convId}`);
              }}
            >
              <i className="fas fa-comment"></i> {t('message')}
            </button>
          </div>
          <div className="action-group">
            <button className="btn btn-outline btn-lg" onClick={openOffer}><i className="fas fa-dollar-sign"></i> {t('make_an_offer')}</button>
            <button className="btn btn-primary btn-lg" onClick={openCheckout}><i className="fas fa-shopping-bag"></i> {t('buy_now')} — ${book.price.toFixed(2)}</button>
            <button className={`btn btn-ghost${book.saved ? ' saved' : ''}`} onClick={onWish} style={{ color: book.saved ? '#c94f7b' : '' }}><i className="fas fa-heart"></i></button>
          </div>
        </div>
      </div>

      {/* MODAL: Make an Offer */}
      <div className={`modal-overlay${offerOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setOfferOpen(false); }}>
        <div className="modal">
          <div className="modal-hdr">
            <h3>{t('make_offer_title')}</h3>
            <button className="modal-close" onClick={() => setOfferOpen(false)}><i className="fas fa-times"></i></button>
          </div>
          <div className="modal-book-preview">
            <img src={book.cover} alt={`${book.title} cover`} />
            <div><div className="modal-book-preview-title">{book.title}</div><div className="modal-book-preview-sub">{t('listed_at')} ${book.price.toFixed(2)}</div></div>
          </div>
          <div className="field">
            <label>{t('your_offer')}</label>
            <input type="number" min="1" step="0.5" value={offerAmount} onChange={e => setOfferAmount(e.target.value)} style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent)' }} />
          </div>
          <div className="field">
            <label>{t('message_to_seller')}</label>
            <textarea value={offerMsg} onChange={e => setOfferMsg(e.target.value)} placeholder="Hi! Is the price negotiable? I can pick up in Phnom Penh."></textarea>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button className="btn btn-outline" onClick={() => setOfferOpen(false)} style={{ flex: 1 }}>{t('cancel')}</button>
            <button
              className="btn btn-primary"
              onClick={() => {
                const amount = parseFloat(offerAmount);
                if (!amount || amount <= 0) { toast(t('enter_valid_offer')); return; }
                setOfferOpen(false);
                sendOffer(book, amount, offerMsg.trim());
                push(`You offered $${amount.toFixed(2)} for **${book.title}**.`);
                toast('💬 Offer sent!');
                router.push('/messages');
              }}
              style={{ flex: 2 }}
            >
              {t('send_offer')}
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: Checkout */}
      <div className={`modal-overlay${checkoutOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setCheckoutOpen(false); }}>
        <div className="modal">
          <div className="modal-hdr">
            <h3>{t('checkout')}</h3>
            <button className="modal-close" onClick={() => setCheckoutOpen(false)}><i className="fas fa-times"></i></button>
          </div>
          <div className="modal-book-preview">
            <img src={book.cover} alt={`${book.title} cover`} />
            <div><div className="modal-book-preview-title">{book.title}</div><div className="modal-book-preview-sub">{book.seller.name} · {t(COND_KEY[book.cond])} {t('condition')}</div></div>
          </div>
          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius)', padding: 14, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14, borderBottom: '1px solid var(--border)' }}><span style={{ color: 'var(--muted)' }}>{t('book_price')}</span><span>${book.price.toFixed(2)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 14, borderBottom: '1px solid var(--border)' }}><span style={{ color: 'var(--muted)' }}>{t('service_fee')}</span><span>${fee.toFixed(2)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 15, fontWeight: 700 }}><span>{t('total')}</span><span style={{ color: 'var(--accent)' }}>${total.toFixed(2)}</span></div>
          </div>
          <div className="field"><label>{t('delivery_method')}</label>
            <select value={deliveryMethod} onChange={e => setDeliveryMethod(e.target.value)}>
              <option value="meetup">{t('meet_in_person')}</option>
              <option value="delivery">{t('local_delivery')}</option>
            </select>
          </div>
          <div className="field">
            <label>{t('delivery_address')}{deliveryMethod === 'delivery' ? ' *' : ''}</label>
            <input type="text" value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} placeholder={t('delivery_address_placeholder')} />
          </div>
          <div className="field">
            <label>{t('phone_number')} *</label>
            <input type="tel" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} placeholder={t('phone_number_placeholder')} />
            <div className="field-hint">{t('meetup_contact_note')}</div>
          </div>
          <div className="field"><label>{t('payment')}</label>
            <select><option>ABA Pay</option><option>Wing Money</option><option>{t('cash_on_meetup')}</option><option>KHQR</option></select>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button className="btn btn-outline" onClick={() => setCheckoutOpen(false)} style={{ flex: 1 }}>{t('cancel')}</button>
            <button
              className="btn btn-primary"
              onClick={() => {
                const phoneOk = /\d{6,}/.test(phoneNumber.replace(/\D/g, ''));
                if (!phoneOk) { toast(t('enter_valid_phone')); return; }
                if (deliveryMethod === 'delivery' && !deliveryAddress.trim()) { toast(t('enter_delivery_address')); return; }
                setCheckoutOpen(false);
                addToCart(book);
                push(`🎉 Purchase confirmed for **${book.title}** — $${total.toFixed(2)}.`);
                toast('🎉 Purchase confirmed!');
              }}
              style={{ flex: 2 }}
            >
              {t('confirm')} — ${total.toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
