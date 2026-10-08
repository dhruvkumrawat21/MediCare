# 🏥 MediCare — Full-Stack Healthcare & Appointment Management Platform

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-10b981?style=for-the-badge&logo=mongodb&logoColor=white)](https://github.com/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)
[![Clerk Auth](https://img.shields.io/badge/Clerk-Authentication-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)](https://clerk.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media%20Storage-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)

---

## 📌 Table of Contents

1. [Executive Summary & Purpose](#-executive-summary--purpose)
2. [Key Features by Role](#-key-features-by-role)
   - [Patient Portal](#1-patient-portal)
   - [Doctor Portal](#2-doctor-portal)
   - [Hospital Admin Portal](#3-hospital-admin-portal)
3. [Complete System Architecture & Flow](#-complete-system-architecture--flow)
   - [High-Level Architecture](#high-level-architecture)
   - [Doctor Booking & Payment Flow](#doctor-booking--payment-flow)
   - [Service Booking Flow](#service-booking-flow)
   - [Doctor Authentication & Management Flow](#doctor-authentication--management-flow)
4. [Technology Stack & Tools Used](#-technology-stack--tools-used)
5. [Database Schema & Data Models](#-database-schema--data-models)
6. [API Endpoints Reference](#-api-endpoints-reference)
7. [Repository & Project Structure](#-repository--project-structure)
8. [Environment Variables Configuration](#-environment-variables-configuration)
9. [Step-by-Step Installation & Local Setup](#-step-by-step-installation--local-setup)
10. [Presentation & Viva Talking Points](#-presentation--viva-talking-points)
11. [License & Author](#-license--author)

---

## 🌟 Executive Summary & Purpose

**MediCare** is an enterprise-ready, full-stack healthcare automation ecosystem built using the **MERN** architecture (*MongoDB, Express.js, React, Node.js*). 

### 🎯 What Problem Does MediCare Solve?
Traditional clinical management suffers from fragmented scheduling, long waiting queues, manual error-prone ledger bookings, and disconnected communication between patients, physicians, and administrative staff.

**MediCare addresses these issues by offering a unified 3-in-1 platform:**
1. **Patient Web App**: Allows patients to explore verified doctors, view real-time available time slots, book appointments, book clinical services (Lab tests, MRI/CT scans, Physiotherapy), and pay securely online via Stripe or select Cash-on-Visit.
2. **Doctor Web App**: A dedicated doctor interface to manage patient consultations, monitor daily schedules, approve/reschedule/cancel appointments, update consultation fees, and track earnings analytics.
3. **Admin Web App**: A central operations dashboard for hospital administrators to onboard doctors, manage clinical services, inspect all appointments, track financial metrics, and monitor platform usage.

---

## 🚀 Key Features by Role

### 1. Patient Portal
- 🔍 **Doctor Discovery & Filtering**: Search and filter doctors by specialization (Cardiology, Dermatology, Neurology, Orthopedics, Pediatrics, etc.), experience, rating, and consultation fee.
- 📅 **Dynamic Slot Picker**: Real-time calendar slot engine preventing slot collision and duplicate bookings.
- 🧪 **Hospital Services & Diagnostics**: Browse and schedule diagnostic tests, scans, and therapies with automated time calculation.
- 💳 **Dual Payment Gateways**:
  - **Online Payment**: Integrated with **Stripe Checkout (INR)** with automated session verification and success/cancel redirection.
  - **Cash on Visit (COD)**: Option to book without immediate digital payment.
- 📋 **Appointment History & Status Tracking**: Track live booking state (`Pending`, `Confirmed`, `Completed`, `Canceled`, `Rescheduled`) with receipt verification.
- 🔒 **Secure Identity**: Passwordless and social login via **Clerk Authentication**.
- 📱 **Mobile-First Responsive Design**: Built with Tailwind CSS v4 and smooth micro-animations.

### 2. Doctor Portal
- 🔑 **Independent JWT Authentication**: Secure, role-based login for doctors (`/doctor-admin/login`).
- 📊 **Doctor Dashboard**:
  - Overview of total appointments, completed checkups, and cancellations.
  - Live revenue / earnings calculator based on verified appointments.
- 🗓️ **Appointment Queue**: Real-time listing of scheduled patients with contact numbers, appointment date, time, and payment method.
- ⚡ **Status Transitions**: Instantly change appointment states to `Confirmed`, `Completed`, or `Canceled`.
- 🩺 **Profile & Schedule Editor**:
  - Update qualifications, experience, biography, location, and consultation fees.
  - Configure multi-date dynamic availability slots.
  - Cloudinary-backed profile picture upload.
  - One-click Availability toggle (`Available` / `Unavailable`).

### 3. Hospital Admin Portal
- 🛡️ **Role-Gated Access Control**: Admin protection powered by Clerk auth guards.
- 👨‍⚕️ **Doctor Onboarding & Management**:
  - Add doctors with specialty, experience, location, ratings, bio, starting schedule, and profile picture upload (Cloudinary).
  - Edit or remove existing doctor profiles.
- 🏥 **Service Catalog Management**:
  - Create and manage diagnostic packages and hospital services.
  - Set descriptions, instructions, prices, and daily time slots.
- 📈 **Hospital Analytics Dashboards**:
  - **Doctor Analytics**: Total registered patients, total appointments booked, completion rates, and gross earnings.
  - **Service Analytics**: Total service bookings, active services count, and revenue metrics.
- 🔎 **Global Appointment Supervision**: Filter, inspect, and update any doctor or service appointment across the entire hospital network.

---

## 🏗️ Complete System Architecture & Flow

### High-Level Architecture

```mermaid
graph TD
    subgraph Clients ["Frontend Applications"]
        P[Patient Web App\nReact 19 + Vite]
        D[Doctor Portal\nReact 19 + JWT]
        A[Admin Dashboard\nReact 19 + Vite]
    end

    subgraph Security ["Auth & Gateway Layer"]
        C_AUTH[Clerk Auth Provider\nPatients & Admins]
        JWT_AUTH[JWT Doctor Middleware\nDoctor Routes]
        CORS[CORS Policy & Body Parsers]
    end

    subgraph Backend ["Express.js REST API Server"]
        API[Express 5 Server :4000]
        R_DOC[Doctor Router\n/api/doctors]
        R_APP[Appointment Router\n/api/appointments]
        R_SER[Service Router\n/api/services]
        R_SAPP[Service Appt Router\n/api/service-appointments]
    end

    subgraph External ["Cloud Services & Providers"]
        STRIPE[Stripe Payment Gateway\nCheckout Sessions]
        CLOUDINARY[Cloudinary CDN\nImage & Media Storage]
    end

    subgraph Database ["Persistence Layer"]
        MONGO[(MongoDB Atlas Cluster)]
    end

    P -->|Clerk Bearer Token| Security
    A -->|Clerk Session| Security
    D -->|JWT Bearer Token| Security

    Security --> API
    API --> R_DOC
    API --> R_APP
    API --> R_SER
    API --> R_SAPP

    R_DOC --> MONGO
    R_APP --> MONGO
    R_SER --> MONGO
    R_SAPP --> MONGO

    R_DOC -->|Upload Images| CLOUDINARY
    R_SER -->|Upload Images| CLOUDINARY
    R_APP -->|Create Checkout Session| STRIPE
    R_SAPP -->|Create Checkout Session| STRIPE
```

---

### Doctor Booking & Payment Flow

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Patient (Browser)
    participant Client as Frontend (React)
    participant Clerk as Clerk Auth
    participant Server as Backend API (Express)
    participant DB as MongoDB Atlas
    participant Stripe as Stripe Gateway

    Patient->>Client: Select Doctor, Date, Time Slot & Patient Details
    Client->>Clerk: Get User Auth Token
    Clerk-->>Client: Return JWT Session Token
    Client->>Server: POST /api/appointments (Booking details + Payment Method)
    
    Server->>DB: Check for duplicate slot collision
    alt Slot already booked by user
        Server-->>Client: 409 Conflict (Slot already booked)
    else Slot is Available
        alt Payment Method == "Cash"
            Server->>DB: Save Appointment (Status: Pending, Payment: Pending)
            Server-->>Client: 201 Created (Appointment Details, checkoutUrl: null)
            Client-->>Patient: Display Booking Confirmation
        else Payment Method == "Online"
            Server->>Stripe: Create Checkout Session (Line Items, Success & Cancel URLs)
            Stripe-->>Server: Return session.id & session.url
            Server->>DB: Save Appointment (Status: Pending, sessionId: id)
            Server-->>Client: 201 Created (checkoutUrl: session.url)
            Client->>Stripe: Redirect Patient to Stripe Hosted Checkout
            Patient->>Stripe: Complete Card / UPI Payment
            Stripe->>Client: Redirect to /appointment/success?session_id=XYZ
            Client->>Server: GET /api/appointments/confirm?session_id=XYZ
            Server->>Stripe: Verify Session Payment Status
            Server->>DB: Update Appointment (Status: Confirmed, Payment: Paid)
            Server-->>Client: 200 Payment Verified
            Client-->>Patient: Render Payment Verified & Appointment Confirmed
        end
    end
```

---

### Service Booking Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Patient
    participant UI as Frontend App
    participant API as Backend Server
    participant DB as MongoDB
    participant Stripe as Stripe

    User->>UI: Select Medical Service (e.g. Blood Test / MRI)
    User->>UI: Choose Date & 12-Hour Slot (HH:MM AM/PM)
    UI->>API: POST /api/service-appointments
    alt Cash Mode
        API->>DB: Save ServiceAppointment (Status: Pending)
        API-->>UI: Return Success
        UI-->>User: Confirmation Screen
    else Online Mode (Stripe)
        API->>Stripe: Create Stripe Checkout Session
        Stripe-->>API: Return Checkout URL
        API->>DB: Save ServiceAppointment with sessionId
        API-->>UI: Return checkoutUrl
        UI->>Stripe: Redirect User
        User->>Stripe: Pay Consultation/Test Fee
        Stripe->>UI: Redirect to /service-appointment/success?session_id=...
        UI->>API: GET /api/service-appointments/confirm?session_id=...
        API->>DB: Update Status = Confirmed & Payment = Paid
        API-->>UI: 200 OK
        UI-->>User: Show Booking Confirmation & Invoice
    end
```

---

### Doctor Authentication & Management Flow

```mermaid
sequenceDiagram
    autonumber
    actor Doctor as Doctor
    participant DocUI as Doctor Portal
    participant API as Backend Server
    participant DB as MongoDB
    participant Cloud as Cloudinary

    Doctor->>DocUI: Enter Email & Password at /doctor-admin/login
    DocUI->>API: POST /api/doctors/login
    API->>DB: Find Doctor by Email (Include Password Hash)
    alt Credentials Match
        API-->>DocUI: 200 OK + JWT Token + Doctor Profile Data
        DocUI->>Doctor: Redirect to Doctor Dashboard (/doctor-admin/:id)
    else Invalid Credentials
        API-->>DocUI: 401 Unauthorized
        DocUI->>Doctor: Display Error Alert
    end

    Doctor->>DocUI: Update Profile, Slots, or Image
    DocUI->>API: PUT /api/doctors/:id (Bearer JWT + Multipart Form)
    opt New Image Uploaded
        API->>Cloud: Upload New Image
        API->>Cloud: Delete Old Image by public_id
    end
    API->>DB: Update Doctor Document
    API-->>DocUI: 200 OK (Updated Doctor Profile)
```

---

## 🛠️ Technology Stack & Tools Used

### **Frontend & Admin Portals**
| Tool / Library | Version | Purpose |
| :--- | :--- | :--- |
| **React** | `^19.2.x` | Modern reactive UI component library |
| **Vite** | `^8.x` | Next-generation fast frontend build tool & dev server |
| **Tailwind CSS** | `^4.3.x` | Utility-first CSS framework for modern design & animations |
| **React Router DOM** | `^7.18.x` | Client-side routing, navigation, and protected routes |
| **Clerk React** | `^5.61.x / ^6.12.x` | Modern authentication, session handling, user identity |
| **Axios** | `^1.19.x` | Promise-based HTTP client for REST API communication |
| **Lucide React** | `^1.28.x` | Clean, customizable modern SVG icon library |
| **React Toastify / Hot Toast**| `^11.1.x / ^2.6.x` | Interactive, non-blocking toast notifications |

### **Backend Server & Database**
| Tool / Library | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `v18+ / v20+` | JavaScript runtime environment |
| **Express.js** | `^5.2.1` | REST API framework for robust HTTP servers and middleware |
| **MongoDB Atlas** | Cloud | Managed NoSQL database with high availability and text search |
| **Mongoose** | `^9.7.4` | Elegant MongoDB object modeling for Node.js |
| **@clerk/express & SDK** | `^2.1.x / ^4.13.x` | Server-side Clerk token validation and user resolving |
| **JSONWebToken (JWT)** | `^9.0.3` | Secure stateless authentication tokens for doctor accounts |
| **Stripe Node SDK** | `^22.3.0` | Payment processing, checkout sessions, and verification |
| **Cloudinary SDK** | `^2.10.0` | Cloud media asset management, image transformations & CDN |
| **Multer** | `^2.2.0` | Middleware for handling `multipart/form-data` file uploads |
| **Cors** | `^2.8.6` | Cross-Origin Resource Sharing configuration |
| **Dotenv** | `^17.4.2` | Environment variables configuration manager |
| **Nodemon** | `^3.1.14` | Auto-reloading development server |

---

## 🗄️ Database Schema & Data Models

### 1. `Doctor` Schema (`backend/models/Doctor.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | String (Required) | Full name of the doctor |
| `email` | String (Required, Unique) | Doctor's login email address (lowercase, indexed) |
| `password` | String (Required, Hidden) | Login password (select: false by default) |
| `specialization`| String | Medical specialty (e.g. Cardiologist, Dermatologist) |
| `imageUrl` | String | Cloudinary secure URL of the profile image |
| `imagePublicId`| String | Cloudinary public asset ID for deletion/replacement |
| `experience` | String | Years of medical practice |
| `qualifications`| String | Degrees (MBBS, MD, MS, DM, etc.) |
| `location` | String | Hospital / Clinic city or address |
| `fee` | Number | Consultation charges in INR |
| `availability` | Enum (`"Available"`, `"Unavailable"`) | Current active consultation status |
| `schedule` | Map of `[String]` | Dates mapped to available time slot strings |
| `rating` | Number | Doctor rating (e.g. 4.8 / 5.0) |
| `patients` | String | Number of treated patients metric (e.g. "3200+") |
| `success` | String | Success percentage rate (e.g. "95%") |

---

### 2. `Appointment` Schema (`backend/models/Appointment.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `owner` | String (Required, Indexed) | Doctor/Admin owner identifier |
| `createdBy` | String (Indexed) | Patient's Clerk User ID |
| `patientName` | String (Required) | Full name of the patient |
| `mobile` | String (Required) | Patient contact phone number |
| `age` / `gender`| Number / String | Demographic information |
| `doctorId` | ObjectId (Ref: Doctor) | Foreign key pointing to the booked doctor |
| `doctorName` | String | Doctor snapshot at the time of booking |
| `speciality` | String | Specialization snapshot |
| `doctorImage` | Object (`url`, `publicId`) | Doctor image snapshot |
| `date` / `time` | String / String | Appointment scheduled date and time |
| `fees` | Number | Consultation fee paid/due |
| `status` | Enum | `"Pending"`, `"Confirmed"`, `"Completed"`, `"Canceled"`, `"Rescheduled"` |
| `payment` | Object | `{ method: "Cash" | "Online", status: "Pending" | "Paid" | "Failed" | "Refunded", amount, providerId }` |
| `sessionId` | String (Indexed) | Stripe Checkout Session ID |
| `paidAt` | Date | Timestamp when payment was verified |

---

### 3. `Service` Schema (`backend/models/Service.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | String (Required) | Name of the diagnostic test or clinical service |
| `about` | String | Detailed information regarding the service |
| `shortDescription` | String | Summary description displayed on cards |
| `price` | Number | Service test fee |
| `available` | Boolean | Service active flag |
| `imageUrl` | String | Cloudinary media URL |
| `dates` | Array of Strings | Available service dates |
| `slots` | Map of `[String]` | Slot timings for each scheduled date |
| `instructions` | Array of Strings | Fasting, preparation, or diagnostic guidelines |
| `totalAppointments` | Number | Total bookings count |
| `completed` / `canceled` | Number | Metrics counters |

---

### 4. `ServiceAppointment` Schema (`backend/models/serviceAppointment.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `createdBy` | String (Indexed) | Patient's Clerk User ID |
| `patientName` | String (Required) | Patient name |
| `mobile` | String (10 Digits) | Patient contact number |
| `serviceId` | ObjectId (Ref: Service)| Reference to the booked hospital service |
| `serviceName` | String | Snapshot of the service name |
| `fees` | Number | Service fee amount |
| `date` | String | Booked date (YYYY-MM-DD) |
| `hour` / `minute` / `ampm` | Number / Number / Enum | Time slot components (e.g. 10:30 AM) |
| `status` | Enum | `"Pending"`, `"Confirmed"`, `"Rescheduled"`, `"Completed"`, `"Canceled"` |
| `payment` | Object | Method, status, amount, provider ID, Stripe `sessionId`, `paidAt` |

---

## 📡 API Endpoints Reference

### 🧑‍⚕️ Doctor Routes (`/api/doctors`)
| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/doctors` | Public | List all doctors with pagination, search, earnings & metrics aggregation |
| `GET` | `/api/doctors/:id` | Public | Get complete doctor profile by ID |
| `POST` | `/api/doctors` | Admin | Create a new doctor (Supports `multipart/form-data` image upload) |
| `POST` | `/api/doctors/login` | Public | Doctor login with email & password; returns JWT token |
| `PUT` | `/api/doctors/:id` | Doctor JWT | Update doctor profile, qualifications, slots, fee, and photo |
| `POST` | `/api/doctors/:id/toggle-availability`| Doctor JWT | Toggle doctor availability status |
| `DELETE`| `/api/doctors/:id` | Admin | Delete doctor and delete associated image from Cloudinary |

---

### 📅 Appointment Routes (`/api/appointments`)
| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/appointments` | Clerk Auth | Book a doctor appointment (Handles Cash or creates Stripe Checkout session) |
| `GET` | `/api/appointments` | Public / Admin | List all appointments with filters (`doctorId`, `status`, `mobile`, `search`) |
| `GET` | `/api/appointments/me` | Clerk Auth | Get list of appointments booked by the logged-in patient |
| `GET` | `/api/appointments/doctor/:doctorId` | Public / Doctor | Get all appointments scheduled for a specific doctor |
| `GET` | `/api/appointments/confirm` | Public | Verify Stripe session ID and mark appointment as `Confirmed` / `Paid` |
| `GET` | `/api/appointments/stats/summary` | Admin | Aggregate statistics (total bookings, revenue, cancellations) |
| `GET` | `/api/appointments/paitents/count` | Admin | Total count of registered unique patients |
| `POST` | `/api/appointments/:id/cancel` | Public / Patient | Cancel an existing appointment |
| `PUT` | `/api/appointments/:id` | Public / Doctor | Update appointment details or status |

---

### 🧪 Hospital Service Routes (`/api/services`)
| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/services` | Public | Fetch all available hospital services & tests |
| `GET` | `/api/services/:id` | Public | Get specific service details by ID |
| `POST` | `/api/services` | Admin | Create a new clinical service with image upload |
| `PUT` | `/api/services/:id` | Admin | Update service details, instructions, pricing, or slots |
| `DELETE`| `/api/services/:id` | Admin | Delete service and associated Cloudinary assets |

---

### 🩺 Service Appointment Routes (`/api/service-appointments`)
| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/service-appointments` | Clerk Auth | Book a hospital diagnostic service (Cash / Stripe session) |
| `GET` | `/api/service-appointments` | Public / Admin | Fetch all service appointments with filters |
| `GET` | `/api/service-appointments/me` | Clerk Auth | Get logged-in patient's booked service appointments |
| `GET` | `/api/service-appointments/:id` | Public | Get single service appointment by ID |
| `GET` | `/api/service-appointments/confirm` | Public | Confirm Stripe checkout session for diagnostic service |
| `GET` | `/api/service-appointments/stats/summary` | Admin | Get hospital service booking analytics and earnings |
| `PUT` | `/api/service-appointments/:id` | Admin | Update status or time of service appointment |
| `POST` | `/api/service-appointments/:id/cancel` | Patient / Admin | Cancel a booked service appointment |

---

## 📂 Repository & Project Structure

```text
MediCare/
├── backend/                        # Node.js & Express.js REST API Server
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection setup
│   ├── controllers/
│   │   ├── appointmentController.js        # Doctor booking, Stripe payment & stats
│   │   ├── doctorController.js             # Doctor CRUD, JWT auth, aggregations
│   │   ├── serviceAppointmentController.js # Service booking & Stripe verification
│   │   └── serviceController.js            # Hospital service catalog management
│   ├── middlewares/
│   │   ├── doctorAuth.js           # JWT verification middleware for doctors
│   │   └── multer.js               # File upload handling to local temporary buffer
│   ├── models/
│   │   ├── Appointment.js          # Doctor appointment Mongoose schema
│   │   ├── Doctor.js               # Doctor profile & schedule Mongoose schema
│   │   ├── Service.js              # Diagnostic service catalog schema
│   │   └── serviceAppointment.js   # Service appointment booking schema
│   ├── routes/
│   │   ├── appiontmentRouter.js    # Routes for /api/appointments
│   │   ├── doctorRouter.js         # Routes for /api/doctors
│   │   ├── serviceAppointmentRouter.js # Routes for /api/service-appointments
│   │   └── serviceRouter.js        # Routes for /api/services
│   ├── utils/
│   │   └── cloudinary.js           # Cloudinary upload & asset deletion utility
│   ├── .env                        # Backend environment configuration
│   ├── package.json                # Backend dependencies & nodemon scripts
│   └── server.js                   # Express server entry point, CORS & routes mount
│
├── frontend/                       # Patient Portal (React 19 + Vite + Tailwind CSS v4)
│   ├── public/                     # Static assets & icons
│   ├── src/
│   │   ├── assets/                 # Brand images, dummy data & styling helpers
│   │   ├── components/             # Reusable UI components
│   │   │   ├── AppointmentPage.jsx # Patient appointment dashboard & details
│   │   │   ├── Banner.jsx          # Promotional healthcare banner
│   │   │   ├── Certification.jsx   # Hospital badges & certifications
│   │   │   ├── ContactPage.jsx     # Contact & emergency support component
│   │   │   ├── DoctorsPage.jsx     # Doctor directory with search & filters
│   │   │   ├── EditProfilePage.jsx # Doctor profile editor component
│   │   │   ├── Footer.jsx          # Multi-column footer
│   │   │   ├── HomeDoctors.jsx     # Featured doctors showcase on homepage
│   │   │   ├── ListPage.jsx        # Appointments list view
│   │   │   ├── LoginPage.jsx       # Doctor login form
│   │   │   ├── Navbar.jsx          # Patient navigation bar with Clerk Sign-In
│   │   │   ├── ServicePage.jsx     # Hospital services catalog
│   │   │   └── Testimonial.jsx     # Patient reviews & feedback
│   │   ├── doctor/                 # Doctor Dedicated Portal Components
│   │   │   ├── DashboardPage.jsx   # Doctor analytics, schedule & queue
│   │   │   ├── DoctorNavbar.jsx    # Doctor-specific navigation header
│   │   │   ├── EditProfile.jsx     # Doctor schedule & bio editor page
│   │   │   └── List.jsx            # Doctor patient appointments list page
│   │   ├── pages/                  # Top-level Page Views
│   │   │   ├── Appointments.jsx    # Patient my-appointments page
│   │   │   ├── Contact.jsx         # Contact us page
│   │   │   ├── DHome.jsx           # Doctor home dashboard page
│   │   │   ├── DoctorDetail.jsx    # Doctor booking & dynamic slot selection
│   │   │   ├── Doctors.jsx         # Doctor directory page
│   │   │   ├── Home.jsx            # Patient homepage
│   │   │   ├── Login.jsx           # Doctor admin login page
│   │   │   ├── Service.jsx         # Hospital services page
│   │   │   └── ServiceDetailPage.jsx # Diagnostic test slot selection & booking
│   │   ├── App.jsx                 # Route declarations & scroll-to-top handler
│   │   ├── main.jsx                # ClerkProvider & root mounting
│   │   └── index.css               # Tailwind CSS imports
│   ├── VerifyPaymentPage.jsx       # Stripe redirect verification for doctor appointments
│   ├── VerifyServicePaymentPage.jsx# Stripe redirect verification for service appointments
│   ├── .env                        # Frontend environment variables (Vite Clerk Key)
│   ├── package.json                # Frontend dependencies
│   └── vite.config.js              # Vite configuration with Tailwind CSS plugin
│
├── admin/                          # Hospital Admin Portal (React 19 + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddPage.jsx         # Onboard new doctor with image upload
│   │   │   ├── AddService.jsx      # Create new diagnostic/hospital service
│   │   │   ├── AppointmentsPage.jsx# Supervise all doctor appointments
│   │   │   ├── DashboardPage.jsx   # Hospital doctor metrics & patient count
│   │   │   ├── ListPage.jsx        # List, search & delete doctor profiles
│   │   │   ├── ListServicePage.jsx # Manage existing hospital services
│   │   │   ├── Navbar.jsx          # Admin navigation header with Clerk UserButton
│   │   │   ├── ServiceAppointmentsPage.jsx # Supervise all service bookings
│   │   │   └── ServiceDashboard.jsx# Hospital service metrics & revenue charts
│   │   ├── pages/
│   │   │   ├── Add.jsx             # Add doctor route wrapper
│   │   │   ├── AddSer.jsx          # Add service route wrapper
│   │   │   ├── Appointment.jsx     # Doctor appointments page
│   │   │   ├── Hero.jsx            # Admin login / welcome landing screen
│   │   │   ├── Home.jsx            # Main admin dashboard
│   │   │   ├── List.jsx            # Doctor management page
│   │   │   ├── ListService.jsx     # Service management page
│   │   │   ├── SerDashboard.jsx    # Service analytics dashboard
│   │   │   └── ServiceAppointments.jsx # Service appointments page
│   │   ├── App.jsx                 # Admin routes with <RequireAuth> guards
│   │   ├── main.jsx                # ClerkProvider & React 19 entry
│   │   └── index.css               # Admin Tailwind styles
│   ├── .env                        # Admin environment variables
│   ├── package.json                # Admin dependencies
│   └── vite.config.js              # Admin Vite configuration
│
├── doctors_entry.txt               # Sample doctor seed data for testing
└── README.md                       # Comprehensive Project Documentation
```

---

## 🔐 Environment Variables Configuration

Create `.env` files in each respective directory based on the templates below:

### 1. Backend (`backend/.env`)
```env
# Server Port
PORT=4000

# Clerk Authentication Keys
CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
CLERK_SECRET_KEY=sk_test_your_clerk_secret_key

# Cloudinary Media Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Doctor Authentication JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here

# Stripe Payment Gateway
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# Frontend Client URL (For Stripe Redirection & CORS)
FRONTEND_URL=http://localhost:5173
```

### 2. Frontend Client (`frontend/.env`)
```env
# Clerk Publishable Key for Patient Portal
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
```

### 3. Admin Client (`admin/.env`)
```env
# Clerk Publishable Key for Admin Portal
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_admin_clerk_publishable_key
```

---

## 💻 Step-by-Step Installation & Local Setup

Follow these instructions to get the complete MediCare platform running on your local machine:

### 📋 Prerequisites
- **Node.js** (v18.0.0 or higher)
- **npm** or **yarn**
- **MongoDB Atlas** account or local MongoDB instance
- Free accounts for **Clerk**, **Stripe**, and **Cloudinary**

---

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/dhruvkumrawat21/MediCare.git
cd MediCare
```

---

### 2️⃣ Setup & Run Backend Server
```bash
cd backend
npm install
# Ensure .env is populated with your MongoDB, Clerk, Stripe, and Cloudinary keys
npm start
```
> Backend will start listening at `http://localhost:4000`.

---

### 3️⃣ Setup & Run Patient Portal (Frontend)
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
> Patient Portal will launch at `http://localhost:5173`.

---

### 4️⃣ Setup & Run Admin Portal (Admin)
Open another terminal window:
```bash
cd admin
npm install
npm run dev
```
> Admin Portal will launch at `http://localhost:5174` (or assigned Vite port).

---

## 🎤 Presentation & Viva Talking Points

When explaining or demonstrating **MediCare** to professors, recruiters, or clients, highlight the following architectural and engineering strengths:

1. **Enterprise 3-Tier Multi-Role Ecosystem**:
   - Instead of a simple monolithic booking script, MediCare separates concerns into three distinct roles (**Patient**, **Doctor**, and **Administrator**), each with dedicated views, security models, and tailored features.

2. **Zero-Collision Dynamic Scheduling Engine**:
   - The backend checks for slot collisions and duplicate booking attempts in real-time, preventing two patients from booking the same doctor or service simultaneously.

3. **Hybrid Authentication Architecture**:
   - Demonstrates dual security proficiency: utilizes **Clerk SDK** for modern SSO / Social patient authentication and **custom stateless JWT Bearer Tokens** with password hashing for doctor access.

4. **Production-Grade Payment Pipeline with Stripe**:
   - Uses server-side checkout session creation, client redirection, and signature verification with redirect callbacks (`/appointment/success`) to prevent payment tampering.

5. **Cloud-Native Media Management**:
   - Profile images and service banners are processed via Multer, streamed to **Cloudinary**, and the old images are automatically purged using `public_id` tracking to prevent orphan storage waste.

6. **Advanced MongoDB Aggregations**:
   - The `/api/doctors` endpoint utilizes MongoDB `$lookup`, `$filter`, `$map`, and `$sum` aggregation pipelines to dynamically compute doctor earnings, completed appointment totals, and cancellation metrics in a single database round-trip.

---

## 📜 License & Author

- **Author**: Dhruv Kumrawat
- **Repository**: [MediCare GitHub](https://github.com/dhruvkumrawat21/MediCare)
- **Academic Project**: Master of Computer Applications (MCA)
- **License**: [ISC License](https://opensource.org/licenses/ISC)

---

<p align="center">
  Made with ❤️ for modern, accessible, and seamless digital healthcare.
</p>
