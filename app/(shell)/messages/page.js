'use client';
/* Converts #page-messages + js/messages.js. Conversation state now
   lives in ConversationsContext so offers made from the book detail
   page land here too. */
import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useConversations } from '../../../lib/ConversationsContext';
import { useUI } from '../../../lib/UIContext';
import { useLanguage } from '../../../lib/LanguageContext';

/* ---------- small building blocks ---------- */

function Avatar({ style, initials }) {
  return <div className="conv-av" style={style}>{initials}</div>;
}

// Left column: the list of conversations you can click on.
function ConversationList({ conversations, activeId, onSelect, t }) {
  return (
    <div className="msg-list">
      <div className="msg-list-hdr">{t('conversations')}</div>
      <div>
        {conversations.map(c => (
          <div
            key={c.id}
            className={`conv-item${c.id === activeId ? ' active' : ''}`}
            onClick={() => onSelect(c.id)}
          >
            <Avatar style={c.avStyle} initials={c.initials} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="conv-name">{c.name}</div>
              <div className="conv-preview">{c.preview}</div>
            </div>
            {c.unread ? <span className="conv-badge">{c.unread}</span> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

// Top bar of the chat pane: avatar, name, book, and mobile back button.
function ChatHeader({ conversation, onBack }) {
  if (!conversation) return null;
  return (
    <div className="chat-hdr">
      <button className="chat-back-btn" onClick={onBack} aria-label="Back to conversations">
        <i className="fas fa-arrow-left"></i>
      </button>
      <Avatar style={conversation.avStyle} initials={conversation.initials} />
      <div>
        <div className="conv-name">{conversation.name}</div>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{conversation.book}</div>
      </div>
    </div>
  );
}

// The scrollable list of message bubbles. Auto-scrolls to bottom on new messages.
function MessageThread({ messages, scrollRef }) {
  return (
    <div className="chat-messages" ref={scrollRef}>
      {messages?.map((m, i) => (
        <div key={i} className={`msg-bubble ${m.from}`}>
          <div className="bubble">{m.text}</div>
          <div className="msg-time">{m.time}</div>
        </div>
      ))}
    </div>
  );
}

// The text input + send button row at the bottom.
function MessageInput({ value, onChange, onSend, placeholder }) {
  return (
    <div className="chat-input-row">
      <input
        className="chat-input"
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onKeyDown={e => { if (e.key === 'Enter') onSend(); }}
      />
      <button className="send-btn" onClick={onSend}><i className="fas fa-paper-plane"></i></button>
    </div>
  );
}

// Right column: header + messages + input, combined.
function ChatArea({ conversation, input, setInput, onSend, onBack, t }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [conversation?.messages.length, conversation?.id]);

  return (
    <div className="chat-area">
      <ChatHeader conversation={conversation} onBack={onBack} />
      <MessageThread messages={conversation?.messages} scrollRef={scrollRef} />
      <MessageInput value={input} onChange={setInput} onSend={onSend} placeholder={t('type_a_message')} />
    </div>
  );
}

/* ---------- main page ---------- */

export default function MessagesPage() {
  const { toast } = useUI();
  const { conversations, openConversation, sendMessage } = useConversations();
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const openParam = searchParams.get('open');

  const [activeId, setActiveId] = useState(openParam || conversations[0]?.id);
  const [input, setInput] = useState('');
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'chat' — mobile-only, see responsive.css

  const active = conversations.find(c => c.id === activeId) || conversations[0];

  function openConv(id) {
    setActiveId(id);
    openConversation(id);
    setMobileView('chat');
  }

  // If arriving from a "Message seller" link (?open=sellerId), jump
  // straight to that conversation once it exists in the list.
  useEffect(() => {
    if (!openParam || activeId === openParam) return;
    if (!conversations.some(c => c.id === openParam)) return;
    openConv(openParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openParam, conversations.length]);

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
      <div
        className={`msg-shell view-${mobileView}`}
        style={{ background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex', height: 520 }}
      >
        <ConversationList
          conversations={conversations}
          activeId={active?.id}
          onSelect={openConv}
          t={t}
        />
        <ChatArea
          conversation={active}
          input={input}
          setInput={setInput}
          onSend={handleSend}
          onBack={() => setMobileView('list')}
          t={t}
        />
      </div>
    </div>
  );
}