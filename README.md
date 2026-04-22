# 🛡️ UserVault Pro

![Hero Header](https://via.placeholder.com/1200x300/4f46e5/ffffff?text=UserVault+Pro+-+Modern+User+Management)

> **A premium, full-stack User Management and Analytics dashboard built with a gorgeous glassmorphic UI, real-time data visualization, and a robust mock-API architecture for seamless demonstration.**

## ✨ Features

- **🎨 Stunning Glassmorphic UI**: A meticulously crafted interface using Tailwind CSS, featuring beautiful gradients, blur effects, bold boundaries, and smooth micro-animations (Framer Motion).
- **🌓 Seamless Theme Switching**: Flawless Light and Dark mode implementation, with uniquely tailored color palettes that preserve contrast and visual hierarchy.
- **📊 Advanced Analytics Dashboard**: Real-time interactive charts built with **Recharts**, displaying User Growth, Active/Inactive ratios, Role Distributions, and Activity Timelines.
- **🛡️ Secure Authentication Flow**: Complete login and registration forms featuring JWT token simulation, route protection, and contextual error handling.
- **👥 Comprehensive User Directory**: A highly interactive users table with advanced search, role-based filtering, status tracking, and multi-page pagination.
- **⚙️ Dynamic Settings Management**: Users can update their profile, modify passwords, tweak appearance preferences, and securely delete their accounts.
- **💾 Persistent Demo Data**: Powered by a robust `axios-mock-adapter` that intercepts all network requests and persists state using `localStorage`. Add, edit, or delete users—and watch the data seamlessly persist across page reloads!

---

## 🛠️ Tech Stack

### Frontend
- **React 18 & Vite**: Ultra-fast development and optimized production builds.
- **Tailwind CSS v3**: Utility-first styling utilized for complex glassmorphism and responsive design.
- **Framer Motion**: Smooth component mounting, page transitions, and hover effects.
- **React Query (@tanstack/react-query)**: Powerful asynchronous state management and data caching.
- **React Router Dom v6**: Client-side routing with protected route wrappers.
- **Recharts**: Highly customizable and responsive SVG charting library.
- **Lucide React**: Crisp, modern iconography.
- **Zod & React Hook Form**: Robust schema-based form validation.

### Simulated Backend (Demo Mode)
- **Axios Mock Adapter**: Intercepts REST API calls, allowing the application to function 100% locally without spinning up a live Node.js/MongoDB instance.
- **Local Storage API**: Maintains persistent database state directly within the browser session.

---

## 🚀 Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites
- Node.js (v16.x or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/ammaran620-de/User-Management-System-Syntecxhub.git
   cd User-Management-System-Syntecxhub
   ```

2. **Navigate to the Client Directory**
   ```bash
   cd client
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Start the Development Server**
   ```bash
   npm run dev
   ```

5. **Open in Browser**
   Navigate to `http://localhost:5173` in your favorite browser.

---

## 📸 Application Gallery

### 1. The Dashboard 
An overview of crucial metrics, featuring custom-styled Area, Bar, and Pie charts displaying real demographic and activity data.

### 2. User Directory
A paginated, filterable grid of all registered users with quick action buttons to view detailed profiles, edit data, or remove them from the system.

### 3. User Detail View
An immersive profile page showcasing the user's timeline, account status, contact details, and precise registration/update timestamps.

### 4. Settings Interface
An interactive hub to update account credentials, switch application themes, and manage destructive account actions securely.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/ammaran620-de/User-Management-System-Syntecxhub/issues).

## 📝 License
This project is open-source and available under the [MIT License](LICENSE).
