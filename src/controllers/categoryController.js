import { StatusCodes } from "http-status-codes";
import { Category } from "../models/index.js";

const respondError = (res, error, message) => {
  if (error.name === "SequelizeUniqueConstraintError")
    return res.status(409).json({
      success: false,
      message: "A category with this title already exists",
    });
  if (error.name?.startsWith("SequelizeValidation"))
    return res.status(400).json({ success: false, message: error.message });
  console.error(message, error);
  return res.status(500).json({ success: false, message });
};
const createCategory = async (req, res) => {
  const { title, description = null } = req.body ?? {};
  if (typeof title !== "string" || !title.trim())
    return res
      .status(400)
      .json({ success: false, message: "Category title is required" });
  try {
    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Category created",
      category: await Category.create({ title: title.trim(), description }),
    });
  } catch (error) {
    return respondError(res, error, "Failed to create category");
  }
};
const getCategories = async (_req, res) => {
  try {
    return res.json({
      success: true,
      categories: await Category.findAll({ order: [["id", "ASC"]] }),
    });
  } catch (error) {
    return respondError(res, error, "Failed to retrieve categories");
  }
};
const getCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category)
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    return res.json({ success: true, category });
  } catch (error) {
    return respondError(res, error, "Failed to retrieve category");
  }
};
const updateCategory = async (req, res) => {
  const fields = {};
  if (req.body?.title !== undefined) {
    if (typeof req.body.title !== "string" || !req.body.title.trim())
      return res
        .status(400)
        .json({ success: false, message: "Category title cannot be empty" });
    fields.title = req.body.title.trim();
  }
  if (req.body?.description !== undefined)
    fields.description = req.body.description;
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category)
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    await category.update(fields);
    return res.json({ success: true, message: "Category updated", category });
  } catch (error) {
    return respondError(res, error, "Failed to update category");
  }
};
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category)
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    await category.destroy();
    return res.json({ success: true, message: "Category deleted" });
  } catch (error) {
    return respondError(
      res,
      error,
      "Failed to delete category; it may still contain items",
    );
  }
};

export {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory,
};
