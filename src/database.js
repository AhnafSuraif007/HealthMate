
import { Capacitor } from '@capacitor/core';

import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';

const DB_NAME = 'healthmate';

const sqlite = new SQLiteConnection(CapacitorSQLite);

let db = null;
let initializationPromise = null;


// ========================================
// INITIALIZE DATABASE
// ========================================

export async function initializeDatabase() {

  if (initializationPromise) {
    return initializationPromise;
  }

  initializationPromise = (async () => {

    try {

      // Initialize SQLite for browser
      if (Capacitor.getPlatform() === 'web') {

        let jeep = document.querySelector('jeep-sqlite');

        if (!jeep) {
          jeep = document.createElement('jeep-sqlite');
          document.body.appendChild(jeep);
        }

        await customElements.whenDefined('jeep-sqlite');

        await sqlite.initWebStore();

      }

      // Check existing connection
      await sqlite.checkConnectionsConsistency();

      const connectionExists =
        await sqlite.isConnection(DB_NAME, false);

      if (connectionExists.result) {

        db = await sqlite.retrieveConnection(DB_NAME, false);

      } else {

        db = await sqlite.createConnection(
          DB_NAME,
          false,
          'no-encryption',
          1,
          false
        );

      }

      // Open database
      const status = await db.isDBOpen();

      if (!status.result) {
        await db.open();
      }

      // Verify database connection
      const verify = await db.isDBOpen();

      if (!verify.result) {
        throw new Error(
          'HealthMate database could not be opened'
        );
      }

      console.log('Database opened successfully');


      // Create health records table
      await db.execute(`
        CREATE TABLE IF NOT EXISTS health_records (

          id INTEGER PRIMARY KEY AUTOINCREMENT,

          date TEXT NOT NULL UNIQUE,

          steps INTEGER NOT NULL DEFAULT 0,

          calories INTEGER NOT NULL DEFAULT 0,

          water INTEGER NOT NULL DEFAULT 0

        );
      `);


      // Create settings table
      await db.execute(`
        CREATE TABLE IF NOT EXISTS app_settings (

          id INTEGER PRIMARY KEY CHECK (id = 1),

          daily_water_goal INTEGER NOT NULL DEFAULT 2000,

          daily_steps_goal INTEGER NOT NULL DEFAULT 8000

        );
      `);


      // Insert default settings
      await db.run(`
        INSERT OR IGNORE INTO app_settings

        (id, daily_water_goal, daily_steps_goal)

        VALUES (1, 2000, 8000);
      `);


      // ========================================
      // INSERT SAMPLE HEALTH RECORDS
      // ========================================

      await db.run(`
        INSERT OR IGNORE INTO health_records
        (date, steps, calories, water)
        VALUES
        ('2026-08-18', 7850, 420, 2000),
        ('2026-08-19', 8500, 450, 2200),
        ('2026-08-20', 6200, 350, 1800),
        ('2026-08-21', 9000, 500, 2500),
        ('2026-08-22', 7500, 400, 1900),
        ('2026-08-23', 10000, 550, 2600),
        ('2026-08-24', 6800, 380, 2100);
      `);


      // Save browser database
      if (Capacitor.getPlatform() === 'web') {

        await sqlite.saveToStore(DB_NAME);

      }

      console.log('HealthMate tables created successfully');

      return db;

    } catch (error) {

      db = null;

      console.error(
        'Database initialization error:',
        error
      );

      throw error;

    }

  })();


  try {

    return await initializationPromise;

  } finally {

    initializationPromise = null;

  }

}


// ========================================
// GET DATABASE CONNECTION
// ========================================

async function getDatabase() {

  const database = await initializeDatabase();

  const status = await database.isDBOpen();

  if (!status.result) {
    await database.open();
  }

  const verify = await database.isDBOpen();

  if (!verify.result) {
    throw new Error(
      'HealthMate database is not open'
    );
  }

  return database;

}


// ========================================
// SAVE DATABASE TO BROWSER STORAGE
// ========================================

async function persistWebDatabase() {

  if (Capacitor.getPlatform() === 'web') {

    await sqlite.saveToStore(DB_NAME);

  }

}


// ========================================
// FR19 - STRICT CALENDAR DATE VALIDATION
// ========================================

function isValidDate(value) {

  if (!value || typeof value !== 'string') {
    return false;
  }

  // Check YYYY-MM-DD format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  // Check whether the date is a real calendar date
  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );

}


// ========================================
// VALIDATE HEALTH RECORD
// ========================================

function validateRecord(record) {

  if (!record) {
    throw new Error('Health record is required');
  }

  // FR19 - Validate actual calendar date
  if (!isValidDate(record.date)) {
    throw new Error(
      'Please provide a valid calendar date in YYYY-MM-DD format'
    );
  }

  if (
    !Number.isInteger(Number(record.steps)) ||
    Number(record.steps) < 0
  ) {
    throw new Error('Invalid steps value');
  }

  if (
    !Number.isInteger(Number(record.calories)) ||
    Number(record.calories) < 0
  ) {
    throw new Error('Invalid calories value');
  }

  if (
    !Number.isInteger(Number(record.water)) ||
    Number(record.water) < 0
  ) {
    throw new Error('Invalid water intake value');
  }

}


// ========================================
// GET ONE HEALTH RECORD BY DATE
// ========================================

export async function getRecord(date) {

  const database = await getDatabase();

  const result = await database.query(

    `SELECT *
     FROM health_records
     WHERE date = ?`,

    [date]

  );

  return result.values?.[0] ?? null;

}


// ========================================
// GET ALL HEALTH RECORDS
// HISTORY FEATURE
// ========================================

export async function getAllRecords() {

  const database = await getDatabase();

  const result = await database.query(`

    SELECT *

    FROM health_records

    ORDER BY date DESC

  `);

  return result.values ?? [];

}


// ========================================
// SAVE OR UPDATE HEALTH RECORD
// ========================================

export async function saveRecord(record) {

  const database = await getDatabase();

  validateRecord(record);

  await database.run(

    `INSERT INTO health_records

      (date, steps, calories, water)

     VALUES (?, ?, ?, ?)

     ON CONFLICT(date) DO UPDATE SET

       steps = excluded.steps,

       calories = excluded.calories,

       water = excluded.water`,

    [
      record.date,
      Number(record.steps),
      Number(record.calories),
      Number(record.water)
    ]

  );

  await persistWebDatabase();

  console.log('Health record saved successfully');

  return await getRecord(record.date);

}


// ========================================
// UPDATE EXISTING HEALTH RECORD
// ========================================

export async function updateRecord(record) {

  const database = await getDatabase();

  validateRecord(record);

  const existingRecord = await getRecord(record.date);

  if (!existingRecord) {

    throw new Error(
      'No health record found for this date'
    );

  }

  await database.run(

    `UPDATE health_records

     SET steps = ?,

         calories = ?,

         water = ?

     WHERE date = ?`,

    [
      Number(record.steps),
      Number(record.calories),
      Number(record.water),
      record.date
    ]

  );

  await persistWebDatabase();

  console.log('Health record updated successfully');

  return await getRecord(record.date);

}


// ========================================
// DELETE HEALTH RECORD BY DATE
// ========================================

export async function deleteRecord(date) {

  const database = await getDatabase();

  if (!date) {

    throw new Error('Please select a date');

  }

  const existingRecord = await getRecord(date);

  if (!existingRecord) {

    throw new Error(
      'No health record found for this date'
    );

  }

  await database.run(

    `DELETE FROM health_records
     WHERE date = ?`,

    [date]

  );

  await persistWebDatabase();

  console.log('Health record deleted successfully');

  return true;

}


// ========================================
// SEARCH HEALTH RECORD BY DATE
// ========================================

export async function searchRecord(date) {

  const database = await getDatabase();

  if (!date) {
    return [];
  }

  const result = await database.query(

    `SELECT *

     FROM health_records

     WHERE date = ?

     ORDER BY date DESC`,

    [date]

  );

  return result.values ?? [];

}


// ========================================
// FILTER RECORDS BY DATE RANGE
// ========================================

export async function filterRecords(startDate, endDate) {

  const database = await getDatabase();

  if (!startDate || !endDate) {

    throw new Error(
      'Please provide both start and end dates'
    );

  }

  if (startDate > endDate) {

    throw new Error(
      'Start date cannot be after end date'
    );

  }

  const result = await database.query(

    `SELECT *

     FROM health_records

     WHERE date BETWEEN ? AND ?

     ORDER BY date DESC`,

    [startDate, endDate]

  );

  return result.values ?? [];

}


// ========================================
// GET WEEKLY OR MONTHLY SUMMARY
// ========================================

export async function getSummary(startDate, endDate) {

  const database = await getDatabase();

  const result = await database.query(

    `SELECT

       COALESCE(SUM(steps), 0) AS total_steps,

       COALESCE(SUM(calories), 0) AS total_calories,

       COALESCE(SUM(water), 0) AS total_water,

       COUNT(*) AS recorded_days

     FROM health_records

     WHERE date BETWEEN ? AND ?`,

    [startDate, endDate]

  );

  return result.values?.[0] ?? {

    total_steps: 0,

    total_calories: 0,

    total_water: 0,

    recorded_days: 0

  };

}


// ========================================
// GET DAILY GOALS
// ========================================

export async function getGoals() {

  const database = await getDatabase();

  const result = await database.query(

    `SELECT

       daily_water_goal,

       daily_steps_goal

     FROM app_settings

     WHERE id = 1`

  );

  return result.values?.[0] ?? {

    daily_water_goal: 2000,

    daily_steps_goal: 8000

  };

}


// ========================================
// SAVE OR UPDATE DAILY GOALS
// ========================================

export async function saveGoals(waterGoal, stepsGoal) {

  const database = await getDatabase();

  waterGoal = Number(waterGoal);

  stepsGoal = Number(stepsGoal);

  if (
    !Number.isInteger(waterGoal) ||
    !Number.isInteger(stepsGoal) ||
    waterGoal <= 0 ||
    stepsGoal <= 0
  ) {

    throw new Error(
      'Goals must be positive whole numbers'
    );

  }

  await database.run(

    `UPDATE app_settings

     SET daily_water_goal = ?,

         daily_steps_goal = ?

     WHERE id = 1`,

    [waterGoal, stepsGoal]

  );

  await persistWebDatabase();

  console.log('Daily goals saved successfully');

  return await getGoals();

}


// ========================================
// GET DATABASE INFORMATION
// ========================================

export async function getDatabaseStatus() {

  const database = await getDatabase();

  const status = await database.isDBOpen();

  return {

    database: DB_NAME,

    isOpen: status.result,

    platform: Capacitor.getPlatform()

  };

}


// ========================================
// GET TOTAL RECORD COUNT
// ========================================

export async function getRecordCount() {

  const database = await getDatabase();

  const result = await database.query(`

    SELECT COUNT(*) AS total_records

    FROM health_records

  `);

  return result.values?.[0]?.total_records ?? 0;

}


// ========================================
// VIEW DATABASE TABLES
// ========================================

export async function viewDatabaseTables() {

  const database = await getDatabase();

  const result = await database.query(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
    AND name NOT LIKE 'sqlite_%'
  `);

  console.table(result.values);

  return result.values;

}


// ========================================
// VIEW HEALTH RECORDS TABLE DATA
// ========================================

export async function viewHealthRecords() {

  const database = await getDatabase();

  const result = await database.query(`
    SELECT *
    FROM health_records
    ORDER BY date DESC
  `);

  console.table(result.values);

  return result.values;

}


// ========================================
// VIEW APP SETTINGS TABLE DATA
// ========================================

export async function viewAppSettings() {

  const database = await getDatabase();

  const result = await database.query(`
    SELECT *
    FROM app_settings
  `);

  console.table(result.values);

  return result.values;

}
