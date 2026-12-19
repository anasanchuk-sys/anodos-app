const CACHE_NAME = "scanner-20261218-v1-hide-anodos-pro-20261018-v1-questionnaire-scope-20261006-v6-accreditation-load-fix-20261006-v1-professional-tool-description-20261006-v1-document-attribution-20261006-v2-profile-evidence-recovery-20261003-v1-company-research-flow-20261003-v1-fictional-company-example-20261003-v1-hide-expert-cta-20261003-v1-pro-access-20261003-v1-pro-menu-20261002-v1-pro-menu-20260930-v3-company-profile-20260930-v1-contract-check-link-20260918-v1-quality-access-20260917-v2-quality-findings-only-20260917-v1-focus-music-20260916-v4-spotlight-no-pro-20260915-v1-hero-fish-20260914-v1-hero-twenty-20260914-v1-hero-spotlight-20260914-v1-quality-pdf-compact-20260914-v1-quality-tables-war-20260914-v1-hero-fullhd-slow-20260914-v1-osint-addresses-20260913-v1-questionnaire-dossier-20260913-v1-my-documents-20260913-v1-random-hero-20260913-v1-osint-assets-20260913-v2-insurance-uk-defaults-20260913-questionnaire-object-name-20260913-v1-home-scroll-20260913-logo-text-only-20260913-en-v1-platform-shell-anodos-pro-gate-20260912-quality-v6-consultation-v1-analysis-consent-v1-review-layout-v1-review-intro-v1-review-panels-v1-insurance-news-6be1469099cd";
const ASSETS = [
  // INSURANCE NEWS ASSETS BEGIN
  "./news.html",
  "./insurance-news.css?v=1",
  "./insurance-news.js?v=1",
  "./articles/eca-november-2026-export-buyer-limit.html",
  "./articles/ai-repair-estimate-broker-claims-california-2026.html",
  "./articles/dora-2027-provider-name-business-interruption.html",
  "./articles/ukraine-budget-2027-war-losses-insurance-premiums.html",
  "./articles/fulcrum-ai-employee-benefits-renewal-comparison-2026.html",
  "./articles/marsh-nuclear-property-business-interruption-2026.html",
  "./articles/swiss-re-thunderstorm-deductible-losses-2026.html",
  "./articles/mychoice-reach-ai-quote-broker-handoff-2026.html",
  "./articles/nasu-mtpl-fleet-losses-november-2026.html",
  "./articles/nasu-war-risk-apartment-building-capacity-2026.html",
  "./articles/ccc-ai-claims-photos-prior-damage-2026.html",
  "./articles/furtherai-lease-insurance-certificate-broker-2026.html",
  "./articles/ukraine-insurance-charter-business-fund-2026.html",
  "./articles/agentic-insurance-protocol-client-answer-confirmation-2026.html",
  "./articles/geneva-agentic-ai-broker-authority-check-2026.html",
  "./articles/munich-re-2027-outlook-comparison-base.html",
  "./articles/guidewire-concierge-ai-claims-intake-human-check-2026.html",
  "./articles/swiss-re-2027-targets-property-renewal.html",
  "./articles/eiopa-climate-adaptation-property-evidence-2026.html",
  "./articles/iais-2026-ai-provider-dependencies-broker.html",
  "./articles/mineconomy-howden-war-risk-mechanism-2026.html",
  "./articles/eiopa-plain-natcat-wording-comparison-2026.html",
  "./articles/swiss-re-nine-months-2026-renewal-terms-broker.html",
  "./articles/nasu-war-insurance-nine-months-2026-claims-reserve.html",
  "./articles/hiscox-ai-submission-quote-broker-cycle-measurement-2026.html",
  "./articles/ms-amlin-wordy-bot-reinsurance-wording-review-2026.html",
  "./articles/gore-mutual-pronavigator-ai-claims-broker-answer-check-2026.html",
  "./articles/eiopa-october-risk-dashboard-broker-insurer-review-2026.html",
  "./articles/waniwani-ai-quote-volume-broker-request-control-2026.html",
  "./articles/aon-sage-ai-field-level-crop-insurance-2027.html",
  "./articles/netherlands-ukraine-export-credit-insurance-support-2027-2029.html",
  "./articles/verisk-ai-weather-history-property-evidence-broker-2026.html",
  "./articles/tokio-marine-ai-robot-damage-business-continuity-2026.html",
  "./articles/wtw-sims-2026-rate-trend-renewal-comparison.html",
  "./articles/ai-broker-vendor-client-data-flow-review-2026.html",
  "./articles/war-risk-programme-october-2026-reporting-figures.html",
  "./articles/eca-radabank-export-credit-portfolio-limit-2026.html",
  "./articles/iais-natcat-protection-gaps-library-broker-2026.html",
  "./articles/donegal-zestyai-property-image-evidence-broker-2026.html",
  "./articles/fm-resilience-credit-2027-risk-improvement-plan.html",
  "./articles/brown-brown-compass-ai-insurance-program-risk-appetite-2026.html",
  "./articles/pathwork-ai-broker-commission-reconciliation-2026.html",
  "./articles/zywave-ai-loss-data-broker-renewal-evidence-2026.html",
  "./articles/lloyds-broker-originated-reinsurance-framework-2027.html",
  "./articles/ai-broker-client-intake-human-handoff-2026.html",
  "./articles/manulife-advisor-ai-guidance-before-application-2026.html",
  "./articles/mgt-ai-chat-quoting-broker-assumptions-review-2026.html",
  "./articles/munich-re-baden-baden-capacity-liquidity-claims-2026.html",
  "./articles/vertafore-policy-intake-check-general-availability-2026.html",
  "./articles/eca-taskombank-export-credit-insurance-collateral-2026.html",
  "./articles/ebrd-urgf-150-million-temporary-storage-war-risks-2026.html",
  "./articles/asknicely-javln-ai-client-feedback-broker-workflow-2026.html",
  "./articles/cyber-renewal-client-evidence-before-submission-2026.html",
  "./articles/ai-submission-numbers-meaning-property-schedule-2026.html",
  "./articles/damco-insureedge-ai-policy-endorsement-state-2026.html",
  "./articles/lsou-esg-counterparty-screening-methodology-2026.html",
  "./articles/wildfire-mitigation-proof-before-renewal-2026.html",
  "./articles/ai-claims-reviewer-competence-broker-2026.html",
  "./articles/dxc-ai-insurance-workflow-completion-evidence-2026.html",
  "./articles/cfc-cyber-business-interruption-recovery-period-2026.html",
  "./articles/ai-broker-model-update-regression-check-2026.html",
  "./articles/data-centre-outage-cyber-tech-eo-coverage-boundaries-2026.html",
  "./articles/eiopa-private-equity-reinsurance-counterparty-review-2026.html",
  "./articles/cowbell-risk-advisor-cyber-action-plan-broker-2026.html",
  "./articles/ribo-ai-automated-quoting-supervision-consultation-2026.html",
  "./articles/eca-war-risk-compensation-payment-status-october-2026.html",
  "./articles/mshift-pebblerisk-ai-risk-evidence-broker-2026.html",
  "./articles/mckinsey-ai-broker-total-cost-ownership-2026.html",
  "./articles/bold-penguin-dex-ai-broker-market-selection-2026.html",
  "./articles/kynd-ai-discovery-broker-proposal-verification-2026.html",
  "./articles/kamios-ai-broker-case-handover-mandates-2026.html",
  "./articles/eiopa-extreme-heat-health-business-risk-boundaries-2026.html",
  "./articles/applied-epic-conductor-quote-policy-comparison-2026.html",
  "./articles/jdc-ai-agent-broker-policy-analysis-rollout-2026.html",
  "./articles/xceedance-ai-broker-efficiency-measurement-2026.html",
  "./articles/liberate-ai-intercept-broker-client-authority-2026.html",
  "./articles/vertafore-document-intelligence-general-availability-source-check-2026.html",
  "./articles/eiopa-climate-prevention-renewal-coverage-check-2026.html",
  "./articles/swiss-re-lse-connected-risks-broker-dependency-map-2026.html",
  "./articles/insurify-muse-ai-quotes-coverage-context-2026.html",
  "./articles/vertafore-agentic-agency-policy-check-human-approval-2026.html",
  "./articles/esas-ai-cyber-accumulation-provider-dependencies-2026.html",
  "./articles/eiopa-ai-chatbot-insurance-distribution-broker-responsibility-2026.html",
  "./articles/marsh-broker-workbench-ai-placement-approval-2026.html",
  "./articles/lititz-guidewire-ai-agent-knowledge-version-control-2026.html",
  "./articles/ukraine-war-risk-business-seminar-24-september-2026.html",
  "./articles/mosaic-halo-ai-broker-submissions-and-quote-controls-2026.html",
  "./articles/construction-claims-ai-preparation-marsh-australia-2026.html",
  "./articles/ukraine-first-loss-war-damage-proposal-september-2026.html",
  "./articles/earnix-agent-hub-insurance-ai-authority-controls-2026.html",
  "./articles/ukraine-war-risk-programme-expansion-september-2026.html",
  "./articles/ai-broker-pilot-measuring-value-brokertech-2026.html",
  "./articles/ai-broker-policy-comparison-and-document-workflow-2026.html",
  "./articles/ai-client-questions-broker-policy-review-2026.html",
  "./articles/ai-insurance-advice-human-agent-survey-2026.html",
  "./articles/ai-client-risk-discovery-broker-renewal-2026.html",
  "./articles/sapiens-ai-document-mapping-insurance-workflows-2026.html",
  "./articles/eca-august-2026-export-insurance-and-risk-boundaries.html",
  "./articles/parametric-heat-insurance-triggers-and-response-2026.html",
  "./articles/marine-cargo-rerouting-and-port-accumulation-2026.html",
  "./articles/insurance-linked-loans-disaster-debt-payments-2026.html",
  "./articles/europe-wildfire-property-location-risk-2026.html",
  "./articles/ukraine-insurance-market-first-half-2026.html",
  "./articles/swiss-re-data-centres-property-risk-2026.html",
  "./articles/munich-re-non-peak-perils-property-losses-2026.html",
  "./articles/eiopa-insurance-guarantee-schemes-advice-2026.html",
  "./articles/eca-war-risk-insurance-and-premium-compensation-2026.html",
  "./articles/ebrd-urgf-war-risk-reinsurance-ukraine-2025.html",
  "./articles/ukraine-rdna5-reconstruction-and-insured-values.html",
  "./articles/munich-re-july-2026-renewals-property-pricing.html",
  "./articles/property-accumulation-one-event-many-losses.html",
  "./articles/parametric-flood-insurance-trigger-and-basis-risk.html",
  "./articles/property-risk-engineering-before-insurance-renewal.html",
  "./articles/extreme-heat-property-and-business-interruption.html",
  "./articles/drones-property-surveys-and-insurance-claims.html",
  "./articles/swiss-re-catastrophe-losses-first-half-2026.html",
  "./articles/ebrd-ese-war-damage-business-assets.html",
  "./articles/nbu-property-insurance-fourth-quarter-2025.html",
  // INSURANCE NEWS ASSETS END
"./scanner.html",
  "./scanner.css?v=1",
  "./scanner.mjs?v=1",
  "./scanner-media.mjs?v=1",
  "./scanner-pdf.mjs?v=1",
  "./scanner-worker.mjs?v=1",
  "./scanner-process.mjs?v=1",
  "./scanner-detect.mjs?v=1",
"./pro-access.js?v=1",
"./focus-music.js?v=4",
  "./focus-music.css?v=4",
"./hero-spotlight.js?v=2",
  "./hero-spotlight.css?v=1",
"./my-documents.js?v=2",
  "./my-documents.css?v=1",
  "./site-language.js?v=2",
  "./site-english.js?v=12",
  "./site-language.css?v=1",
  "./pro-access.css?v=1",
  "./site-navigation.js?v=7",
  "./hero-background.js?v=7",
  "./assets/backgrounds/anodos-city-poster.jpg?v=2",
  "./site-theme.css?v=8",
  "./check/index.html",
  "./contract-quality.html",
  "./contract-quality.css?v=6",
  "./contract-quality.mjs?v=13",
  "./contract-quality-access.mjs?v=2",
  "./contract-quality-consultation.mjs?v=1",
  "./contract-quality-reader.mjs?v=4",
  "./contract-quality-pdf-tables.mjs?v=1",
  "./contract-quality-report.mjs?v=8",
  "./contacts.html",
  "./contacts.css?v=1",
  "./contacts.js?v=2",
  "./assets/fonts/eb-garamond-latin-400.woff2?v=1",
  "./geocode.html",
  "./geocode.css?v=2",
  "./geocode-config.js?v=1",
  "./geocode.js?v=2",
  "./osint.html",
  "./osint.css?v=6",
  "./osint.js?v=7",
  "./company-profile.html",
  "./company-profile-pdf.js?v=2",
  "./company-profile-font.js?v=1",
  "./osint-report.js?v=5",
  "./osint-entry.css?v=5",
  "./",
  "./index.html",
  "./styles.css?v=20261006-scope6",
  "./quotation-writing.css?v=2",
  "./quotation-mail-reader.js?v=1",
  "./quotation-report.js?v=1",
  "./quotation-mail-drop.js?v=2",
  "./quotation-writing.js?v=5",
  "./law-data.js?v=3",
  "./munich-re-clauses.js?v=1",
  "./sync-config.js?v=1",
  "./assets/vendor/jszip.min.js?v=1",
  "./assets/vendor/xlsx.full.min.js?v=1",
  "./assets/vendor/tesseract/tesseract.min.js?v=1",
  "./assets/vendor/pdf.min.mjs?v=1",
  "./assets/vendor/pdf.worker.min.mjs?v=1",
  "./assets/vendor/docx.iife.js?v=1",
  "./assets/vendor/pdfmake.min.js?v=1",
  "./assets/vendor/vfs_fonts.js?v=1",
  "./assets/britmark-logo.png?v=1",
  "./questionnaire-generator.js?v=20261006-scope6",
  "./questionnaire-research.js?v=20261006-scope6",
  "./client-recommendation.js?v=1",
  "./bank-accreditation-data.js?v=9",
  "./contract-tests-data.js?v=5",
  "./contract-file-reader.js?v=2",
  "./property-review.js?v=3",
  "./contract-review-config.js?v=6",
  "./contract-review-secure.js?v=1",
  "./contract-review-mac.js?v=3",
  "./contract-review-workflow.js?v=1",
  "./local-review/result.js?v=1",
  "./property-review-semantic.js?v=5",
  "./property-review-report.js?v=7",
  "./glossary-data.js?v=1",
  "./app.js?v=20261006-scope6",
  "./assets/contract-tests/arx-zusp-053.pdf",
  "./manifest.webmanifest?v=7",
  "./assets/icon.svg?v=7",
  "./assets/icon-192.png?v=7",
  "./assets/icon-512.png?v=7",
  "./assets/apple-touch-icon.png?v=7",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

async function rangeResponse(request) {
  const range = request.headers.get("range");
  const cache = await caches.open(CACHE_NAME);
  let response = await cache.match(request);

  if (!response) {
    return fetch(request);
  }

  if (!range || !response) {
    return response;
  }

  const buffer = await response.arrayBuffer();
  const size = buffer.byteLength;
  const match = range.match(/bytes=(\d+)-(\d*)/);
  const start = match ? Number(match[1]) : 0;
  const end = match && match[2] ? Number(match[2]) : size - 1;
  const chunk = buffer.slice(start, end + 1);

  return new Response(chunk, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Length": String(chunk.byteLength),
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Type": response.headers.get("Content-Type") || "video/mp4"
    }
  });
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || event.request.cache === "no-store") {
    return;
  }

  const url = new URL(event.request.url);
  const isFreshAsset =
    event.request.destination === "script" ||
    event.request.destination === "style" ||
    url.pathname.endsWith("/sw.js");

  if (event.request.headers.has("range")) {
    event.respondWith(rangeResponse(event.request));
    return;
  }

  // Insurance news: cache the actual document, never the home fallback.
  if (url.origin === self.location.origin && (url.pathname === "/news.html" || url.pathname.startsWith("/articles/") || url.pathname === "/insurance-news.xml")) {
    event.respondWith(fetch(new Request(event.request, { cache: "reload" })).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)));
      }
      return response;
    }).catch(async () => (await caches.match(event.request, { ignoreSearch: true })) || new Response("Матеріал недоступний офлайн. Підключіться до інтернету.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })));
    return;
  }

  if (event.request.mode === "navigate") {
    const isContractCheck = url.pathname === "/check" || url.pathname === "/check/" || url.pathname === "/check/index.html";
    const fallback = isContractCheck ? "./check/index.html"
      : url.pathname === "/contract-quality.html" ? "./contract-quality.html"
      : url.pathname.endsWith("/scanner.html") ? "./scanner.html"
      : url.pathname.endsWith("/geocode.html") ? "./geocode.html" : "./index.html";
    event.respondWith(fetch(new Request(event.request, { cache: "reload" })).catch(() => caches.match(fallback)));
    return;
  }

  if (isFreshAsset) {
    event.respondWith(
      fetch(new Request(event.request, { cache: "reload" })).then((response) => {
        if (response?.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(event.request).then((response) => {
        if (response?.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
