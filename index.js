const express = require('express');
const port = 2108
const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./globaldatabaseconnection');
const app = express();
app.use(express.json());

const {BookModel, UserModel} = require('./models');

//USER MANAGEMENT == 
const { getSingleUserById, getAllUsers, 
    AddNewUser, updateUserById, 
    deleteUserById, getSubscriptionDetailsById} = require('./controllers/usercontroller');

//GET: Get the list of users
app.get('/users', getAllUsers);

//POST: Create/Register a new user
app.post('/users', AddNewUser);


//GET: Get a user subscription details by their ID
app.get('/users/subscriptiondetails/:id', getSubscriptionDetailsById);

//GET: Get a user by their ID
app.get('/users/:id', getSingleUserById);

//PUT: Update a user by their ID
app.put('/users/:id', updateUserById);   

//DELETE: Delete a user by their ID
app.delete('/users/:id', deleteUserById)

 
//BOOKS MANAGEMENT == 
const {getAllBooks, getSingleBookById, 
    deleteBookById, getIssuedBooks, 
    AddNewBook, updateBookById} = require("./controllers/bookcontroller");

 //GET: Get all the list of books in the system 
    app.get('/books', getAllBooks)

 //GET: Get all the issued books and data of the user 
    app.get('/books/issued', getIssuedBooks);

 //POST: Add a new book to the system
    app.post('/books', AddNewBook);

 //GET: Get a book by its ID
    app.get('/books/:id', getSingleBookById)

 //PUT: Updating a book by its ID
    app.put('/books/:id', updateBookById);

 //DELETE: Deletes a book by its ID
    app.delete('/books/:id', deleteBookById)


//HANDLING INVALID ROUTES == 
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Centralized API errors: keep internal stack traces out of client responses.
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "A record with these details already exists"
        });
    }

    if (["ValidationError", "CastError"].includes(error.name) || error.status === 400) {
        return res.status(400).json({
            success: false,
            message: "Invalid request data"
        });
    }

    console.error("Unhandled API error:", error);
    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

connectDB()
    .then(() => {
        app.listen(port, () => {
            console.log(`Library Management System is running on http://localhost:${port}`);
        });
    })
    .catch((error) => {
        console.error("Unable to connect to MongoDB. API startup cancelled:", error);
        process.exit(1);
    });