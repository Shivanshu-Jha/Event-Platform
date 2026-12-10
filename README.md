# Event Management & Registration Platform

A full-stack, modular Event Management & Registration Platform built with **Next.js 16 (App Router)**, **TypeScript**, **MongoDB**, and **Tailwind CSS**, styled with a high-contrast **Black + `#009db0` (teal) + White** visual system. Organizations can register/sign in, create and manage events, customize landing pages, build dynamic registration forms, configure free ticket categories and registration windows, publish `/event/[slug]` registration pages with atomic seat reservation and confirmation emails, and manage/export participant rosters.

---

## Project Overview & Tech Stack

### Loom Video: [Event_Management_and_Registration_Platform](https://drive.google.com/file/d/1n1FsiUeCgQ_BBrJI2WqliKIIqo59wPEO/view?usp=sharing)

### Tech Stack & Rationale

| Layer | Choice | Why This Choice |
| :--- | :--- | :--- |
| **Framework** | **Next.js 16 (App Router)** with `cacheComponents: true` | Unified full-stack React framework supporting Server Components, route handlers, and `<Suspense>` streaming/caching patterns in a single codebase. |
| **Language** | **TypeScript** | Enforces strict types across API payloads, Mongoose models, and UI components, catching contract mismatches early. |
| **Database & ODM** | **MongoDB (Mongoose)** | Flexible document modeling fits customizable landing page sections, dynamic form schemas, and per-participant `responses` maps while supporting atomic conditional updates (`findOneAndUpdate`) and `$inc` for seat reservations. |
| **Styling & Icons** | **Tailwind CSS** + **lucide-react** | Rapidly enforces the strict Black, `#009db0`, and White palette and responsive layouts without bloated CSS overhead. |
| **Authentication** | **JWT (`jose` / custom session helper) + `bcryptjs`** | Lightweight, stateless cookie-based session handling with salted password hashing tailored to organization accounts without external SaaS auth dependencies. |
| **Transactional Email** | **Nodemailer + Brevo SMTP** | Standard SMTP transport compatible with Brevo (`smtp-relay.brevo.com`) for sending registration confirmation passes while gracefully falling back to dev logging when SMTP vars are unset. |

---

## Local Setup`

### Prerequisites
* **Node.js** (v20+ recommended) and **npm**
* **MongoDB** instance (MongoDB Atlas cluster or local MongoDB service)
* *(Optional)* **Brevo** account with a verified sender email and SMTP key for live confirmation emails

### Steps to Run Locally
1. **Install dependencies:**
   ```bash
   npm install
   ```
   *(If `nodemailer` is not already in `package.json`, install it along with its types: `npm install nodemailer && npm install -D @types/nodemailer`.)*

2. **Create `.env.local` **
   
   Fill in your MongoDB URI and a strong JWT secret (e.g., a 64-character base64 string generated via `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`).

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open the app:**
   Visit `http://localhost:3000` in your browser.

### `.env.example`

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority

# Authentication (64-character base64 secret recommended)
JWT_SECRET=replace_with_a_64_character_base64_secret_key

# Brevo SMTP (Optional: if omitted, confirmation details are logged in server console)
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your_brevo_smtp_login
SMTP_PASS=your_brevo_smtp_key
SMTP_FROM="Event Platform <verified-sender@yourdomain.com>"
```

---

## Database Schema & ER Diagram

### Entity-Relationship Diagram

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : owns
    EVENT ||--o{ REGISTRATION : receives

    ORGANIZATION {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string phone
        string website
        string description
        string logoUrl
        string role
        datetime createdAt
        datetime updatedAt
    }

    EVENT {
        ObjectId _id PK
        ObjectId organizationId FK
        string slug UK
        string title
        string description
        string category
        string date
        string startTime
        string endTime
        string mode
        string venueOrLink
        string organizerName
        string contactEmail
        string contactPhone
        string bannerUrl
        string logoUrl
        string status
        datetime registrationStart
        datetime registrationEnd
        number maxCapacity
        object landingPage
        array formFields
        array ticketCategories
        datetime createdAt
        datetime updatedAt
    }

    REGISTRATION {
        ObjectId _id PK
        ObjectId eventId FK
        ObjectId organizationId FK
        string registrationCode UK
        string participantName
        string participantEmail
        string participantPhone
        string ticketCategoryId
        string ticketCategoryName
        map responses
        string status
        datetime createdAt
        datetime updatedAt
    }
```

### Collection Notes
* **`Organization`**: Stores organizer account profile, hashed credentials, and session identity (`organizationId` in JWT).
* **`Event`**: Embeds `landingPage` (hero, highlights, ordered/toggleable sections, accent color, font), `formFields` (custom field definitions), and `ticketCategories` (`id`, `name`, `description`, `quantity`, `soldCount`).
* **`Registration`**: Links `eventId` and `organizationId`, assigns a unique `registrationCode` (e.g., `REG-A1B2C3`), records selected ticket tier, and stores custom form answers in `responses`.

---

## Test Credentials

No hardcoded credentials are seeded automatically in production code. Create a test organization account directly via the UI or API:

* **Sign-Up URL:** `http://localhost:3000/register` (or `POST /api/auth/register`)
* **Login URL:** `http://localhost:3000/login` (or `POST /api/auth/login`)
* **Example Test Account (create via `/register`):**
  * **Organization Name:** `Demo Events Collective`
  * **Email:** `demo.organizer@example.com`
  * **Password:** `DemoPass@123` *(enter your own password when registering locally)*
* **Platform Super-Admin Account:** Not built; access control is scoped to authenticated `Organization` accounts owning their events and registrations.

---

## Features Completed, Skipped & Known Issues

### Completed Features
* **Organization Auth & Session Handling:** Registration, login, logout, and server-side session verification protecting dashboard and event-management routes.
* **Organizer Dashboard:** Summary metrics (total events, active/published events, total registrations), upcoming vs. past event lists, and recent registrations feed.
* **Event & Ticket/Form Builders:** Event creation and workspace editing for event details, landing page sections/highlights, dynamic form fields (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`), free ticket tiers, and registration start/end windows.
* **Public Event Page (`/event/[slug]`):** Renders published landing pages, live ticket tier availability, registration window/capacity states, dynamic form validation, and confirmation pass display.
* **Atomic Registration & Brevo Confirmation Email:** Conditional atomic `findOneAndUpdate` seat reservation across ticket tier and overall `maxCapacity` (with rollback if saving the registration fails), unique `REG-...` code generation, and Brevo SMTP confirmation email dispatch.
* **Participants Roster & CSV Export:** Searchable, category-filterable attendee table scoped to the owning organization, plus CSV download (`/api/events/[eventId]/registrations?format=csv`).

### Skipped Features (Out of Scope)
* **Paid Tickets & Payment Gateways:** All ticket categories are free; Stripe/Razorpay checkout and refunds are not implemented.
* **Dedicated Platform Admin Portal:** There is no cross-organization super-admin dashboard or moderation console.
* **QR Code Check-In App / Real-Time WebSockets:** Attendee check-in uses `registrationCode` lookup/roster viewing rather than live camera scanning or WebSocket push streams.
* **Automated Reminders & Waitlists:** Scheduled pre-event reminder emails and automatic waitlist promotion are not included.

### Known Issues & Edge Cases
* **Dynamic Key Extraction in Registration:** `participantName`, `participantEmail`, and `participantPhone` are inferred from field keys/types in `responses`; if an organizer renames fields unusually without standard `name`/`email`/`phone` hints or field types, fallback values (`"Participant"` / `"no-email@provided.local"`) may be used.
* **CSV Formula Injection Guard:** Exported CSV cells prefix leading `=`, `+`, `-`, `@` characters with a single quote to mitigate spreadsheet formula injection, which slightly alters raw text if an intentional formula-like string was entered.
* **Next.js 16 `cacheComponents` Constraints:** Route segment configs like `export const dynamic = "force-dynamic"` are incompatible with `cacheComponents: true` and must remain removed in favor of `<Suspense>` boundaries.

---

## Assumptions Made

* **Single-Role Organization Model:** Every authenticated user is an event organizer (`Organization`) managing their own events and viewing registrations for events they own.
* **Free Admission Only:** Ticket tiers track `quantity` and `soldCount` for free seat allocation without pricing or currency fields.
* **Client-Side Date Comparison for Upcoming/Past Split:** Upcoming vs. past event grouping compares event `date` (`YYYY-MM-DD`) against the server's current UTC date string (`new Date().toISOString().split("T")[0]`).
* **Optional SMTP in Development:** When `SMTP_HOST`, `SMTP_USER`, or `SMTP_PASS` are not set, registration still succeeds and logs the confirmation summary instead of failing the booking flow.
