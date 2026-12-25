# demo-retials

**Demo Silks** — Full-stack MERN Luxury Women's Saree & Ethnic Retail E-Commerce Platform with Storefront, Admin Dashboard, Card & Category Design Customizer, CRM, ERP, Staff Permissions, and WhatsApp Bill-to-Photo Review Loop.

## Project Structure

- `backend/` — Node.js + Express + Mongoose (with automatic embedded persistent MongoDB fallback), JWT Auth, Multer Uploads, Analytics, CRM & ERP APIs
- `frontend/` — React + Vite + Tailwind CSS Luxury Storefront (`http://localhost:5173`)
- `admin/` — React + Vite + Tailwind CSS + Recharts Admin & Staff Control Center (`http://localhost:5174`)

## Quick Start

1. **Install dependencies** in `backend`, `frontend`, and `admin`:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   cd ../admin && npm install
   ```
2. **Configure environment**:
   Create `backend/.env` with `PORT=5000`, `MONGO_URI`, and `JWT_SECRET`.
3. **Seed database** (optional demo data):
   ```bash
   cd backend && npm run seed
   ```
4. **Run all services**:
   ```powershell
   .\start-all.ps1
   ```
