🛒 BolKe Lo

Speak Your List. Skip the Queue. Save Time.

BolKe Lo is a voice-first grocery ordering platform that connects customers with local kirana stores. Customers can speak or type their grocery lists before visiting the shop, while shopkeepers receive orders and prepare items for pickup.

Our goal is to make everyday grocery shopping faster, easier, and more convenient for customers and small businesses.

🚩 The Problem

Local kirana stores often experience queues during busy hours.

Customers spend time waiting to place grocery orders.

Shopkeepers manually collect items while handling other customers.

Small stores often lack simple digital ordering solutions.

💡 Our Solution

BolKe Lo introduces a simple voice-first ordering experience.

Customers speak or type their grocery requirements.

The application converts speech into a grocery list.

Customers review and confirm their items.

Shopkeepers receive orders on their dashboard.

Shopkeepers prepare the groceries and update the order status.

Customers visit the store and collect their orders.

✨ Key Features

🎙️ Voice-Based Ordering – Add grocery items using speech.

🌐 Multilingual Input – Language options for English, Hindi, and Gujarati.

⌨️ Manual Input – Type grocery requirements when voice input is unavailable.

🛍️ Grocery List Management – Add, remove, and update item quantities.

📦 Order Placement – Submit grocery orders to the shopkeeper.

🏪 Shopkeeper Dashboard – View and manage incoming orders.

🔄 Order Status Tracking – Update orders through different preparation stages.

💾 Database Storage – Store orders using SQLite.

🐳 Docker Support – Run the frontend and backend using Docker Compose.

🧰 Technology Stack

Layer

Technology

Frontend

React.js, Vite

Styling

CSS

Backend

Python, FastAPI

Database

SQLite

ORM

SQLAlchemy

Voice Recognition

Web Speech API

Icons

Lucide React

Containerization

Docker, Docker Compose

🏗️ Application Architecture

             CUSTOMER
                 |
                 v
          REACT FRONTEND
                 |
          Voice / Text Input
                 |
                 v
        SPEECH RECOGNITION
                 |
                 v
       GROCERY LIST PROCESSING
                 |
                 v
           FASTAPI BACKEND
                 |
                 v
           SQLITE DATABASE
                 |
                 v
       SHOPKEEPER DASHBOARD
                 |
                 v
         ORDER STATUS UPDATE
                 |
                 v
          CUSTOMER PICKUP

📸 Application Workflow

Customer Workflow

Select a language.

Speak or type grocery requirements.

Review the generated grocery list.

Adjust item quantities.

Confirm and place the order.

Track the order status.

Shopkeeper Workflow

View incoming customer orders.

Review grocery items and quantities.

Accept and prepare orders.

Update the order status.

Mark orders as ready for pickup or completed.

🚀 Getting Started

Run BolKe Lo locally using Docker Compose.

Prerequisites

Make sure you have installed:

Git

Docker Desktop

1. Clone the Repository

git clone https://github.com/krishnmodh/Bolke-Lo.git

2. Open the Project Directory

cd Bolke-Lo

3. Build and Start the Application

docker compose up --build

4. Access the Application

Service

URL

Frontend

http://localhost:5173

Backend API

http://localhost:8000

API Documentation

http://localhost:8000/docs

5. Stop the Application

docker compose down

📁 Project Structure

Bolke-Lo/
│
├── backend/
│   ├── routes/
│   │   └── orders.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
│
├── public/
│
├── src/
│   ├── assets/
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── .dockerignore
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md

🔮 Future Enhancements

Improved multilingual speech recognition.

Smarter grocery item recognition.

Real-time order notifications.

Support for multiple kirana stores.

Shopkeeper inventory management.

Digital payment integration.

Customer order history.

🎯 Our Vision

To empower local kirana stores with simple digital tools and make grocery shopping more convenient through voice-first technology.

👨‍💻 Project

BolKe Lo — Your Voice. Your Grocery List. Your Local Store.

Built with ❤️ to support local businesses and simplify everyday shopping.