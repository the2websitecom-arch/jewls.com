# Yashas Jewels Website

This is a simple jewelry selling website with:

- Owner login for adding items
- Camera/photo upload for each jewelry item
- Item name and price fields
- WhatsApp order links for customers
- Items saved in the browser with `localStorage`

## Open The Website

Open `index.html` in a browser, or run a local server from this folder:

```powershell
python -m http.server 4173
```

Then visit:

```text
http://localhost:4173
```

## Owner Login

Default password:

```text
owner123
```

Before publishing, change `OWNER_PASSWORD` at the top of `script.js`.

## WhatsApp Number

When adding an item, enter the WhatsApp number with country code and no `+`.

Example:

```text
919876543210
```

## Important

This first version is a static website. It is good for a small catalog, but browser-only owner login is not strong security. For a real public shop with secure owner accounts and shared product storage, add a backend such as Firebase, Supabase, or a small custom server.
