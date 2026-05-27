"use strict";
const { v4: uuidv4 } = require("uuid");

// In-memory storage
const taskStorage = new Map();

const TaskDao = {
  /**
   * Creates a new Task object in the storage.
   * @param {object} uuObject - Task data (timeblock_id, title, priority, estimated_minutes, is_done)
   * @returns {object} created Task with generated id
   */
  create(uuObject) {
    const id = uuidv4();
    const task = {
      id,
      timeblock_id: uuObject.timeblock_id,
      title: uuObject.title,
      priority: uuObject.priority ?? "medium",
      estimated_minutes: uuObject.estimated_minutes ?? null,
      is_done: uuObject.is_done ?? false,
      sys: { cts: new Date().toISOString(), mts: new Date().toISOString() },
    };
    taskStorage.set(id, task);
    return { ...task };
  },

  /**
   * Returns a single Task based on filter object.
   * @param {object} filter - e.g. { id: "uuid" }
   * @returns {object|null} found Task or null
   */
  get(filter) {
    if (filter.id) {
      const item = taskStorage.get(filter.id);
      return item ? { ...item } : null;
    }
    for (const item of taskStorage.values()) {
      if (Object.entries(filter).every(([k, v]) => item[k] === v)) {
        return { ...item };
      }
    }
    return null;
  },

  /**
   * Returns a paginated list of Tasks, optionally filtered by timeblock_id.
   * @param {object} pageInfo - { pageIndex, pageSize }
   * @param {string|null} timeBlockId - optional timeblock_id filter
   * @returns {{ itemList: object[], pageInfo: object }}
   */
  list(pageInfo = {}, timeBlockId = null) {
    const pageIndex = pageInfo.pageIndex ?? 0;
    const pageSize = pageInfo.pageSize ?? 20;

    let items = Array.from(taskStorage.values());

    if (timeBlockId) {
      items = items.filter((item) => item.timeblock_id === timeBlockId);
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
   * Updates an existing Task.
   * @param {object} object - updated Task (must include id)
   * @returns {object} updated Task
   */
  update(object) {
    const existing = taskStorage.get(object.id);
    if (!existing) return null;
    const updated = {
      ...existing,
      ...object,
      sys: { ...existing.sys, mts: new Date().toISOString() },
    };
    taskStorage.set(object.id, updated);
    return { ...updated };
  },

  /**
   * Deletes a Task by its id.
   * @param {string} id
   */
  delete(id) {
    taskStorage.delete(id);
  },

  /**
   * Deletes all Tasks belonging to a given TimeBlock.
   * @param {string} timeBlockId
   */
  deleteByTimeBlockId(timeBlockId) {
    for (const [id, task] of taskStorage.entries()) {
      if (task.timeblock_id === timeBlockId) {
        taskStorage.delete(id);
      }
    }
  },
};

module.exports = TaskDao;
