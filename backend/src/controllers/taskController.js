const db = require('../db/database');
const { getTasksCountPerColumn, getTasksByPriorityNewestFirst } = require('../db/queries');

/**
 * Get full board data including columns and associated tasks.
 * Supports filtering by priority and title search.
 */
async function getBoard(req, res, next) {
  try {
    const { priority, search } = req.query;

    const board = await db.get('SELECT * FROM boards WHERE id = 1');
    if (!board) {
      return res.status(404).json({ error: 'NotFound', message: 'Board not found' });
    }

    const columns = await db.all('SELECT * FROM columns WHERE board_id = ? ORDER BY position ASC', [board.id]);

    let taskQuery = `
      SELECT t.*, c.name AS column_name 
      FROM tasks t 
      JOIN columns c ON t.column_id = c.id 
      WHERE c.board_id = ?
    `;
    const params = [board.id];

    if (priority && priority !== 'All') {
      taskQuery += ` AND t.priority = ?`;
      params.push(priority);
    }

    if (search && search.trim() !== '') {
      taskQuery += ` AND t.title LIKE ?`;
      params.push(`%${search.trim()}%`);
    }

    taskQuery += ` ORDER BY t.created_at ASC`;

    const tasks = await db.all(taskQuery, params);

    // Map tasks to their respective columns
    const columnsWithTasks = columns.map(col => ({
      ...col,
      tasks: tasks.filter(task => task.column_id === col.id)
    }));

    res.json({
      board: {
        ...board,
        columns: columnsWithTasks
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Create a new task.
 */
async function createTask(req, res, next) {
  try {
    const { title, description = '', priority = 'Medium', column_id } = req.body;

    let targetColumnId = column_id;
    if (!targetColumnId) {
      const firstCol = await db.get('SELECT id FROM columns WHERE board_id = 1 ORDER BY position ASC LIMIT 1');
      if (!firstCol) {
        return res.status(400).json({ error: 'InvalidOperation', message: 'No columns exist to add task.' });
      }
      targetColumnId = firstCol.id;
    } else {
      const colExists = await db.get('SELECT id FROM columns WHERE id = ?', [targetColumnId]);
      if (!colExists) {
        return res.status(400).json({ error: 'ValidationError', message: 'Specified column does not exist.' });
      }
    }

    const result = await db.run(
      `INSERT INTO tasks (column_id, title, description, priority) VALUES (?, ?, ?, ?)`,
      [targetColumnId, title, description, priority]
    );

    const newTask = await db.get('SELECT * FROM tasks WHERE id = ?', [result.lastID]);

    res.status(201).json({
      message: 'Task created successfully',
      task: newTask
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Update task details.
 */
async function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    const { title, description, priority } = req.body;

    const existing = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'NotFound', message: 'Task not found' });
    }

    const updatedTitle = title !== undefined ? title : existing.title;
    const updatedDescription = description !== undefined ? description : existing.description;
    const updatedPriority = priority !== undefined ? priority : existing.priority;

    await db.run(
      `UPDATE tasks SET title = ?, description = ?, priority = ? WHERE id = ?`,
      [updatedTitle, updatedDescription, updatedPriority, id]
    );

    const updatedTask = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    res.json({
      message: 'Task updated successfully',
      task: updatedTask
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Move a task to a different column.
 */
async function moveTask(req, res, next) {
  try {
    const { id } = req.params;
    const { column_id } = req.body;

    if (!column_id) {
      return res.status(400).json({ error: 'ValidationError', message: 'Target column_id is required.' });
    }

    const task = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!task) {
      return res.status(404).json({ error: 'NotFound', message: 'Task not found' });
    }

    const targetColumn = await db.get('SELECT * FROM columns WHERE id = ?', [column_id]);
    if (!targetColumn) {
      return res.status(400).json({ error: 'ValidationError', message: 'Target column does not exist.' });
    }

    await db.run('UPDATE tasks SET column_id = ? WHERE id = ?', [column_id, id]);

    const updatedTask = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    res.json({
      message: 'Task moved successfully',
      task: updatedTask
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Delete a task.
 */
async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;

    const task = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    if (!task) {
      return res.status(404).json({ error: 'NotFound', message: 'Task not found' });
    }

    await db.run('DELETE FROM tasks WHERE id = ?', [id]);

    res.json({
      message: 'Task deleted successfully',
      id: Number(id)
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Required Non-Simple Query 1 endpoint:
 * Returns count of tasks per column.
 */
async function getTasksCountPerColumnHandler(req, res, next) {
  try {
    const counts = await getTasksCountPerColumn(db, 1);
    res.json({ data: counts });
  } catch (err) {
    next(err);
  }
}

/**
 * Required Non-Simple Query 2 endpoint:
 * Returns tasks with a given priority, newest first.
 */
async function getTasksByPriorityHandler(req, res, next) {
  try {
    const { priority = 'High' } = req.query;
    const tasks = await getTasksByPriorityNewestFirst(db, priority);
    res.json({ priority, data: tasks });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getBoard,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  getTasksCountPerColumnHandler,
  getTasksByPriorityHandler
};
