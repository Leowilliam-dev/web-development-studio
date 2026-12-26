# Northstar Cleaning Co. — Functional Training Project

Northstar Cleaning Co. is a fictional training brand used to practise the full website delivery workflow.

**This is not a real cleaning business. Do not use it to accept real bookings or collect real customer information. Use fictional test details only.**

## Current training features

- Responsive homepage, service sections and mobile navigation.
- Accessible skip link, keyboard focus styles and Escape-key menu support.
- Sample enquiry form with browser-side and server-side validation.
- Enquiry submissions saved to the dedicated practice D1 database.
- Basic origin checks, honeypot field and per-IP-hash submission rate limiting.
- Private administrator dashboard for viewing sample enquiries.
- Enquiry status updates with an audit history.
- Manual and scheduled JSON backups stored in a private R2 bucket.
- 30-day backup retention.
- Image loading fallback and search-engine indexing disabled.

## Enquiry form and data handling

The form sends submissions to the Worker endpoint `/api/enquiries`. Valid sample enquiries are stored in the `northstar-practice-enquiries` D1 database. The administrator dashboard is under `/admin` and is intended for the authorised project administrator.

Use fictional names, email addresses, phone numbers and job descriptions only. Do not submit real personal or customer information. This project is a training environment, not a production booking service.

## Backup and recovery

The Worker creates a JSON backup of the practice database tables and stores it in the private `northstar-practice-backups` R2 bucket. A daily scheduled trigger runs at 02:00 UTC (03:00 Lagos time). Backups older than 30 days are pruned. The admin dashboard also provides a manual backup action.

A successful upload is not the same as a verified recovery. Each scheduled backup still needs integrity validation and an isolated restore test before it can be considered verified.

See [BACKUP-RECOVERY.md](BACKUP-RECOVERY.md) for the recovery procedure and verification record.

## Stack

- HTML, CSS and vanilla JavaScript
- Cloudflare Workers
- Cloudflare D1
- Cloudflare R2
- GitHub

## Project files

- `index.html` — website structure and sample content
- `style.css` — responsive presentation
- `script.js` — navigation and enquiry form behaviour
- `worker.js` — API, validation, admin endpoints and scheduled backups
- `admin/index.html` — private training dashboard interface
- `wrangler.jsonc` — Worker, D1, R2 and scheduled trigger configuration
- `BACKUP-RECOVERY.md` — backup and recovery notes

## Preview deployment

Cloudflare preview deployments are enabled. Changes pushed to `northstar-functional-practice` can be tested separately from the production `main` branch. Do not merge this training project into production without a separate review.

## Before adapting this project for a real client

- Replace the fictional brand, copy, imagery and contact information with client-approved materials.
- Confirm the client's actual services, locations and business details.
- Configure a production-ready form workflow, access controls and spam protection.
- Add an appropriate privacy notice, retention policy and consent process.
- Review database access, backups, restore procedures and operational alerts.
- Confirm image licences and third-party service costs.
- Test mobile, desktop, accessibility, performance and recovery.
