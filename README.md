# UnQue Lead PoC

A proof-of-concept application that receives Meta Lead Ads through a webhook, retrieves lead information, stores it in MongoDB, and delivers new leads to a React Native application in real time using Socket.IO.

## Architecture

Meta Lead Ads
↓
Meta Webhook
↓
Node.js + Express
↓
Meta Graph API
↓
MongoDB
↓
Socket.IO
↓
React Native

## Features

- Meta Lead Ads webhook integration
- Meta Graph API lead retrieval
- MongoDB lead storage
- REST API for existing leads
- Socket.IO real-time lead delivery
- React Native lead dashboard
- Scrollable lead list
- Duplicate lead protection
- Meta webhook verification

## Tech Stack

### Backend

- Node.js
- Express
- TypeScript
- MongoDB
- Mongoose
- Socket.IO

### Mobile

- React Native
- TypeScript
- Socket.IO Client

### Integration

- Meta Lead Ads
- Meta Graph API
- Meta Webhooks

## Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=3000
META_ACCESS_TOKEN=your_meta_access_token
META_VERIFY_TOKEN=your_verify_token
META_FORM_ID=your_test_form_id
