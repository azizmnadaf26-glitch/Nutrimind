# 🌿 NutriMind - AI Diet Assistant

<p align="center">
  <i>Science-backed nutrition, built around your life. A premium, modern web application that acts as your personalized nutritionist.</i>
</p>

## 📖 Overview
NutriMind is a hackathon-ready, fully responsive web application that leverages Advanced AI (Anthropic Claude) to generate highly personalized, culturally relevant, and budget-conscious diet plans. Combined with gamified streak tracking and family management features, NutriMind makes healthy eating a sustainable lifestyle rather than a temporary chore.

## ⚠️ The Problem
- **Generic Advice:** Most diet plans are "one-size-fits-all", ignoring personal preferences, cultural background, and budget constraints.
- **Low Adherence:** People often drop their diet plans after a few days due to a lack of motivation or tracking mechanisms.
- **Disconnect:** Managing the dietary goals of a household is chaotic when everyone has different needs, making grocery shopping and meal prep a nightmare.

## 💡 The Solution
NutriMind acts as an intelligent nutritionist that generates dynamic meal plans by analyzing age, weight, height, budget, lifestyle, and dietary preferences. It ensures adherence through daily gamified streaks, custom reminders, and a unified family tracking dashboard. 

## ✨ Features
* **Intelligent Diet Generation:** Uses Anthropic's Claude to dynamically build day-specific meal plans complete with calorie counts, grocery lists, and explanations.
* **Context-Aware Recommendations:** Automatically adapts to low budgets (e.g., suggesting affordable Indian meals) and lifestyle choices (e.g., suggesting healthy restaurant alternatives for people who eat outside).
* **Live BMI Calculator:** Instantly calculates and categorizes Body Mass Index (BMI) visually as the user types.
* **Gamified Streak Tracking:** Users mark their days as "followed" to build streaks. The app provides escalating motivational messages based on their consistency.
* **Daily Reminders:** Users can set a specific time to receive a global background notification reminding them to stick to their plan.
* **Family Sync Dashboard:** Add family members to track the entire household's dietary progress and streaks from a single interface.
* **Smart "Eating Outside" Integration:** When the "Eating Outside" lifestyle is selected, a special interactive map section appears highlighting nearby healthy food options.
* **Premium Glassmorphism UI:** Built from scratch with raw CSS, featuring soft gradients, smooth transitions, blur backdrops, and keyframe animations.

## 🛠️ Tech Stack
NutriMind is built entirely without heavy frontend frameworks to demonstrate core web API mastery, performance, and lightweight architecture.
- **Frontend:** HTML5, Vanilla JavaScript (ES6+)
- **Styling:** Vanilla CSS3 (CSS Variables, Flexbox/Grid, Glassmorphism, Keyframes)
- **State Management:** Browser LocalStorage API
- **AI Integration:** Anthropic API (Claude 3.5 Sonnet) via standard `fetch`
- **Typography:** Google Fonts (Plus Jakarta Sans)

## 🏗️ App Architecture
The project follows a clean, multi-page component structure:
```text
NutriMind/
├── index.html       # Landing page and application entry point
├── dashboard.html   # Main AI interaction hub and results display
├── tracker.html     # Gamification, streak management, and reminders
├── family.html      # Multi-user household tracking dashboard
├── style.css        # Global CSS variables, utility classes, and glassmorphism UI
├── script.js        # DOM manipulation, LocalStorage state, and global interval logic
├── api.js           # Network request handlers and AI prompt engineering
└── README.md        # Project documentation
```

## 🚀 How to Run
1. Clone the repository to your local machine.
2. No Node.js, `npm`, or build steps are required.
3. Simply open `index.html` in any modern web browser (Chrome, Firefox, Safari).
4. **API Key Setup:** To use the live AI generation, navigate to the Dashboard and enter your Anthropic API Key in the optional field. 
   *(Note: If you do not provide an API key, the application will automatically fall back to a rich mock response so you can still experience the UI).*

## 🔮 Future Scope
- **Backend Integration:** Migrate LocalStorage to a PostgreSQL/Firebase database for cross-device synchronization and authentication.
- **Live Maps API:** Connect the currently mocked Google Maps placeholder to the actual Google Places API to dynamically fetch real restaurant data based on geolocation.
- **Barcode Scanner:** Implement a PWA feature utilizing the device camera to scan grocery barcodes and determine if they fit the AI's generated diet plan.
- **Automated Grocery Checkout:** Integrate with Instacart or Amazon Fresh APIs to automatically push the AI-generated grocery list to a shopping cart.
