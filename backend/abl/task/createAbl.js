"use strict";
const taskDao = require("../../dao/taskDao");
const timeBlockDao = require("../../dao/timeBlockDao");
const { validate } = require("../../validation");

const DTOIN_SCHEMA = {
  requiredKeys: {
    timeblock_id: "string",
    title: "string",
  },
  optionalKeys: {
    priority: "priority",
    estimated_minutes: "number",
    is_done: "boolean",
  },
};

const ERROR_PREFIX = "timePlanner/task/create";

async function createAbl(req, res) {
  const dtoIn = req.body;

  // 1. Validate dtoIn
  const validationResult = validate(dtoIn, DTOIN_SCHEMA);

  if (validationResult.unsupportedKeyList.length > 0) {
    return res.status(200).json({
      uuAppErrorMap: {
        [`${ERROR_PREFIX}/unsupportedKeys`]: {
          type: "WARNING",
          message: "DtoIn contains unsupported keys.",
          paramMap: { unsupportedKeyList: validationResult.unsupportedKeyList },
        },
      },
    });
  }

  if (!validationResult.valid) {
    return res.status(400).json({
      uuAppErrorMap: {
        [`${ERROR_PREFIX}/invalidDtoIn`]: {
          type: "ERROR",
          message: "DtoIn is not valid.",
          paramMap: {
            invalidTypeKeyMap: validationResult.invalidTypeKeyMap,
            invalidValueKeyMap: validationResult.invalidValueKeyMap,
            missingKeyMap: validationResult.missingKeyMap,
          },
        },
      },
    });
  }

  // 1.4 Apply default for is_done
  if (dtoIn.is_done === undefined) dtoIn.is_done = false;

  // 2. Verify referenced TimeBlock exists
  const timeBlock = timeBlockDao.get({ id: dtoIn.timeblock_id });
  if (!timeBlock) {
    return res.status(404).json({
      uuAppErrorMap: {
        [`${ERROR_PREFIX}/timeBlockNotFound`]: {
          type: "ERROR",
          message: "Referenced TimeBlock not found.",
          paramMap: { timeblock_id: dtoIn.timeblock_id },
        },
      },
    });
  }

  // 3. Create Task
  const task = taskDao.create(dtoIn);

  // 4. Return dtoOut
  return res.status(200).json({ ...task, uuAppErrorMap: {} });
}

module.exports = createAbl;
