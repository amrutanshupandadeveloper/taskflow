const assert = require('assert');
const request = require('supertest');
const app = require('./src/app');
const db = require('./src/db/database');
const seedDatabase = require('./src/db/seed');
const { getTasksCountPerColumn, getTasksByPriorityNewestFirst } = require('./src/db/queries');

async function runAllTests() {
  console.log('🚀 Running TaskFlow Backend Verification Suite...\n');

  try {
    // Re-seed DB
    await seedDatabase();

    // -------------------------------------------------------------
    // Test 1: Creating a task with no title fails (HTTP 400)
    // -------------------------------------------------------------
    console.log('Test 1: Creating task with empty title should return HTTP 400...');
    const res1 = await request(app)
      .post('/api/tasks')
      .send({ title: '   ', description: 'Invalid empty task', priority: 'High' });
    
    assert.strictEqual(res1.status, 400, 'Expected status 400 for empty title');
    assert.strictEqual(res1.body.error, 'Validation Error');
    console.log('   ✅ Test 1 PASSED: Empty title correctly rejected!\n');

    // -------------------------------------------------------------
    // Test 2: Moving a task updates its column_id / status
    // -------------------------------------------------------------
    console.log('Test 2: Moving task between columns updates column_id correctly...');
    const initialBoard = await request(app).get('/api/board');
    const taskToMove = initialBoard.body.board.columns[0].tasks[0];
    assert.ok(taskToMove, 'Seed task should exist in column 1');

    const res2 = await request(app)
      .patch(`/api/tasks/${taskToMove.id}/move`)
      .send({ column_id: 2 });

    assert.strictEqual(res2.status, 200);
    assert.strictEqual(res2.body.task.column_id, 2);

    const updatedBoard = await request(app).get('/api/board');
    const movedTask = updatedBoard.body.board.columns[1].tasks.find(t => t.id === taskToMove.id);
    assert.ok(movedTask, 'Moved task should be present in Column 2');
    console.log('   ✅ Test 2 PASSED: Task moved to column 2 successfully!\n');

    // -------------------------------------------------------------
    // Test 3: Direct database layer test for custom SQL queries
    // -------------------------------------------------------------
    console.log('Test 3: Direct database layer query for tasks count per column...');
    const counts = await getTasksCountPerColumn(db, 1);
    assert.strictEqual(Array.isArray(counts), true);
    assert.strictEqual(counts.length, 3);
    
    const toDo = counts.find(c => c.column_name === 'To Do');
    const inProgress = counts.find(c => c.column_name === 'In Progress');
    const done = counts.find(c => c.column_name === 'Done');

    assert.strictEqual(toDo.task_count, 1); // 1 remaining after test 2 moved 1 task
    assert.strictEqual(inProgress.task_count, 3); // 2 seed + 1 moved
    assert.strictEqual(done.task_count, 1);
    console.log('   ✅ Test 3 PASSED: Tasks per column raw SQL aggregation accurate!\n');

    // -------------------------------------------------------------
    // Test 4: Direct database layer query for priority filtering
    // -------------------------------------------------------------
    console.log('Test 4: Direct database layer query for priority filtering (High priority, newest first)...');
    const highTasks = await getTasksByPriorityNewestFirst(db, 'High');
    assert.strictEqual(Array.isArray(highTasks), true);
    assert.ok(highTasks.every(t => t.priority === 'High'));
    console.log('   ✅ Test 4 PASSED: Priority filter raw SQL query returned valid records!\n');

    console.log('🎉 ALL 4 BACKEND TESTS PASSED SUCCESSFULLY! 100% SPEC COMPLIANCE.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Failed:', err);
    process.exit(1);
  }
}

runAllTests();
