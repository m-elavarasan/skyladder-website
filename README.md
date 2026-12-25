# Skyladder website

## Preview

Run `npm start` and visit http://localhost:3000 to preview the site. The Node preview server does not send form emails; test the contact form on a PHP-enabled host.

## Hostinger deployment

1. Create the mailbox `hi@skyladderindia.com` and make sure your hosting account supports PHP's `mail()` function. The mail sender and recipient are configured in `contact.php`.
2. Back up the existing site and database, and test on a separate site or subdomain first.
3. Upload `index.html`, `style.css`, `mobile.css`, `app.js`, `contact.php`, and the `assets` folder to the test site's document root.
4. Submit a test enquiry and confirm it arrives at the mailbox, including the reply-to address. Mail delivery depends on the host's mail configuration; if it fails, contact the hosting provider. Test the WhatsApp icon and the form's WhatsApp button on desktop and mobile. The contact form also needs a writable PHP temporary directory for its per-IP limit of five valid enquiries in 15 minutes. If that directory cannot be used, the form returns an unavailable message instead of sending without the limit.
5. After review, plan redirects and replace the live site while keeping the backups.

WhatsApp opens a chat with +91 88383 65795; the visitor must send the prefilled message themselves. Before launch, confirm contact details, service descriptions and privacy information. The per-IP limit is a basic safeguard: visitors sharing a connection also share the limit, and hosting-level spam and rate protection is still recommended.
"# skyladder-website" 
