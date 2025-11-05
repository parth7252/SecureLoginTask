# SecureLoginTask

React Native Coding Task: **Secure Login Flow with OTP and Google OAuth**  
Built using **React Native CLI**, **TypeScript**, and **React Navigation**.  

This project demonstrates a secure login flow with OTP (Email/Phone) and Google OAuth, including proper state management, error handling, and navigation.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Project](#running-the-project)
  - [Run on Android Emulator](#run-on-android-emulator)
  - [Run on Real Android Device](#run-on-real-android-device)
- [Login Flow & Navigation](#login-flow--navigation)
- [Logout & App Restart Behavior](#logout--app-restart-behavior)
- [Project Structure](#project-structure)
- [Credentials for Testing](#credentials-for-testing)
- [Notes](#notes)

---

## Prerequisites

Make sure you have the following installed on Windows:

1. **Node.js** (Recommended LTS or >= 20.19.4)  
2. **npm** (comes with Node.js)  
3. **React Native CLI** (`npx react-native@latest`)  
4. **Android Studio** with SDK and emulator setup  
5. **Java JDK 11+**  
6. **Git** (for version control)  

---

## Installation

1. Clone the repository:

```bash
git clone https://github.com/<your-username>/SecureLoginTask.git
cd SecureLoginTask
'npm install'
'npx react-native run-android' (for OS ANDROID platform command)

Credentials for Testing
Email/Phone: any valid format (e.g., test@example.com / 9876543210)
OTP: 123456 (simulated)

Google Sign-In: Use a test Google account