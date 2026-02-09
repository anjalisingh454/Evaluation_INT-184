# LiveBid Auction Platform Backend

## Overview

LiveBid is a real-time auction platform backend built with **Express.js**, **TypeScript**, and **PostgreSQL**. It features a robust bidding system capable of handling high concurrency, real-time updates via **WebSockets (Socket.IO)**, and reliable background job processing with **BullMQ**.

## Features

-   **User Management**: Registration, Login, JWT Authentication, Role-based Access Control (Admin/Auctioneer/User).
-   **Auction Management**: Create, Update, Delete, and List auctions with filtering, sorting, and pagination.
-   **Real-time Bidding**:
    -   Concurrency handling using **Pessimistic Locking**.
    -   Anti-sniping (auto-extension) logic.
    -   Balance escrow and automatic refunds for outbid users.
    -   Real-time updates to all clients (New Bid, Outbid, Auction Extended).
-   **Background Jobs**:
    -   Automated auction activation (UPCOMING -> LIVE).
    -   Automated auction ending (LIVE -> ENDED/SOLD).
    -   Idempotent job processing with **BullMQ**.
-   **User Features**:
    -   Balance management.
    -   Watchlist/Favorites.
    -   Bid history and Winning bids.
    -   Notifications/Alerts.
-   **DevOps**:
    -   **Docker** and **Docker Compose** support.
    -   Health checks and graceful shutdown.
    -   Structured logging with **Pino**.

## Technology Stack

-   **Runtime**: Node.js (via Docker)
-   **Language**: TypeScript
-   **Framework**: Express.js
-   **Database**: PostgreSQL (TypeORM)
-   **Caching/Queue**: Redis
-   **Job Queue**: BullMQ
-   **Real-time**: Socket.IO
-   **Security**: Helmet, CORS, Rate Limiting, BCrypt, JWT
-   **Logging**: Pino
-   **Testing**: Jest (Unit), Custom Concurrency Script (Integration)

## Architecture & Design Decisions

### 1. Concurrency Control: Pessimistic Locking
To prevent race conditions during bidding (e.g., two users placing the same bid simultaneously, or double-spending balance), we use **Pessimistic Write Locking** (`SELECT ... FOR UPDATE`) on the `AuctionItem` and `User` (balance) rows within a transaction.
-   **Why?**: Optimistic locking would result in too many retries under high load (50+ simultaneous bids), degrading user experience. Pessimistic locking guarantees serialized execution for critical bid placement logic, ensuring data integrity for money and bid state.

### 2. Real-time Architecture
We use **Socket.IO** with a room-based architecture:
-   Clients join rooms `auction:{id}`.
-   Events (`new_bid`, `auction_extended`, `viewer_count`) are emitted to specific rooms.
-   **Viewer Counting**: Implemented using Redis Sets (`SADD`, `SREM`, `SCARD`) to track unique socket IDs per auction room efficiently.

### 3. Background Processing & Idempotency
Auctions must automatically start and end. We use **BullMQ** to schedule these jobs.
-   **Idempotency**: Workers verify the auction state before acting.
    -   `activate-auction`: Checks if status is UPCOMING.
    -   `end-auction`: Checks if status is LIVE and `endTime` hasn't been extended using an Anti-Sniping check (current time vs DB `endTime`).
-   **Recovery**: On server startup, the `SchedulerService` syncs all active/upcoming auctions to ensure jobs exist, handling server restarts gracefully.

## Setup Instructions

### Prerequisites
-   Docker & Docker Compose
-   Node.js & npm (for local dev)

### Running with Docker (Recommended)
```bash
# Start all services (Postgres, Redis, App)
docker-compose up --build

# The API will be available at http://localhost:3000
```

### Local Development
1.  Start dependencies:
    ```bash
    docker-compose up postgres redis -d
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up environment:
    ```bash
    cp .env.example .env
    # Ensure DB_HOST=localhost (if running node locally) or postgres (if in docker)
    ```
4.  Run migrations:
    ```bash
    npm run migration:run
    ```
5.  Start server:
    ```bash
    npm run dev
    ```

## Testing Concurrency
A dedicated script validates the bidding system's integrity under load.
```bash
# Run the concurrency test (requires server running at localhost:3000)
npm run test:concurrency
```
**Test Scenario**: 50 users simultaneously bid on one item. The script verifies:
-   Exactly 1 winner.
-   Correct final price.
-   Winner's balance deduced correctly.
-   All losers refunded fully.
-   No race conditions or data corruption.

## API Documentation

### Authentication
-   `POST /api/auth/register`: Register new user.
-   `POST /api/auth/login`: Login and get JWT.
-   `GET /api/auth/me`: Get current user profile.

### Auction Items
-   `GET /api/items`: List items (Filters: `page`, `limit`, `search`, `category`, `status`, `minPrice`, `maxPrice`, `sortBy`).
-   `GET /api/items/{id}`: Get single item details.
-   `POST /api/items`: Create item (Admin/Auctioneer).
-   `PUT /api/items/{id}`: Update item (Admin/Auctioneer).
-   `DELETE /api/items/{id}`: Delete item (Admin/Auctioneer).

### Bidding
-   `POST /api/bids/items/{itemId}`: Place a bid.
    -   Body: `{ "amount": 150 }`
    -   Requires Auth.
-   `GET /api/bids/items/{itemId}`: Get bid history for item.
-   `GET /api/bids/my-bids`: Get current user's bids.
-   `GET /api/bids/my-winning`: Get items user is currently winning.

### User Features
-   `GET /api/users/balance`: Get current balance.
-   `GET /api/users/watchlist`: Get saved items.
-   `POST /api/users/watchlist`: Add item to watchlist (`{ "itemId": "..." }`).
-   `GET /api/users/alerts`: Get notifications.

## WebSocket Events

### Client -> Server
-   `join_auction`: `{ auctionId: string }`
-   `leave_auction`: `{ auctionId: string }`

### Server -> Client
-   `new_bid`: `{ bid: Bid, auction: AuctionItem }`
-   `auction_extended`: `{ auctionId: string, newEndTime: Date }`
-   `viewer_count`: `{ count: number }`
-   `auction_status_changed`: `{ status: string }`
-   `auction_ended`: `{ winnerId: string, winningBid: number }`

## Environment Variables
See `.env.example` for full list. Key variables:
-   `PORT`: API Port (default 3000)
-   `DB_*`: Database credentials
-   `REDIS_*`: Redis credentials
-   `JWT_SECRET`: Secret for token generation

## Error Handling
Responses follow a standard format:
```json
// Success
{
  "status": "success",
  "data": { ... }
}

// Error
{
  "status": "error",
  "message": "Error description"
}
```
