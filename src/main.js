
import './style.css';
import '@ionic/core/css/ionic.bundle.css';

import { defineCustomElements as defineIonicCustomElements } from '@ionic/core/loader';
import { defineCustomElements as defineJeepCustomElements } from 'jeep-sqlite/loader';

import { addIcons } from 'ionicons';
import {
  homeOutline,
  addCircleOutline,
  timeOutline,
  statsChartOutline
} from 'ionicons/icons';

import {
  initializeDatabase,
  getRecord,
  getAllRecords,
  saveRecord,
  updateRecord,
  deleteRecord,
  searchRecord,
  filterRecords,
  getSummary,
  getGoals,
  saveGoals,
  viewDatabaseTables,
  viewHealthRecords,
  viewAppSettings
} from './database.js';

import { homePage } from './pages/home.js';
import { addRecordPage } from './pages/add-record.js';
import { recordsPage } from './pages/records.js';
import { summariesPage } from './pages/summaries.js';


// Register icons
addIcons({
  'home-outline': homeOutline,
  'add-circle-outline': addCircleOutline,
  'time-outline': timeOutline,
  'stats-chart-outline': statsChartOutline
});


// Get the main application element
const app = document.querySelector('#app');


// Get HTML element using its ID
function $(id) {
  return document.getElementById(id);
}


// ========================================
// FR18 - CENTRALISED APPLICATION STATE
// ========================================

const appState = {

  goals: {
    daily_water_goal: 2000,
    daily_steps_goal: 8000
  },

  currentPage: 'home',

  currentView: 'week',

  editingDate: null

};


// Add zero before single digit numbers
function pad(value) {

  if (value < 10) {
    return '0' + value;
  }

  return String(value);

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


// Get date in YYYY-MM-DD format
function localDate(date) {

  if (!date) {
    date = new Date();
  }

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());

  return year + '-' + month + '-' + day;

}


// Convert date text into a Date object
function parseDate(value) {

  const parts = value.split('-');

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  return new Date(year, month - 1, day);

}


// Get Monday of the selected week
function mondayOf(date) {

  const result = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const day = result.getDay();

  const difference = (day + 6) % 7;

  result.setDate(result.getDate() - difference);

  return result;

}


// Get week number in YYYY-Www format
function weekString(date) {

  const monday = mondayOf(date);

  const thursday = new Date(monday);

  thursday.setDate(monday.getDate() + 3);

  const firstThursday = new Date(
    thursday.getFullYear(),
    0,
    4
  );

  const firstMonday = mondayOf(firstThursday);

  const difference = monday - firstMonday;

  const week = 1 + Math.round(difference / 604800000);

  return thursday.getFullYear() + '-W' + pad(week);

}


// Get start and end dates of a week
function weekRange(value) {

  const parts = value.split('-W');

  const year = Number(parts[0]);
  const week = Number(parts[1]);

  const start = mondayOf(new Date(year, 0, 4));

  start.setDate(start.getDate() + (week - 1) * 7);

  const end = new Date(start);

  end.setDate(start.getDate() + 6);

  return [
    localDate(start),
    localDate(end)
  ];

}


// Convert number into readable format
function number(value) {

  return Number(value || 0).toLocaleString();

}


// Calculate percentage
function percent(value, goal) {

  const currentValue = Number(value || 0);

  const result = Math.round(
    (currentValue / Math.max(1, goal)) * 100
  );

  return Math.min(100, result);

}


// Format date for display
function formatDate(value) {

  if (!value) {
    return '';
  }

  const date = parseDate(value);

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

}


// Display success or error messages
function showMessage(id, message, isError) {

  const element = $(id);

  if (!element) {
    return;
  }

  if (isError === undefined) {
    isError = false;
  }

  element.textContent = message;

  element.classList.toggle('error', isError);

}


// Display all application pages
function renderApp() {

  app.innerHTML = `
    <ion-app>

      <ion-header>

        <ion-toolbar color="primary">

          <ion-title>

            <strong>HealthMate</strong>

            <p class="toolbar-subtitle">
              Your daily wellness tracker
            </p>

          </ion-title>

          <ion-text slot="end" id="headerDate"
            class="header-date">
          </ion-text>

        </ion-toolbar>

      </ion-header>


      <ion-content>

        <main class="container">

          ${homePage()}

          ${addRecordPage()}

          ${recordsPage()}

          ${summariesPage()}

          <footer>
            HealthMate · Small daily steps towards a healthier life.
          </footer>

        </main>

      </ion-content>


      <ion-footer>

        <ion-toolbar class="bottom-toolbar">

          <nav class="bottom-nav" aria-label="Main navigation">

            <button class="nav-button active"
              data-page="home" type="button">

              <ion-icon name="home-outline"></ion-icon>

              <span>Home</span>

            </button>


            <button class="nav-button"
              data-page="add" type="button">

              <ion-icon name="add-circle-outline"></ion-icon>

              <span>Add Record</span>

            </button>


            <button class="nav-button"
              data-page="records" type="button">

              <ion-icon name="time-outline"></ion-icon>

              <span>Records</span>

            </button>


            <button class="nav-button"
              data-page="summaries" type="button">

              <ion-icon name="stats-chart-outline"></ion-icon>

              <span>Health Summaries</span>

            </button>

          </nav>

        </ion-toolbar>

      </ion-footer>

    </ion-app>
  `;

}


// Change between application pages
function navigate(page) {

  appState.currentPage = page;

  $('homePage').hidden = page !== 'home';

  $('addPage').hidden = page !== 'add';

  $('recordsPage').hidden = page !== 'records';

  $('summariesPage').hidden = page !== 'summaries';


  // Update navigation button
  const buttons = document.querySelectorAll('.nav-button');

  for (let i = 0; i < buttons.length; i++) {

    const button = buttons[i];

    if (button.dataset.page === page) {
      button.classList.add('active');
    } else {
      button.classList.remove('active');
    }

  }


  // Refresh the selected page
  if (page === 'home') {
    refreshDaily();
  }

  if (page === 'records') {
    refreshHistory();
  }

  if (page === 'summaries') {
    refreshSummary();
  }

}


// Refresh daily health information
async function refreshDaily() {

  const date = $('recordDate').value;

  if (!date) {
    return;
  }

  const record = await getRecord(date);

  let steps = 0;
  let calories = 0;
  let water = 0;

  if (record) {
    steps = record.steps;
    calories = record.calories;
    water = record.water;
  }


  // Display health information
  $('stepsValue').textContent = number(steps);

  $('caloriesValue').textContent = number(calories);

  $('waterValue').textContent = number(water);


  // Update progress bars
  const stepsPercentage = percent(
    steps,
    appState.goals.daily_steps_goal
  );

  const waterPercentage = percent(
    water,
    appState.goals.daily_water_goal
  );

  $('stepsProgress').style.width = stepsPercentage + '%';

  $('waterProgress').style.width = waterPercentage + '%';


  // Display goal information
  $('stepsGoalText').textContent =
    stepsPercentage + '% of ' +
    number(appState.goals.daily_steps_goal) + ' steps goal';

  $('waterGoalText').textContent =
    waterPercentage + '% of ' +
    number(appState.goals.daily_water_goal) + ' ml goal';


  // Check daily goals
  if (steps >= appState.goals.daily_steps_goal) {
    $('stepsAchievement').textContent =
      'Daily steps goal achieved!';
  } else {
    $('stepsAchievement').textContent =
      'Keep walking towards your goal!';
  }


  if (water >= appState.goals.daily_water_goal) {
    $('waterAchievement').textContent =
      ' Daily water goal achieved!';
  } else {
    $('waterAchievement').textContent =
      'Keep drinking water towards your goal!';
  }

}


// Refresh health record history
async function refreshHistory(records) {

  const tbody = $('historyTableBody');

  if (!tbody) {
    return;
  }

  try {

    if (records === null || records === undefined) {
      records = await getAllRecords();
    }

    tbody.innerHTML = '';


    // Check whether records are available
    if (records.length === 0) {

      tbody.innerHTML =
        '<tr><td colspan="5" class="empty-cell">' +
        'No health records found.</td></tr>';

      $('recordCountText').textContent = '0 records found';

      return;

    }


    // Display each health record
    for (let i = 0; i < records.length; i++) {

      const record = records[i];

      const row = document.createElement('tr');


      // Create date cell
      const dateCell = document.createElement('td');

      dateCell.textContent = formatDate(record.date);

      row.appendChild(dateCell);


      // Create steps cell
      const stepsCell = document.createElement('td');

      stepsCell.textContent = number(record.steps);

      row.appendChild(stepsCell);


      // Create calories cell
      const caloriesCell = document.createElement('td');

      caloriesCell.textContent =
        number(record.calories) + ' kcal';

      row.appendChild(caloriesCell);


      // Create water cell
      const waterCell = document.createElement('td');

      waterCell.textContent =
        number(record.water) + ' ml';

      row.appendChild(waterCell);


      // Create action buttons
      const actions = document.createElement('td');

      actions.className = 'table-actions';


      // Edit button
      const editButton = document.createElement('ion-button');

      editButton.textContent = 'Edit';

      editButton.size = 'small';

      editButton.fill = 'outline';

      editButton.addEventListener('click', function() {
        editRecord(record);
      });


      // Delete button
      const deleteButton = document.createElement('ion-button');

      deleteButton.textContent = 'Delete';

      deleteButton.size = 'small';

      deleteButton.color = 'danger';

      deleteButton.addEventListener('click', function() {
        deleteHistoryRecord(record.date);
      });


      actions.appendChild(editButton);

      actions.appendChild(deleteButton);

      row.appendChild(actions);

      tbody.appendChild(row);

    }


    $('recordCountText').textContent =
      records.length + ' record(s) found';

  } catch (error) {

    showMessage(
      'historyMessage',
      'Unable to load history: ' + error.message,
      true
    );

  }

}


// Refresh weekly or monthly summary
async function refreshSummary() {

  const selected = $('periodInput').value;

  if (!selected) {
    return;
  }

  let start;
  let end;


  // Check selected summary type
  if (appState.currentView === 'week') {

    const dates = weekRange(selected);

    start = dates[0];

    end = dates[1];

  } else {

    const parts = selected.split('-');

    const year = Number(parts[0]);

    const month = Number(parts[1]);

    start = year + '-' + pad(month) + '-01';

    end = localDate(new Date(year, month, 0));

  }


  // Get summary from database
  const summary = await getSummary(start, end);


  // Display summary information
  $('summarySteps').textContent =
    number(summary.total_steps);

  $('summaryCalories').textContent =
    number(summary.total_calories) + ' kcal';

  $('summaryWater').textContent =
    number(summary.total_water) + ' ml';

  $('summaryDays').textContent =
    number(summary.recorded_days);

  $('summaryRange').textContent =
    'Period: ' + formatDate(start) +
    ' to ' + formatDate(end);

}


// Load daily goals from database
async function loadGoals() {

  appState.goals = await getGoals();

  $('waterGoalInput').value =
    appState.goals.daily_water_goal;

  $('stepsGoalInput').value =
    appState.goals.daily_steps_goal;

}


// Edit an existing health record
function editRecord(record) {

  appState.editingDate = record.date;

  $('addRecordDate').value = record.date;

  $('stepsInput').value = record.steps;

  $('caloriesInput').value = record.calories;

  $('waterInput').value = record.water;

  $('recordFormTitle').textContent = 'Edit health record';

  $('cancelEditBtn').hidden = false;

  showMessage(
    'recordMessage',
    'Editing record for ' + formatDate(record.date)
  );

  navigate('add');

}


// Reset the health record form
function resetRecordForm() {

  appState.editingDate = null;

  $('recordForm').reset();

  $('addRecordDate').value =
    $('recordDate').value || localDate();

  $('recordFormTitle').textContent = 'Add health record';

  $('cancelEditBtn').hidden = true;

  showMessage('recordMessage', '');

}


// Delete a health record
async function deleteHistoryRecord(date) {

  const message =
    'Delete the health record for ' + formatDate(date) + '?';

  if (!confirm(message)) {
    return;
  }

  try {

    await deleteRecord(date);

    if (appState.editingDate === date) {
      resetRecordForm();
    }

    showMessage(
      'historyMessage',
      'Health record deleted successfully.'
    );

    if ($('recordDate').value === date) {
      await refreshDaily();
    }

    await refreshHistory();

    await refreshSummary();

  } catch (error) {

    showMessage(
      'historyMessage',
      error.message,
      true
    );

  }

}


// Attach events to buttons and forms
function attachEvents() {


  // Navigation buttons
  const navigationButtons =
    document.querySelectorAll('.nav-button');

  for (let i = 0; i < navigationButtons.length; i++) {

    const button = navigationButtons[i];

    button.addEventListener('click', function() {

      const page = button.dataset.page;

      if (page === 'add' && !appState.editingDate) {
        resetRecordForm();
      }

      navigate(page);

    });

  }


  // Change selected daily date
  $('recordDate').addEventListener('change', async function() {

    $('addRecordDate').value = $('recordDate').value;

    await refreshDaily();

  });


  // Save or update health record
  $('recordForm').addEventListener('submit', async function(event) {

    event.preventDefault();


    // Get form values
    const record = {

      date: $('addRecordDate').value,

      steps: Number($('stepsInput').value),

      calories: Number($('caloriesInput').value),

      water: Number($('waterInput').value)

    };


    // FR19 - Strict date validation
    if (!isValidDate(record.date)) {

      showMessage(
        'recordMessage',
        'Please enter a valid calendar date in YYYY-MM-DD format.',
        true
      );

      return;

    }


    // Validate entered numeric values
    if (
      !Number.isInteger(record.steps) ||
      record.steps < 0 ||
      !Number.isInteger(record.calories) ||
      record.calories < 0 ||
      !Number.isInteger(record.water) ||
      record.water < 0
    ) {

      showMessage(
        'recordMessage',
        'Please enter valid non-negative whole numbers.',
        true
      );

      return;

    }


    try {

      // Check whether the user is editing a record
      if (appState.editingDate) {

        await updateRecord(record);

        showMessage(
          'recordMessage',
          'Health record updated successfully!'
        );

      } else {

        await saveRecord(record);

        showMessage(
          'recordMessage',
          'Health record saved successfully!'
        );

      }


      // Reset editing information
      appState.editingDate = null;

      $('recordFormTitle').textContent = 'Add health record';

      $('cancelEditBtn').hidden = true;

      $('recordDate').value = record.date;


      // Refresh application information
      await refreshDaily();

      await refreshHistory();

      await refreshSummary();


      // Reset form
      $('recordForm').reset();

      $('addRecordDate').value = record.date;

    } catch (error) {

      showMessage(
        'recordMessage',
        'Database error: ' + error.message,
        true
      );

    }

  });


  // Cancel editing
  $('cancelEditBtn').addEventListener('click', function() {

    resetRecordForm();

  });


  // Save daily goals
  $('goalsForm').addEventListener('submit', async function(event) {

    event.preventDefault();

    const water = Number($('waterGoalInput').value);

    const steps = Number($('stepsGoalInput').value);


    // Validate goals
    if (
      !Number.isInteger(water) ||
      !Number.isInteger(steps) ||
      water <= 0 ||
      steps <= 0
    ) {

      showMessage(
        'goalsMessage',
        'Goals must be positive whole numbers.',
        true
      );

      return;

    }


    try {

      await saveGoals(water, steps);

      await loadGoals();

      await refreshDaily();

      showMessage(
        'goalsMessage',
        'Daily goals updated successfully.'
      );

    } catch (error) {

      showMessage(
        'goalsMessage',
        error.message,
        true
      );

    }

  });


  // Search health records
  $('searchBtn').addEventListener('click', async function() {

    const date = $('searchDate').value;

    if (!date) {

      showMessage(
        'historyMessage',
        'Please select a date to search.',
        true
      );

      return;

    }

    const found = await searchRecord(date);

    await refreshHistory(found);

    if (found.length > 0) {

      showMessage('historyMessage', 'Search completed.');

    } else {

      showMessage(
        'historyMessage',
        'No record found for this date.',
        true
      );

    }

  });


  // Filter health records by date range
  $('filterBtn').addEventListener('click', async function() {

    const start = $('filterStartDate').value;

    const end = $('filterEndDate').value;


    if (!start || !end) {

      showMessage(
        'historyMessage',
        'Please select both start and end dates.',
        true
      );

      return;

    }


    if (start > end) {

      showMessage(
        'historyMessage',
        'Start date must be before end date.',
        true
      );

      return;

    }


    try {

      const found = await filterRecords(start, end);

      await refreshHistory(found);

      showMessage(
        'historyMessage',
        found.length + ' record(s) found in selected date range.'
      );

    } catch (error) {

      showMessage(
        'historyMessage',
        error.message,
        true
      );

    }

  });


  // Show all records
  $('showAllBtn').addEventListener('click', async function() {

    $('searchDate').value = '';

    $('filterStartDate').value = '';

    $('filterEndDate').value = '';

    showMessage('historyMessage', '');

    await refreshHistory();

  });


  // Weekly and monthly summary tabs
  const tabs = document.querySelectorAll('.tab');

  for (let i = 0; i < tabs.length; i++) {

    const button = tabs[i];

    button.addEventListener('click', async function() {

      appState.currentView = button.dataset.view;


      // Update active tab
      for (let j = 0; j < tabs.length; j++) {

        const tab = tabs[j];

        if (tab === button) {

          tab.classList.add('active');

          tab.setAttribute('color', 'primary');

        } else {

          tab.classList.remove('active');

          tab.setAttribute('color', 'medium');

        }

      }


      // Change date input type
      if (appState.currentView === 'week') {

        $('periodInput').type = 'week';

        $('periodLabel').textContent = 'Choose week';

      } else {

        $('periodInput').type = 'month';

        $('periodLabel').textContent = 'Choose month';

      }


      // Set current week or month
      const now = new Date();

      if (appState.currentView === 'week') {

        $('periodInput').value = weekString(now);

      } else {

        $('periodInput').value =
          now.getFullYear() + '-' + pad(now.getMonth() + 1);

      }

      await refreshSummary();

    });

  }


  // Update summary when the selected period changes
  $('periodInput').addEventListener('change', function() {

    refreshSummary();

  });

}


// Start the HealthMate application
async function startApp() {

  try {

    // Initialize Ionic and SQLite components
    await defineIonicCustomElements(window);

    await defineJeepCustomElements(window);


    // Initialize database
    await initializeDatabase();


    // Display application pages
    renderApp();


    // Get today's date
    const today = new Date();


    // Display date in header
    $('headerDate').textContent =
      today.toLocaleDateString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
      });


    // Set default dates
    $('recordDate').value = localDate(today);

    $('addRecordDate').value = localDate(today);

    $('periodInput').value = weekString(today);


    // Load application information
    await loadGoals();

    attachEvents();

    await refreshDaily();

    await refreshHistory();

    await refreshSummary();


    // Open home page
    navigate('home');


    console.log('HealthMate started successfully');

  } catch (error) {

    console.error('HealthMate startup error:', error);

    app.innerHTML = `
      <div class="fatal">

        <h2>Unable to start HealthMate</h2>

        <p>${error.message}</p>

        <p>
          Check the Ionic and SQLite setup,
          then restart the application.
        </p>

      </div>
    `;

  }

}


// Make database functions available in Browser Console
window.viewDatabaseTables = viewDatabaseTables;
window.viewHealthRecords = viewHealthRecords;
window.viewAppSettings = viewAppSettings;


// Run the application
startApp();