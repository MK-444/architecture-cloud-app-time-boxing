"use strict";

/**
 * Validates that all required keys are present and have the correct types.
 * Returns { valid, invalidTypeKeyMap, invalidValueKeyMap, missingKeyMap, unsupportedKeyList }
 *
 * @param {object} dtoIn - incoming data
 * @param {object} schema - { requiredKeys: { key: type }, optionalKeys: { key: type } }
 */
function validate(dtoIn, schema) {
  const result = {
    valid: true,
    missingKeyMap: {},
    invalidTypeKeyMap: {},
    invalidValueKeyMap: {},
    unsupportedKeyList: [],
  };

  const allAllowedKeys = new Set([
    ...Object.keys(schema.requiredKeys || {}),
    ...Object.keys(schema.optionalKeys || {}),
  ]);

  // Check for unsupported keys
  for (const key of Object.keys(dtoIn)) {
    if (!allAllowedKeys.has(key)) {
      result.unsupportedKeyList.push(key);
    }
  }

  // Check required keys — presence + type
  for (const [key, expectedType] of Object.entries(schema.requiredKeys || {})) {
    if (dtoIn[key] === undefined || dtoIn[key] === null) {
      result.missingKeyMap[key] = { expectedType };
      result.valid = false;
    } else if (!checkType(dtoIn[key], expectedType)) {
      result.invalidTypeKeyMap[key] = {
        expectedType,
        receivedType: typeof dtoIn[key],
      };
      result.valid = false;
    }
  }

  // Check optional keys — only type if present
  for (const [key, expectedType] of Object.entries(schema.optionalKeys || {})) {
    if (dtoIn[key] !== undefined && dtoIn[key] !== null) {
      if (!checkType(dtoIn[key], expectedType)) {
        result.invalidTypeKeyMap[key] = {
          expectedType,
          receivedType: typeof dtoIn[key],
        };
        result.valid = false;
      }
    }
  }

  return result;
}

function checkType(value, expectedType) {
  switch (expectedType) {
    case "string":
      return typeof value === "string";
    case "number":
      return typeof value === "number";
    case "boolean":
      return typeof value === "boolean";
    case "object":
      return typeof value === "object" && !Array.isArray(value);
    case "array":
      return Array.isArray(value);
    case "date": // YYYY-MM-DD string
      return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
    case "time": // HH:MM string
      return typeof value === "string" && /^\d{2}:\d{2}$/.test(value);
    case "priority":
      return ["low", "medium", "high"].includes(value);
    default:
      return true;
  }
}

module.exports = { validate };
