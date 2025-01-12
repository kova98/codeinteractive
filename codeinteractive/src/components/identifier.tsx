'use client';

import posthog from 'posthog-js';

export default function Identifier() {
  const email = new URLSearchParams(window.location.search).get('user');
  if (email) {
    posthog.identify(email);
  }
}
