# 🏥 PathLab Diagnostics Center - Documentation

This application is a specialized management system for pathology laboratories, designed to handle patient registration, test reporting, and automated result delivery.

## 🚀 Key Features
- **Role-Based Access**: Secure login for Admin (management) and Technicians (lab work).
- **Patient Management**: Centralized database for patient records and history.
- **Dynamic Reporting**: Generate professional PDF reports with auto-calculated result statuses (Normal/High/Low).
- **Barcode Integration**: Unique barcodes for every report to ensure traceability.
- **Automated Emailing**: Integrated with **Resend** to deliver reports directly to patients.
- **Modular Monolith Architecture**: Clean separation of concerns (Auth, Doctors, Tests, Reports, Packages).

---

## 🛠 Tech Stack
| Component | Technology |
| :--- | :--- |
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **Security** | Helmet, JWT, bcryptjs, express-rate-limit |
| **PDF/Graphics** | PDFKit, bwip-js (Barcodes) |
| **Email** | Resend (Sandbox Mode) |

---

## 📁 System Architecture
The backend follows a modular structure where each feature is self-contained:
- `src/modules/`: Contains business logic for Auth, Doctors, Reports, etc.
- `src/shared/`: Reusable components like error handlers and global utilities.
- `src/config/`: Centralized configuration for environment variables and external services.

---

## 🔑 Authentication
### Roles & Default Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@pathlab.com` | `admin123` |
| **Technician** | `tech@pathlab.com` | `tech123` |

---

## 📧 Email Integration (Resend)
The system is integrated with the **Resend** service for email delivery.
- **Sandbox Mode**: Currently configured for local development.
- **Sender**: `onboarding@resend.dev`
- **Configuration**: Managed via `RESEND_API_KEY` in the `.env` file.

---

## 📄 PDF Report Generation
Reports are generated on-the-fly and include:
1. **Header**: Lab branding and contact info.
2. **Patient Info**: Name, Age, Gender, and contact details.
3. **Barcode**: A unique tracking barcode (Code128).
4. **Results Table**: Automated "Status" flagging based on reference ranges.
5. **Notes**: Technician/Doctor observations.

---

## ⚙️ Configuration & Environment
Key settings in `.env`:
- `PORT`: Server port (default: 5000).
- `DATABASE_URL`: PostgreSQL connection string.
- `RESEND_API_KEY`: API key for email service.
- `RATE_LIMIT_MAX`: Max requests per 15 mins (default: 1000).

---

## 🛠 Maintenance Commands
| Command | Action |
| :--- | :--- |
| `npm run dev` | Start development server with Nodemon |
| `npm run db:push` | Sync Prisma schema with the database |
| `npm run db:seed` | Reset and seed the database with initial data |
| `npm run db:studio` | Open Prisma GUI to browse data |

---

## 💾 Database Schema

The system uses a relational PostgreSQL database with the following core entities:

### Enums
- `Role`: ADMIN, TECHNICIAN
- `Gender`: MALE, FEMALE, OTHER
- `ResultStatus`: NORMAL, HIGH, LOW
- `ReportStatus`: PENDING, COMPLETED

### Primary Models
- **User**: Authentication credentials and role management.
- **Doctor**: Directory of referring doctors and their specializations.
- **Patient**: Patient demographics and history.
- **Test**: Defined lab tests with units, price, and normal ranges.
- **Package**: Groupings of multiple tests (e.g., "Full Body Checkup") with discount logic.
- **Report**: The main entity linking a patient, doctor, and specific test results.
- **ReportItem**: Individual test results within a report, including auto-calculated status.

---

## 🛣 API Documentation

All routes are prefixed with `/api`.

### Auth
- `POST /auth/login`: Authenticate user and receive JWT.
- `POST /auth/register`: Create a new user (Admin only).
- `POST /auth/logout`: Clear session/refresh token.

### Doctors
- `GET /doctors`: List all doctors.
- `POST /doctors`: Add a new doctor.
- `PUT /doctors/:id`: Update doctor details.

### Tests & Packages
- `GET /tests`: Browse available lab tests.
- `GET /packages`: Browse health packages.

### Reports
- `GET /reports`: List/search pathology reports.
- `POST /reports`: Register a new report (Patient + Tests).
- `GET /reports/:id/pdf`: Generate and download a PDF report.
- `POST /reports/:id/results`: Enter test results (auto-calculates status).
- `POST /reports/:id/email`: Send PDF report to patient email via Resend.

---

## 🏛 Design Decisions

### 1. Modular Monolith
The application is structured into domain-driven modules (Auth, Doctor, Report, etc.). This keeps the codebase highly organized and allows for easier extraction into microservices if ever needed in the future.

### 2. Shared Connectivity & Utilities
Common infrastructural logic (Barcodes, PDF generation, Error Handling) is centralized in `src/shared`. This ensures consistency across the app and reduces code duplication.

### 3. Progressive Rate Limiting
To ensure system stability, we use `express-rate-limit` with a centralized configuration. This protects the API from excessive traffic while remaining configurable via environment variables for different environments.

### 4. Integration with Resend
Instead of traditional SMTP, we chose **Resend** for its modern API and reliability. The implementation is abstracted in `mailer.js` so the provider could be swapped with minimal impact on business logic.

### 5. Standardized Normal Ranges
The system automatically compares test results against pre-defined normal ranges stored in the `Test` model. This reduces human error in report interpretation.
