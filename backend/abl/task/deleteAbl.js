"use strict";
const taskDao = require("../../dao/taskDao");
const { validate } = require("../../validation");

const DTOIN_SCHEMA = {
  requiredKeys: { id: "string" },
  optionalKeys: {},
};

const ERROR_PREFIX = "timePlanner/task/delete";

async function deleteAbl(req, res) {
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

  // 2. Check Task exists
  const existing = taskDao.get({ id: dtoIn.id });
  if (!existing) {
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

  // 3. Delete Task
  taskDao.delete(dtoIn.id);

  // 4. Return dtoOut
  return res.status(200).json({ uuAppErrorMap: {} });
}

module.exports = deleteAbl;
