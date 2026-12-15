export function addRecordPage() {

    // Store the HTML code in a variable
    var page = `
        <section class="page" id="addPage" hidden>

            <!-- Page heading -->
            <div class="page-intro">
                <p class="eyebrow">DAILY RECORD</p>
                <h1 id="recordFormTitle">Add health record</h1>
                <p class="muted">Enter your daily activity details below.</p>
            </div>

            <!-- Health record form -->
            <ion-card class="panel">

                // <form id="recordForm" class="form-grid">
                <form id="recordForm" class="form-grid" novalidate>

                    <!-- Record date -->
                    <ion-item lines="none" class="full">
                        <ion-label position="stacked">Record date</ion-label>
                        <input id="addRecordDate" type="date" required>
                    </ion-item>

                    <!-- Steps input -->
                    <ion-item lines="none">
                        <ion-label position="stacked">Steps walked</ion-label>
                        <input id="stepsInput" type="number" min="0" step="1" placeholder="Example: 7850" required>
                    </ion-item>

                    <!-- Calories input -->
                    <ion-item lines="none">
                        <ion-label position="stacked">Calories burned (kcal)</ion-label>
                        <input id="caloriesInput" type="number" min="0" step="1" placeholder="Example: 420" required>
                    </ion-item>

                    <!-- Water intake input -->
                    <ion-item lines="none" class="full">
                        <ion-label position="stacked">Water intake (ml)</ion-label>
                        <input id="waterInput" type="number" min="0" step="1" placeholder="Example: 2000" required>
                    </ion-item>

                    <!-- Save button -->
                    <ion-button class="full" expand="block" type="submit">
                        Save health record
                    </ion-button>

                    <!-- Cancel editing button -->
                    <ion-button class="full" id="cancelEditBtn" expand="block" fill="outline" color="medium" type="button" hidden>
                        Cancel editing
                    </ion-button>

                </form>

                <!-- Record message -->
                <p id="recordMessage" class="message" role="status"></p>

            </ion-card>

            <!-- Daily goals section -->
            <ion-card class="panel goals-panel">

                <div class="section-heading">
                    <div>
                        <p class="eyebrow">PERSONAL TARGETS</p>
                        <h2>Daily goals</h2>
                    </div>

                 </div>

                <!-- Goals form -->
                <form id="goalsForm" class="form-grid">

                    <!-- Water goal -->
                    <ion-item lines="none">
                        <ion-label position="stacked">Water goal (ml)</ion-label>
                        <input id="waterGoalInput" type="number" min="1" step="1" required>
                    </ion-item>

                    <!-- Steps goal -->
                    <ion-item lines="none">
                        <ion-label position="stacked">Steps goal</ion-label>
                        <input id="stepsGoalInput" type="number" min="1" step="1" required>
                    </ion-item>

                    <!-- Update goals button -->
                    <ion-button class="full" expand="block" fill="outline" type="submit">
                        Update goals
                    </ion-button>

                </form>

                <!-- Goals message -->
                <p id="goalsMessage" class="message" role="status"></p>

            </ion-card>

        </section>
    `;

    // Return the HTML page
    return page;
}
