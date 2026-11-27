# kallpatrain-backoffice

Panel administrativo web de **KallpaTrain** construido con React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7 y TanStack Query v5.

## Estructura del proyecto

- `src/types/`: contratos e interfaces TypeScript (`ITypes`) alineados con los esquemas REST de FastAPI.
- `src/services/`: clientes HTTP tipados (`apiClient`, `authService`, `overviewService`, `exercisesService`, `racesService`, `aiAgentsService`, `usersService`, `catalogsService`).
- `src/hooks/`: contexto de autenticación (`AuthProvider` / `useAuth` con verificación de rol `admin`) y hooks de caché/mutación con TanStack Query.
- `src/components/`: layout `AppShell`, `Modal`, `PageHeader` y `StatusBadge`.
- `src/views/`: vistas del panel (`DashboardView`, `ExercisesView`, `RacesView`, `AiAgentsView`, `UsersView`, `CatalogsView`, `LoginView`).

## Configuración local

```bash
cp .env.example .env
npm install
npm run dev
```

Por defecto se conecta al backend en `http://127.0.0.1:8000` (`VITE_API_BASE_URL` en `.env`).
