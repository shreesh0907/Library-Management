const { BookModel, UserModel } = require("../models");
const IssuedBook = require("../dto/bookdto");

exports.getSingleBookById = async (req, res) => {
  const book = await BookModel.findById(req.params.id);
  if (!book) {
    return res.status(404).json({ success: false, message: "Book not found" });
  }
  return res.status(200).json({ success: true, data: book });
};

exports.getIssuedBooks = async (req, res) => {
  const users = await UserModel.find({
    issuedBook: { $exists: true, $ne: null },
  }).populate("issuedBook");

  const issuedBooks = users
    .filter((user) => user.issuedBook)
    .map((user) => new IssuedBook(user));

  return res.status(200).json({ success: true, data: issuedBooks });
};

exports.deleteBookById = async (req, res) => {
  const { id } = req.params;
  const book = await BookModel.findById(id);

  if (!book) {
    return res.status(404).json({ success: false, message: "Book not found" });
  }

  if (book.issued || book.issuedto) {
    return res.status(409).json({
      success: false,
      message: "An issued book cannot be deleted. Return it first.",
    });
  }

  // Include the availability state in the delete filter to avoid deleting a
  // book that was issued after the initial read.
  const deletedBook = await BookModel.findOneAndDelete({
    _id: id,
    issued: { $ne: true },
    issuedto: null,
  });

  if (!deletedBook) {
    return res.status(409).json({
      success: false,
      message: "The book is no longer available for deletion.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Book deleted successfully",
  });
};

exports.AddNewBook = async (req, res) => {
  const { data } = req.body || {};

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid book details",
    });
  }

  const allowedFields = ["title", "author", "genre", "year"];
  const bookData = Object.fromEntries(
    Object.entries(data).filter(([key]) => allowedFields.includes(key))
  );

  if (Object.keys(bookData).length !== allowedFields.length) {
    return res.status(400).json({
      success: false,
      message: "Title, author, genre and year are required",
    });
  }

  const book = await BookModel.create({
    ...bookData,
    issued: false,
  });

  return res.status(201).json({
    success: true,
    message: "Book added successfully",
    data: book,
  });
};

exports.getAllBooks = async (req, res) => {
  const books = await BookModel.find().sort({ title: 1 });
  return res.status(200).json({ success: true, data: books });
};

exports.updateBookById = async (req, res) => {
  const { data } = req.body || {};
  const allowedFields = ["title", "author", "genre", "year"];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid book fields to update",
    });
  }

  const updates = Object.fromEntries(
    Object.entries(data).filter(([key]) => allowedFields.includes(key))
  );

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Only title, author, genre and year can be updated",
    });
  }

  const updatedBook = await BookModel.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  );

  if (!updatedBook) {
    return res.status(404).json({ success: false, message: "Book not found" });
  }

  return res.status(200).json({
    success: true,
    message: "Book updated successfully",
    data: updatedBook,
  });
};
