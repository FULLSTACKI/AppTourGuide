# 🛡️ Admin Dashboard — hq.phoamthuc.vn

> **Status:** Placeholder — will be built separately with **Python / Streamlit**.

## Purpose

Internal HQ dashboard for:

- **Shop approval workflows** — approve / reject new vendor registrations
- **Dish approval workflows** — moderate dish listings before they go live
- **System-wide analytics** — revenue, traffic, popular dishes
- **User management** — roles, bans, rate-limit overrides

## Tech Stack (planned)

| Layer       | Technology       |
| ----------- | ---------------- |
| UI          | Streamlit        |
| Language    | Python 3.12+     |
| API Client  | httpx / requests |
| Auth        | JWT (same backend tokens) |

## Getting Started

```bash
# (future) from this directory:
pip install -r requirements.txt
streamlit run app.py
```

The admin app will consume the same backend REST API at `VITE_API_BASE_URL`
(or its Python equivalent env var) used by the Client and Seller apps.
