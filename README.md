# Skyladder website

## Preview

Run `npm install` followed by `npm start` (or `bun install` and `bun run start`) and visit http://localhost:3000. Hostinger installs the mail dependency during deployment; there is no need to run npm on the server manually.

The Node contact form sends enquiries through an authenticated Hostinger mailbox. Create and activate `hi@skyladderindia.com`, then add `SMTP_PASS` as a secret environment variable in Hostinger's Web app → Environment variables. Do not put the password in this repository or send it in chat. The default SMTP user and destination are both `hi@skyladderindia.com`; defaults are `smtp.hostinger.com` on port 465 using TLS. If needed, `SMTP_USER`, `CONTACT_TO`, `SMTP_HOST` and `SMTP_PORT` can be set as environment variables; only ports 465 and 587 are supported and TLS remains required. Deploy or restart after updating environment variables.

The contact endpoint rejects invalid input, uses a honeypot and limits valid attempts per network address. The limit is stored in process memory, so it resets when the app restarts, applies separately to each app instance and may be shared by visitors behind the same hosting proxy. Configure hosting-level protection for stronger abuse controls. The app reports success only after the SMTP server accepts the message; confirm delivery to the mailbox with an authorized test after setup.

The Node server serves `robots.txt`, `sitemap.xml`, `llms.txt`, the privacy page and a read-only MCP endpoint at `/mcp`. The browser tool is available only in browsers that support the experimental WebMCP API. Update the sitemap's `lastmod` when a listed page changes. Keep the Node and browser service descriptions in sync.

The server caches images for 30 days and CSS/JavaScript for seven days. Rename changed image files and update their references, and update the `?v=` values on CSS and JavaScript references after changing those files, so visitors do not receive stale assets.

## Hostinger deployment

1. Create the mailbox `hi@skyladderindia.com` and make sure your hosting account supports PHP's `mail()` function. The mail sender and recipient are configured in `contact.php`.
2. Back up the existing site and database, and test on a separate site or subdomain first.
3. For PHP hosting, upload `index.html`, `about.html`, `contact.html`, `privacy.html`, `style.css`, `mobile.css`, `app.js`, `contact.php`, and the `assets` folder to the test site's document root. Copy the public discovery files to the document root; `/mcp` and Markdown content negotiation require the Node server and are not provided by the PHP-only setup.
4. Submit a test enquiry and confirm it arrives at the mailbox, including the reply-to address. Mail delivery depends on the host's mail configuration; if it fails, contact the hosting provider. Test the WhatsApp icon and the form's WhatsApp button on desktop and mobile. The contact form also needs a writable PHP temporary directory for its per-IP limit of five valid enquiries in 15 minutes. If that directory cannot be used, the form returns an unavailable message instead of sending without the limit.
5. After review, plan redirects and replace the live site while keeping the backups.

WhatsApp opens a chat with +91 88383 65795; the visitor must send the prefilled message themselves. Before launch, confirm contact details, service descriptions and privacy information. The per-IP limit is a basic safeguard: visitors sharing a connection also share the limit, and hosting-level spam and rate protection is still recommended.
"# skyladder-website" 
