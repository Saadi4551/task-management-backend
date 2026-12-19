const express = require("express");
const {
  createTask, getTasks, getTaskById, updateTask, markComplete, deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const {
  idRule, createTaskRules, updateTaskRules, listTaskRules,
} = require("../validators/taskValidators");

const router = express.Router();

router.use(protect); // every task route requires login

router.route("/")
  .post(createTaskRules, validate, createTask)
  .get(listTaskRules, validate, getTasks);

router.route("/:id")
  .get(idRule, validate, getTaskById)
  .put(updateTaskRules, validate, updateTask)
  .delete(idRule, validate, deleteTask);

router.patch("/:id/complete", idRule, validate, markComplete);

module.exports = router;