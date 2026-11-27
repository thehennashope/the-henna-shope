import React from 'react';
import { MessageCircle } from 'lucide-react';

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      {message}
    </div>
  );
}

export function FloatingWhatsApp() {
  const phone = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '') || '91XXXXXXXXXX';

  return (
    <a
      className="floating-wa"
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle />
    </a>
  );
}
