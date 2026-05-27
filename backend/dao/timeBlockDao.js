"use strict";
const { v4: uuidv4 } = require("uuid");

// In-memory storage
const timeBlockStorage = new Map();

const TimeBlockDao = {
  /**
   * Creates a new TimeBlock object in the storage.
   * @param {object} uuObject - TimeBlock data (title, date, start_time, end_time, description)
   * @returns {object} created TimeBlock with generated id
   */
  create(uuObject) {
    const id = uuidv4();
    const timeBlock = {
      id,
      title: uuObject.title,
      date: uuObject.date,
      start_time: uuObject.start_time,
      end_time: uuObject.end_time,
      description: uuObject.description ?? null,
      sys: { cts: new Date().toISOString(), mts: new Date().toISOString() },
    };
    timeBlockStorage.set(id, timeBlock);
    return { ...timeBlock };
  },

  /**
   * Returns a single TimeBlock based on filter object.
   * @param {object} filter - e.g. { id: "uuid" }
   * @returns {object|null} found TimeBlock or null
   */
  get(filter) {
    if (filter.id) {
      const item = timeBlockStorage.get(filter.id);
      return item ? { ...item } : null;
    }
    for (const item of timeBlockStorage.values()) {
      if (Object.entries(filter).every(([k, v]) => item[k] === v)) {
        return { ...item };
      }
    }
    return null;
  },

  /**
   * Returns a paginated list of TimeBlocks, optionally filtered by date.
   * @param {object} pageInfo - { pageIndex, pageSize }
   * @param {string|null} dateFilter - optional ISO date string (YYYY-MM-DD)
   * @returns {{ itemList: object[], pageInfo: object }}
   */
  list(pageInfo = {}, dateFilter = null) {
    const pageIndex = pageInfo.pageIndex ?? 0;
    const pageSize = pageInfo.pageSize ?? 20;

    let items = Array.from(timeBlockStorage.values());

    if (dateFilter) {
      items = items.filter((item) => item.date === dateFilter);
    }

    const total = items.length;
    const start = pageIndex * pageSize;
    const itemList = items.slice(start, start + pageSize);

    return {
      itemList,
      pageInfo: { pageIndex, pageSize, total },
    };
  },

  /**
   * Updates an existing TimeBlock.
   * @param {object} object - updated TimeBlock (must include id)
   * @returns {object} updated TimeBlock
   */
  update(object) {
    const existing = timeBlockStorage.get(object.id);
    if (!existing) return null;
    const updated = {
      ...existing,
      ...object,
      sys: { ...existing.sys, mts: new Date().toISOString() },
    };
    timeBlockStorage.set(object.id, updated);
    return { ...updated };
  },

  /**
   * Deletes a TimeBlock by its id.
   * @param {string} id
   */
  delete(id) {
    timeBlockStorage.delete(id);
  },
};

module.exports = TimeBlockDao;
