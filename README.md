# Echo by Goats: Next-Generation Storytelling Platform

![Build Status](https://img.shields.io/badge/build-passing-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Tech Stack](https://img.shields.io/badge/tech-Next.js%20%7C%20PyQt6%20%7C%20SQLite%20%7C%20ElevenLabs-orange)

## 🚀 Project Overview

Echo by Goats is a cutting-edge platform designed for next-generation storytelling, leveraging AI-powered voice generation. It features a robust web application built with Next.js for administrative and employee roles, alongside a visually rich desktop GUI client developed with PyQt6. The platform enables users to generate high-quality audio from text using ElevenLabs AI, manage users, voice models, and track generation history, all backed by a SQLite database.

## ✨ What It Does

This project provides a comprehensive solution for AI voice content creation and management:

*   **Web Platform (Next.js)**:
    *   **User Authentication & Authorization**: Secure login for `admin` and `employee` roles with distinct dashboards and access controls.
    *   **AI Voice Generation**: Employees can input text and select from various voice models to generate audio, with options for stability and similarity boost.
    *   **Generation History**: View and manage a history of all generated audio, including playback and download options.
    *   **User Management (Admin)**: Administrators can create, update, delete, and manage user roles (admin/employee), and reset passwords.
    *   **Voice Model Management (Admin)**: Admins can add, edit, and remove AI voice models, including uploading audio samples.
    *   **Site Settings (Admin)**: Configure application-wide settings such as app name, maintenance mode, API keys (e.g., ElevenLabs, Telegram bot token).
    *   **Dashboard Analytics (Admin)**: Overview of user count, daily generations, popular voice models, and recent activity.
    *   **Telegram Integration**: Send generated audio directly to a user's linked Telegram account.

*   **Desktop GUI (PyQt6)**:
    *   A standalone, visually enhanced desktop application (`gui.py`) featuring custom UI elements, animations, and a modern aesthetic. While its direct integration with the Next.js backend is not explicitly shown in the provided snippets, it's designed to offer a rich client experience, potentially for specific power-user tasks or as an alternative interface.

*   **Backend (Node.js/Next.js API Routes & SQLite)**:
    *   Manages user accounts, sessions, voice models, and audio generation records.
    *   Handles secure authentication, data storage, and interactions with external AI services.

## 🏗️ Architecture

The system follows a client-server architecture:

*   **Frontend (Web)**: Next.js (React, TypeScript, Tailwind CSS) for the web-based user interfaces.
*   **Frontend (Desktop)**: PyQt6 (Python) for the rich desktop application.
*   **Backend**: Next.js API Routes (Node.js, TypeScript) serving as the API layer.
*   **Database**: SQLite for persistent data storage (users, sessions, voice models, audio generations, settings).
*   **AI Service**: ElevenLabs API for text-to-speech synthesis.
*   **Messaging Service**: Telegram Bot API for sending audio notifications.
*   **Deployment**: PM2 for process management in production environments.

## ⚡ Quick Start

Follow these steps to get the Echo by Goats platform up and running on your local machine.

### Prerequisites

Before you begin, ensure you have the following installed:

*   **Node.js** (LTS version, e.g., 18.x or 20.x)
*   **npm** or **Yarn** (npm comes with Node.js)
*   **Python 3.x** (for the desktop GUI)
*   **pip** (Python package installer, comes with Python)

### Installation

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/your-username/echogoats.git
    cd echogoats
    ```

2.  **Install Node.js dependencies:**

    ```bash
    npm install
    # or yarn install
    ```

3.  **Initialize the SQLite Database:**

    This script will create the `site_settings.db` file and set up all necessary tables, including a default admin user.

    ```bash
    npm run init-db
    ```

4.  **Install Python dependencies (for GUI):**

    ```bash
    pip install PyQt6 requests
    ```

### Environment Variables

Create a `.env.local` file in the root of the project and add the following:

```env
# ElevenLabs API Key for voice generation
ELEVENLABS_API_KEY="your_elevenlabs_api_key"

# Telegram Bot Token for sending audio (optional)
TELEGRAM_BOT_TOKEN="your_telegram_bot_token"

# NextAuth Secret (generate a strong random string)
NEXTAUTH_SECRET="your_nextauth_secret_key"

# NextAuth URL (for production deployment)
NEXTAUTH_URL="http://localhost:3000"
```

*   **`ELEVENLABS_API_KEY`**: Obtain this from your ElevenLabs account.
*   **`TELEGRAM_BOT_TOKEN`**: Create a bot via BotFather on Telegram to get this token.
*   **`NEXTAUTH_SECRET`**: A long, random string used to sign and encrypt tokens. You can generate one with `openssl rand -base64 32`.

### Running the Application

#### Web Platform (Next.js)

1.  **Start the development server:**

    ```bash
    npm run dev
    ```

    The web application will be accessible at `http://localhost:3000`.

2.  **Access Admin/Employee Dashboards:**
    *   **Default Admin User**: `username: admin_user`, `password: admin123` (or the one set during `init-db`)
    *   **Default Employee User**: `username: employee_user`, `password: employee123` (or the one set during `init-db`)

#### Desktop GUI (PyQt6)

1.  **Run the Python GUI application:**

    ```bash
    python gui.py
    ```

    This will launch the standalone desktop client.

### Useful Development Scripts

*   `npm run init-db`: Initializes the SQLite database with schema and default data.
*   `npm run reset-db`: Deletes and re-initializes the database.
*   `npm run debug-db`: Inspects the database tables and sample data.
*   `npm run debug-auth`: Tests authentication flow with sample users.
*   `npm run prepare-production`: Runs build, updates admin credentials, and performs final validation for production.

## 📂 Project Structure

```
.github/
├── workflows/             # GitHub Actions workflows
public/
├── audio/                 # Stores generated audio and voice samples
│   ├── generated/         # AI-generated audio files
│   └── samples/           # Voice model audio samples
├── favicon.ico
├── vercel.svg
scripts/                   # Node.js utility scripts for database management, etc.
├── debug-db.js
├── debug-auth.js
├── init-db.js
├── inspect-db.js
├── inspect-voice-tables.js
├── list-voice-models.js
├── prepare-production.js
├── reset-db.js
├── seed-model-usage.js
├── update-admin-user.js
├── update-telegram-token.js
├── update-user-telegram.js
├── voice.ts
src/
├── ai/                    # AI-related configurations (Genkit)
│   ├── dev.ts
│   └── genkit.ts
├── app/                   # Next.js App Router pages and API routes
│   ├── admin/             # Admin dashboard and sub-pages
│   │   ├── dashboard/
│   │   │   ├── detailed-model-usage.tsx
│   │   │   └── page.tsx
│   │   ├── history/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   ├── manage-users/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   └── page.tsx
│   │   └── voice-models/
│   │       └── page.tsx
│   ├── api/               # Next.js API Routes
│   │   ├── admin/         # Admin-specific API endpoints
│   │   │   ├── model-usage/
│   │   │   │   ├── debug/
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── popular-models/
│   │   │   │   └── route.ts
│   │   │   ├── recent-activity/
│   │   │   │   └── route.ts
│   │   │   ├── today-generations/
│   │   │   │   └── route.ts
│   │   │   └── user-count/
│   │   │       └── route.ts
│   │   ├── audio/         # Audio file serving and debug endpoints
│   │   │   ├── [id]/
│   │   │   │   └── route.ts
│   │   │   └── debug/
│   │   │       └── route.ts
│   │   ├── audio-generations/ # API for managing audio generation records
│   │   │   └── route.ts
│   │   ├── auth/          # Authentication related APIs
│   │   │   ├── [...nextauth]/
│   │   │   │   └── route.ts
│   │   │   ├── login/
│   │   │   │   └── route.ts
│   │   │   ├── logout/
│   │   │   │   └── route.ts
│   │   │   └── session/
│   │   │       └── route.ts
│   │   ├── generate-voice/ # API for triggering voice generation
│   │   │   └── route.ts
│   │   ├── settings/      # API for managing site settings
│   │   │   └── route.ts
│   │   ├── telegram/      # Telegram integration API
│   │   │   └── send-audio/
│   │   │       └── route.ts
│   │   ├── user-info/     # API for fetching current user details
│   │   │   └── route.ts
│   │   ├── users/         # User management API
│   │   │   ├── change-password/
│   │   │   │   └── route.ts
│   │   │   ├── make-admin/
│   │   │   │   └── route.ts
│   │   │   ├── remove-admin/
│   │   │   │   └── route.ts
│   │   │   ├── reset-password/
│   │   │   │   └── route.ts
│   │   │   ├── reset-password-admin/
│   │   │   │   └── route.ts
│   │   │   └── route.ts
│   │   ├── voice-generations/ # API for user-specific voice generations
│   │   │   └── route.ts
│   │   └── voice-models/  # Voice model management API
│   │       ├── [id]/
│   │       │   └── route.ts
│   │       ├── upload/
│   │       │   └── route.ts
│   │       └── route.ts
│   ├── components/        # Reusable React components
│   │   ├── auth/
│   │   ├── icons/
│   │   ├── landing/
│   │   └── layout/
│   │   └── ui/            # Shadcn UI components
│   ├── db/                # Database access layer (SQLite)
│   │   ├── audio_generations.ts
│   │   ├── db.ts
│   │   ├── sessions.ts
│   │   ├── users.ts
│   │   └── voice_models.ts
│   ├── dev/               # Development-specific pages
│   │   └── reset-password/
│   │       └── page.tsx
│   ├── employee/          # Employee dashboard and sub-pages
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── generate-voice/
│   │   │   └── page.tsx
│   │   ├── generation-history/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── settings/
│   │       └── page.tsx
│   ├── globals.css        # Global CSS styles
│   ├── hooks/             # Custom React hooks
│   ├── layout.tsx         # Root layout for Next.js app
│   ├── lib/               # Utility functions and types
│   │   ├── auth.ts
│   │   ├── file-upload.ts
│   │   ├── getUserInfoFromToken.ts
│   │   ├── models.ts
│   │   ├── serverAuth.ts
│   │   ├── telegram.ts
│   │   ├── types.ts
│   │   └── users.ts
│   │   └── utils.ts
│   ├── not-found.tsx      # Custom 404 page
│   ├── page.tsx           # Landing page
│   └── signin/
│       └── page.tsx
├── .env.example
├── .eslintrc.json
├── .gitignore
├── ecosystem.config.js    # PM2 configuration
├── gui.py                 # PyQt6 Desktop GUI application
├── next-env.d.ts
├── next.config.ts
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── tg.py                  # Telegram bot token checker script
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
