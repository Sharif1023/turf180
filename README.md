
# 🏟️ EliteTurf - Premium Slot Booking Platform

EliteTurf is a high-end, end-to-end sports turf management and booking platform. Built with a focus on aesthetics, performance, and user experience.

---

## 🛠️ How to Run the Project Locally

### Option 1: Development Mode (VS Code)
1.  Open the project in **VS Code**.
2.  Open your terminal and run:
    ```bash
    npm install
    npm run dev
    ```
3.  Open `http://localhost:3000` in your browser.

### Option 2: Simple Static Hosting
If you prefer not to use Node.js, you can use the **Live Server** extension in VS Code on `index.html`.

---

## 🌐 How to Deploy to Netlify

This project is configured for **Zero-Config Deployment** on Netlify.

1.  **Push your code** to a GitHub/GitLab/Bitbucket repository.
2.  **Log in to Netlify** and click "Add new site" > "Import an existing project".
3.  **Select your repository**.
4.  Netlify will automatically detect the settings from `netlify.toml`:
    *   **Build Command**: `npm run build`
    *   **Publish directory**: `dist`
5.  Click **Deploy site**.

### Why these settings?
- **Build Step**: Converts TypeScript/TSX into high-performance JavaScript for the browser.
- **Redirects**: The included `_redirects` and `netlify.toml` ensure that your routes (like `/booking` or `/admin`) work even if the user refreshes their browser.

---

## 🚀 1. Core Features (Public Site)

- **Dynamic Slot Grid**: Real-time pricing with a "10-minute hold" system.
- **Auto-Price Calculation**: Instant calculation including **Friday Multipliers** and **Special Day Overrides**.
- **Integrated Payments**: Support for Cash, Credit Card (Mock), and MFS (bKash/Nagad).
- **PDF Invoicing**: Automatic high-fidelity invoice generation via `jsPDF`.

## 🔐 2. Admin Suite

- **Visual Reports**: Area and Bar charts for revenue and utilization.
- **Slot Control**: Confirm, cancel, or manually release "Pending Holds".
- **Full CMS**: Change turf identity, pricing, amenities, and FAQs directly.
- **Security**: Manage admin username, password, and display name.

---

**EliteTurf** is built to be the gold standard in sports facility management.
