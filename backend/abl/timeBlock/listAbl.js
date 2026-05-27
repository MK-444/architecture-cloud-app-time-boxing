"use strict";
const timeBlockDao = require("../../dao/timeBlockDao");
const { validate } = require("../../validation");

const DTOIN_SCHEMA = {
  requiredKeys: {},
  optionalKeys: {
    date: "date",
    pageIndex: "number",
    pageSize: "number",
  },
};

const ERROR_PREFIX = "timePlanner/timeBlock/list";

async function listAbl(req, res) {
  let dtoIn = { ...req.query };

  // Convert numeric query params from string to number
  if (dtoIn.pageIndex !== undefined) dtoIn.pageIndex = Number(dtoIn.pageIndex);
  if (dtoIn.pageSize !== undefined) dtoIn.pageSize = Number(dtoIn.pageSize);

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

  // 1.4 Apply defaults for pageInfo
  const pageInfo = {
    pageIndex: dtoIn.pageIndex ?? 0,
    pageSize: dtoIn.pageSize ?? 20,
  };

  // 2. Load list, optionally filtered by date
  const result = timeBlockDao.list(pageInfo, dtoIn.date ?? null);

  // 3. Return dtoOut
  return res.status(200).json({ ...result, uuAppErrorMap: {} });
}

module.exports = listAbl;
