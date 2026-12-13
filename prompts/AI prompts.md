I'm working on an Event Ticket Booking System as part of a software engineering assessment.
I want to understand the requirements properly before implementing anything.
Can you explain the  requirements in simple terms?
What should a normal user be able to do, and what should an administrator be able to do?
Also explain which pages should be accessible without login and which should require authentication.
Please don't generate the entire project or code yet. I want to understand the application first, like a developer planning a real project.
Bruhhhh! 🔥 This is exactly how a software engineer should approach a project. Before writing a single line of code, understand what problem the application solves, who uses it, what each user can do, and how the system should behave.

Let's approach this like we're planning a real-world application for your software engineering assessment.

1. Understand the application
An Event Ticket Booking System is a web application where users can discover events, view event details, book tickets, and manage their bookings.

Administrators manage the entire platform, including creating events, updating event details, managing bookings, and monitoring ticket availability.

Think of platforms like BookMyShow or Eventbrite.

Event Ticketing Web App - Home Screen UI by veni levi alfeche on Dribbble
MyTicket - an Event Theme PSD by peterdraw | ThemeForest
Event Dashboard designs, themes, templates and downloadable graphic elements on Dribbble
Our application has two main types of users:

Normal User (Customer)

Administrator (Admin)

They use the same application, but their permissions are different.

2. Normal User – What can a customer do?
Imagine I'm a customer who wants to attend a music concert.

I open the website, browse events, select a concert, and book tickets.

Here is the expected functionality.

A. Browse events
Daily UI 070 : Event Listing by Dharmi Kakadiya on Dribbble
A normal user should be able to:

View all available events.

See upcoming events.

Search events by name.

Filter events by category (Music, Sports, Technology, etc.).

View event dates, locations, and ticket prices.

Check whether tickets are available.

Example:

I open the website and see:

Event

Date

Price

Music Concert

Jan 15

₹999

Tech Conference

Jan 20

₹499

Cricket Event

Jan 25

₹799

No login should be required to browse these events.

B. View event details
Music Event Website UI design :: Behance
When a customer clicks an event, they should see:

Event name and description.

Event banner/image.

Date and time.

Venue/location.

Ticket price.

Total available tickets.

Booking availability.

Example:

Music Concert

Date: January 15, 2027

Time: 6:00 PM

Venue: Chennai Trade Centre

Ticket price: ₹999

Available tickets: 150

The customer can click the Book Tickets button.

C. Register and Login
If the customer wants to book tickets, they must authenticate themselves.

Registration:

Enter name.

Enter email.

Enter password.

Confirm registration.

Login:

Enter registered email.

Enter password.

Access their account.

Why do we need authentication?

Because bookings must belong to a particular user.

For example:

Jayasurya books two concert tickets.

The application should know that those two tickets belong to Jayasurya's account.

D. Book tickets
Widget
After logging in:

Select an event.

Choose the number of tickets.

View the total amount.

Confirm the booking.

Receive booking confirmation.

Example:

Detail

Value

Event

Music Concert

Ticket quantity

2

Price per ticket

₹999

Total amount

₹1,998

For an initial MVP, you can implement booking confirmation without integrating a real payment gateway, provided the assessment doesn't explicitly require payments.

Important business rule:

If only 5 tickets are available, a user must not be allowed to book 6 tickets.

Also, two users should not be able to book the same remaining tickets simultaneously. The backend must protect ticket inventory against overbooking.

E. My Bookings
Myday | Devpost
Users should have a personal booking dashboard.

They should be able to:

View all their bookings.

See booking ID.

View event information.

Check ticket quantity.

View booking status.

View booking date.

Cancel bookings if cancellation is supported.

Example:

Booking ID

Event

Tickets

Status

BK101

Music Concert

2

Confirmed

BK102

Tech Conference

1

Confirmed

One important security requirement:

A user must only be able to view their own bookings, not another customer's bookings.

F. User Profile
A user should be able to:

View their profile.

Update their name.

Update contact details.

Change their password.

These are useful features, although profile management can be optional in a basic MVP.

3. Administrator – What can an admin do?
Now imagine you own the event booking platform.

You don't want customers creating events or modifying ticket prices.

That's why we need an administrator role.

The admin controls the application.

A. Admin Dashboard
Event Management Software for Conferences and Events
The dashboard provides an overview of the entire application.

It can display:

Total registered users.

Total events.

Total bookings.

Total tickets sold.

Total revenue (if payments are implemented).

Upcoming events.

Example:

Total Events
25
Total Users
450
Total Bookings
320
Tickets Sold
780
These are sample dashboard values, not actual data.

B. Manage Events (CRUD)
EventsHub – Live Events And Festivals Portal | Codester
This is one of the most important admin functionalities.

CRUD means:

Create

Read

Update

Delete

The admin should be able to:

Operation

Example

Create

Add a new music concert

Read

View all events

Update

Change event date or price

Delete

Remove an event

When creating an event, the admin enters:

Event name.

Description.

Category.

Date and time.

Venue.

Ticket price.

Total ticket capacity.

Event image.

Important: If an event already has confirmed bookings, deleting it should not silently destroy booking records. You should consider preventing deletion or allowing the admin to cancel the event while preserving booking history.

C. Manage Bookings
The admin should be able to:

View all customer bookings.

Search bookings by booking ID.

View customer information.

View ticket quantities.

Check booking status.

Cancel bookings when necessary.

Example:

Booking ID

Customer

Event

Tickets

BK101

Kumar

Concert

2

BK102

Arun

Conference

1

BK103

Priya

Cricket

3

The admin can see all bookings, unlike a normal customer who can see only their own.

D. Manage Users
The admin can:

View registered users.

Search users.

View user details.

Disable or deactivate accounts when necessary.

For an initial MVP, user management can be limited to viewing users.

E. Manage Event Availability
The admin should be able to:

Check available tickets.

Monitor tickets sold.

Update event status.

Close bookings when tickets are sold out.

Cancel or postpone an event.

This helps prevent invalid bookings.

4. Which pages require login?
This is a very important architectural decision.

We can divide pages into three categories.

Public
Accessible without login

These pages are available to everyone.

Home page

Events listing

Event details

Login

Register

Authenticated
Requires normal user login

These pages require a valid customer account.

User dashboard

Book tickets

Checkout / booking confirmation

My Bookings

My Profile

Admin only
Requires admin authentication

These pages are restricted to administrators.

Admin Dashboard

Manage Events

Create Event

Edit Event

Manage Bookings

Manage Users

Here is the complete page-level access table:

Page

Guest

User

Admin

Home




Events




Event Details




Login / Register


—

—

Book Tickets

—


—

My Bookings

—


—

My Profile

—


—

Admin Dashboard

—

—


Manage Events

—

—


Manage Bookings

—

—


Manage Users

—

—


Note: Admins can also have customer-level access if you deliberately design the application to support both roles. The table shows the simplest role separation for the MVP.

5. Understand the complete application workflow
Let's connect everything.

Customer workflow

Open website
Browse upcoming events
View event details
Register / Login
Select ticket quantity
Confirm booking
View booking confirmation
Manage bookings
Admin workflow

Admin logs in
Access admin dashboard
Create and publish events
Manage existing events
Monitor ticket availability
View and manage bookings
Monitor registered users
6. Functional vs Non-Functional Requirements
In software engineering, requirements are broadly classified into two types.

Functional requirements – What should the application do?
These describe the actual features.

ID

Requirement

FR-01

Users can register and log in.

FR-02

Anyone can browse published events.

FR-03

Users can search and filter events.

FR-04

Users can view event details.

FR-05

Authenticated users can book tickets.

FR-06

Users can view their booking history.

FR-07

Admins can create events.

FR-08

Admins can update and manage events.

FR-09

Admins can view all bookings.

FR-10

The system prevents overbooking.

FR-11

The system maintains booking status.

FR-12

Admins can manage event availability.

Non-functional requirements – How well should the application work?
These describe the quality and security of the application.

Requirement

Simple explanation

Security

Passwords must be hashed, and protected APIs must verify authentication.

Authorization

Users cannot access admin functionalities.

Performance

Event listings should load quickly.

Reliability

Booking data should not be lost.

Scalability

The system should support increasing users and events.

Data integrity

Ticket availability and booking quantities must remain consistent.

Usability

The interface should be simple and responsive.

Maintainability

Code should be organized into reusable modules.

7. Important business rules developers must consider
This is where you start thinking beyond just frontend pages.

A real developer thinks about what can go wrong.

Consider these scenarios:

Scenario

Expected system behaviour

User books without login

Redirect to login

User books more tickets than available

Reject booking

Event is sold out

Disable booking

User accesses another user's booking

Return 403 Forbidden

Normal user opens admin dashboard

Deny access

Admin updates event price

Save the updated price

User submits booking twice

Prevent duplicate booking

Event is cancelled

Update event and handle existing bookings appropriately

There are three particularly important concepts:

1. Authentication vs Authorization

Authentication = Who are you?

Authorization = What are you allowed to do?

Example: Logging in proves that you are a registered user. It doesn't automatically give you administrator permissions.

2. Frontend protection vs Backend protection

Hiding an Admin button from normal users is not enough.

Your backend must also reject unauthorized admin API requests.

3. Ticket availability consistency

Suppose only one ticket remains.

Two customers try booking that ticket simultaneously.

Your backend/database must ensure that only one booking succeeds. This is a critical real-world booking-system requirement.

8. What should we actually build for the MVP?
Don't try to build everything at once. For a software engineering assessment, I'd recommend this scope:

Recommended MVP
Module

Features

Priority

Authentication

Register, login, roles

Must have

Events

List, details, search

Must have

Booking

Ticket selection, confirmation

Must have

My Bookings

Booking history

Must have

Admin Events

CRUD operations

Must have

Admin Bookings

View and manage bookings

Must have

Security

Authentication, authorization

Must have

Ticket Management

Prevent overbooking

Must have

Admin Dashboard

Statistics

Good to have

User Profile

Update personal information

Good to have

Payment Gateway

Real online payments

Optional

Email Notifications

Booking confirmation emails

Optional

For the first version, I recommend a simulated booking confirmation rather than a real payment integration. We can introduce payment processing later if the assessment requires it.

9. Before implementation – Think like a developer
There are five decisions we should finalize before moving to architecture and coding.

User roles: Guest, Customer, Admin.

Page access: Public, authenticated, admin-only.

Core modules: Authentication, Events, Bookings, Admin.

Business rules: Ticket availability, booking limits, cancellation, duplicate bookings.

Data relationships: Users, Events, Bookings.

A simple initial database relationship would look like this:

USERS
int
id
PK
string
name
string
email
string
password
string
role
BOOKINGS
int
id
PK
int
user_id
FK
int
event_id
FK
int
quantity
decimal
total_amount
string
booking_status
datetime
booking_date
EVENTS
int
id
PK
string
title
string
description
datetime
event_date
string
venue
decimal
ticket_price
int
total_tickets
string
status
makes
receives
This is only an initial model. We can refine it when deciding how ticket inventory, payments and cancellations should work.

10. Let's test your understanding
Before we move into system architecture, let's see if the requirements are clear.

Developer requirement check

4/4 answered
1. A guest visits the website and wants to view upcoming concerts. What should happen?


Force them to log in

Allow them to browse events

Allow them to access the admin dashboard
Correct

Browsing published events should be public.

2. A normal user tries to open /admin/events directly by entering the URL. What should happen?


Allow access

Show the admin page but hide buttons

Reject access because they lack the admin role
Correct

Frontend routes and backend APIs must both enforce role-based authorization.

3. Only 3 tickets remain. A customer tries booking 5 tickets. What should happen?


Allow booking anyway

Reject the booking

Create the booking and fix availability later
Correct

The backend must validate inventory before confirming a booking.

4. Who should be able to see all customer bookings?


Every guest

Only the customer who booked

Administrator
Correct

Customers see their own bookings; admins can see all bookings.

Score: 4/4
My recommendation for our next step: Let's finalize the requirements first, then design the page structure, API endpoints, database schema, and architecture before writing code. That will make your implementation much more organized and give you a solid explanation when the assessment interviewer asks, "Why did you design the system this way?"

Okay now i understood the basic requirements and what user and admin can do in our event booking system.


Before starting coding i have one doubt. How should we actually organise this project?


We are using React for frontend, Node.js and Express with TypeScript for backend and PostgreSQL with Prisma for database.


Can you explain me in simple way:

How frontend, backend and database will communicate with each other?
What folders and files should we create for this project?
Why do we need separate routes, controllers and services? What each one will do?
Where should we write database queries?
Where should we handle login, validation and errors?
For example explain how the application works when a user opens the events page and views all available events.


Please don't generate full code now. I'm still learning how to structure a real-world project, so explain slowly with simple examples.

Bruhhhh 🔥 Now we're moving from understanding requirements to actual software architecture.

This is an important step. You're not just learning where to create files; you're learning how professional developers organize an application so that it remains understandable, maintainable, and easy to extend.

Your technology stack is:

React Logo, Interactive, JavaScript, Web Development, Library PNG
Frontend – React + TypeScript

User interface, pages, forms and interactions.

Order in which task execute when we compte i/o operation, event loop, timers, microtasks and why in Nodejs? | by Himanshu Joshi | Medium
Express JS - CIS WORLD
Backend – Node.js + Express + TypeScript

Business logic, APIs, authentication and validation.

Testing with Go and PostgreSQL: ephemeral DBs (2024) - Michael Stapelberg
Deno Deploy
Database – PostgreSQL + Prisma

Store and retrieve users, events and bookings.

Let's understand the architecture one piece at a time.

1. How do frontend, backend and database communicate?
First, understand one important concept:

Frontend does not directly communicate with PostgreSQL.

The backend acts as the middle layer between them.

Think of a restaurant:

Frontend = Customer

Backend = Waiter and kitchen

Database = Storage room

The customer requests food. The waiter takes the request, the kitchen prepares it using available ingredients, and the waiter returns the food.

Our application works similarly.

Architecture overview
React Frontend
Events Page · Login · Booking · Dashboard

HTTP requests and JSON responses

Express Backend
Routes → Controllers → Services

Middleware → Prisma

Database queries through Prisma

PostgreSQL Database
Users · Events · Bookings

There are three main communication steps:

Step 1 – React sends a request

Suppose a user opens the Events page.

React requests:

GET http://localhost:5000/api/events

This is an HTTP GET request.

Step 2 – Express receives the request

Express identifies which API should handle it and runs the relevant backend logic.

Step 3 – Backend communicates with PostgreSQL

The backend uses Prisma to retrieve events from PostgreSQL.

PostgreSQL returns the data to Prisma, which returns the result to the backend.

The backend sends a JSON response to React.

For example:

{
  "success": true,
  "message": "Events fetched successfully",
  "data": [
    {
      "id": 1,
      "title": "Music Concert",
      "ticketPrice": 999,
      "availableTickets": 150
    }
  ]
}

React receives this JSON and displays the event cards.

That's the complete communication process.

2. How should we organize the project folders?
My recommendation is to maintain two separate applications inside one project folder.

One for frontend and another for backend.

This is commonly called a monorepo-style project structure, although we're not introducing a monorepo management tool.

Here is the proposed structure:

event-ticket-booking/
│
├── frontend/
│
├── backend/
│
├── README.md
└── .gitignore
Why separate them?

Because frontend and backend have different responsibilities, dependencies, and development servers.

For example:

React runs on localhost:5173.

Express runs on localhost:5000.

PostgreSQL runs on its configured database port, usually 5432.

They are separate applications that communicate through APIs.

A. Frontend folder structure
Inside frontend/:

frontend/
│
├── public/
│
├── src/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── EventCard.tsx
│   │   └── Loading.tsx
│   │
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Events.tsx
│   │   ├── EventDetails.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── MyBookings.tsx
│   │   └── AdminDashboard.tsx
│   │
│   ├── layouts/
│   │   ├── MainLayout.tsx
│   │   └── AdminLayout.tsx
│   │
│   ├── services/
│   │   ├── api.ts
│   │   ├── eventService.ts
│   │   └── authService.ts
│   │
│   ├── hooks/
│   │
│   ├── context/
│   │   └── AuthContext.tsx
│   │
│   ├── routes/
│   │   └── AppRoutes.tsx
│   │
│   ├── types/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── package.json
└── tsconfig.json
Let's understand what each folder does.

Folder

Responsibility

components/

Reusable UI components

pages/

Complete application pages

layouts/

Common page structures

services/

API communication with backend

hooks/

Reusable React logic

context/

Shared state, such as logged-in user information

routes/

Frontend page navigation

types/

TypeScript type definitions

assets/

Images, icons and other static assets

Example:

Suppose you have five pages displaying event information.

Instead of writing the same event card HTML five times, create one reusable component:

components/EventCard.tsx

Then use it wherever you need.

Similarly, eventService.ts is responsible for making API calls related to events.

One important distinction: frontend services/ and backend services/ are not the same.

Frontend service: communicates with the backend API.

Backend service: implements application business logic.

B. Backend folder structure
Now comes the most important part.

Inside backend/:

backend/
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── src/
│   │
│   ├── config/
│   │   ├── database.ts
│   │   └── env.ts
│   │
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── event.routes.ts
│   │   ├── booking.routes.ts
│   │   └── admin.routes.ts
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── event.controller.ts
│   │   ├── booking.controller.ts
│   │   └── admin.controller.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── event.service.ts
│   │   ├── booking.service.ts
│   │   └── admin.service.ts
│   │
│   ├── repositories/
│   │   ├── user.repository.ts
│   │   ├── event.repository.ts
│   │   └── booking.repository.ts
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   ├── role.middleware.ts
│   │   ├── validate.middleware.ts
│   │   └── error.middleware.ts
│   │
│   ├── validations/
│   │   ├── auth.validation.ts
│   │   ├── event.validation.ts
│   │   └── booking.validation.ts
│   │
│   ├── types/
│   │
│   ├── utils/
│   │   └── ApiError.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env
├── .env.example
├── package.json
└── tsconfig.json
Don't worry about remembering every filename now. What matters is understanding why these folders are separate.

3. Why do we need Routes, Controllers and Services?
This is probably the most important architectural concept to understand.

Imagine a customer requests all available events.

We could write the entire logic inside one Express route.

But what happens when our application grows?

That one file may contain:

URL definitions.

Request handling.

Database queries.

Business rules.

Error handling.

Authentication checks.

It becomes difficult to maintain.

Instead, we divide responsibilities into separate layers.

Understand the three layers
1. Routes

Entry point
Which API should handle this request?
Defines HTTP methods and URLs and connects them to middleware and controllers.

Example: GET /api/events

2. Controllers

Request handler
What should happen with this request?
Reads request parameters, calls services and sends HTTP responses.

Example: Calls getAllEvents() and returns the result.

3. Services

Business logic
What are the actual business rules?
Implements application logic and decides what should happen.

Example: Retrieves published events and applies business rules.

4. Repositories

Data access
How do we access the database?
Contains database operations using Prisma.

Example: Retrieves event records from PostgreSQL.

The normal request flow is:

Route

Middleware (if required)

Controller

Service

Repository

Prisma

PostgreSQL

Let's understand each layer with a simple example.

A. Routes – Define API endpoints
File: routes/event.routes.ts

A route defines which URL should connect to which controller.

Examples:

HTTP method

Endpoint

Purpose

GET

/api/events

Get all events

GET

/api/events/:id

Get one event

POST

/api/events

Create an event

PUT

/api/events/:id

Update an event

DELETE

/api/events/:id

Delete an event

Think of routes as the reception desk.

A customer says, "I want to see events."

The reception desk identifies the correct department and forwards the request.

Routes should not contain complicated business logic or database queries.

B. Controllers – Handle requests and responses
File: controllers/event.controller.ts

The controller receives the request from the route.

Its responsibilities:

Read incoming request data.

Call the appropriate service.

Receive the service result.

Return an HTTP response.

For example:

User requests all events
        ↓
Event Controller
        ↓
Calls Event Service
        ↓
Receives events
        ↓
Returns JSON response
Controllers should not be responsible for deciding complicated business rules.

C. Services – Handle business logic
File: services/event.service.ts

This is where the actual application logic lives.

For example, suppose an event should only appear in the public events listing when its status is PUBLISHED.

The service can decide:

Which events should be visible?

Should cancelled events be excluded?

Should past events be included?

How should search and filtering work?

The service calls the repository to retrieve the necessary data.

Important difference:

Controller: Handles the HTTP request and response.

Service: Handles what the application should actually do.

D. Repositories – Handle database operations
File: repositories/event.repository.ts

The repository communicates with the database through Prisma.

For example, it might retrieve all published events.

Conceptually:

prisma.event.findMany({
  where: {
    status: "PUBLISHED"
  }
});

This is a database operation.

The repository handles it and returns the results to the service.

The service doesn't need to know all the details of how the query is written.

4. Where should database queries be written?
For our proposed architecture:

Recommended location backend/src/repositories/

We will use Prisma as our ORM (Object-Relational Mapper).

An ORM allows us to interact with database records using TypeScript/JavaScript instead of manually writing SQL for every operation.

For example:

Without Prisma:

SELECT * FROM events
WHERE status = 'PUBLISHED';

With Prisma:

prisma.event.findMany({
  where: {
    status: "PUBLISHED"
  }
});

Both request the same kind of data.

Prisma translates its query into SQL and communicates with PostgreSQL.

What does schema.prisma do?
This file is different from our repository.

Location:

backend/prisma/schema.prisma

It defines the database models and relationships.

For example, we will eventually define:

User model.

Event model.

Booking model.

Conceptually:

model User {
  id       Int       @id @default(autoincrement())
  name     String
  email    String    @unique
  password String
  role     String
  bookings Booking[]
}

model Event {
  id        Int       @id @default(autoincrement())
  title     String
  bookings Booking[]
}
This is only an illustration; we will design the complete schema later.

Prisma uses this schema to generate the client and create/manage database migrations.

Remember these differences:

File

Responsibility

schema.prisma

Defines database structure

event.repository.ts

Contains database queries

event.service.ts

Contains business logic

event.controller.ts

Handles HTTP requests and responses

One architectural note: For a small application, calling Prisma directly from services is also perfectly reasonable. A separate repository layer is useful when you want a consistent data-access boundary. For this assessment, we'll use repositories to practise clean separation without making them overly complicated.

5. Where should we handle Login, Validation and Errors?
These three responsibilities are also separated.

A. Authentication – Who is the user?
Authentication means verifying the identity of a user.

For example, when Jayasurya enters his email and password, the backend checks whether those credentials are valid.

Our authentication flow will look like this:

React Login Page

Email + Password

Auth Route

POST /api/auth/login

Auth Controller

Auth Service

Find user, compare password hash

User Repository + Prisma

PostgreSQL

Retrieve user information

If the credentials are correct:

Backend creates an authentication session or token.

Frontend receives the appropriate authentication response.

User can access protected pages.

For our project, we can use:

bcrypt for password hashing.

JWT for token-based authentication.

Authentication middleware to verify protected requests.

Important: Never store plain-text passwords in PostgreSQL.

Also, for browser applications, we should consider using secure, HTTP-only cookies for JWT/session storage rather than exposing authentication tokens to JavaScript.

B. Authorization – What can the user access?
Authentication and authorization are different.

Suppose two people log in:

Jayasurya – CUSTOMER

Admin – ADMIN

Both are authenticated, but they have different permissions.

We can implement:

middlewares/auth.middleware.ts

Checks whether the request comes from an authenticated user.

middlewares/role.middleware.ts

Checks whether the authenticated user has the required role.

Example:

Customer requests /api/admin/events
                ↓
Authentication Middleware
                ↓
User identity verified
                ↓
Role Middleware
                ↓
Role = CUSTOMER
                ↓
403 Forbidden
This ensures customers cannot perform admin operations simply by entering an admin URL.

C. Validation – Is the incoming data correct?
Validation checks whether incoming data meets our requirements.

For example, when registering:

Name cannot be empty.

Email must have a valid format.

Password must meet the minimum length.

Email must not already be registered.

We can use a library called Zod.

Create validation files inside:

backend/src/validations/

Examples:

auth.validation.ts

event.validation.ts

booking.validation.ts

Example:

A user tries booking 0 tickets.

Our validation should reject the request because ticket quantity must be a positive integer.

Remember:

Validation checks whether the input is acceptable.

Business logic checks whether the requested operation is allowed.

For example:

Quantity = -2 → validation error.

Quantity = 10, but only 3 tickets remain → business rule error.

These are different problems.

D. Error handling – What happens when something goes wrong?
We shouldn't write different error-handling logic everywhere.

Instead, create:

middlewares/error.middleware.ts

This will be our centralized error handler.

For example:

Error

HTTP status

Invalid input

400

Not authenticated

401

Not authorized

403

Event not found

404

Duplicate email

409

Unexpected server error

500

Example response:

{
  "success": false,
  "message": "Event not found"
}

The controller/service can pass errors to the centralized error middleware.

This keeps our application responses consistent.

6. Let's understand one complete real-world example
Now let's connect everything.

Scenario: A user opens the Events page.

Imagine the user opens:

http://localhost:5173/events

What happens internally?

Step 1 – React displays the Events page
React loads:

pages/Events.tsx

The page needs event information from the backend.

So it calls:

services/eventService.ts

Step 2 – Frontend sends an API request
The frontend service sends:

GET http://localhost:5000/api/events
No login is required because browsing published events is a public operation.

Step 3 – Express receives the request
The backend has a route:

routes/event.routes.ts

It recognizes:

GET /api/events
And forwards the request to:

event.controller.ts

Step 4 – Controller calls the service
The controller calls:

event.service.ts

The controller doesn't need to know how PostgreSQL stores events.

It only needs the result from the service.

Step 5 – Service applies business rules
The event service decides that the public listing should contain only published events.

It calls:

event.repository.ts

Step 6 – Repository queries PostgreSQL
The repository uses Prisma to retrieve published events.

Conceptually:

prisma.event.findMany({
  where: {
    status: "PUBLISHED"
  },
  orderBy: {
    eventDate: "asc"
  }
});

PostgreSQL returns matching records.

Step 7 – Backend sends the response
The repository returns data to the service.

The service returns the result to the controller.

The controller sends JSON to React.

Step 8 – React displays event cards
React receives the JSON response and renders the events using:

components/EventCard.tsx

Complete request lifecycle

React – Events.tsx

User opens events page.

Frontend – eventService.ts

Sends GET request.

Backend – event.routes.ts

Identifies API endpoint.

Backend – event.controller.ts

Handles request.

Backend – event.service.ts

Applies business rules.

Backend – event.repository.ts

Executes Prisma query.

PostgreSQL

Returns event records.

React – EventCard.tsx

Displays the events to the customer.

That's how a simple page request travels through a real application.

7. What about app.ts and server.ts?
You might have noticed two files in the backend structure.

They have different responsibilities.

app.ts

Creates the Express application.

Registers middleware.

Registers API routes.

Registers the centralized error handler.

server.ts

Starts the backend server.

Connects to the database if necessary.

Starts listening on the configured port.

Think of it this way:

app.ts prepares the application.

server.ts starts the application.

Keeping them separate makes testing and maintenance easier.

8. Final architecture – What goes where?
Let's make one reference table that you can keep while developing.

Responsibility

File/folder

React pages

frontend/src/pages/

Reusable UI

frontend/src/components/

Frontend API calls

frontend/src/services/

Backend endpoints

backend/src/routes/

Request/response handling

backend/src/controllers/

Business logic

backend/src/services/

Database queries

backend/src/repositories/

Database models

backend/prisma/schema.prisma

Authentication

backend/src/services/auth.service.ts

Token verification

backend/src/middlewares/auth.middleware.ts

Role verification

backend/src/middlewares/role.middleware.ts

Input validation

backend/src/validations/

Centralized errors

backend/src/middlewares/error.middleware.ts

Environment configuration

backend/src/config/

9. One important recommendation before coding
Don't create every file and start writing code immediately.

Build the application module by module.

I recommend this implementation order:

Our development roadmap
Project setup

Create React frontend, Express backend, TypeScript configuration and PostgreSQL connection.

Start here
Database design

Design User, Event and Booking models using Prisma. Set up migrations.

Authentication

Registration, login, password hashing, JWT/cookie handling and role-based authorization.

Event module

Public event listing, event details, search and admin CRUD.

Booking module

Ticket selection, booking creation, availability checks and transaction handling.

Frontend integration

Connect React pages with backend APIs and implement protected routes.

Testing and deployment

Test APIs, authorization, booking concurrency and deploy the application.

10. Check your architectural understanding
Before we begin implementation, try these four questions.

Architecture mini-test

0/4 answered
1. Where should Prisma database queries normally be written in our proposed architecture?


React components

Controllers

Repositories

Routes
2. A user requests all available events. Which layer decides to show only published events?


Controller

Service

React component

Route
3. Where should we verify whether a logged-in user is an ADMIN?


Authentication middleware only

Role middleware

Event repository

Frontend navbar
4. What is the main responsibility of a controller?


Create database tables

Design the UI

Handle requests, call services and return responses

Store passwords
My suggestion: Don't rush into coding yet. First make sure you understand the request lifecycle and the separation between controllers, services and repositories. Once that's clear, we can build the project together, starting with the folder structure, dependencies, TypeScript configuration and PostgreSQL + Prisma setup.

The goal is not just to finish the assessment. It's to be able to explain every architectural decision confidently in an interview. 💪

okay bro  now i got some idea about project structure.


now i'm confused about database part. In our event ticket booking system what all tables we actually need to create in PostgreSQL?


I think we need users, events and bookings tables but not sure what columns should be there and how to connect them.


Can you explain these things in simple way?

What columns should users table have?
What details should we store in events table?
How bookings table should work?
How to connect users and bookings and events using foreign keys?
If a user books 2 or 3 tickets for one event how should we store it?
When booking is cancelled how can we update available seats?
Should we store ticket price in booking also? because event price may change later.
Also we are using Prisma ORM so explain how these tables will look in Prisma schema.


Please don't create the whole database or project now. First explain the design with examples because i'm new to this database relationship concept.

Bruhhh! 🔥 This is one of the most important decisions in our project.

You're thinking in the right direction. For the first version, Users, Events and Bookings are the three main tables we need.

But we shouldn't just create columns randomly. We need to understand:

What information belongs in each table?

How are the tables connected?

How do we avoid duplicate data?

How do we maintain correct ticket availability?

What happens when an event price changes?

Let's design this like a real backend developer would.

1. First understand the database relationships
Our application has three main entities:

USERS
People who register and book tickets

One user can make many bookings

BOOKINGS
Records of ticket reservations

One event can have many bookings

EVENTS
Concerts, sports, conferences, etc.

Let's understand the relationship properly.

Relationship 1: Users and Bookings
One user can make multiple bookings.

Example:

Jayasurya makes:

Booking BK101 – Music Concert

Booking BK102 – Tech Conference

Booking BK103 – Cricket Event

But each booking belongs to one user.

This is called a One-to-Many (1:N) relationship.

Relationship 2: Events and Bookings
One event can receive multiple bookings.

Example:

Music Concert receives:

Booking BK101 – Jayasurya

Booking BK104 – Arun

Booking BK105 – Priya

But each booking belongs to one event.

This is also a One-to-Many (1:N) relationship.

Therefore, our database structure is:

One User → Many Bookings.

One Event → Many Bookings.

One Booking → One User.

One Booking → One Event.

This is the foundation of our database design.

2. Users table – What columns do we need?
The Users table stores information about people registered in our application.

Imagine someone registers with our website.

We need to store their identity, login information and role.

Recommended structure:

Column

Data type

Purpose

id

UUID

Unique user ID

name

VARCHAR

User's full name

email

VARCHAR

Login email

password

VARCHAR

Hashed password

role

ENUM

CUSTOMER or ADMIN

created_at

TIMESTAMP

Registration date

updated_at

TIMESTAMP

Last update

Let's understand some important columns.

1. id

Every user needs a unique identifier.

Example:

550e8400-e29b-41d4-a716-446655440000

We can use UUID instead of automatically incrementing integers.

2. email

Email should be unique.

Why?

Because two users should not register using the same email address.

We enforce this using a UNIQUE constraint.

3. password

Never store the actual password.

If the user enters:

jayasurya123

We hash it using bcrypt and store the resulting hash.

4. role

We need to distinguish normal users and administrators.

For example:

User

Role

Jayasurya

CUSTOMER

Admin

ADMIN

This role will be useful when implementing role-based authorization.

Design decision For our MVP, one Users table with a role column is enough. We don't need separate Admin and Customer tables.

3. Events table – What details should we store?
The Events table stores all events created by administrators.

Imagine the admin creates a music concert.

We need to save the event details.

Recommended structure:

Column

Data type

Purpose

id

UUID

Unique event ID

title

VARCHAR

Event name

description

TEXT

Event description

category

VARCHAR / ENUM

Music, Sports, Tech, etc.

venue

VARCHAR

Event location

event_date

TIMESTAMP

Event date and time

ticket_price

DECIMAL

Price per ticket

total_tickets

INTEGER

Total ticket capacity

available_tickets

INTEGER

Tickets currently available

image_url

TEXT

Event banner URL

status

ENUM

DRAFT, PUBLISHED, CANCELLED

created_at

TIMESTAMP

Creation date

updated_at

TIMESTAMP

Last update

Example event:

Tendencias en producción eventos 2025-2026: tecnologías clave
Music Concert 2027

Event ID

EVT101

Venue

Chennai

Ticket price

₹999

Total tickets

500

Available tickets

150

PUBLISHED
Important: total_tickets vs available_tickets
These two columns are different.

Suppose the admin creates an event with 500 tickets.

Initially:

total_tickets = 500
available_tickets = 500
A customer books 2 tickets:

total_tickets = 500
available_tickets = 498
Another customer books 3:

total_tickets = 500
available_tickets = 495
The total capacity stays the same. Available capacity changes.

For our initial implementation, maintaining available_tickets is convenient. We must update it transactionally whenever a booking is confirmed or cancelled, and never allow it to become negative.

4. Bookings table – The most important table
This table records every ticket booking made by a customer.

Suppose Jayasurya books 2 tickets for the Music Concert.

What information should we store?

Column

Data type

Purpose

id

UUID

Unique booking ID

user_id

UUID

Identifies who booked

event_id

UUID

Identifies which event

quantity

INTEGER

Number of tickets

ticket_price

DECIMAL

Price per ticket at booking time

total_amount

DECIMAL

Total booking amount

status

ENUM

CONFIRMED, CANCELLED

booked_at

TIMESTAMP

Booking date

cancelled_at

TIMESTAMP

Cancellation date, if applicable

Example booking:

Booking confirmation

CONFIRMED
BK101
Customer
Jayasurya

Event
Music Concert

Ticket quantity
2

Price per ticket
₹999

Total amount

₹1,998
5. If a user books 2 or 3 tickets, how should we store it?
This is a very good question.

There are two possible approaches.

Approach A – Store ticket quantity in the booking

Suppose Jayasurya books 3 tickets for the same concert.

We create one booking record:

id

user_id

event_id

quantity

BK101

U101

E101

3

One booking represents three tickets.

Approach B – Create separate booking records for every ticket

id

user_id

event_id

BK101

U101

E101

BK102

U101

E101

BK103

U101

E101

Here, three records represent three tickets.

My recommendation
Use Approach A for our initial project.

Why?

Less complicated database design.

One booking ID for multiple tickets.

Easier booking history.

Easier cancellation.

Easier ticket inventory management.

So our booking table will have a quantity column.

One booking = One customer + One event + Multiple tickets.

There is one exception: If we later implement individual seat selection, where customers choose seats A1, A2 and A3, we should introduce a separate BookingTicket or Ticket table to store each seat individually.

For now, we don't need that complexity.

6. How do foreign keys connect these tables?
Now let's understand foreign keys with an actual example.

A foreign key is a column that references the primary key of another table.

Imagine we have these records.

Users table

id

name

U101

Jayasurya

U102

Arun

Events table

id

title

E101

Music Concert

E102

Tech Conference

Bookings table

id

user_id

event_id

quantity

BK101

U101

E101

2

BK102

U101

E102

1

BK103

U102

E101

3

Look carefully at the bookings table.

For BK101:

user_id = U101 means Jayasurya made the booking.

event_id = E101 means he booked the Music Concert.

quantity = 2 means he booked two tickets.

The connections look like this:

USERS
UUID
id
PK
string
name
string
email
BOOKINGS
UUID
id
PK
UUID
user_id
FK
UUID
event_id
FK
int
quantity
decimal
ticket_price
decimal
total_amount
string
status
EVENTS
UUID
id
PK
string
title
decimal
ticket_price
makes
receives
Let's understand the database constraints.

In the Bookings table:

user_id → References Users.id

event_id → References Events.id
This means:

You cannot create a booking for a non-existent user.

You cannot create a booking for a non-existent event.

PostgreSQL enforces these relationships using foreign key constraints.

Remember: The actual foreign key columns are user_id and event_id in the Bookings table. We don't need to store booking IDs inside the Users or Events tables.

Prisma will represent the relationships in its schema, and it will create the corresponding foreign key constraints in PostgreSQL.

7. What happens when a booking is cancelled?
This is another important business rule.

Let's take a practical example.

Initially:

Event total tickets     = 500
Available tickets       = 500
Jayasurya books 3 tickets.

Available tickets = 500 - 3
                   = 497
Now Arun books 2 tickets.

Available tickets = 497 - 2
                   = 495
Now Jayasurya cancels his booking.

What should happen?

Available tickets = 495 + 3
                   = 498
Ticket availability example

Initial availability

500

After 3 + 2 tickets booked

495

After Jayasurya cancels 3

498

The cancellation operation should perform two updates:

1. Update the booking status

status = CANCELLED
cancelled_at = current timestamp
2. Restore available tickets

available_tickets = available_tickets + quantity
But there is one very important problem.

What if the user clicks Cancel twice?

If we blindly add 3 tickets every time, availability becomes incorrect.

For example:

First cancellation: 495 + 3 = 498.

Second cancellation: 498 + 3 = 501.

That's wrong!

Therefore, we should restore tickets only if the booking was previously confirmed and the cancellation is permitted.

How do we prevent this problem?
Use a PostgreSQL database transaction through Prisma.

Conceptually:

BEGIN TRANSACTION

1. Check booking status.
2. Confirm it is eligible for cancellation.
3. Change booking status to CANCELLED.
4. Restore the ticket quantity.

COMMIT TRANSACTION
If any operation fails:

ROLLBACK TRANSACTION
This means either both changes succeed, or neither change is saved.

Also, booking creation must be transactional. We must prevent two customers from purchasing the same remaining tickets simultaneously. A safe implementation uses a conditional inventory update or row locking inside a transaction.

Important business rule: Only confirmed bookings that are eligible for cancellation should restore tickets. If we later introduce payment processing, pending or failed bookings need their own inventory-handling rules.

8. Should we store ticket price in the Bookings table?
Absolutely YES
This is a very important database design concept called a price snapshot.

Let's understand why.

Imagine:

On December 12, Jayasurya books two tickets.

At that time:

Event ticket price = ₹999

Booking quantity = 2

Total amount = ₹1,998
Next week, the admin increases the event ticket price.

New event ticket price = ₹1,499
What happens to Jayasurya's old booking?

His booking should still show ₹999 per ticket and ₹1,998 total.

It should not suddenly become ₹2,998.

That's why we store the price inside the booking record.

Example:

Events table

id

title

ticket_price

E101

Music Concert

₹1,499

Bookings table

id

event_id

quantity

ticket_price

total_amount

BK101

E101

2

₹999

₹1,998

Notice the difference:

Events table stores the current ticket price.

Bookings table stores the historical price at the time of booking.

This preserves booking history.

We should also use PostgreSQL DECIMAL, not floating-point types, for monetary values.

In Prisma, we'll use:

ticketPrice Decimal @db.Decimal(10, 2)
For total amount:

totalAmount Decimal @db.Decimal(10, 2)
The backend should calculate the total using the price retrieved from the database, not trust a total amount sent by the frontend.

9. How will these tables look in Prisma schema?
Now let's connect everything with Prisma.

Our file:

backend/prisma/schema.prisma

Here is an illustrative version of the three models.


generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  CUSTOMER
  ADMIN
}

enum EventStatus {
  DRAFT
  PUBLISHED
  CANCELLED
}

enum BookingStatus {
  CONFIRMED
  CANCELLED
}

model User {
  id        String   @id @default(uuid()) @db.Uuid
  name      String
  email     String   @unique
  password  String
  role      UserRole @default(CUSTOMER)

  bookings  Booking[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Event {
  id               String      @id @default(uuid()) @db.Uuid
  title            String
  description      String
  category         String
  venue             String
  eventDate         DateTime

  ticketPrice       Decimal     @db.Decimal(10, 2)
  totalTickets      Int
  availableTickets  Int

  imageUrl          String?
  status            EventStatus @default(DRAFT)

  bookings          Booking[]

  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt
}

model Booking {
  id          String        @id @default(uuid()) @db.Uuid

  userId      String        @db.Uuid
  eventId     String        @db.Uuid

  quantity    Int

  ticketPrice Decimal       @db.Decimal(10, 2)
  totalAmount Decimal       @db.Decimal(10, 2)

  status      BookingStatus @default(CONFIRMED)

  bookedAt    DateTime      @default(now())
  cancelledAt DateTime?

  user        User          @relation(fields: [userId], references: [id], onDelete: Restrict)
  event       Event         @relation(fields: [eventId], references: [id], onDelete: Restrict)

  @@index([userId])
  @@index([eventId])
}
This is our starting schema, not something we need to implement immediately.

Let's understand some Prisma syntax.

Prisma syntax

Meaning

@id

Primary key

@default(uuid())

Automatically generate UUID

@unique

Value must be unique

@default(CUSTOMER)

Default role

@relation()

Defines table relationship

@updatedAt

Automatically update modification timestamp

Decimal

Exact decimal monetary value

String?

Optional field

Booking[]

One-to-many relationship

The most important part: Understanding the relationship fields
Look at the User model:

bookings Booking[]
It means one user can have multiple bookings.

Look at the Event model:

bookings Booking[]
It means one event can have multiple bookings.

Now look at Booking:

userId String @db.Uuid
eventId String @db.Uuid
These are the actual foreign key columns.

And:

user User @relation(
  fields: [userId],
  references: [id]
)
This connects Booking.userId to User.id.

Similarly, eventId connects to Event.id.

One thing to remember: Booking[] is Prisma's relationship representation. It isn't an additional column stored in PostgreSQL.

10. Do we need any other tables?
For our initial MVP, these three tables are sufficient.

However, depending on the features we implement, we might introduce additional tables later.

Table

Purpose

Needed now?

Users

Customer and admin accounts

Yes

Events

Event information

Yes

Bookings

Ticket reservations

Yes

Payments

Payment transactions

Optional

Categories

Separate event category management

Optional

BookingTickets

Individual tickets or seat numbers

Optional

Reviews

Customer event reviews

Optional

Notifications

Booking notifications

Optional

Don't introduce unnecessary tables just because real-world applications have them.

Start with the simplest design that correctly supports our requirements.

11. Final database design – Let's revise
Our MVP database
Users

Primary table
id (PK)

name

email (UNIQUE)

password

role

createdAt

updatedAt

Events

Primary table
id (PK)

title

description

category

venue

eventDate

ticketPrice

totalTickets

availableTickets

status

Bookings

Relationship table
id (PK)

userId (FK)

eventId (FK)

quantity

ticketPrice (price snapshot)

totalAmount

status

bookedAt

cancelledAt

Six things I want you to remember
Users → Bookings: One user can make many bookings.

Events → Bookings: One event can receive many bookings.

Foreign keys: userId and eventId connect the three tables.

Quantity: One booking record can represent multiple tickets.

Cancellation: Restore inventory only when an eligible confirmed booking is cancelled, using a database transaction.

Price snapshot: Store the ticket price and total amount inside the booking so historical bookings don't change when event prices change.

Before we start implementing, test your understanding!
Database design quiz

0/5 answered
1. Jayasurya books 3 tickets for one concert. How many booking records should we create in our MVP?


3 records

1 record with quantity = 3

2 records
2. Which column connects a booking to a user?


eventId

userId

ticketPrice
3. The admin changes an event price from ₹999 to ₹1,499. What should happen to old bookings?


Old booking price also changes

Old booking price remains ₹999

Old booking is deleted
4. A confirmed booking for 2 tickets is cancelled. What should happen?


Available tickets increase by 2

Available tickets decrease by 2

Nothing changes
5. Where do we define the relationships between User, Event and Booking in Prisma?


package.json

schema.prisma

server.ts
Our next development milestone: Once you're comfortable with these relationships, we'll set up PostgreSQL, configure Prisma, create the three models, run our first migration, and inspect the actual tables in the database.

One step at a time, bro. The goal is to understand why we're creating each table, not just copy a Prisma schema and hope it works. 💪

okay bro now database tables and relationships konjam understand aachu.


Next backend la enna enna API create pannanum nu purila. Assessment la some endpoints already given but how to organise them properly?


Our project is using Node.js, Express, TypeScript and Prisma with PostgreSQL.


Can you explain:

What APIs we need for register and login?
How to get all upcoming events?
How to search events by name, venue, category, date and price?
How admin can create, update and delete events?
How normal user can book tickets and see their bookings?
How cancellation should work?
How admin can add more seats to an event?
Also explain which APIs are public, which need login and which need admin access.


For example if user clicks Book Now in frontend, what exactly happens from API request to database update?


Assessment la given endpoints follow pannanum, so please consider those requirements. Don't generate full backend code now. First help me understand the API flow with simple examples.

Bruhhhh 🔥 Now we're reaching the actual backend implementation planning!

I checked the assessment requirements we discussed earlier. The important thing is that we should follow the exact API endpoints provided by the assessment instead of inventing our own endpoint names.

Your assessment already defines the core API contract. Our job is to organize those endpoints into routes, controllers, services, repositories and Prisma database operations.

We'll use:

Node.js + Express + TypeScript

PostgreSQL + Prisma

JWT authentication

Role-based authorization

REST APIs

Let's go step by step.

1. First, understand all the APIs we need
Our assessment requires these endpoints:

API overview
Authentication

POST
/api/auth/register

Public
Register a new user

POST
/api/auth/login

Public
Login and receive token

Events

GET
/api/events

Public
Get all upcoming events

GET
/api/events/search

Public
Search and filter events

POST
/api/events

Admin
Create event

PUT
/api/events/:id

Admin
Update event

DELETE
/api/events/:id

Admin
Delete event

Bookings and seat management

POST
/api/events/:id/book

User
Book event tickets

GET
/api/bookings/me

User
View my bookings

POST
/api/bookings/:id/cancel

User
Cancel own booking

POST
/api/events/:id/add-seats

Admin
Add seats to an event

These are the endpoints we should preserve.

A small clarification: :id is a dynamic URL parameter. For example:

/api/events/EVT101/book

Here, EVT101 is the event ID or identifier.

2. Authentication APIs – Register and Login
We need two public APIs.

A. Register API
POST
/api/auth/register

Public
Purpose: Create a new user account.

Example request:

{
  "name": "Jayasurya",
  "email": "jaya@example.com",
  "password": "securePassword123"
}

What happens internally?

React sends registration details.

Express receives the request.

Validation checks name, email and password.

Auth service checks whether the email already exists.

Password is hashed using bcrypt.

User repository saves the new user through Prisma.

Backend returns a successful response.

Example response:

{
  "success": true,
  "message": "Registration successful"
}

Important rules:

Email must be unique.

Password must never be stored as plain text.

Public registration should assign CUSTOMER automatically.

A customer must not be able to register themselves as ADMIN by sending "role": "ADMIN".

B. Login API
POST
/api/auth/login

Public
Purpose: Verify credentials and authenticate the user.

Request:

{
  "email": "jaya@example.com",
  "password": "securePassword123"
}

Backend process:

Find the user by email.

Compare submitted password with stored password hash.

If incorrect, return an authentication error.

If correct, generate a JWT.

Return the token and safe user information.

Example response:

{
  "success": true,
  "token": "your_jwt_token",
  "user": {
    "id": "user-101",
    "name": "Jayasurya",
    "role": "CUSTOMER"
  }
}

For the assessment, the token can be sent with protected requests using:

Authorization: Bearer your_jwt_token
The backend middleware verifies the token and identifies the user.

3. Get all upcoming events API
GET
/api/events

Public
Purpose: Display upcoming events to customers.

When someone opens the Events page, React calls this endpoint.

Example:

GET /api/events
No authentication token is required.

The backend should retrieve events that:

Have not started yet.

Are available for public display.

Are published, if the assessment supports event publishing status.

Example response:

{
  "success": true,
  "events": [
    {
      "id": "E101",
      "code": "MUSIC101",
      "name": "Music Concert",
      "venue": "Chennai",
      "category": "Music",
      "dateTime": "2027-01-15T18:00:00Z",
      "price": 999,
      "availableSeats": 150
    },
    {
      "id": "E102",
      "code": "TECH101",
      "name": "Tech Conference",
      "venue": "Coimbatore",
      "category": "Technology",
      "dateTime": "2027-01-20T09:00:00Z",
      "price": 499,
      "availableSeats": 100
    }
  ]
}

React takes this data and displays event cards.

Important: The assessment specifies unique event codes. Make sure the backend and database enforce uniqueness rather than relying on frontend validation.

4. Search events API
GET
/api/events/search

Public
This endpoint allows customers to search events using multiple filters.

Our assessment expects searching by:

Event name

Venue

Category

Date range

Price range

We should use query parameters for this.

Query parameters are values passed through the URL after ?.

Example 1 – Search by event name
GET /api/events/search?name=Music
Example 2 – Search by venue
GET /api/events/search?venue=Chennai
Example 3 – Search by category
GET /api/events/search?category=Technology
Example 4 – Search by date range
GET /api/events/search?startDate=2027-01-01&endDate=2027-01-31
Example 5 – Search by price range
GET /api/events/search?minPrice=500&maxPrice=1500
Example 6 – Combine multiple filters
GET /api/events/search?name=Music&venue=Chennai&minPrice=500&maxPrice=1500
The backend should combine the supplied filters.

For example:

Name contains Music.

Venue matches Chennai.

Price is between ₹500 and ₹1,500.

Only events satisfying all supplied filters should be returned.

How does Prisma help?

Your event repository can build a database query using the supplied filters.

Conceptually:

prisma.event.findMany({
  where: {
    name: {
      contains: "Music",
      mode: "insensitive"
    },
    venue: {
      contains: "Chennai",
      mode: "insensitive"
    },
    price: {
      gte: 500,
      lte: 1500
    }
  }
});

This is just an example of the query structure. In our actual implementation, we'll build the where conditions dynamically so that missing filters are ignored.

For date ranges, use gte and lte against the event date.

One important point: Search should not require login because customers should be able to discover events before registering.

5. Admin APIs – Create, Update and Delete events
These are administrator-only endpoints.

The backend must verify both the JWT and the ADMIN role.

A. Create event
POST
/api/events

Admin
Purpose: Admin creates a new event.

Example request:

{
  "code": "MUSIC101",
  "name": "Music Concert",
  "venue": "Chennai",
  "category": "Music",
  "dateTime": "2027-01-15T18:00:00Z",
  "price": 999,
  "availableSeats": 500
}

What happens?

Verify admin token.

Validate event details.

Check whether event code already exists.

Create event in PostgreSQL through Prisma.

Return the created event.

Important:

For the assessment's event model, make sure you include the required event code, name, venue, category, date/time, price and available seats.

Our earlier database design can be adjusted to match these exact field names.

B. Update event
PUT
/api/events/:id

Admin
Purpose: Update an existing event.

Example:

PUT /api/events/E101
Request:

{
  "name": "Updated Music Concert",
  "venue": "Coimbatore",
  "price": 1199
}

The backend:

Verifies admin access.

Checks whether the event exists.

Validates updated fields.

Updates the event using Prisma.

Returns the updated event.

Important: Updating the current event price must not change the historical ticket prices already stored in bookings.

Also, changes to event capacity must not accidentally overwrite already-booked tickets.

C. Delete event
DELETE
/api/events/:id

Admin
Purpose: Admin removes an event.

Example:

DELETE /api/events/E101
The backend:

Verifies admin access.

Checks whether the event exists.

Checks whether bookings already exist.

Applies the assessment's deletion rules.

Deletes or rejects the operation.

One recommendation: Don't blindly delete an event that has booking history. If there are existing bookings, preserve their records and reject deletion or use a cancellation workflow, depending on the assessment's specified expectations.

6. Booking API – Book tickets
Now comes the most important API in the entire project.

POST
/api/events/:id/book

Authenticated user
The assessment specifically expects this request format:

POST /api/events/E101/book
Request body:

{
  "tickets": 2
}

Notice something important:

The assessment uses tickets, not quantity.

We should preserve the required API contract.

What happens when the user clicks Book Now?
Let's take a real example.

Music Concert

UOW UniBar | RTN by Music NSW
Ticket price
₹999

Available seats
100

Customer selects 2 tickets

Ticket quantity
2

Total amount
₹1,998
Here's the complete backend workflow.

Step 1 – Frontend sends the request
React sends:

POST /api/events/E101/book
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
Body:

{
  "tickets": 2
}

Step 2 – Authentication middleware
The backend verifies the JWT.

It identifies the customer.

For example:

userId = U101
role = CUSTOMER
The backend should get the user identity from the verified token, not trust a user ID supplied in the request body.

Step 3 – Validation
Check:

Tickets must be provided.

Tickets must be an integer.

Tickets must be greater than or equal to 1.

For example:

Request

Result

{"tickets": 2}

Valid

{"tickets": 0}

Invalid

{"tickets": -2}

Invalid

{"tickets": 2.5}

Invalid

{}

Invalid

Step 4 – Business logic
The booking service checks:

Does the event exist?

Is the event date still in the future?

Are enough seats available?

Is the requested quantity valid?

Suppose only one seat remains, but the user requests two.

The booking must be rejected.

The database seat count must remain unchanged.

Step 5 – Database transaction
This is where Prisma and PostgreSQL work together.

Suppose:

Available seats = 100
Requested tickets = 2
Price per ticket = ₹999
We need to do two operations safely:

Operation 1: Reduce available seats

100 - 2 = 98
Operation 2: Create booking record

User ID       = U101
Event ID      = E101
Tickets       = 2
Ticket price  = ₹999
Total amount  = ₹1,998
Status        = CONFIRMED
Both operations should happen within one transaction.

If creating the booking fails, the seat reduction must also roll back.

To handle two customers booking simultaneously, the inventory update should be atomic and conditional on enough seats remaining. A simple read-then-update without concurrency protection is not sufficient.

Step 6 – Send booking confirmation
Example response:

{
  "success": true,
  "message": "Booking successful",
  "booking": {
    "id": "BK101",
    "eventId": "E101",
    "tickets": 2,
    "totalAmount": 1998,
    "status": "CONFIRMED"
  }
}

React receives the response and displays a booking confirmation page.

Booking successful!

BK101
Music Concert · 2 tickets

Total paid / booking value
₹1,998

CONFIRMED
Illustrative booking confirmation. Our MVP doesn't require a real payment gateway.
7. My Bookings API
GET
/api/bookings/me

Authenticated user
Purpose: Show the currently logged-in user's bookings.

Example:

GET /api/bookings/me
Authorization: Bearer <JWT_TOKEN>
The backend obtains the user ID from the authenticated token.

It then retrieves bookings belonging to that user.

Conceptually:

prisma.booking.findMany({
  where: {
    userId: authenticatedUserId
  }
});

Example response:

{
  "success": true,
  "bookings": [
    {
      "id": "BK101",
      "eventName": "Music Concert",
      "tickets": 2,
      "ticketPrice": 999,
      "totalAmount": 1998,
      "status": "CONFIRMED"
    },
    {
      "id": "BK102",
      "eventName": "Tech Conference",
      "tickets": 1,
      "ticketPrice": 499,
      "totalAmount": 499,
      "status": "CANCELLED"
    }
  ]
}

Important security rule:

We must not accept a customer ID from the frontend to decide whose bookings to display.

The logged-in user's identity must come from the verified JWT.

8. Cancellation API
POST
/api/bookings/:id/cancel

Authenticated user
Purpose: Cancel an existing booking.

Example:

POST /api/bookings/BK101/cancel
Authorization: Bearer <JWT_TOKEN>
No request body is required.

The assessment specifies three important restrictions:

Only the person who made the booking can cancel it.

Cancellation is allowed only before the event starts.

A cancelled booking cannot be cancelled again.

Let's understand with an example.

Initially:

Booking ID = BK101
User ID = U101
Tickets = 2
Status = CONFIRMED

Available seats = 98
Jayasurya clicks Cancel Booking.

The backend checks:

Check

Result

Booking exists?

Yes

Does booking belong to Jayasurya?

Yes

Is event yet to start?

Yes

Already cancelled?

No

Everything is valid.

Now use a transaction:

1. Change booking status to CANCELLED.
2. Restore 2 available seats.
3. Commit transaction.
Final result:

Booking status = CANCELLED

Available seats = 100
If the same user tries cancelling again:

{
  "success": false,
  "message": "Booking is already cancelled"
}

If another user tries cancelling Jayasurya's booking:

Return 403 Forbidden.

If the event has already started:

Reject cancellation according to the assessment rule.

One more important implementation detail: the ownership check, event-start check, booking-status check and seat restoration must be protected against concurrent cancellation requests. We should use a transaction and conditional state update so that tickets are restored only once.

9. Admin API – Add more seats to an event
This is a special endpoint included in your assessment. Don't forget it!

POST
/api/events/:id/add-seats

Admin
Purpose: Allow administrators to increase the seating capacity of an existing event.

Example:

POST /api/events/E101/add-seats
Authorization: Bearer <ADMIN_JWT_TOKEN>
Request body:

{
  "seats": 50
}

Imagine this event currently has:

Total seats = 500
Available seats = 100
Booked seats = 400
Admin adds 50 more seats.

What should happen?

New total seats = 500 + 50
                = 550

New available seats = 100 + 50
                    = 150

Booked seats = 400
Before adding seats

Total capacity
500

Available
100

Already booked
400

After adding 50 seats

Total capacity
550
Available
150
Already booked
400

Notice that we don't simply replace the available seat count with 50.

We add 50 to the existing availability.

Backend validation:

Admin authentication required.

Event must exist.

Seats must be an integer.

Seats must be greater than zero.

Then Prisma updates the event's capacity and availability.

This operation should also be atomic to avoid incorrect counts if another booking happens at the same time.

Example success response:

{
  "success": true,
  "message": "Seats added successfully",
  "event": {
    "id": "E101",
    "totalSeats": 550,
    "availableSeats": 150
  }
}

The exact response property names can be standardized during implementation, but the request must preserve the assessment's {"seats": 50} format.

10. How should we organize these APIs in backend folders?
Now connect the API endpoints to our previously discussed architecture.

I recommend the following structure:

backend/src/
│
├── routes/
│   ├── auth.routes.ts
│   ├── event.routes.ts
│   └── booking.routes.ts
│
├── controllers/
│   ├── auth.controller.ts
│   ├── event.controller.ts
│   └── booking.controller.ts
│
├── services/
│   ├── auth.service.ts
│   ├── event.service.ts
│   └── booking.service.ts
│
├── repositories/
│   ├── user.repository.ts
│   ├── event.repository.ts
│   └── booking.repository.ts
│
├── middlewares/
│   ├── auth.middleware.ts
│   ├── role.middleware.ts
│   ├── validate.middleware.ts
│   └── error.middleware.ts
│
├── validations/
│   ├── auth.validation.ts
│   ├── event.validation.ts
│   └── booking.validation.ts
│
├── config/
│   └── database.ts
│
├── utils/
│
├── app.ts
└── server.ts
Notice something: We don't need separate admin.routes.ts because the assessment groups admin event operations under /api/events.

We can keep admin-only event operations in event.routes.ts and attach the admin authorization middleware to those routes.

How routes should be grouped
Route file

APIs

auth.routes.ts

Register, Login

event.routes.ts

List, Search, Create, Update, Delete, Book, Add Seats

booking.routes.ts

My Bookings, Cancel

Example route organization
This is just an illustration of how the routes connect to middleware and controllers:

// event.routes.ts

router.get("/", eventController.getAllEvents);

router.get("/search", eventController.searchEvents);

// Admin only
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  eventController.createEvent
);

// Authenticated customer
router.post(
  "/:id/book",
  authMiddleware,
  bookingController.bookTickets
);

// Admin only
router.post(
  "/:id/add-seats",
  authMiddleware,
  adminMiddleware,
  eventController.addSeats
);

Similarly, booking.routes.ts contains:

GET  /me
POST /:id/cancel
Both require authentication.

One small but important routing detail: register /search before any general /:id route if you later introduce a GET event-details endpoint. Otherwise, Express may interpret search as an event ID.

11. Complete API access control table
This is the table I recommend keeping in your project README.

Endpoint

Guest

Customer

Admin

POST /api/auth/register


—

—

POST /api/auth/login


—

—

GET /api/events




GET /api/events/search




POST /api/events

—

—


PUT /api/events/:id

—

—


DELETE /api/events/:id

—

—


POST /api/events/:id/book

—


—

GET /api/bookings/me

—


—

POST /api/bookings/:id/cancel

—


—

POST /api/events/:id/add-seats

—

—


Here, admin access is shown separately from customer access, following the assessment's role separation.

12. What HTTP status codes should our APIs return?
As a backend developer, you should know what response code to send.

Status

Meaning

Example

200

OK

Events retrieved

201

Created

User registered or event created

400

Bad Request

Invalid ticket quantity

401

Unauthorized

Missing or invalid JWT

403

Forbidden

Customer accesses admin API

404

Not Found

Event or booking doesn't exist

409

Conflict

Duplicate event code or insufficient seats

500

Internal Server Error

Unexpected backend failure

For example:

If a customer requests 10 tickets but only 3 are available, you can return 409 Conflict with a clear message.

{
  "success": false,
  "message": "Only 3 seats are available"
}

Most importantly, the database must remain unchanged after a rejected booking.

13. Final picture – How all APIs work together
Let's visualize our complete application flow.

React Frontend
User authenticated?
Register / Login
JWT Token
Browse Events
GET /api/events
GET /api/events/search
Express + Prisma
User Role
Book Tickets
POST /api/events/:id/book
Validate Availability
Database Transaction
Manage Events
Create / Update / Delete
Add Seats
My Bookings
GET /api/bookings/me
Cancel Booking
POST /api/bookings/:id/cancel
PostgreSQL
No
Yes
CUSTOMER
ADMIN
14. Important assessment requirements checklist
Before implementation, make sure we don't miss any of the specific requirements.

Assessment compliance checklist

0/15

Use PostgreSQL database, not in-memory storage.

Implement register and login with JWT authentication.

Ensure event codes are unique.

Validate all required event fields.

Allow searching by name, venue, category, date range and price range.

Ticket quantity must be a whole number greater than or equal to 1.

Reject bookings exceeding available seats without changing inventory.

Reject bookings for events that have already started.

Store user, event, ticket count, booking timestamp, status and price snapshot.

Only the booking owner can cancel.

Allow cancellation only before the event starts.

Restore seats when cancellation succeeds.

Reject repeated cancellation.

Only admins can create, update, delete events and add seats.

Use Red-Green-Refactor TDD and meaningful Git commits.
One more assessment-specific point: TDD means we should write a failing test first (Red), implement the minimum code to pass it (Green), and then improve the code without breaking the test (Refactor). Don't leave testing until the very end.

My recommended implementation order
Now that we understand the APIs, I suggest we implement them in this sequence:

Phase

What we build

1

Express + TypeScript project setup

2

PostgreSQL + Prisma connection

3

User and Event database models

4

Register and Login APIs

5

JWT and Admin middleware

6

Create, Update and Delete Event APIs

7

Get Events and Search APIs

8

Book Tickets API

9

My Bookings API

10

Cancellation API

11

Add Seats API

12

API testing and React integration

This order also ensures that authentication and authorization are ready before we implement protected endpoints.

One final distinction: The endpoint list above is the assessment's required API contract. We shouldn't change its paths or request fields. We can internally organize the implementation however we want, as long as the externally visible API behaves exactly as required.

The next step should be setting up the backend project and implementing the first API, Register, using TDD. We can take it file by file, explaining why each file exists before writing its code.

That's how we'll build this properly, bro. 💪

okay bro i understood the authentication flow little better now. Can we start implementing it step by step?


I don't want you to generate all authentication files together.


First tell me which files we need for authentication in our existing backend folder structure.


Then let's start with only the user registration part.


Can you help me create the necessary files one by one like:

auth routes
auth controller
auth service
password hashing logic
user database interaction using Prisma
Explain what each file does and give me the code separately. Also tell me exactly where to create each file.


Please follow our existing EVENTORA project structure and don't create duplicate files if something is already there. After each file, explain the important lines in simple terms. Naan code understand pannitu next file ku poren bro 😅

Of course brooo! 😅🔥 Let's build EVENTORA authentication step by step, like we're developing a real backend project.

Our rule: one file → understand the code → test/verify → move to the next file. I won't dump all the authentication code at once.

1. Files needed for user registration
For the registration feature, we'll need these files:

File

Responsibility

src/routes/auth.routes.ts

Defines the registration API endpoint

src/controllers/auth.controller.ts

Receives the HTTP request and sends the response

src/services/auth.service.ts

Contains the registration business logic

src/utils/password.ts

Hashes the password using bcrypt

src/repositories/user.repository.ts

Handles user database operations using Prisma

The request flow will look like this:

Client

POST /api/auth/register

auth.routes.ts

Routes the request

auth.controller.ts

Handles request and response

auth.service.ts

Registration business logic

password.ts

bcrypt hashing

user.repository.ts

Prisma database operations

PostgreSQL Database

User record created

2. Files that already exist in EVENTORA
From our previous setup, we already have:

prisma/schema.prisma — Prisma database models.

src/config/database.ts — exports the configured Prisma client.

Prisma Client has already been generated.

Our existing User model uses:

id

fullName

email

passwordHash

role — defaults to USER

createdAt

updatedAt

We should reuse these rather than creating duplicate database files or changing the model unnecessarily.

Also, registration must always assign the normal USER role. A public user must not be able to register themselves as an ADMIN.

3. Let's inspect the existing backend before creating anything
Bro, I don't want to assume which folders you've already created. Let's inspect the actual EVENTORA structure first.

Open your backend folder in VS Code and run this in the terminal:

tree src /F

Also run:

Get-Content prisma\schema.prisma

Send me the outputs.

Why first? I want to make sure we reuse your existing files, follow your actual folder naming conventions, and don't accidentally create duplicate controllers, routes, or database utilities.

4. Our implementation order
auth.routes.ts

auth.controller.ts

auth.service.ts

password.ts

user.repository.ts

Connect the auth routes to the Express application.

Test registration using Postman.

We'll begin with only the first file after checking your structure. I'll explain the important lines in simple terms, including what each import, function and response does.

First, send me your tree src /F output, bro. Then we'll write our first EVENTORA authentication file. 😎

NEXT
Let's go brooo! 😎🔥

We'll start with File 1: auth.routes.ts.

But before creating it, I need to confirm your existing folder structure so we don't create duplicate files.

Please send the output of:

tree src /F

Then I'll give you only the first file:

Exact location

Complete code

Explanation of every important line

How the registration route works

One file at a time. We'll understand it before moving to the controller. 💪

bro registration part konjam understand aachu. Now let's do login.


When user enters email and password, backend should check whether the user exists and password is correct. Then JWT token should be generated right?


I want to implement this in our existing EVENTORA backend.


Can you help me with this step by step?

First explain the login flow.
Which existing files should we modify or create?
How to find user using Prisma?
How to compare password using bcrypt?
How to generate JWT token after successful login?
What response should we send to frontend?
What should happen if email or password is wrong?
Please check the existing project structure before suggesting files. Don't rewrite the registration code unnecessarily. Give code file by file and explain important lines in simple words.

Brooo! 🔥 Correct! Login flow-la email verify → password compare → JWT generate → frontend-ku token send. That's exactly what we're going to implement in EVENTORA.

One important thing: from our earlier work, EVENTORA already has a deployed /api/auth/login endpoint, and the frontend was receiving 401 Unauthorized. So let's inspect and reuse the existing implementation instead of creating duplicate login files.

1. Login flow – simple explanation
Imagine a registered user enters:

{
  "email": "user@gmail.com",
  "password": "mypassword123"
}

Backend performs these steps:

1. Frontend sends email and password

2. Controller receives the request

3. Prisma finds the user by email

4. bcrypt compares the password

5. Password correct? Generate JWT

6. Send token and user details to frontend

If the email doesn't exist or the password is incorrect, we return 401 Unauthorized.

2. Which files are involved?
Our expected login responsibilities are:

File

What it does

auth.routes.ts

Defines POST /login

auth.controller.ts

Receives email and password

auth.service.ts

Checks user and coordinates login

user.repository.ts

Finds user using Prisma

password.ts

Compares password using bcrypt

jwt.ts or existing JWT utility

Generates token

We'll reuse existing files wherever possible. We won't rewrite registration unnecessarily.

3. Understanding the important logic
Finding the user using Prisma

const user = await prisma.user.findUnique({
    where: {
        email: email
    }
});

Simple meaning: PostgreSQL-la email match aagura user record-ah Prisma find pannum.

Comparing password using bcrypt

const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
);

Remember: registration time-la we store the hashed password, not the original password.

bcrypt.compare() checks whether the entered password matches that stored hash.

Generating JWT

Conceptually:

const token = jwt.sign(
    {
        userId: user.id,
        role: user.role
    },
    process.env.JWT_SECRET!,
    {
        expiresIn: "1d"
    }
);

JWT contains the user's identity and role. The secret must come from environment configuration, not hardcoded source code.

4. What should the backend return?
Successful login:

{
  "message": "Login successful",
  "token": "your.jwt.token",
  "user": {
    "id": "user-id",
    "fullName": "Jayasurya",
    "email": "user@gmail.com",
    "role": "USER"
  }
}

Never send passwordHash to the frontend.

Incorrect email or password:

{
  "message": "Invalid email or password"
}

HTTP status: 401

Using the same error message for both cases avoids revealing whether an email is registered.

Other cases:

Missing email/password → 400 Bad Request

Database/server problem → 500 Internal Server Error

5. Before writing code – inspect our existing EVENTORA files
I can see some of our existing setup from earlier work: Prisma uses PrismaClient with the PostgreSQL adapter, and src/config/database.ts exports the configured prisma instance.

But I cannot directly inspect your current local VS Code folders. Please run these commands inside your EVENTORA backend terminal:

Command 1 – folder structure

tree src /F

Command 2 – existing authentication files

Get-Content src\routes\auth.routes.ts
Get-Content src\controllers\auth.controller.ts
Get-Content src\services\auth.service.ts

If a file doesn't exist, PowerShell may show an error; that's okay.

Command 3 – package dependencies

Get-Content package.json

I especially want to check whether bcrypt or bcryptjs, and jsonwebtoken are already installed.

Our next milestone Implement login without breaking registration.

Once you send those outputs, we'll start with the existing auth.routes.ts and work through the login implementation one file at a time. Namma code purinjittu dhaan next file-ku povom bro! 😁

brooo login part almost got it. now actual ticket booking logic is?


In our EVENTORA project user should be able to select an event and book tickets. But how do we make sure available seats are updated correctly?


Like imagine one event has only 5 seats left and 2 users are trying to book 4 tickets at same time. what will happen?? both should not get booking right??



when user clicks book now what exactly happens in backend?
how to check available seats before booking?
how to decrease seats after successful booking?
what if user enters 0 or negative ticket count?
what if event is already started? can they still book?
how to calculate total price? suppose 3 tickets cost 500 each.
how to save booking details in prisma?
most important how to stop 2 users from booking the same remaining seats at same time??
I heard about database transaction but honestly not understanding it properly. explain with some real example pls.


Also assessment says booking should not oversell tickets. how do we implement this properly in our existing EVENTORA backend?


don't give full code in one shot bro. first explain the logic and then show which files we need to modify. konjam  ah explain pannunga

BROOOO! 🔥 Now we're reaching the most important part of EVENTORA: the actual ticket booking engine.

And your 5-seats-left example is exactly the kind of real-world problem your assessment wants you to solve.

The important concept is this:

Checking available seats is not enough. We must make checking and decreasing seats safe when multiple users book simultaneously.

We'll understand the logic first. No full code dump. We'll implement it one file at a time.

1. What happens when the user clicks "Book Now"?
Imagine EVENTORA has this event:

The Hall FAQ | Spartanburg Memorial Auditorium
Music Concert

Chennai · Upcoming event

₹500
Per ticket

Available seats

5

Customer selects

3 tickets

Total price

₹1,500

When the user clicks Book Now, the backend should:

Verify the user's JWT token.

Read the event ID from the URL.

Read the ticket count from the request body.

Find the event in PostgreSQL.

Check whether the event exists.

Check whether the event is in the future.

Validate the ticket count.

Check available seats safely.

Decrease available seats.

Create a booking record.

Return booking confirmation.

The frontend should not decide whether a booking is successful. The backend and database are responsible for that decision.

2. How do we check available seats?
Suppose our database has:

Event

Available seats

Music Concert

5

Customer A requests 4 tickets.

Customer B requests 4 tickets.

The normal business rule is:

Requested tickets
≤
Available seats
Requested tickets≤Available seats
A requests 4; 4 ≤ 5 → eligible.

B requests 4; if only 1 remains → rejected.

But here's the problem.

If we simply read the available seats first, both requests might read the same value: 5.

That's where concurrent booking becomes dangerous.

3. What happens when two users book simultaneously?
Let's understand the exact problem.

The race condition
Initial available seats

5
User A

4
Tickets requested

Reads 5 seats
User B

4
Tickets requested

Reads 5 seats
Both requests pass their initial checks.

Incorrect outcome if we use a naive read-then-update

Both users get 4 tickets even though only 5 seats existed.

8 tickets sold!
Overselling
This is called a race condition.

It happens when multiple requests access and modify shared data at almost the same time, and the result depends on the order in which operations execute.

4. How do we prevent overselling?
The solution is to let PostgreSQL perform the seat check and seat deduction as one atomic database operation.

Instead of doing this:

// Dangerous approach
const event = await prisma.event.findUnique(...);

if (event.availableSeats >= tickets) {
    await prisma.event.update(...);
}

We use a conditional update:

const result = await prisma.event.updateMany({
    where: {
        id: eventId,
        availableSeats: {
            gte: tickets
        }
    },
    data: {
        availableSeats: {
            decrement: tickets
        }
    }
});

Don't worry about memorising this code yet. Let's understand it.

where.id: find the requested event.

availableSeats.gte: only match if available seats are greater than or equal to the requested tickets.

decrement: decrease the available seats by the requested number.

updateMany: returns how many records were updated.

The important part is that the condition and deduction happen together in the database.

Let's replay the 5-seat example
Safe concurrent booking
Initial seats

5

User A requests 4

Accepted
Database checks 4 ≤ 5 and deducts 4.

Remaining seats

1
User B requests 4

Rejected
Database now checks 4 ≤ 1. The condition fails, so no seats are deducted.

Remaining seats

1
No overselling
The database serializes conflicting updates to the same event row. The second request cannot successfully deduct seats using the old availability.

This is the key protection for EVENTORA.

5. What exactly is a database transaction?
Think of a transaction like an ATM withdrawal.

You withdraw ₹1,000.

Two things must happen:

Your bank balance decreases by ₹1,000.

The ATM gives you ₹1,000.

Imagine your balance decreases, but the ATM fails to dispense the money. That would be a bad situation.

A database transaction ensures related database operations succeed together or fail together.

For EVENTORA, a booking has two important database operations:

Decrease event available seats.

Create the booking record.

Both must succeed.

If either fails, the database should roll back the changes.

In simple terms:

Successful booking

Decrease available seats

Create booking record

COMMIT – save both changes
Failed booking

Seats decreased

Booking creation fails

ROLLBACK – undo the seat deduction
In Prisma, we'll use $transaction to group these operations.

Conceptually:

await prisma.$transaction(async (tx) => {

    // 1. Conditionally decrease available seats

    // 2. Create the booking record

});

Here, tx is the transaction-specific Prisma client. We'll use it for both operations.

Remember this distinction:

Conditional update prevents overselling.

Transaction ensures seat deduction and booking creation stay consistent.

We need both. A transaction alone does not automatically fix a badly designed read-then-update check.

6. Other booking rules
Let's cover the remaining assessment rules before touching the code.

A. What if the user enters 0 or a negative number?

We must validate:

Number.isInteger(tickets) && tickets >= 1

Input

Result

3

Valid

1

Valid

0

Reject

-2

Reject

2.5

Reject

"three"

Reject

Return 400 Bad Request. Do not change available seats.

B. What if the event has already started?

Compare the event date and time with the current server time.

event.dateTime <= new Date()

If true, reject the booking.

Return 400 Bad Request with a message such as:

Cannot book tickets for an event that has already started.

C. How do we calculate total price?

Suppose:

Ticket price = ₹500

Number of tickets = 3

500
×
3
=
₹
1500
500×3=₹1500
The backend calculates the total. Never trust a total amount sent by the frontend.

Also, EVENTORA should use PostgreSQL Decimal for money calculations rather than JavaScript floating-point arithmetic for financial values.

D. How do we save the booking in Prisma?

A booking record could look like this:

Field

Example

id

Unique booking ID

userId

Logged-in user's ID

eventId

Selected event ID

tickets

3

ticketPrice

₹500

totalAmount

₹1,500

status

CONFIRMED

bookedAt

Current timestamp

Why store ticketPrice separately?

Suppose the event price changes from ₹500 to ₹700 next week. The customer's old booking should still show ₹500 per ticket.

That's why we store a price snapshot at booking time.

7. What API will we implement?
Our assessment already defines this endpoint:

POST
/api/events/:id/book

Request body

{
  "tickets": 3
}

Authentication: Required – customer JWT token.

Successful response – HTTP 201

{
  "message": "Tickets booked successfully",
  "booking": {
    "tickets": 3,
    "ticketPrice": 500,
    "totalAmount": 1500,
    "status": "CONFIRMED"
  }
}

The user ID comes from the verified JWT token, not from the request body. Otherwise, someone could try to create a booking under another person's account.

Possible outcomes:

Situation

HTTP status

Booking successful

201

Invalid ticket count

400

Event not found

404

Event already started

400

Insufficient seats

409

Missing/invalid JWT

401

Unexpected database error

500

8. Which EVENTORA files do we need?
We'll follow the existing project architecture and avoid duplicates.

File

What we'll do

src/routes/event.routes.ts

Add the booking endpoint

src/controllers/event.controller.ts

Receive the booking request

src/services/event.service.ts

Implement booking rules and transaction

src/repositories/event.repository.ts

Find events and conditionally update seats

src/repositories/booking.repository.ts

Create booking records

prisma/schema.prisma

Check Event and Booking models; modify only if necessary

src/middlewares/auth.middleware.ts

Reuse existing JWT authentication

We might not need to create every file. If an existing file already performs that responsibility, we'll reuse it.

9. Our implementation plan
We'll build this in small milestones:

Inspect existing EVENTORA files

Confirm the Prisma models, routes, controllers, services and repositories.

Understand and validate booking input

Check event ID, JWT user and ticket count.

Implement safe seat deduction

Use Prisma's conditional updateMany operation.

Add Prisma transaction

Decrease seats and create the booking together.

Test concurrent booking

Simulate two users requesting 4 tickets when only 5 seats remain. Only one should succeed.

10. Let's inspect your actual backend
Before writing code, bro, please run these commands inside your EVENTORA backend folder.

Command 1 – project structure

tree src /F

Command 2 – Prisma models

Get-Content prisma\schema.prisma

Command 3 – existing event files

Get-Content src\routes\event.routes.ts
Get-Content src\controllers\event.controller.ts
Get-Content src\services\event.service.ts

If any file doesn't exist, that's okay. Just send the error too.

Our first coding milestone will be only the booking service logic. We'll understand the conditional seat update and transaction before moving to the repository or controller.

One thing I want you to remember for your assessment interview:

We prevent ticket overselling using an atomic conditional database update, and we use a Prisma transaction to ensure seat deduction and booking creation either both succeed or both roll back.

That's the heart of EVENTORA's booking system, bro. 💪

##---

## AI Tools Used During EVENTORA Development – Additional Note

During the initial stage of EVENTORA, I used **ChatGPT (OpenAI)** to understand the assessment problem statement and clarify the project requirements. The prompts and discussions in this document cover topics such as user roles, application architecture, database design, backend APIs, authentication and ticket booking logic.

For the actual project implementation, I primarily used **Claude (Anthropic)**. I provided the assessment problem statement and follow-up instructions to get implementation guidance and generate project files, including frontend and backend code.

One reason I relied more on Claude for implementation was my limited development time. I had placement training classes regularly, including Sundays, and usually returned home late. I wanted to complete the assessment within the given deadline while managing my college and placement commitments.

I used AI assistance to speed up implementation, understand unfamiliar code, troubleshoot issues and move forward with development. I was also involved in configuring the development environment, setting up PostgreSQL and Neon, connecting the frontend and backend, resolving integration issues, testing application workflows and deploying the project.

I understand that AI-generated code still needs to be understood, checked and tested. I used these tools as development assistants to help me complete the project within the available time while learning the concepts involved.

**Transparency:** ChatGPT was mainly used during the initial requirement-understanding and learning stage, while Claude was used extensively for implementation assistance and code generation. This note describes my AI usage and does not claim that all project code was written manually by me.