# ADVENTURE FEST 3.0 — MongoDB Registration & Automated Email Confirmation Platform

> **"Their Home, Our Responsibility"**  
> Organized by the **Jahangirnagar University Adventure Society (JUAS)**  
> Event Dates: **28–30 January, 2027** | Jahangirnagar University Campus  
> Official Repository: [https://github.com/ManamiMayoki/JUAS_Adventure_Fest_3.0.git](https://github.com/ManamiMayoki/JUAS_Adventure_Fest_3.0.git)

---

## 🌟 Executive Overview & Architecture

**Adventure Fest 3.0** is a full-stack, high-concurrency event registration platform transforming standard event enrollment into an **open-world quest experience**. Blending high-contrast retro neon visuals with the campus wildlife aesthetic of Jahangirnagar University's iconic **Golden Jackal / Fox** mascot and **Siberian Migratory Birds**.

All registrations save directly to **MongoDB** with zero Google Forms, display the official **bKash** and **Nagad** merchant payment numbers, label the shorter run strictly as **10k Run**, and send an **automated confirmation email** upon receipt.

### Key Highlights
- **100% Open Public Registration:** Direct MongoDB persistence (`POST /api/registrations`) with instant QR Mission Pass issuance and participant pass lookup via Registration ID, Email, or Transaction ID.
- **Automated Confirmation Email:** Branded Nodemailer HTML dispatch containing participant credentials, track category, t-shirt size, and transaction details.
- **Early Bird Countdown:** 1st-week glassmorphic countdown widget (`VITE_EARLY_BIRD_END_DATE`) with real-time fee calculation.
- **3-Day Festival Itinerary:** 28–30 January 2027 across Central Shaheed Minar, Zahir Raihan Auditorium, and Selim Al Deen Muktomoncho.
- **Memories & Legacy Gallery:** Filterable JUAS milestone archive (Adventure Fest 2.0, Mini Marathons, Himalayan Summits, Disaster Relief) + Previous Sponsors strip.
- **High Concurrency (1,000+ Concurrent Users):** Multi-core Node.js clustering, Mongoose connection pooling (`maxPoolSize: 50`), and Redis rate limiting with resilient in-memory fallback.
- **Preserved 3D Diorama:** Three.js / React Three Fiber / GSAP interactive scene with Fox Mascot and spline-flying Migratory Birds.

---

## 🏃 Running Categories & Official Pricing Matrix

| Running Category | Participant Type | Early Bird Fee (1st Week) | Regular Fee (After 1st Week) |
| :--- | :--- | :--- | :--- |
| **Half Marathon (21.1K)** | **Campus (JU Student)** | **৳ 1,099** | **৳ 1,199** |
| **Half Marathon (21.1K)** | **General / Non-JU** | **৳ 1,099** | **৳ 1,299** |
| **10k Run** | **Campus (JU Student)** | **৳ 899** | **৳ 999** |
| **10k Run** | **General / Non-JU** | **৳ 999** | **৳ 1,199** |

*Note: Sorter track is labeled strictly as **10k Run** across all components.*

---

## 💳 Official Payment Numbers

- **bKash (Send Money):** `01859277868`
- **Nagad (Send Money):** `01348062433`
- **Bank:** Dutch-Bangla Bank PLC (DBBL), A/C Name: Jahangirnagar University Adventure Society, A/C No: 115.120.0045678, Savar Branch

---

## 📅 3-Day Quest Schedule (28–30 Jan 2027)

- **Day 1 (28 Jan 2027):** Inauguration & Colorful Campus Rally (ending at Zahir Raihan Auditorium), 3-Day Photography Exhibition & Travel Story Competition, Annual Magazine Unveiling, **Treasure Hunt (Preliminary Round)**, Outdoor Life-Skills Workshop, and Adventure Gear Display.
- **Day 2 (29 Jan 2027):** Open Discussion & Adventure Seminar (guests: Mountaineer Ikramul Hasan Shakil, Babar Ali, Intiaz Mahmud), **Maze Run (Treasure Hunt Final Round)**, and Marathon Runner Expo & BIB Kit Collection.
- **Day 3 (30 Jan 2027):** **Half Marathon (21.1K)** & **10k Run** (Flag-off 06:00 AM at Central Shaheed Minar → Chowrongi → Chobi Chattar → Botanical Garden → Selim Al Deen Muktomoncho), Grand Prize Giving Ceremony, and Cultural Night & Concert.

### Official Contacts
- **Official Email:** `connect.juas@gmail.com`
- **President:** Imdadul Haque Parves (`+880 1705-714078`)
- **General Secretary:** Indronil Das (`+880 1315-605260`)

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js LTS (v20+ or v22+)
- MongoDB running locally on port `27017` (or MongoDB Atlas connection string)
- Redis running on port `6379` (optional; automatic fallback to high-speed in-memory cache)

### 1. Install Dependencies
```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Configure Environment
```bash
cp .env.example server/.env
```

### 3. Seed Database
```bash
npm run seed
```

### 4. Run Full Stack App
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🧪 Tests & Build Verification

```bash
# Run server test suite
npm test

# Build production client bundle
npm run build
```

---

## 🛡️ License
Released under the **MIT License**. Created with passion for **Jahangirnagar University Adventure Society (JUAS)**.
