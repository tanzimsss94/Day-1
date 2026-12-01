/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "06def56e51c47cac52673f8422467622"
  }, {
    "url": "pwa-512x512.png",
    "revision": "0c07be4d16aa21237e63beef41248b83"
  }, {
    "url": "pwa-192x192.png",
    "revision": "bb4c331ad11bbd1f548cc5fe0394ee7b"
  }, {
    "url": "index.html",
    "revision": "0f25c1d6782e850d1ad53196c95e8700"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "c7e99489e60ab45c16191672fcbbeaea"
  }, {
    "url": "assets/index-BAIb3gBm.js",
    "revision": null
  }, {
    "url": "assets/index-1VFWyvTo.css",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261201-180134_01d836ac.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/Screenshot_20261201-174922_b376eff3.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/416243360_1796118633384117_7e0e3ef9.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "c7e99489e60ab45c16191672fcbbeaea"
  }, {
    "url": "pwa-192x192.png",
    "revision": "bb4c331ad11bbd1f548cc5fe0394ee7b"
  }, {
    "url": "pwa-512x512.png",
    "revision": "0c07be4d16aa21237e63beef41248b83"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "06def56e51c47cac52673f8422467622"
  }, {
    "url": "manifest.webmanifest",
    "revision": "1d0eb10c85c1d4b4854fe07b12c42fcd"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
