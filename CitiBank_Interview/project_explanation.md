# MediCare Project - Explanation for Interview

## 2-3 Minute Simple Explanation
"Hello! I would like to explain my project, MediCare. It is a complete hospital management system. 

I built it using the MERN stack. This means I used **MongoDB** for the database, **Express and Node.js** for the backend server, and **React** for the frontend website.

The main problem this project solves is removing manual paperwork in hospitals and making the appointment booking process easy and real-time.

The project has three main parts:
1. **Patient Portal**: Patients can log in, search for doctors based on their specialization, and book appointments or medical tests. They can pay online using Stripe or choose to pay in cash.
2. **Doctor Portal**: Doctors can log in to see their daily schedule, manage their patient queue, and update the status of appointments once a checkup is done.
3. **Admin Portal**: Hospital managers use this dashboard to add new doctors, manage hospital services, and see the overall hospital reports and earnings.

Building this project helped me understand how data flows from a user's click, to the server, and into a database. This is a very important skill for a Data Analyst because it helps me understand how the data I am analyzing is actually generated and stored."

---

## Architecture (How it is built)
MediCare follows a **3-Tier Architecture**:
1. **Frontend (The User Interface):** Built using React.js. It has three different websites for Patients, Doctors, and Admins.
2. **Backend (The Brain of the App):** Built using Node.js and Express.js. It handles the logic, like checking if a doctor's time slot is free to prevent double-booking.
3. **Database (Where data is stored):** Built using MongoDB (a NoSQL database). It stores user profiles, appointment records, and payment statuses.
4. **External Services:** I used **Stripe** for handling payments securely, and **Cloudinary** to store images like doctor profile photos.

---

## Workflow (How it works step-by-step)
**1. Appointment Booking Workflow:**
- A patient logs in and searches for a doctor.
- The patient selects an available date and time.
- The server checks the database to make sure the time is free.
- The patient pays online.
- The server saves the confirmed booking in the database.

**2. Doctor Management Workflow:**
- A doctor logs in using their email and password.
- The doctor sees today's patient list on their dashboard.
- After completing a checkup, the doctor changes the appointment status to "Completed" in the system.

**3. Admin Workflow:**
- The hospital admin logs in.
- The admin can add new doctors to the system by filling out a form.
- The admin can view charts that show total earnings and the total number of patients.
