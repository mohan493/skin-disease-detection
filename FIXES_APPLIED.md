# DermaAI - Camera & City Search Fixes

## Issues Fixed

### 1. Camera Functionality ✅
**Problem**: Camera switching between front and back camera was not working properly.

**Root Cause**: The `startCamera` function in `Prediction.jsx` was using `useCallback` with an empty dependency array `[]`, which meant it wasn't re-creating when `useFrontCamera` state changed.

**Solution**: Updated the dependency array to include `useFrontCamera`:
```jsx
const startCamera = useCallback(async () => {
    // ... camera code
}, [useFrontCamera]); // ← Added useFrontCamera dependency
```

**Result**: Camera now properly switches between front and back cameras when the user clicks the switch button.

---

### 2. City Search Functionality ✅
**Problem**: City-based hospital search was not working (unable to communicate with backend API).

**Root Cause**: Vite dev server had no proxy configuration to forward API requests from the React frontend (port 5173) to the Flask backend (port 5000).

**Solution**: Added proxy configuration to `vite.config.js`:
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})
```

**Note**: All API requests go through `/api` prefix:
- Frontend: `axios.defaults.baseURL = 'http://localhost:5000/api'`
- Frontend calls: `axios.post('/predict', ...)` → becomes `/api/predict`
- Backend route: `@app.route('/api/predict')`
- Vite proxy: Forwards all `/api/*` requests to `http://localhost:5000`

**Result**: Frontend can now successfully communicate with backend APIs for:
- GPS-based hospital search
- City name-based hospital search
- Prediction API
- All other backend endpoints

---

## How to Use

### Camera Feature (Prediction Page)
1. Navigate to the **Prediction** page
2. Click on the **Camera** tab
3. Click "Start Camera" and allow camera permissions
4. Use the **rotate icon** to switch between front/back camera
5. Click the **camera button** to capture the photo
6. Analyze the captured image

### City Search Feature (Hospitals Page)
1. Navigate to the **Hospitals** page
2. Toggle to **"Enter City"** mode
3. Type your city name (e.g., "Mumbai", "Delhi", "Hyderabad")
4. Press Enter or click the search button
5. View nearby medical facilities and dermatology specialists

Alternatively:
- Use **"Use GPS"** mode to automatically detect your location
- Click "Find Near My Location" to search based on your current coordinates

---

## Technical Details

### API Endpoints
- **GET** `/api/hospitals/nearby?lat={lat}&lon={lon}` - Get hospitals by GPS coordinates
- **GET** `/api/hospitals/search-city?city={cityName}` - Get hospitals by city name
- **POST** `/predict` - Analyze skin disease image

### Technologies Used
- **Frontend**: React + Vite + Axios
- **Backend**: Flask + PyTorch + MongoDB
- **Geocoding**: OpenStreetMap Nominatim API
- **Hospital Data**: OpenStreetMap Overpass API

---

## Status: ✅ All Issues Resolved

Both camera and city search functionalities are now working properly!
