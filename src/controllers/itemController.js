import { StatusCodes } from "http-status-codes";
import { Category, Item, User } from "../models/index.js";

const itemFields = [
  "name",
  "description",
  "price",
  "quantity",
  "image_url",
  "category_id",
  "user_id",
];
const validateItem = (data, partial = false) => {
  if (
    !partial &&
    ["name", "price", "category_id", "user_id"].some(
      (key) => data[key] === undefined || data[key] === "",
    )
  )
    return "name, price, category_id, and user_id are required";
  if (
    data.name !== undefined &&
    (typeof data.name !== "string" || !data.name.trim())
  )
    return "name must be a non-empty string";
  if (
    data.price !== undefined &&
    (!Number.isFinite(Number(data.price)) || Number(data.price) < 0)
  )
    return "price must be a non-negative number";
  if (
    data.quantity !== undefined &&
    (!Number.isInteger(Number(data.quantity)) || Number(data.quantity) < 0)
  )
    return "quantity must be a non-negative integer";
  for (const id of ["category_id", "user_id"])
    if (
      data[id] !== undefined &&
      (!Number.isInteger(Number(data[id])) || Number(data[id]) < 1)
    )
      return `${id} must be a positive integer`;
  return null;
};
const errorResponse = (res, error, message) => {
  if (error.name === "SequelizeForeignKeyConstraintError")
    return res.status(400).json({
      success: false,
      message: "The specified category or user does not exist",
    });
  if (error.name?.startsWith("SequelizeValidation"))
    return res.status(400).json({ success: false, message: error.message });
  console.error(message, error);
  return res.status(500).json({ success: false, message });
};
const includes = [{ model: Category }, { model: User }];
const createItem = async (req, res) => {
  const data = req.body ?? {};
  const invalid = validateItem(data);
  if (invalid)
    return res.status(400).json({ success: false, message: invalid });
  try {
    const item = await Item.create(
      Object.fromEntries(
        itemFields
          .filter((key) => data[key] !== undefined)
          .map((key) => [key, data[key]]),
      ),
    );
    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Item created",
      item: await Item.findByPk(item.id, { include: includes }),
    });
  } catch (error) {
    return errorResponse(res, error, "Failed to create item");
  }
};
const getItems = async (_req, res) => {
  try {
    return res.json({
      success: true,
      items: await Item.findAll({ include: includes, order: [["id", "ASC"]] }),
    });
  } catch (error) {
    return errorResponse(res, error, "Failed to retrieve items");
  }
};
const getItem = async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id, { include: includes });
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    return res.json({ success: true, item });
  } catch (error) {
    return errorResponse(res, error, "Failed to retrieve item");
  }
};
const updateItem = async (req, res) => {
  const data = req.body ?? {};
  const invalid = validateItem(data, true);
  if (invalid)
    return res.status(400).json({ success: false, message: invalid });
  const fields = Object.fromEntries(
    itemFields
      .filter((key) => data[key] !== undefined)
      .map((key) => [key, data[key]]),
  );
  if (fields.name) fields.name = fields.name.trim();
  try {
    const item = await Item.findByPk(req.params.id);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    await item.update(fields);
    return res.json({
      success: true,
      message: "Item updated",
      item: await Item.findByPk(item.id, { include: includes }),
    });
  } catch (error) {
    return errorResponse(res, error, "Failed to update item");
  }
};
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findByPk(req.params.id);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    await item.destroy();
    return res.json({ success: true, message: "Item deleted" });
  } catch (error) {
    return errorResponse(res, error, "Failed to delete item");
  }
};

export { createItem, getItems, getItem, updateItem, deleteItem };
