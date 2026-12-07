<div align="center">

# Anakupto 3D

**See the sound.**
The site for Anakupto, a Dallas studio that builds websites for bands and musicians, with real-time 3D (WebGL, Three.js) as the edge.

[**Live site →**](https://anakupto.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000?style=flat-square&logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)

</div>

<!-- Add a screenshot: save one to public/screenshot.png and uncomment the line below -->
<!-- ![Anakupto 3D homepage](public/screenshot.png) -->

## What's inside

- **WebGL hero** — real-time 3D scene built with React Three Fiber and Drei, with post-processing effects
- **Smooth scroll** — Lenis-powered scrolling synced with Framer Motion animations
- **Services & work** — six band services, a "What it costs" section (free call, quote, monthly care), and a project carousel led by New Meridian, a client band site. Projects come from Firestore (`/admin`) and fall back to `src/data/projects.ts`; New Meridian is always shown first
- **Start form** (`/start`) — asks "What are you trying to solve?" first, then how to reach you. Requests are saved in Felipe's client portal (felipecantujr.com/portal/admin/requests, tagged "Anakupto"), including unfinished ones after the contact step; if the portal can't be reached they're emailed through Resend instead
- **Contact drawer** — slide-out form that sends quick messages by email through Resend
- **Accounts** — Firebase authentication

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| 3D | Three.js, React Three Fiber, Drei, React Postprocessing |
| Motion | Framer Motion, Lenis |
| Styling | Tailwind CSS, clsx, tailwind-merge, Lucide icons |
| Backend services | Firebase, Resend |
| Hosting | Vercel |

## Getting started

```bash
git clone https://github.com/FelipeCantu/Anakupto.git
cd Anakupto
npm install
```

Create a `.env.local` with your Firebase config and Resend API key, plus:

| Variable | What it does |
|---|---|
| `LEADS_API_KEY` | Same value as on felipecantujr.com. Lets the Start form save requests in the client portal |
| `PORTAL_LEADS_URL` | *(optional)* defaults to `https://felipecantujr.com/api/portal/leads` |
| `CONTACT_EMAIL`, `RESEND_FROM` | Where backup emails go and who they're from (needs a domain verified in Resend) |

Then:

```bash
npm run dev   # http://localhost:3000
```

## Author

Built by **Felipe Cantu Jr** — [felipecantujr.com](https://felipecantujr.com) · [LinkedIn](https://www.linkedin.com/in/felipe-cantu-jr/) · [GitHub](https://github.com/FelipeCantu)
