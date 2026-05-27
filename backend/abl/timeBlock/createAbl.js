"use strict";
const timeBlockDao = require("../../dao/timeBlockDao");
const { validate } = require("../../validation");

const DTOIN_SCHEMA = {
  requiredKeys: {
    title: "string",
    date: "date",
    start_time: "time",
    end_time: "time",
  },
  optionalKeys: {
    description: "string",
  },
};

const ERROR_PREFIX = "timePlanner/timeBlock/create";

async function createAbl(req, res) {
  let dtoIn = req.body;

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

  // 2. Create TimeBlock
  const timeBlock = timeBlockDao.create(dtoIn);

  // 3. Return dtoOut
  return res.status(200).json({ ...timeBlock, uuAppErrorMap: {} });
}

module.exports = createAbl;
