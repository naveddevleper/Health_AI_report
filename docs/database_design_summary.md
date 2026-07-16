# Database Design Summary

## 1. Prisma schema
The Prisma schema defines the following production-ready entities:
- User
- Report
- MedicalTest
- AIAnalysis
- ConversationHistory
- DoctorQuestion
- ReportComparison
- AuditLog

## 2. SQL tables
The SQL file contains the PostgreSQL DDL for all tables, enums, indexes, and key constraints.

## 3. Indexes
Key indexes are included for:
- user lookup and role filtering
- report ownership and status queries
- medical test lookup by report and category
- AI analysis lookup by report, user, and status
- conversation history history retrieval by report and time
- doctor question status and ownership
- comparison lookups by source/target report and creator
- audit log filtering by user, report, and action

## 4. Foreign Keys
Every child table references its parent using PostgreSQL foreign keys.

## 5. Relationships
- One user has many reports
- One report has many medical tests
- One report has many AI analyses
- One report has many conversation entries
- One report has many doctor questions
- One report can be compared against another report
- One user can create many audit logs
- One report can be associated with many audit logs

## 6. Cascade delete rules
- Deleting a user cascades to their reports
- Deleting a report cascades to its medical tests, AI analyses, conversation history, doctor questions, and comparisons
- Deleting a user or report sets nullable relation fields to null for dependent records where appropriate

## 7. UUID IDs
All primary keys use UUIDs with Prisma's @default(uuid()) and PostgreSQL gen_random_uuid().

## 8. createdAt updatedAt
All major models include createdAt and updatedAt fields, and the SQL script includes corresponding timestamp columns.
