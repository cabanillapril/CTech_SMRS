# Database Schema

This document outlines the database tables that will be implemented for the backend of the Student Monitoring & Recording System (SMRS).

## 1. Students Table (Main Table)
*This is the central table that connects to almost all other tables.*

| Field | Description / Constraints |
| :--- | :--- |
| `student_id` | Primary Key |
| `student_number` | Unique ID (e.g., 2024-00123) |
| `first_name` | |
| `last_name` | |
| `middle_name` | |
| `birthdate` | |
| `gender` | |
| `address` | |
| `contact_number` | |
| `email` | |
| `year_level` | |
| `course` | |
| `section` | |
| `status` | Active, Irregular, Graduated, Dropped |

## 2. Grades Table
*Stores subject grades per student.*

| Field | Description / Constraints |
| :--- | :--- |
| `grade_id` | Primary Key |
| `student_id` | Foreign Key (Students) |
| `subject_id` | Foreign Key (Subjects) |
| `semester` | |
| `school_year` | |
| `grade` | |
| `remarks` | Passed / Failed / INC |

## 3. Subjects Table
*List of all subjects available in the curriculum.*

| Field | Description / Constraints |
| :--- | :--- |
| `subject_id` | Primary Key |
| `subject_code` | e.g., CS 101 |
| `subject_name` | e.g., Introduction to Computing |
| `units` | Integer |
| `course` | If course-specific |

## 4. Deficiencies Table
*Tracks failing or incomplete subjects for students.*

| Field | Description / Constraints |
| :--- | :--- |
| `deficiency_id` | Primary Key |
| `student_id` | Foreign Key (Students) |
| `subject_id` | Foreign Key (Subjects) |
| `reason` | Failed, Incomplete, Missing Requirement |
| `status` | Pending, Resolved |
| `date_recorded` | Timestamp |
| `date_resolved` | Timestamp (Nullable) |

## 5. Curriculum Table
*Defines required subjects per course. Used to check missing subjects and student progress.*

| Field | Description / Constraints |
| :--- | :--- |
| `curriculum_id` | Primary Key |
| `course` | |
| `year_level` | |
| `semester` | |
| `subject_id` | Foreign Key (Subjects) |

## 6. Enrollment / Records Table
*Tracks each term a student is enrolled.*

| Field | Description / Constraints |
| :--- | :--- |
| `record_id` | Primary Key |
| `student_id` | Foreign Key (Students) |
| `school_year` | |
| `semester` | |
| `year_level` | |
| `section` | |
| `status` | |

## 7. Users Table (System Login)
*For administrators and staff access.*

| Field | Description / Constraints |
| :--- | :--- |
| `user_id` | Primary Key |
| `username` | Unique |
| `password_hash` | Secure hashed password |
| `role` | Admin, Staff |
| `last_login` | Timestamp |
