'use client';

import { Mail } from 'lucide-react';

export function ScrollToContactButton() {
  const handleClick = () => {
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <button
      onClick={handleClick}
      className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-700 transition flex items-center gap-2"
    >
      <Mail className="w-5 h-5" />
      Contact Us
    </button>
  );
}
