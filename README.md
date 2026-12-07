# Expensify

```
expensify/
├── backend/   Node + Express + MongoDB API
└── mobile/    React Native (Expo) app
```

## Backend
1. `cd backend && npm install`
2. Open `backend/.env` and paste your MongoDB URL into `MONGO_URI=`
3. `npm run dev`  (API on http://localhost:5000/api)

## Mobile
1. `cd mobile && npm install`
2. Edit `mobile/.env` -> `EXPO_PUBLIC_API_URL=http://<YOUR_PC_IP>:5000/api`
3. `npx expo start` and scan the QR code with Expo Go

## Performance notes
- Backend: compression, helmet, rate limit, `.lean()` queries, DB indexes, pagination, aggregation for insights
- Mobile: `React.memo` components, FlatList virtualization, lazy tabs, memoized chart paths
