# 🔥 HabitFlow

HabitFlow gündəlik vərdişləri izləmək üçün full-stack veb tətbiqdir. İstifadəçilər vərdiş yaradır, hər gün işarələyir, streak (ardıcıl günlər) və statistikanı görür. Admin istifadəçiləri, hazır vərdiş şablonlarını və ümumi statistikanı idarə edir.

## Canlı linklər

- **Frontend (Vercel):** https://habitflow-dusky.vercel.app
- **Backend (Render):** https://habitflow-api-p656.onrender.com
- **GitHub:** https://github.com/TelliIbishova/habitflow

> Qeyd: Backend pulsuz planda işləyir. 15 dəqiqə istifadə olunmayanda yuxuya gedir, ilk sorğu 30-60 saniyə çəkə bilər.

## Funksionallıqlar

**İstifadəçi:**
- Qeydiyyat və giriş (JWT)
- Vərdiş yaratma, redaktə, arxivləmə, silmə
- Gündəlik işarələmə (geri almaq da olur)
- Cari və ən uzun streak
- Statistika səhifəsi: son 30 gün və vərdişlər üzrə diaqramlar
- Admin şablonlarından bir kliklə vərdiş əlavə etmə

**Admin:**
- Ayrıca admin panel (Ümumi baxış, İstifadəçilər, Şablonlar)
- İstifadəçi rolunu dəyişmə, bloklama, silmə
- Vərdiş şablonlarını idarə etmə
- Ümumi statistika və son 7 gündə qeydiyyat diaqramı

**Təhlükəsizlik:**
- Şifrələr bcrypt ilə hash olunur
- Admin səlahiyyətləri backend middleware ilə qorunur (adi istifadəçi `403`, tokensiz `401`)
- Bloklanmış istifadəçi giriş edə bilmir
- Admin özünü silə, bloklaya və ya rolunu endirə bilməz
- Məxfi məlumatlar Environment Variables-dadır

## Texnologiyalar

**Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Redux Toolkit, RTK Query, React Router, Recharts

**Backend:** Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcryptjs

**Deploy:** Vercel (frontend), Render (backend), MongoDB Atlas (baza)

## Layihə strukturu

​```
habitflow/
├── client/   React frontend
│   └── src/ app, features, components, pages, services
└── server/   Express backend
    └── src/ config, models, controllers, routes, middleware, utils
​```

## Lokal işə salma

**Tələblər:** Node.js 18+, MongoDB Atlas hesabı

**Backend:**

​```bash
cd server
npm install
​```

`server/.env` faylı yarat:

​```
PORT=5000
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/habitflow
JWT_SECRET=uzun_tesadufi_metn
CLIENT_URL=http://localhost:5173
​```

​```bash
npm run dev
​```

**Frontend:**

​```bash
cd client
npm install
​```

`client/.env` faylı yarat:

​```
VITE_API_URL=http://localhost:5000/api
​```

​```bash
npm run dev
​```

Sayt `http://localhost:5173` ünvanında açılır.

## API qısa icmal

| Qrup | Endpoint-lər |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Habits | `GET/POST /api/habits`, `PUT/DELETE /api/habits/:id`, `POST /api/habits/:id/check`, `GET /api/habits/stats` |
| Templates | `GET /api/templates`, `POST/PUT/DELETE /api/templates` (yalnız admin) |
| Admin | `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH/DELETE /api/admin/users/:id` |

## Admin hesabı

Admin giriş məlumatları təhlükəsizlik səbəbindən burada yazılmır, ayrıca təqdim olunur.