const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db/database');
const seedDatabase = require('../src/db/seed');
const { getTasksCountPerColumn, getTasksByPriorityNewestFirst } = require('../src/db/queries');

describe('TaskFlow Backend API & Database Tests', () => {

  beforeEach(async () => {
    // Re-seed DB before each test run for isolation
    await seedDatabase();
  });

  // Requirement 3.1: Creating a task with no title fails
  test('1. Creating a task with no title should fail with HTTP 400', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({
        title: '',
        description: 'Test description',
        priority: 'High'
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error', 'Validation Error');
    expect(response.body.message).toMatch(/title is required/i);
  });

  // Requirement 3.2: Moving a task updates its status/column correctly
  test('2. Moving a task should update its column_id correctly', async () => {
    const initialBoard = await request(app).get('/api/board');
    const taskToMove = initialBoard.body.board.columns[0].tasks[0];
    expect(taskToMove).toBeDefined();

    const moveResponse = await request(app)
      .patch(`/api/tasks/${taskToMove.id}/move`)
      .send({ column_id: 2 });

    expect(moveResponse.status).toBe(200);
    expect(moveResponse.body.task.column_id).toBe(2);

    const updatedBoard = await request(app).get('/api/board');
    const movedTask = updatedBoard.body.board.columns[1].tasks.find(t => t.id === taskToMove.id);
    expect(movedTask).toBeDefined();
    expect(movedTask.column_id).toBe(2);
  });

  // Requirement 3.3: Direct database layer test for custom SQL queries
  test('3. Direct database layer test: tasks count per column query returns correct aggregated data', async () => {
    const counts = await getTasksCountPerColumn(db, 1);

    expect(Array.isArray(counts)).toBe(true);
    expect(counts.length).toBe(3);

    const toDoCount = counts.find(c => c.column_name === 'To Do');
    const inProgressCount = counts.find(c => c.column_name === 'In Progress');
    const doneCount = counts.find(c => c.column_name === 'Done');

    expect(toDoCount.task_count).toBe(2);
    expect(inProgressCount.task_count).toBe(2);
    expect(doneCount.task_count).toBe(1);
  });

  test('4. Direct database layer test: priority filter query returns tasks ordered newest first', async () => {
    const highPriorityTasks = await getTasksByPriorityNewestFirst(db, 'High');

    expect(Array.isArray(highPriorityTasks)).toBe(true);
    expect(highPriorityTasks.length).toBeGreaterThan(0);
    expect(highPriorityTasks.every(t => t.priority === 'High')).toBe(true);

    if (highPriorityTasks.length > 1) {
      const firstDate = new Date(highPriorityTasks[0].created_at).getTime();
      const secondDate = new Date(highPriorityTasks[1].created_at).getTime();
      expect(firstDate).toBeGreaterThanOrEqual(secondDate);
    }
  });

});
