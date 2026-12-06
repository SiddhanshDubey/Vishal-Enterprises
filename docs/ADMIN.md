# Admin guide

Sign in at `/admin` with the email in `ADMIN_EMAIL`. The admin address is not secret — security comes from sign-in + the `ADMIN_EMAIL` check on the server for every admin page and every `/api/admin/*` request.

## Products & Services
- **Add**: click “+ Add a product/service”, fill Name (English) *, save. Only **Published** items appear on the website.
- **Edit**: click Edit, change name, description, category, photo link, price / price label, stock, featured/published, then Save.
- **Reorder**: use ↑ ↓ buttons in the list (or set Display order — lower shows first).
- **Archive**: hides from website without deleting. **Restore** brings it back.
- **Delete**: asks for confirmation first. This cannot be undone.
- **Photos**: paste a link starting with `https://`, or put a file in `assets/` and use `/assets/name.jpg`. Leave blank to show the icon.

## Categories
Add/rename/delete categories. Deleting a category does not delete its items — they become uncategorized.

## Business details
Phone, WhatsApp, email, address, hours, headline and About text shown on the public site. Leave a field blank to hide it. Only enter verified details.

## Enquiries
Messages from the website form appear here with the visitor's phone/email. Delete old ones when done.

## Security notes
- Passwords are hashed (scrypt). Sessions are httpOnly cookies, 12-hour expiry.
- Every save is checked on the server: signed-in + email matches `ADMIN_EMAIL` + CSRF token.
- Wrong-password attempts are rate-limited.
