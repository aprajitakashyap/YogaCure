# Yoga Poses API Setup

This document explains how to set up the Yoga Poses API with Kaggle dataset integration.

## Current Implementation

The yoga poses service includes:
- A comprehensive default database of 25+ yoga poses
- Support for fetching from Kaggle datasets
- Caching mechanism (24-hour cache)
- API endpoints for searching, filtering, and routine generation

## Backend Endpoints

### Public Endpoints (No Authentication Required)

1. **GET `/api/yoga-poses`** - Get all yoga poses
   - Query params: `difficulty`, `type`, `search`, `limit`
   - Example: `/api/yoga-poses?difficulty=beginner&limit=10`

2. **GET `/api/yoga-poses/search?q=query`** - Search poses
   - Searches by name, sanskrit name, benefits, or type

3. **GET `/api/yoga-poses/difficulty/:difficulty`** - Get poses by difficulty
   - Valid values: `beginner`, `intermediate`, `advanced`

4. **GET `/api/yoga-poses/type/:type`** - Get poses by type
   - Types: `standing`, `restorative`, `stretch`, `inversion`, `balance`, `backbend`, `hip-opener`, `arm-balance`, `strength`, `seated`, `forward-fold`

### Authenticated Endpoints

5. **GET `/api/yoga-poses/for-routine`** - Get poses for routine generation
   - Query params: `difficulty`, `type`, `targetAreas[]`, `limit`
   - Requires authentication token
   - Example: `/api/yoga-poses/for-routine?difficulty=beginner&targetAreas=flexibility&limit=5`

## Kaggle Dataset Integration

To connect to a Kaggle dataset:

1. **Set Environment Variable**
   ```bash
   # In your .env file
   KAGGLE_YOGA_POSES_URL=https://raw.githubusercontent.com/your-repo/yoga-poses.json
   # Or use Kaggle API URL
   ```

2. **Dataset Format**
   The service expects JSON data in one of these formats:
   ```json
   // Format 1: Array of poses
   [
     {
       "name": "Mountain Pose",
       "difficulty": "beginner",
       "type": "standing",
       "benefits": ["Posture", "Balance"],
       "instructions": "Stand tall...",
       "duration": 2,
       "sanskrit": "Tadasana"
     }
   ]
   
   // Format 2: Object with poses array
   {
     "poses": [...],
     "data": [...]
   }
   ```

3. **Field Mapping**
   - `name` or `pose_name` or `english_name` → `name`
   - `difficulty` or `level` → `difficulty`
   - `type` or `category` → `type`
   - `benefits` (array or comma-separated string) → `benefits`
   - `instructions` or `description` or `how_to` → `instructions`
   - `duration` → `duration`
   - `sanskrit` or `sanskrit_name` → `sanskrit`

## Using Kaggle API (Optional)

For direct Kaggle API integration, you can extend the service:

1. Install Kaggle API:
   ```bash
   pip install kaggle
   ```

2. Set up Kaggle credentials (kaggle.json)

3. Modify `yogaPoseService.js` to use Kaggle API client

## Default Poses

If Kaggle URL is not configured or fetch fails, the service uses a default database of 25+ yoga poses covering:
- Beginner poses (9 poses)
- Intermediate poses (8 poses)
- Advanced poses (6+ poses)

## Caching

- Data is cached for 24 hours
- Cache is automatically refreshed after expiration
- Manual refresh: Restart the server

## Frontend Integration

The frontend automatically uses the API:
- `YogaPoseLibrary` component fetches from `/api/yoga-poses`
- `routineGenerator` service uses `/api/yoga-poses/for-routine`
- All API calls are handled through `yogaPosesAPI` in `services/api.ts`

## Testing

Test the endpoints:
```bash
# Get all poses
curl http://localhost:5000/api/yoga-poses

# Search poses
curl http://localhost:5000/api/yoga-poses/search?q=warrior

# Get beginner poses
curl http://localhost:5000/api/yoga-poses/difficulty/beginner

# Get poses for routine (requires auth token)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/yoga-poses/for-routine?difficulty=beginner&limit=5
```

