"use strict";
const taskDao = require("../../dao/taskDao");
const { validate } = require("../../validation");

const DTOIN_SCHEMA = {
  requiredKeys: { id: "string" },
  optionalKeys: {},
};

const ERROR_PREFIX = "timePlanner/task/get";

async function getAbl(req, res) {
  const dtoIn = req.query;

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

  // 2. Load Task
  const task = taskDao.get({ id: dtoIn.id });
  if (!task) {
    return res.status(404).json({
      uuAppErrorMap: {
        [`${ERROR_PREFIX}/taskNotFound`]: {
          type: "ERROR",
          message: "Task not found.",
          paramMap: { id: dtoIn.id },
        },
      },
    });
  }

  // 3. Return dtoOut
  return res.status(200).json({ ...task, uuAppErrorMap: {} });
}

module.exports = getAbl;
