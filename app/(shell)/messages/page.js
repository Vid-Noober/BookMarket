'use client';
/* Converts #page-messages + js/messages.js. Conversation state now
   lives in ConversationsContext so offers made from the book detail
   page land here too. */
import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useConversations } from '../../../lib/ConversationsContext';
import { useUI } from '../../../lib/UIContext';
import { useLanguage } from '../../../lib/LanguageContext';

export default function MessagesPage() {
  const { toast } = useUI();
  const { conversations, openConversation, sendMessage } = useConversations();
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const openParam = searchParams.get('open');
  const [activeId, setActiveId] = useState(openParam || conversations[0]?.id);
  const [input, setInput] = useState('');
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'chat' — mobile-only, see responsive.css
  const msgsRef = useRef(null);

  // If arriving from a "Message seller" link (?open=sellerId), jump
  // straight to that conversation once it exists in the list.
  useEffect(() => {
    if (openParam && conversations.some(c => c.id === openParam)) {
      setActiveId(openParam);
      openConversation(openParam);
      setMobileView('chat');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openParam, conversations.length]);

  const active = conversations.find(c => c.id === activeId) || conversations[0];

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [active?.messages.length, activeId]);

  function openConv(id) {
    setActiveId(id);
    openConversation(id);
    setMobileView('chat');
  }

  function handleSend() {
    const text = input.trim();
    if (!text || !active) return;
    sendMessage(active.id, text);
    setInput('');
    toast(t('message_sent'));
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26 }}>{t('messages')}</h1>
      </div>
      <div className={`msg-shell view-${mobileView}`} style={{ background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex', height: 520 }}>
        <div className="msg-list">
          <div className="msg-list-hdr">{t('conversations')}</div>
          <div>
            {conversations.map(c => (
              <div key={c.id} className={`conv-item${c.id === active?.id ? ' active' : ''}`} onClick={() => openConv(c.id)}>
                <div className="conv-av" style={c.avStyle}>{c.initials}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="conv-name">{c.name}</div>
                  <div className="conv-preview">{c.preview}</div>
                </div>
                {c.unread ? <span className="conv-badge">{c.unread}</span> : null}
              </div>
            ))}
          </div>
        </div>
        <div className="chat-area">
          {active && (
            <div className="chat-hdr">
              <button className="chat-back-btn" onClick={() => setMobileView('list')} aria-label="Back to conversations">
                <i className="fas fa-arrow-left"></i>
              </button>
              <div className="conv-av" style={active.avStyle}>{active.initials}</div>
              <div><div className="conv-name">{active.name}</div><div style={{ fontSize: 12, color: 'var(--muted)' }}>{active.book}</div></div>
            </div>
          )}
          <div className="chat-messages" ref={msgsRef}>
            {active?.messages.map((m, i) => (
              <div key={i} className={`msg-bubble ${m.from}`}>
                <div className="bubble">{m.text}</div>
                <div className="msg-time">{m.time}</div>
              </div>
            ))}
          </div>
          <div className="chat-input-row">
            <input className="chat-input" type="text" value={input} onChange={e => setInput(e.target.value)}
              placeholder={t('type_a_message')} onKeyDown={e => { if (e.key === 'Enter') handleSend(); }} />
            <button className="send-btn" onClick={handleSend}><i className="fas fa-paper-plane"></i></button>
          </div>
        </div>
      </div>
    </div>
  );
}