# AI Health Report Translator

A production-ready full-stack application that lets users upload medical reports, extract text, translate them into multiple languages, and generate AI-assisted summaries with secure authentication and cloud storage.

## What is included
- React + Vite + Tailwind frontend
- Express + Prisma + PostgreSQL backend
- JWT + Google OAuth authentication
- Cloudinary-backed report storage
- OpenAI vision + GPT-based translation and summarization
- OCR pipeline using pdf-parse and Tesseract.js

## Project structure
- [docs/architecture.md](docs/architecture.md)
- [backend/prisma/schema.prisma](backend/prisma/schema.prisma)
- [backend/src/server.js](backend/src/server.js)

## Quick start
1. Copy the environment sample and configure secrets.
2. Start the database and run Prisma migrations.
3. Launch backend and frontend services.

## Production deployment
For the full production deployment walkthrough, see [docs/deployment-guide.md](docs/deployment-guide.md).

## Architecture scope
This repository contains the system blueprint and starter scaffold for:
- authentication and authorization
- secure report upload and storage
- OCR and AI translation workflows
- deployment and observability strategy
