# Northstar Cleaning Co. — Functional Training Project

Northstar Cleaning Co. is a fictional training brand used to practise the full website delivery workflow.

**This is not a real cleaning business. Do not use it to accept real bookings or collect real customer information.**

## Current training features

- Responsive homepage and service sections.
- Mobile navigation with keyboard Escape support.
- Accessible skip link and visible keyboard focus.
- Sample enquiry form with browser-side required-field validation.
- Service cards preselect the matching option in the enquiry form.
- Local success/error feedback for form testing.
- Image loading fallback.
- Search-engine indexing disabled for this fictional training project.

## Important form limitation

The enquiry form is currently a **front-end training simulation only**. It validates fields in the browser and displays a confirmation message, but it does not send, store or forward any information.

To make a real client enquiry form operational later, choose and configure an approved form backend or server-side email service, add spam protection, publish an appropriate privacy notice, and test delivery to the client's authorised inbox. Never collect real customer information through this training version.

## Stack

- HTML
- CSS
- Vanilla JavaScript
- Cloudflare Workers static assets

## Project files

- `index.html` — page structure and sample content
- `style.css` — responsive presentation
- `script.js` — navigation and training form validation
- `wrangler.jsonc` — Cloudflare static asset configuration

## Preview deployment

The Cloudflare preview-branch build setting is enabled. Changes pushed to `northstar-functional-practice` can trigger a separate preview deployment; the production branch remains `main`.

## Before adapting for a real client

- Replace all fictional brand copy and placeholder contact details.
- Obtain client-approved logos, photographs and written content.
- Confirm the client's actual services, locations and business details.
- Configure a real enquiry/booking backend and verify delivery.
- Add privacy information and suitable spam protection.
- Confirm image licences and third-party service costs.
- Test mobile, desktop, accessibility, performance and recovery.
