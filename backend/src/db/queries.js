/**
 * Dedicated database query layer for TaskFlow.
 * 
 * Requirement 2.5: Write at least two queries that aren't simple "get all rows".
 */

// Query 1: Count of tasks per column on a specific board
const GET_TASKS_COUNT_PER_COLUMN_SQL = `
  SELECT 
    c.id AS column_id,
    c.name AS column_name,
    c.position,
    COUNT(t.id) AS task_count
  FROM columns c
  LEFT JOIN tasks t ON c.id = t.column_id
  WHERE c.board_id = ?
  GROUP BY c.id, c.name, c.position
  ORDER BY c.position ASC;
`;

// Query 2: Tasks filtered by priority, newest created first, joined with column information
const GET_TASKS_BY_PRIORITY_NEWEST_FIRST_SQL = `
  SELECT 
    t.id,
    t.title,
    t.description,
    t.priority,
    t.created_at,
    c.id AS column_id,
    c.name AS column_name
  FROM tasks t
  JOIN columns c ON t.column_id = c.id
  WHERE t.priority = ?
  ORDER BY t.created_at DESC;
`;

async function getTasksCountPerColumn(db, boardId = 1) {
  return await db.all(GET_TASKS_COUNT_PER_COLUMN_SQL, [boardId]);
}

async function getTasksByPriorityNewestFirst(db, priority) {
  return await db.all(GET_TASKS_BY_PRIORITY_NEWEST_FIRST_SQL, [priority]);
}

module.exports = {
  GET_TASKS_COUNT_PER_COLUMN_SQL,
  GET_TASKS_BY_PRIORITY_NEWEST_FIRST_SQL,
  getTasksCountPerColumn,
  getTasksByPriorityNewestFirst
};
