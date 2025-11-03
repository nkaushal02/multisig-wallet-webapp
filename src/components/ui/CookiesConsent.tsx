import React, { useState, useEffect } from 'react';
import { loadGoogleAnalytics } from '../../utils/loadGoogleAnalytics';

const COOKIE_KEY = 'cookiesAccepted';

export const CookiesConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem(COOKIE_KEY);
    if (!accepted) setVisible(true);
  }, []);


  const acceptCookies = () => {
    localStorage.setItem(COOKIE_KEY, 'true');
    setVisible(false);
    // Load Google Analytics (replace with your GA4 ID)
    loadGoogleAnalytics('G-XXXXXXXXXX');
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full flex justify-center z-50 pb-8">
      <div className="bg-slate-900/95 border-2 border-[#43AA0B]/60 shadow-2xl rounded-3xl px-10 py-8 flex flex-col md:flex-row items-center gap-6 max-w-2xl w-full mx-4 animate-fadeIn">
        <span className="text-gray-100 text-lg md:text-xl leading-relaxed text-center md:text-left">
          <strong className="text-[#43AA0B]">We use cookies</strong> to enhance your experience and analyze traffic (analytics). By clicking <b>Accept</b>, you consent to our use of analytics cookies. Read our <a href="/privacy" className="underline text-[#43AA0B] hover:text-green-400 font-semibold">Privacy Policy</a>.
        </span>
        <button
          onClick={acceptCookies}
          className="mt-4 md:mt-0 px-8 py-3 rounded-2xl bg-[#00ffa3] text-white text-lg font-bold shadow-lg hover:bg-green-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-400"
        >
          Accept
        </button>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.7s cubic-bezier(.4,0,.2,1) both; }
      `}</style>
    </div>
  );
};
