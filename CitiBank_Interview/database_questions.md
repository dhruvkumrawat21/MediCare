# Database Interview Questions for Data Analyst (Citi Bank)

Here are the most common database questions for a Data Analyst interview, explained in very simple English so they are easy to remember.

### 1. What is the difference between SQL and NoSQL databases?
**Answer:**
- **SQL (Relational):** Data is stored in tables with rows and columns, just like an Excel sheet. It is used for organized, structured data. Examples: MySQL, PostgreSQL, Oracle.
- **NoSQL (Non-Relational):** Data is stored in flexible formats like JSON documents (text blocks) instead of strict tables. Examples: MongoDB (which I used in my project).

### 2. What are the different types of JOINs in SQL?
**Answer:**
JOINs are used to combine data from two different tables.
- **INNER JOIN:** Returns only the matching rows from both tables.
- **LEFT JOIN:** Returns everything from the left table, and only the matching rows from the right table.
- **RIGHT JOIN:** Returns everything from the right table, and only the matching rows from the left table.
- **FULL OUTER JOIN:** Returns everything from both tables, whether they match or not.

### 3. What is a Primary Key and a Foreign Key?
**Answer:**
- **Primary Key:** A unique ID for every record in a table (like a Patient ID or Employee ID). It cannot be empty and cannot have duplicates.
- **Foreign Key:** A column in one table that points to the Primary Key of another table. It helps to link the two tables together.

### 4. What is Database Normalization?
**Answer:**
Normalization is the process of organizing a database to reduce duplicate data and make sure data is stored logically. It usually involves dividing large tables into smaller, related tables.

### 5. What is an Index in a database?
**Answer:**
An index works just like an index at the back of a book. It helps the database find and read data much faster without scanning the entire table.

### 6. What is the difference between WHERE and HAVING in SQL?
**Answer:**
- **WHERE:** Filters the data *before* you group it.
- **HAVING:** Filters the data *after* you group it (used with `GROUP BY`).

### 7. What is an Aggregate Function?
**Answer:**
It is a function that performs a calculation on many rows and returns one single answer. 
Examples: `SUM()` for total, `AVG()` for average, `COUNT()` for counting rows, `MAX()` for highest value.

### 8. What is a Stored Procedure?
**Answer:**
It is a piece of SQL code that you save in the database so you can reuse it over and over again without writing it from scratch.

### 9. What is a Database Transaction? (ACID Properties)
**Answer:**
A transaction is a single unit of work, like transferring money from one bank account to another. 
It follows **ACID** rules:
- **Atomicity:** The whole transaction either fully succeeds or fully fails. No half-finished jobs.
- **Consistency:** The data remains correct and valid after the transaction.
- **Isolation:** Multiple transactions happening at the same time do not disturb each other.
- **Durability:** Once saved, the data is safe even if the power goes out.

### 10. Can you explain your experience with MongoDB? (Personal Project Question)
**Answer:**
"In my MediCare project, I used MongoDB, which is a NoSQL database. I stored data in document format. This was great because it gave me flexibility. If I needed to add a new detail to a patient's profile, I didn't have to change the entire table structure like I would have to do in a strict SQL database. It was fast and easy to work with."
