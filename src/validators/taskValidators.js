const { body, param, query } = require("express-validator");

const STATUSES = ["pending", "in-progress", "completed"];

const idRule = param("id").isMongoId().withMessage("Invalid task id");

const createTaskRules = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ max: 100 }).withMessage("Title cannot exceed 100 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage("Description cannot exceed 500 characters"),
  body("status")
    .optional()
    .isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(", ")}`),
  body("dueDate")
    .optional({ values: "null" })
    .isISO8601().withMessage("Due date must be a valid date (YYYY-MM-DD)"),
];

const updateTaskRules = [
  idRule,
  body("title")
    .optional()
    .trim()
    .notEmpty().withMessage("Title cannot be empty")
    .isLength({ max: 100 }).withMessage("Title cannot exceed 100 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage("Description cannot exceed 500 characters"),
  body("status")
    .optional()
    .isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(", ")}`),
  body("dueDate")
    .optional({ values: "null" })
    .isISO8601().withMessage("Due date must be a valid date (YYYY-MM-DD)"),
];

const listTaskRules = [
  query("status")
    .optional()
    .isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(", ")}`),
  query("sort")
    .optional()
    .isIn(["newest", "oldest", "dueSoon", "title"])
    .withMessage("Sort must be newest, oldest, dueSoon or title"),
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage("Search text is too long"),
];

module.exports = { idRule, createTaskRules, updateTaskRules, listTaskRules };