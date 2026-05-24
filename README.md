# Bank Management System Frontend

## Project Overview
The Bank Management System Frontend is a high-performance, single-page web application designed to deliver a seamless banking experience. Built entirely with pure Vanilla JavaScript, HTML5, and CSS3, this architecture ensures minimal overhead, rapid load times, and absolute control over the DOM. It serves as the primary interface for both customer account management and manager administration, interacting directly with a robust backend API.

## Key Features
*   **'Anti-Gravity' Animation Engine**: A proprietary, custom-built UI animation engine that drives fluid, physics-based interactions. This engine creates an immersive, weightless user experience, ensuring that all transitions, modals, and state changes feel exceptionally smooth and responsive without the bloat of external animation libraries.
*   **Role-Based Access Control**: Distinct, secure portals for Customers and Managers, ensuring strict separation of concerns and tailored dashboard experiences.
*   **High-Performance Architecture**: Zero-dependency frontend architecture for maximum execution speed and optimized rendering.
*   **Responsive Design**: A modern, premium aesthetic that adapts flawlessly across all device form factors.

## Tech Stack
*   **Core**: Vanilla JavaScript (ES6+), HTML5
*   **Styling**: Vanilla CSS3 (Custom Properties, Flexbox, Grid)
*   **Animations**: Custom 'Anti-Gravity' Engine
*   **Integration**: Fetch API for asynchronous backend communication.

## Usage Instructions

### Prerequisites
*   A modern web browser (Chrome, Firefox, Safari, Edge).
*   The Bank Management System backend REST API must be running locally or accessible via network.

### Setup and Execution
1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    ```
2.  **Navigate to the project directory**:
    ```bash
    cd "bankManagement front end"
    ```
3.  **Run the application**:
    As a pure Vanilla JS/HTML/CSS project, it requires no build tools. You can serve it using any local development server. For example:
    *   *Using Python 3:*
        ```bash
        python -m http.server 8000
        ```
    *   *Using Node.js (`http-server`):*
        ```bash
        npx http-server -p 8000
        ```
    *   *Or simply open `index.html` directly in your browser.*
4.  **Access the application**: Navigate to `http://localhost:8000` in your web browser.
