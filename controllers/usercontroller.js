const { BookModel, UserModel } = require("../models");

exports.getSingleUserById = async (req, res) => {
  const user = await UserModel.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }
  return res.status(200).json({ success: true, data: user });
};

exports.getAllUsers = async (req, res) => {
  const users = await UserModel.find().sort({ name: 1 });
  return res.status(200).json({ success: true, data: users });
};

exports.AddNewUser = async (req, res) => {
  const { data } = req.body || {};

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid user details",
    });
  }

  const allowedFields = [
    "name",
    "email",
    "subscriptionType",
    "subscriptionDate",
    "issuedDate",
    "returnDate",
    "issuedBook",
  ];
  const unknownFields = Object.keys(data).filter(
    (key) => !allowedFields.includes(key)
  );

  if (unknownFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Unsupported user fields: ${unknownFields.join(", ")}`,
    });
  }

  let book = null;
  if (data.issuedBook) {
    book = await BookModel.findOne({ title: data.issuedBook });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    if (book.issued || book.issuedto) {
      return res.status(409).json({
        success: false,
        message: "This book has already been issued",
      });
    }
  }

  const userData = { ...data };
  if (book) {
    userData.issuedBook = book._id;
  } else {
    delete userData.issuedBook;
  }

  const user = await UserModel.create(userData);

  if (book) {
    try {
      const reservedBook = await BookModel.findOneAndUpdate(
        { _id: book._id, issued: { $ne: true }, issuedto: null },
        {
          $set: {
            issued: true,
            issuedto: user._id,
          },
        },
        { new: true, runValidators: true }
      );

      if (!reservedBook) {
        await UserModel.findByIdAndDelete(user._id);
        return res.status(409).json({
          success: false,
          message: "This book was issued by another request. Please choose another book.",
        });
      }
    } catch (error) {
      await UserModel.findByIdAndDelete(user._id);
      throw error;
    }
  }

  return res.status(201).json({
    success: true,
    message: "User added successfully",
    data: user,
  });
};

exports.updateUserById = async (req, res) => {
  const { data } = req.body || {};
  const allowedFields = [
    "name",
    "email",
    "subscriptionType",
    "subscriptionDate",
    "issuedDate",
    "returnDate",
  ];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid user fields to update",
    });
  }

  const updates = Object.fromEntries(
    Object.entries(data).filter(([key]) => allowedFields.includes(key))
  );

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Only profile and subscription fields can be updated",
    });
  }

  const updatedUser = await UserModel.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  );

  if (!updatedUser) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  return res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: updatedUser,
  });
};

exports.deleteUserById = async (req, res) => {
  const { id } = req.params;
  const user = await UserModel.findById(id);

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  if (user.issuedBook) {
    const releasedBook = await BookModel.findOneAndUpdate(
      {
        _id: user.issuedBook,
        issued: true,
        issuedto: user._id,
      },
      {
        $set: { issued: false },
        $unset: { issuedto: 1 },
      },
      { new: true, runValidators: true }
    );

    if (!releasedBook) {
      return res.status(409).json({
        success: false,
        message: "The user's issued-book record is inconsistent. Resolve it before deleting this user.",
      });
    }
  }

  const deletedUser = await UserModel.findByIdAndDelete(id);
  if (!deletedUser) {
    return res.status(409).json({
      success: false,
      message: "The user record changed before deletion. Please retry.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "User deleted and any issued book returned successfully",
  });
};

exports.getSubscriptionDetailsById = async (req, res) => {
  const { id } = req.params;
  const user = await UserModel.findById(id).populate("issuedBook");

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  const getDateInDays = (dateString = "") => {
    const date = dateString ? new Date(dateString) : new Date();
    if (Number.isNaN(date.getTime())) {
      throw new TypeError("Stored subscription or return date is invalid");
    }
    return Math.floor(date.getTime() / (1000 * 60 * 60 * 24));
  };

  const getSubscriptionExpiration = (subscriptionDate, type) => {
    if (type === "Basic") return subscriptionDate + 90;
    if (type === "Standard") return subscriptionDate + 180;
    if (type === "Premium") return subscriptionDate + 365;
    return subscriptionDate;
  };

  const currentDate = getDateInDays();
  const subscriptionDate = getDateInDays(user.subscriptionDate);
  const subscriptionExpiration = getSubscriptionExpiration(
    subscriptionDate,
    user.subscriptionType
  );
  const returnDateDays = user.returnDate ? getDateInDays(user.returnDate) : null;
  const bookOverdue = returnDateDays !== null && returnDateDays < currentDate;

  const data = {
    user,
    issuedBookDetails: user.issuedBook || null,
    subscriptionExpired: subscriptionExpiration < currentDate,
    subscriptionDaysLeft: Math.max(0, subscriptionExpiration - currentDate),
    bookOverdue,
    daysLeftForReturn:
      returnDateDays !== null ? returnDateDays - currentDate : null,
    fine: bookOverdue ? (subscriptionExpiration < currentDate ? 200 : 100) : 0,
  };

  return res.status(200).json({ success: true, data });
};
