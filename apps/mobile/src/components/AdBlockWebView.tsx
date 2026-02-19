/**
 * AdBlockWebView — The "Zero-Ad" Video Player Strategy
 *
 * Wraps react-native-webview with injected JavaScript that intercepts
 * network requests and blocks known ad-tracking domains.
 *
 * How it works:
 *   1. Overrides window.fetch to filter requests by URL
 *   2. Overrides XMLHttpRequest.prototype.open to block XHR ad requests
 *   3. Removes known ad containers from the DOM via MutationObserver
 *   4. Blocks common ad scripts via CSP-style interception
 *
 * Usage:
 *   <AdBlockWebView url="https://www.youtube.com/watch?v=..." />
 */

import React, { useRef, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';

// ── Blocked domains ──────────────────────────────────────

const BLOCKED_DOMAINS = [
    // Google / YouTube Ads
    'doubleclick.net',
    'googlesyndication.com',
    'googleadservices.com',
    'google-analytics.com',
    'googletagmanager.com',
    'googleads.g.doubleclick.net',
    'pagead2.googlesyndication.com',
    'youtube.com/api/stats/ads',
    'youtube.com/pagead',
    'youtube.com/ptracking',
    'youtube.com/get_midroll',

    // Generic ad networks
    'ads.yahoo.com',
    'analytics.twitter.com',
    'facebook.com/tr',
    'ad.doubleclick.net',
    'static.ads-twitter.com',
    'widgets.outbrain.com',
    'cdn.taboola.com',
    'securepubads.g.doubleclick.net',

    // Rumble ads
    'ads.rumble.com',
    'rumble.com/ads',

    // Tracking pixels
    'pixel.quantserve.com',
    'sb.scorecardresearch.com',
    'b.scorecardresearch.com',
    'beacon.krxd.net',
];

// ── Injected JavaScript ──────────────────────────────────

const AD_BLOCK_SCRIPT = `
(function() {
  'use strict';

  const BLOCKED = ${JSON.stringify(BLOCKED_DOMAINS)};

  function isBlocked(url) {
    if (!url) return false;
    try {
      const u = typeof url === 'string' ? url : url.toString();
      return BLOCKED.some(domain => u.includes(domain));
    } catch(e) { return false; }
  }

  // ── Override fetch ──────────────────────────────────────
  const originalFetch = window.fetch;
  window.fetch = function(input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (isBlocked(url)) {
      console.log('[NicheStream] Blocked fetch:', url.substring(0, 80));
      return Promise.resolve(new Response('', { status: 200 }));
    }
    return originalFetch.apply(this, arguments);
  };

  // ── Override XMLHttpRequest ─────────────────────────────
  const originalXHROpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url) {
    if (isBlocked(url)) {
      console.log('[NicheStream] Blocked XHR:', url.substring(0, 80));
      // Redirect to a no-op URL
      return originalXHROpen.apply(this, [method, 'about:blank']);
    }
    return originalXHROpen.apply(this, arguments);
  };

  // ── DOM Cleanup: Remove ad containers ───────────────────
  function removeAdElements() {
    const selectors = [
      '.ytp-ad-overlay-container',
      '.ytp-ad-text-overlay',
      '.video-ads',
      '#player-ads',
      '#masthead-ad',
      '.ad-container',
      '.ad-showing',
      'ytd-promoted-sparkles-web-renderer',
      'ytd-display-ad-renderer',
      'ytd-companion-slot-renderer',
      '.ytd-action-companion-ad-renderer',
      '[id*="google_ads"]',
      '[id*="ad-slot"]',
    ];
    selectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => el.remove());
    });

    // Auto-skip YouTube skip button
    const skipBtn = document.querySelector('.ytp-ad-skip-button, .ytp-ad-skip-button-modern');
    if (skipBtn) skipBtn.click();
  }

  // Run cleanup periodically and on DOM changes
  setInterval(removeAdElements, 1000);

  const observer = new MutationObserver(removeAdElements);
  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
  });

  console.log('[NicheStream] Ad-shield activated ✅');
})();
true;
`;

// ── Component ────────────────────────────────────────────

interface AdBlockWebViewProps {
    url: string;
    style?: object;
    onNavigationStateChange?: (event: WebViewNavigation) => void;
}

export default function AdBlockWebView({ url, style, onNavigationStateChange }: AdBlockWebViewProps) {
    const webViewRef = useRef<WebView>(null);

    const handleShouldStartLoad = useCallback((event: { url: string }) => {
        // Block navigation to known ad URLs
        return !BLOCKED_DOMAINS.some((domain) => event.url.includes(domain));
    }, []);

    return (
        <View style={[styles.container, style]}>
            <WebView
                ref={webViewRef}
                source={{ uri: url }}
                injectedJavaScript={AD_BLOCK_SCRIPT}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                allowsInlineMediaPlayback={true}
                mediaPlaybackRequiresUserAction={false}
                onShouldStartLoadWithRequest={handleShouldStartLoad}
                onNavigationStateChange={onNavigationStateChange}
                startInLoadingState={true}
                renderLoading={() => (
                    <View style={styles.loader}>
                        <ActivityIndicator size="large" color="#22c55e" />
                    </View>
                )}
                style={styles.webview}
                // Additional privacy measures
                sharedCookiesEnabled={false}
                thirdPartyCookiesEnabled={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    webview: {
        flex: 1,
        backgroundColor: '#000',
    },
    loader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
    },
});
