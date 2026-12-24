/* ==========================================================================
   SOL — CUSTOM PIXEL EVENTS
   --------------------------------------------------------------------------
   Loaded only after a guest says yes to Advertising in the cookie banner:
   build/design/site.js then starts the Meta base code (init + PageView) and
   loads this file, which adds the careers events on top of it:

     ViewContent  — a job page was opened
     ExpandJD     — someone opened the full job description
     Lead         — someone clicked through to email us

   An application sent through the form on a role's page is a Lead too, of the
   same shape. That one is sent by site.js (application_sent), once the
   application is saved: opening the form's window is not a Lead, and the Apply
   buttons that open it are no longer links to an email.

   The pixel's number is not here: it is FB_PIX in build/gen.py, which the build
   puts into site.js.
   ========================================================================== */

(function () {
  "use strict";

  // The base code runs first and defines fbq. If it is missing (no yes to
  // Advertising, or blocked by an ad blocker) do nothing rather than error.
  if (typeof window.fbq !== "function") return;

  var body = document.body || {};
  var get  = function (k) { return body.getAttribute ? body.getAttribute(k) : null; };
  var page = get("data-page");   // index | role | privacy | 404
  var role = get("data-role");   // e.g. "Sous Chef"
  var slug = get("data-slug");   // e.g. "sous-chef"

  // --- ViewContent --------------------------------------------------------
  // Fires on pages that represent a job. This is what the retargeting
  // audience is built from.
  if (page === "role" && role) {
    fbq("track", "ViewContent", {
      content_name: role,
      content_category: "Job posting",
      content_ids: [slug],
      content_type: "job"
    });
  } else if (page === "index") {
    fbq("track", "ViewContent", {
      content_name: "Careers index",
      content_category: "Job posting"
    });
  }

  // --- ExpandJD (custom) --------------------------------------------------
  // Someone opened the full job description. A far better retargeting
  // audience than "visited the page".
  document.addEventListener("toggle", function (e) {
    var el = e.target;
    if (el && el.tagName === "DETAILS" && el.open && el.classList.contains("full")) {
      fbq("trackCustom", "ExpandJD", { content_name: role || "unknown" });
    }
  }, true);

  // --- Lead ---------------------------------------------------------------
  // A click on any mailto link to an applications inbox: jobs@, or careers@ for
  // the Restaurant Supervisor. Deliberately NOT fired on a button that only
  // opens the application form (its href is #apply): that Lead goes when the
  // form is saved. Nor on the address in what the form says once it is saved
  // ("your CV didn't upload: please email it to..."): that application has
  // had its Lead.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest
      ? e.target.closest('a[href^="mailto:jobs@sol.pizza"], a[href^="mailto:careers@sol.pizza"]')
      : null;
    if (!a || a.closest(".apply-done")) return;
    fbq("track", "Lead", {
      content_name: role || "Careers index",
      content_category: "Job application"
    });
  }, true);
})();
