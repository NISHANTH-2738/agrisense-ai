# API Gap Analysis

This document outlines the current state of frontend features and their backend dependencies in the FastAPI service. 
Features marked as **MISSING/BACKEND_REQUIRED** cannot be fully functional until the backend implements the necessary endpoints.

| Feature | API | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Dashboard summary** | `GET /api/v1/dashboard/summary` | **AVAILABLE** | Basic stats like sensor count and averages. |
| **Live readings** | Supabase Realtime (`public.live_sensor_readings` INSERT) | **AVAILABLE** | Realtime stream over WebSockets. |
| **Alerts** | `GET /api/v1/alerts` | **AVAILABLE** | Current active alerts. Realtime alerts currently unsupported by backend event stream. |
| **Anomalies** | `GET /api/v1/anomalies` | **AVAILABLE** | AI-driven anomaly records. |
| **Simulation Control** | `POST /simulation/*`, `GET /simulation/status` | **AVAILABLE** | Manages backend generator. |
| **System Health** | `GET /health` | **AVAILABLE** | Reports subsystem connectivity. |
| **Farm Management** | `GET /api/v1/farms`, `POST /api/v1/farms` | **MISSING** | No dedicated endpoints for Farm CRUD. Marked as BACKEND_REQUIRED. |
| **Field Management** | `GET /api/v1/fields` | **MISSING** | No dedicated endpoints for Field CRUD. Marked as BACKEND_REQUIRED. |
| **Sensor CRUD** | `GET /api/v1/sensors`, `POST /api/v1/sensors` | **MISSING** | No dedicated endpoints for Sensor device management. Marked as BACKEND_REQUIRED. |
| **AI Insights** | `GET /api/v1/insights` (Hypothetical) | **MISSING** | No dedicated endpoint for requesting LLM/AI insights directly. Marked as BACKEND_REQUIRED. |

## Recommendations for Backend Team

1. **Farm, Field, and Sensor CRUD:** The dashboard relies heavily on aggregating data by these entities. Creating standard REST resources for these models will unblock the management pages.
2. **Realtime Alerts/Anomalies:** Currently, the frontend polls or loads these on page mount. It would be optimal to have a Supabase channel for `public.alerts` and `public.anomaly_events` so they update instantaneously.
3. **Dedicated AI Endpoints:** If the UI is expected to display actionable AI insights beyond simple anomalies, a dedicated endpoint (`/insights` or similar) should be developed.
