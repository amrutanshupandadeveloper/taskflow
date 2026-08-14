const db = require('./database');

async function seedDatabase() {
  try {
    // Clear existing data in correct dependency order
    await db.exec('DELETE FROM tasks;');
    await db.exec('DELETE FROM columns;');
    await db.exec('DELETE FROM boards;');

    // 1. Insert default board
    await db.run('INSERT INTO boards (id, name) VALUES (?, ?);', [1, 'TaskFlow Product Development']);

    // 2. Insert default columns
    await db.run('INSERT INTO columns (id, board_id, name, position) VALUES (?, ?, ?, ?);', [1, 1, 'To Do', 1]);
    await db.run('INSERT INTO columns (id, board_id, name, position) VALUES (?, ?, ?, ?);', [2, 1, 'In Progress', 2]);
    await db.run('INSERT INTO columns (id, board_id, name, position) VALUES (?, ?, ?, ?);', [3, 1, 'Done', 3]);

    // 3. Insert initial tasks
    const sampleTasks = [
      {
        column_id: 1,
        title: 'Design Database Schema',
        description: 'Define relational schema with foreign keys for boards, columns, and tasks.',
        priority: 'High',
        created_at: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        column_id: 1,
        title: 'Setup Express API & Middleware',
        description: 'Implement REST endpoints for task CRUD operations and input validation.',
        priority: 'Medium',
        created_at: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        column_id: 2,
        title: 'Build React Kanban Board UI',
        description: 'Create column lists, task cards, and modal components with smooth layout.',
        priority: 'High',
        created_at: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        column_id: 2,
        title: 'Add Drag-and-Drop Support',
        description: 'Enable smooth card dragging between columns with backend persistence.',
        priority: 'Medium',
        created_at: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        column_id: 3,
        title: 'Project Initial Blueprint',
        description: 'Review technical requirements and draft initial architecture plan.',
        priority: 'Low',
        created_at: new Date(Date.now() - 3600000 * 10).toISOString()
      }
    ];

    for (const task of sampleTasks) {
      await db.run(
        `INSERT INTO tasks (column_id, title, description, priority, created_at) VALUES (?, ?, ?, ?, ?)`,
        [task.column_id, task.title, task.description, task.priority, task.created_at]
      );
    }
  } catch (err) {
    console.error('Seeding error:', err);
  }
}

if (require.main === module) {
  seedDatabase().then(() => console.log('Database seeded successfully!'));
}

module.exports = seedDatabase;
