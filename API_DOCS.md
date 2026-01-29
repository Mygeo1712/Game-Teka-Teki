# CrossGen API Documentation

Complete REST API reference for CrossGen Crossword Puzzle application.

## Base URL
```
http://localhost:3000/api
```

## Headers
All requests should include:
```
Content-Type: application/json
```

---

## Puzzles

### List All Puzzles
Get all available crossword puzzles.

**Endpoint:** `GET /puzzles`

**Method:** GET

**Response:** `200 OK`
```json
[
  {
    "id": "abc123def456",
    "title": "Nature Lover",
    "createdAt": 1704067200000,
    "width": 10,
    "height": 10,
    "difficulty": "Medium",
    "placedWords": [
      {
        "word": "TREE",
        "clue": "Large plant",
        "x": 0,
        "y": 0,
        "direction": "horizontal",
        "number": 1
      }
    ],
    "grid": [
      ["T", "R", "E", "E", null, ...],
      ...
    ]
  }
]
```

**Example:**
```bash
curl -X GET http://localhost:3000/api/puzzles
```

---

### Get Puzzle by ID
Retrieve a specific puzzle.

**Endpoint:** `GET /puzzles/:url_id`

**Method:** GET

**Parameters:**
- `url_id` (path) - The unique puzzle identifier

**Response:** `200 OK`
```json
{
  "id": "abc123def456",
  "title": "Nature Lover",
  "createdAt": 1704067200000,
  "width": 10,
  "height": 10,
  "difficulty": "Medium",
  "placedWords": [...],
  "grid": [...]
}
```

**Error:** `404 Not Found`
```json
{
  "error": "Puzzle not found"
}
```

**Example:**
```bash
curl -X GET http://localhost:3000/api/puzzles/abc123def456
```

---

### Create New Puzzle
Create and save a new crossword puzzle.

**Endpoint:** `POST /puzzles`

**Method:** POST

**Request Body:**
```json
{
  "title": "My Puzzle",
  "width": 10,
  "height": 10,
  "difficulty": "Hard",
  "placedWords": [
    {
      "word": "PYTHON",
      "clue": "Programming language",
      "x": 0,
      "y": 0,
      "direction": "horizontal",
      "number": 1
    }
  ],
  "grid": [
    ["P", "Y", "T", "H", "O", "N", null, null, null, null],
    ...
  ]
}
```

**Response:** `201 Created`
```json
{
  "id": "new_puzzle_id_123",
  "title": "My Puzzle",
  "createdAt": 1704160800000,
  "width": 10,
  "height": 10,
  "difficulty": "Hard",
  "placedWords": [...],
  "grid": [...]
}
```

**Error:** `400 Bad Request`
```json
{
  "error": "Missing required fields: title"
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/puzzles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test",
    "width": 8,
    "height": 8,
    "placedWords": [],
    "grid": []
  }'
```

---

### Delete Puzzle
Remove a puzzle from the database.

**Endpoint:** `DELETE /puzzles/:url_id`

**Method:** DELETE

**Parameters:**
- `url_id` (path) - The unique puzzle identifier

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Puzzle deleted"
}
```

**Error:** `404 Not Found`
```json
{
  "error": "Puzzle not found"
}
```

**Example:**
```bash
curl -X DELETE http://localhost:3000/api/puzzles/abc123def456
```

---

## Data Models

### Puzzle
Main puzzle object structure.

```typescript
interface Puzzle {
  id: string;              // Unique identifier
  title: string;           // Puzzle title
  createdAt: number;       // Creation timestamp (ms)
  width: number;           // Grid width in cells
  height: number;          // Grid height in cells
  difficulty?: string;     // "Easy" | "Medium" | "Hard"
  placedWords: PlacedWord[]; // Array of words
  grid: (string | null)[][]; // 2D grid of letters and null for black cells
}
```

### PlacedWord
Individual word in a puzzle.

```typescript
interface PlacedWord {
  word: string;            // Word text (uppercase)
  clue: string;            // Clue for the word
  x: number;               // Column position (0-indexed)
  y: number;               // Row position (0-indexed)
  direction: string;       // "horizontal" | "vertical"
  number: number;          // Clue number for crossword
}
```

### Direction Enum
```typescript
enum Direction {
  HORIZONTAL = "horizontal",
  VERTICAL = "vertical"
}
```

---

## Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Puzzle created successfully |
| 400 | Bad Request | Invalid input data |
| 404 | Not Found | Puzzle not found |
| 500 | Server Error | Database or server error |

---

## Error Handling

All errors return JSON with error message:

```json
{
  "error": "Error description"
}
```

Common errors:
- Missing required fields
- Invalid puzzle ID
- Database connection failure
- Invalid grid dimensions
- Duplicate puzzle title

---

## Rate Limiting

No rate limiting currently implemented. For production:
- Recommend 100 requests per minute per IP
- Implement with `express-rate-limit` middleware

---

## Authentication

Currently no authentication. For production, add:
- JWT tokens
- User sessions
- Role-based access control
- API key validation

---

## CORS

CORS currently enabled for all origins. Production should restrict to:
```javascript
// Allow only your domain
cors({
  origin: 'https://yourdomain.com',
  credentials: true
})
```

---

## Examples

### Complete Flow: Create and Retrieve Puzzle

1. **Create puzzle**
```bash
curl -X POST http://localhost:3000/api/puzzles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Sports",
    "width": 8,
    "height": 8,
    "difficulty": "Easy",
    "placedWords": [
      {
        "word": "FOOTBALL",
        "clue": "Popular sport",
        "x": 0,
        "y": 0,
        "direction": "horizontal",
        "number": 1
      }
    ],
    "grid": [
      ["F","O","O","T","B","A","L","L"],
      ...
    ]
  }'
```

2. **Get newly created puzzle** (use returned ID)
```bash
curl http://localhost:3000/api/puzzles/returned_id
```

3. **List all puzzles**
```bash
curl http://localhost:3000/api/puzzles
```

4. **Delete puzzle**
```bash
curl -X DELETE http://localhost:3000/api/puzzles/returned_id
```

---

## Implementation Notes

### Puzzle Grid Format
- Null represents black cells
- Strings represent letters (uppercase)
- Grid is always rectangular (consistent width/height)
- Minimum grid is 5x5

### Word Placement Rules
- Words must be at least 2 characters
- Words can only be horizontal or vertical
- Words cannot overlap except at intersection points
- Intersection letters must match
- All words must connect (except first word)

### Difficulty Calculation
Algorithm considers:
- Average word length
- Grid density (filled cells percentage)
- Across/down balance ratio
- Total word count

Results in: Easy | Medium | Hard

---

## Database Schema

PostgreSQL table structure:

```sql
CREATE TABLE puzzles (
  id SERIAL PRIMARY KEY,
  url_id VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  difficulty VARCHAR(20),
  placed_words JSONB NOT NULL,
  grid JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_url_id ON puzzles(url_id);
CREATE INDEX idx_created_at ON puzzles(created_at DESC);
```

---

## Performance Tips

1. **Caching**
   - Cache GET /puzzles response (puzzles don't change often)
   - Set Cache-Control headers

2. **Pagination**
   - For large puzzle libraries, implement pagination
   - Return only essential fields in list view

3. **Grid Compression**
   - Consider RLE encoding for large grids
   - Reduce JSON payload size

4. **Database**
   - Index url_id for fast lookups
   - Consider partitioning by difficulty
   - Archive old puzzles

---

## Version History

- **v1.0.0** (Jan 2026) - Initial release
  - Full CRUD operations for puzzles
  - Difficulty detection
  - PDF export support
  - Interactive player

---

**Last Updated:** January 2026
**API Version:** 1.0.0
