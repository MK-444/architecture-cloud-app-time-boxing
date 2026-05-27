"use strict";
const express = require("express");
const router = express.Router();

const createAbl = require("../abl/timeBlock/createAbl");
const getAbl    = require("../abl/timeBlock/getAbl");
const listAbl   = require("../abl/timeBlock/listAbl");
const updateAbl = require("../abl/timeBlock/updateAbl");
const deleteAbl = require("../abl/timeBlock/deleteAbl");

router.post("/create", createAbl);
router.get("/get",     getAbl);
router.get("/list",    listAbl);
router.post("/update", updateAbl);
router.post("/delete", deleteAbl);

module.exports = router;
