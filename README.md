# Mobile-Controlled AI Coding Agent

Control your local AI coding assistant (Aider) securely from your mobile device.

![Status](https://img.shields.io/badge/Status-Beta-blue)
![Stack](https://img.shields.io/badge/Stack-Python_|_React_Native_|_Node.js-green)

A local-first, privacy-focused system that allows you to perform code reviews, chat with your codebase, and trigger AI edits on your computer from a mobile interface.

## Purpose

The goal of this project is to decouple developers from their physical workstations. It bridges the gap between moments of inspiration away from the keyboard and the actual development environment where compilers, secrets, and git history reside.

## Motivation

Existing mobile code editors are often isolated environments that lack access to local development tools. This project solves that by providing a secure "Remote Control" for your laptop, allowing you to review code and instruct your AI assistant to make changes without needing to be at your desk.

## Features

*   **Secure Architecture**: Uses End-to-End Encryption (E2EE) with PyNaCl/Libsodium. The Relay Server handles encrypted traffic without access to the content.
*   **Offline Resilience**: The mobile app maintains state consistency through disconnected sessions, automatically synchronizing upon reconnection.
*   **Native Mobile Experience**:
    *   **Full File Tree**: Browse your project structure instantly.
    *   **Git Integration**: Visualize history and view diffs.
    *   **Chat Interface**: Interact with Aider to generate or modify code.
*   **Performance**: Separates "Fast Lane" traffic (file browsing) from "Slow Lane" traffic (AI reasoning) to ensure UI responsiveness.

## Components

This project consists of three main modules:

1.  **[Laptop Agent](./laptop-agent/README.md)**: The host application that runs on your computer. It manages the Aider instance, file system access, and encryption.
2.  **[Mobile App](./mobile-agent/README.md)**: The React Native application for iOS and Android that serves as the user interface.
3.  **[Relay Server](./relay-server/README.md)**: A lightweight WebSocket server that facilitates connection establishment.

## Quick Start

### 1. Start the Agent
Run this application inside the git repository you wish to manage.

```bash
# Aider requires Python <= 3.12 (e.g., 3.10 or 3.11)
# Install from GitHub Releases
pip install https://github.com/Risk333/mobile-coding-agent/releases/download/v0.1/mobile_agent_backend-0.1-py3-none-any.whl
mobile-agent
```

### 2. Connect the Client
Download the mobile app, open it, and scan the QR code displayed in your terminal.

## Documentation

For detailed architecture, protocol specifications, and contribution guidelines, please refer to the following resources:

*   **[Developer Guide](./DEVELOPER.md)**: Architecture diagrams, security model, and technical specifications.
*   **[Laptop Agent Documentation](./laptop-agent/README.md)**: Internal routing logic and Aider integration details.
*   **[Mobile App Documentation](./mobile-agent/README.md)**: State management and navigation architecture.
*   **[Relay Server Documentation](./relay-server/README.md)**: Broadcasting logic and deployment details.

## Future Direction

We are actively working on Version 2. For detailed planning, architecture V2 proposals, and feature specifications, please read our **[Product Roadmap](./future-plans.md)**.