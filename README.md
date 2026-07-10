# Sales Intelligence

Säljträningsportal för Adviser Partner — coach-portal, säljapp med gamification, och admin-vy för VD/säljchef.

## Molnbaserad arkitektur (Supabase)

All data lagras i molnet — ingen lokal databas:

| Tjänst | Användning |
|--------|-----------|
| **Supabase Database** | PostgreSQL — användare, företag, CRM, meddelanden |
| **Supabase Auth** | Inloggning (e-post, Google, Apple, BankID) |
| **Supabase Storage** | Påskrivna avtal (PDF) |

## Kom igång

### 1. Skapa Supabase-projekt

1. Gå till [supabase.com](https://supabase.com) och skapa ett gratis projekt
2. Kopiera **Project URL** och **anon key** från Settings → API

### 2. Konfigurera miljövariabler

```bash
cp .env.example .env.local
```

Fyll i:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
```

### 3. Kör databasschema

Öppna **SQL Editor** i Supabase Dashboard och kör:
- `supabase/migrations/001_initial.sql`
- `supabase/seed.sql`

### 4. Skapa Storage-bucket

I Supabase Dashboard → Storage → New bucket:
- Namn: `contracts`
- Public: **Nej** (privat)

### 5. Skapa testkonton

Authentication → Users → Add user:

| E-post | Lösenord | Metadata |
|--------|----------|----------|
| coach@test.com | test | `{"role":"COACH","name":"Anna Lindqvist"}` |
| test@test.com | test | `{"role":"MANAGER","name":"Henrik Svensson"}` |
| seller@test.com | test | `{"role":"SELLER","name":"Erik Johansson"}` |

### 6. Starta appen

```bash
npm install
npm run dev
```

## Deploy till Render

1. Pusha repot till GitHub.
2. Gå till [render.com](https://render.com) → **New** → **Blueprint** (eller Web Service).
3. Koppla GitHub-repot `sales-intelligence`.
4. Sätt miljövariabler i Render:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. I Supabase → **Authentication** → **URL Configuration**:
   - **Site URL**: `https://<din-app>.onrender.com`
   - **Redirect URLs**: `https://<din-app>.onrender.com/auth/callback`
6. Dela Render-URL:en med kollegan.

Testkonton för demo:

| E-post | Lösenord | Roll |
|--------|----------|------|
| coach@test.com | test | Coach |
| test@test.com | test | VD/Admin |
| seller@test.com | test | Säljare |

## Funktioner

### Inloggning & registrering (`/login`, `/register`)
- **Coach** — skapar konto, lägger till företag med org.nummer
- **Säljare** — e-post, Google, Apple eller BankID
- **VD/Säljchef** — org.nummer + BankID-verifiering (simulerad i MVP)

### CRM (`/seller/crm`)
- Pipeline fas 0–4 (fas 4 = stängd kund)
- Anteckningar, status, nästa möte
- Kalenderkoppling (Google, Apple, Microsoft)
- Avtalsvärde, avtalstid
- Ladda upp påskrivet avtal till molnlagring
- Automatisk beräkning av avslutsfrekvens och snittaffär

### Coach (`/coach`)
- Lägg till kundföretag med org.nummer-sökning
- Skicka meddelanden, utmaningar och rapporter till VD

### Admin (`/admin`)
- Översikt för VD/säljchef med ROI och bonusstatus

## Org.nummer-sökning

`/api/org?number=5561234567` hämtar företagsdata från `org_registry`-tabellen i Supabase. I produktion kopplas detta till Bolagsverkets API via Supabase Edge Function.

## BankID

MVP simulerar BankID-flödet. I produktion kopplas det till BankID API via molntjänst (t.ex. GrandID/Criipto).
