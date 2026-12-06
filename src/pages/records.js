export function recordsPage() {

    // Store the HTML page in a variable
    var page = `

        <section class="page" id="recordsPage" hidden>

            <!-- Page heading -->
            <div class="page-intro">

                <p class="eyebrow">PREVIOUS ACTIVITIES</p>

                <h1>Health Records</h1>

                <p class="muted">
                    Search, filter, edit or delete your saved health records.
                </p>

            </div>

            <!-- Health records panel -->
            <ion-card class="panel">

                <!-- Search and filter section -->
                <div class="filter-grid">

                    <!-- Search by date -->
                    <ion-item lines="none">

                        <ion-label position="stacked">Search by date</ion-label>

                        <input type="date" id="searchDate">

                    </ion-item>

                    <!-- Start date -->
                    <ion-item lines="none">

                        <ion-label position="stacked">Start date</ion-label>

                        <input type="date" id="filterStartDate">

                    </ion-item>

                    <!-- End date -->
                    <ion-item lines="none">

                        <ion-label position="stacked">End date</ion-label>

                        <input type="date" id="filterEndDate">

                    </ion-item>

                </div>

                <!-- Action buttons -->
                <div class="action-row">

                    <ion-button id="searchBtn" fill="outline" type="button">
                        Search
                    </ion-button>

                    <ion-button id="filterBtn" fill="outline" type="button">
                        Filter
                    </ion-button>

                    <ion-button id="showAllBtn" color="medium" fill="outline" type="button">
                        Show All
                    </ion-button>

                </div>

                <!-- Display messages -->
                <p id="historyMessage" class="message" role="status"></p>

                <!-- Health records table -->
                <div class="table-wrap">

                    <table class="health-records-table">

                        <!-- Table headings -->
                        <thead>

                            <tr>
                                <th>Date</th>
                                <th>Steps</th>
                                <th>Calories</th>
                                <th>Water</th>
                                <th>Actions</th>
                            </tr>

                        </thead>

                        <!-- Table records -->
                        <tbody id="historyTableBody">

                            <tr>
                                <td colspan="5">Loading records...</td>
                            </tr>

                        </tbody>

                    </table>

                </div>

                <!-- Display total record count -->
                <p class="muted" id="recordCountText"></p>

            </ion-card>

        </section>
    `;

    // Return the records page
    return page;
}
