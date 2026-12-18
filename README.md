# 🛍️ Cartistry — Redefining the Saree Shopping Experience

<p align="center">
  <img src="https://img.shields.io/badge/AICTE-IDEA%20Lab-8B5CF6?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Project-Cartistry-EC4899?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Stack-MERN-22C55E?style=for-the-badge" />
  <img src="https://img.shields.io/badge/AI%20%2B-AR-6366F1?style=for-the-badge" />
</p>

<p align="center">
  <i>Tradition meets technology. Experience saree shopping like never before.</i>
</p>

---

## ✨ About Cartistry

**What if saree shopping was as seamless as buying glasses from Lenskart?**

Introducing **Cartistry** — an AI-powered, AR-integrated virtual shopping platform designed to revolutionize the traditional saree shopping experience.

Cartistry bridges the gap between traditional retail and modern e-commerce by bringing the saree store experience to your screen. Customers can explore collections, visualize sarees, experience virtual try-ons, and discover styles that suit them — all from the comfort of their homes.

We're combining the power of **Artificial Intelligence, Augmented Reality, and the MERN Stack** to make saree shopping smarter, more interactive, and accessible.

## 🚀 Our Vision

To transform traditional saree shopping into an immersive digital experience where customers don't just browse products — they experience them.

## 🎯 Key Features

- 👗 **Virtual Try-On:** Experience sarees virtually using Augmented Reality (`@mediapipe/tasks-vision` Pose Landmarker).
- 🧠 **AI-Powered Pose Alignment:** Tracks shoulders and hips on live camera or uploaded photos to position the drape accurately.
- 🛒 **Smart Editorial E-Commerce:** Browse curated collections, filter by fabric/occasion/region/colour, and inspect macro weaves.
- 🏪 **Direct Shopkeeper Enquiry:** Send exact saree + customizer specifications and estimated pricing straight to the shopkeeper.
- 🎨 **Interactive 2D Customizer:** Customize fabric, colour, border, work, pallu, and blouse with live layered preview and instant price estimation.
- 📱 **Responsive Experience:** Shop seamlessly across desktop, tablet, and mobile devices.

## 🛠️ Tech Stack

We're building Cartistry using modern web technologies combined with AI and AR capabilities.

### 🌐 Frontend
- React.js + Vite
- JavaScript, HTML5 & CSS3 (Custom editorial luxury design system)
- MediaPipe Pose (`@mediapipe/tasks-vision`)

### ⚙️ Backend
- Node.js
- Express.js
- MongoDB (Mongoose) with in-memory catalog fallback
- REST APIs (`/api/sarees`, `/api/customizer/options`, `/api/enquiries`)

### 🔧 Development Tools
- Git & GitHub
- Visual Studio Code
- Postman

---

## 📦 Project Structure & Quick Start

- `client/` — React + Vite frontend (`Instrument Serif` + `Manrope`, glassmorphic editorial UI, 2D layered customizer, `@mediapipe/tasks-vision` AR try-on)
- `server/` — Node.js + Express + Mongoose REST API (`/api/sarees`, `/api/customizer/options`, `/api/enquiries`)

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Configure `server/.env` from `server/.env.example` (`MONGODB_URI` optional—the API automatically falls back to the in-memory catalog if MongoDB is not running locally).
3. Start backend and frontend in separate terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
4. Optional manual database seed:
   ```bash
   npm run seed
   ```
