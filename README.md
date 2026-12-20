<div align="center">

# Library Management API

**A backend API for users, books, issued records, and subscriptions.**

<img src="https://img.shields.io/badge/Node.js-111827?style=flat-square&labelColor=1f2937" alt="Node.js"/> <img src="https://img.shields.io/badge/Express-111827?style=flat-square&labelColor=1f2937" alt="Express"/> <img src="https://img.shields.io/badge/MongoDB-111827?style=flat-square&labelColor=1f2937" alt="MongoDB"/> <img src="https://img.shields.io/badge/REST_API-111827?style=flat-square&labelColor=1f2937" alt="REST API"/>

</div>

---

## Project scope

The API is organised around two core resources:

- **Users:** registration, lookup, updates, deletion and subscription details.
- **Books:** catalogue management and issued-book views.

The project also describes subscription tiers and overdue fine rules.

## Tech stack

- Node.js
- Express
- MongoDB / Mongoose

## Project structure

```text
Library-Management/
├── controllers/
├── dto/
├── models/
├── globaldatabaseconnection.js
├── index.js
├── package.json
└── README.md
```

## Getting started

```bash
git clone https://github.com/shreesh0907/Library-Management.git
cd Library-Management
npm ci
```

Copy `.env.example` to `.env` in the project root. It contains a local MongoDB URI that you can change for your environment:

```env
MONGO_URI=mongodb://127.0.0.1:27017/librarymanagement
```

Then start the API:

```bash
npm run dev
```

The server listens on port `2108`.

## Documented API resources

### Users

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/users` | List users |
| POST | `/users` | Register a user |
| GET | `/users/:id` | Get a user |
| PUT | `/users/:id` | Update a user |
| DELETE | `/users/:id` | Delete a user record |
| GET | `/users/subscriptiondetails/:id` | View subscription details |

### Books

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/books` | List books |
| POST | `/books` | Add a book |
| GET | `/books/:id` | Get a book |
| PUT | `/books/:id` | Update a book |
| DELETE | `/books/:id` | Delete a book |
| GET | `/books/issued` | List issued books |


Confirm route prefixes and request payloads against the implementation before integrating a client.

## Subscription rules in the project brief

- Basic: 3 months
- Standard: 6 months
- Premium: 12 months
- The original project brief describes a $100 charge for a missed renewal and a $100 charge for a missed subscription date.

The subscription-details handler currently calculates a fine from the stored return date and subscription expiry. The exact policy should be reviewed before production use. The `/books/issued/withFine` route is not currently registered in `index.js`.

---

A backend learning project by Shreesh Pandey.

