export function summariesPage() {

    // Store the HTML page in a variable
    var page = `

        <section class="page" id="summariesPage" hidden>

            <!-- Page heading -->
            <div class="page-intro">

                <p class="eyebrow">TRACK YOUR PROGRESS</p>

                <h1>Health Summaries</h1>

                <p class="muted">
                    View your weekly and monthly health activity summaries.
                </p>

            </div>

            <!-- Health summary card -->
            <ion-card class="panel summaries">

                <!-- Summary heading -->
                <div class="section-heading">

                    <div>
                        <p class="eyebrow">TRACK YOUR PROGRESS</p>
                        <h2>Health summaries</h2>
                    </div>

                    <span class="pill">FR08 · FR09</span>

                </div>

                <!-- Weekly and monthly buttons -->
                <div class="summary-tabs">

                    <ion-button class="tab active" data-view="week" fill="clear" color="primary" type="button">
                        Weekly summary
                    </ion-button>

                    <ion-button class="tab" data-view="month" fill="clear" color="medium" type="button">
                        Monthly summary
                    </ion-button>

                </div>

                <!-- Select summary period -->
                <div class="period-picker">

                    <label id="periodLabel" for="periodInput">
                        Choose week
                    </label>

                    <input id="periodInput" type="week">

                </div>

                <!-- Summary details -->
                <div class="summary-grid">

                    <!-- Total steps -->
                    <article class="summary-item">

                        <span>Total steps</span>

                        <strong id="summarySteps">0</strong>

                    </article>

                    <!-- Calories burned -->
                    <article class="summary-item">

                        <span>Calories burned</span>

                        <strong id="summaryCalories">0 kcal</strong>

                    </article>

                    <!-- Water intake -->
                    <article class="summary-item">

                        <span>Water intake</span>

                        <strong id="summaryWater">0 ml</strong>

                    </article>

                    <!-- Days recorded -->
                    <article class="summary-item">

                        <span>Days recorded</span>

                        <strong id="summaryDays">0</strong>

                    </article>

                </div>

                <!-- Display selected date range -->
                <p id="summaryRange" class="muted summary-range"></p>

            </ion-card>

        </section>
    `;

    // Return the summaries page
    return page;
}
