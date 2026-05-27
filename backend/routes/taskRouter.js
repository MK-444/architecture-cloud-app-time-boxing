"use strict";
const express = require("express");
const router = express.Router();

const createAbl = require("../abl/task/createAbl");
const getAbl    = require("../abl/task/getAbl");
const listAbl   = require("../abl/task/listAbl");
const updateAbl = require("../abl/task/updateAbl");
const deleteAbl = require("../abl/task/deleteAbl");

router.post("/create", createAbl);
router.get("/get",     getAbl);
router.get("/list",    listAbl);
router.post("/update", updateAbl);
router.post("/delete", deleteAbl);

module.exports = router;
