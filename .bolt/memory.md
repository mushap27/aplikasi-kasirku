# Project memory

## Product intent & audience

- **KasirKu**: Point of Sale (POS) / cashier system web app.
- Purpose: Demo MVP for prospective clients — must feel like a production-ready app, not a landing page.
- UI language: **Indonesian** for all user-facing text.
- Scope limited to 3 pages: Kasir, Produk, Riwayat. No extra pages.

## Brand personality & voice

- Simple, modern, professional, eye-catching.
- Clear and approachable; transaction flow should be easy to understand.

## Visual design & UX direction

- Primary palette: orange + white + light gray; dark sidebar for contrast.
- Rounded cards, soft shadows, consistent Lucide icons, comfortable spacing (avoid dense layouts).
- Desktop and tablet prioritized.
- Product visuals currently use colored Lucide icons as placeholders (stock photo service unavailable); can be swapped to real photos later.
- Layout pattern: Kasir page splits into product catalog (left) + order panel (right).
- Modals used for payment, product add/edit, and transaction detail.

## Decisions, constraints & rationale

- Demo data theme: coffee shop (kedai kopi), 14 seed products across Makanan/Minuman/Camilan.
- Payment methods: Tunai (cash, with quick-amount buttons, "Uang Pas", automatic change calculation) and QRIS (simulation only, clearly labeled "mode demo", no real integration).
- Receipt shown after transaction with "Cetak Struk" and "Transaksi Baru" actions.
- New transactions auto-append to Riwayat; sidebar badge reflects updated count.
- Product CRUD via modal (name, category, price, stock, icon, color).
- Riwayat includes summary cards (Penjualan Hari Ini, Jumlah Transaksi, Rata-rata), transaction table, date filter, detail modal.
- Data persisted in browser localStorage so demo survives reloads.
- No login, no backend for this MVP.

## Open questions & assumptions

- Real product photos may be added later if a stock image source becomes available.
- "Cetak Struk" assumed to use browser print (window.print) unless client specifies receipt printer integration.