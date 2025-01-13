'use client';

import posthog from 'posthog-js';

export default function Identifier() {
  if (typeof window !== 'undefined') {
    const email = new URLSearchParams(window.location.search).get('user');
    if (email) {
      posthog.identify(email);
    }
  }
}
