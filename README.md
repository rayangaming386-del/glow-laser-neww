# Glow & Laser For You — Volledige website + automatische e‑mailbevestiging (Vercel + Resend)

## Wat zit erin
- **Volledige website** (home, USP, behandelingen, HIFU, wimpers, prijzen, reviews, FAQ, boeken, contact)
- **Professioneel boekingssysteem** (client → /api/book) met:
  - Bevestiging naar **klant** + **ICS** (agenda)
  - Notificatie naar **jullie** mailbox
- Responsive, NL 24‑uurs tijden, KVK in footer, subtiele achtergrondtextuur, watermarks met logo

## Snel online (Vercel)
1. Maak een project op **vercel.com** en upload deze map.
2. In **Project → Settings → Environment Variables**:
   - `RESEND_API_KEY` → je Resend API key
   - `FROM_EMAIL` → `Glow & Laser <onboarding@resend.dev>` *(tijdelijk; later je eigen domein bv. afspraken@glowandlaserforyou.nl)*
   - `TO_EMAIL` → `glowenlaserforyou@gmail.com`
3. Deploy en test het formulier.

## Eigen domein + betere deliverability
- Verifieer je .nl‑domein bij **Resend** (SPF/DKIM). Daarna `FROM_EMAIL` aanpassen.
