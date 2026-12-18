import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import { User } from "../models/index.js";

const handleError = (res, error, message) => {
  if (error.name === "SequelizeUniqueConstraintError")
    return res
      .status(StatusCodes.CONFLICT)
      .json({ success: false, message: "Email or phone is already in use" });
  if (
    error.name?.startsWith("SequelizeValidation") ||
    error.name === "SequelizeDatabaseError"
  )
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json({ success: false, message: error.message });
  console.error(message, error);
  return res
    .status(StatusCodes.INTERNAL_SERVER_ERROR)
    .json({ success: false, message });
};

const signUp = async (req, res) => {
  const { names, email, phone, password } = req.body ?? {};
  if (
    ![names, email, phone, password].every(
      (v) => typeof v === "string" && v.trim(),
    )
  )
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "names, email, phone, and password are required",
    });
  if (!/^\d{10}$/.test(phone))
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Phone must contain exactly 10 digits",
    });
  try {
    const user = await User.create({
      names: names.trim(),
      email: email.trim().toLowerCase(),
      phone,
      password: await bcrypt.hash(password, 10),
    });
    return res
      .status(StatusCodes.CREATED)
      .json({ success: true, message: "User successfully created", user });
  } catch (error) {
    return handleError(res, error, "Failed to create user");
  }
};

const getUsers = async (_req, res) => {
  try {
    return res.json({
      success: true,
      users: await User.findAll({ order: [["id", "ASC"]] }),
    });
  } catch (error) {
    return handleError(res, error, "Failed to retrieve users");
  }
};
const getUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user)
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, message: "User not found" });
    return res.json({ success: true, user });
  } catch (error) {
    return handleError(res, error, "Failed to retrieve user");
  }
};
const updateUser = async (req, res) => {
  const { names, email, phone, password } = req.body ?? {};
  const fields = {};
  if (names !== undefined) {
    if (typeof names !== "string" || !names.trim())
      return res
        .status(400)
        .json({ success: false, message: "names cannot be empty" });
    fields.names = names.trim();
  }
  if (email !== undefined) {
    if (typeof email !== "string" || !email.trim())
      return res
        .status(400)
        .json({ success: false, message: "email cannot be empty" });
    fields.email = email.trim().toLowerCase();
  }
  if (phone !== undefined) {
    if (typeof phone !== "string" || !/^\d{10}$/.test(phone))
      return res.status(400).json({
        success: false,
        message: "Phone must contain exactly 10 digits",
      });
    fields.phone = phone;
  }
  if (password !== undefined) {
    if (typeof password !== "string" || !password)
      return res
        .status(400)
        .json({ success: false, message: "password cannot be empty" });
    fields.password = await bcrypt.hash(password, 10);
  }
  try {
    const user = await User.scope("withPassword").findByPk(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    await user.update(fields);
    return res.json({
      success: true,
      message: "User updated",
      user: await User.findByPk(user.id),
    });
  } catch (error) {
    return handleError(res, error, "Failed to update user");
  }
};
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    await user.destroy();
    return res.json({ success: true, message: "User deleted" });
  } catch (error) {
    return handleError(res, error, "Failed to delete user");
  }
};

export { signUp, getUsers, getUser, updateUser, deleteUser };
