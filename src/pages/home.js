export function homePage() {

    // Store the HTML page in a variable
    var page = `

        <section class="page" id="homePage">

            <!-- Welcome section -->
            <div class="welcome">

                <div>
                    <p class="eyebrow">YOUR HEALTH AT A GLANCE</p>

                    <h1>Daily Health Dashboard</h1>

                    <p class="muted">
                        Keep track of your daily activity and stay on target.
                    </p>
                </div>

                <!-- Date selection -->
                <div class="date-box">

                    <label for="recordDate">Select date</label>

                    <input id="recordDate" type="date">

                </div>

            </div>

            <!-- Health statistics section -->
            <ion-grid class="ion-no-padding">

                <ion-row>

                    <!-- Steps walked card -->
                    <ion-col size="12" size-md="4">

                        <ion-card class="stat-card">

                            <div class="stat-top">
                                <span>Steps walked</span>
                                <span></span>
                            </div>

                            <strong id="stepsValue">0</strong>

                            <small>steps today</small>

                            <div class="progress">
                                <span id="stepsProgress"></span>
                            </div>

                            <p id="stepsGoalText" class="goal-caption"></p>

                            <p id="stepsAchievement" class="goal-caption"></p>

                        </ion-card>

                    </ion-col>

                    <!-- Calories burned card -->
                    <ion-col size="12" size-md="4">

                        <ion-card class="stat-card">

                            <div class="stat-top">
                                <span>Calories burned</span>
                                <span></span>
                            </div>

                            <strong id="caloriesValue">0</strong>

                            <small>kcal today</small>

                            <div class="stat-note">
                                Daily activity record
                            </div>

                        </ion-card>

                    </ion-col>

                    <!-- Water intake card -->
                    <ion-col size="12" size-md="4">

                        <ion-card class="stat-card">

                            <div class="stat-top">
                                <span>Water intake</span>
                                <span></span>
                            </div>

                            <strong id="waterValue">0</strong>

                            <small>ml today</small>

                            <div class="progress">
                                <span id="waterProgress"></span>
                            </div>

                            <p id="waterGoalText" class="goal-caption"></p>

                            <p id="waterAchievement" class="goal-caption"></p>

                        </ion-card>

                    </ion-col>

                </ion-row>

            </ion-grid>

        </section>
    `;

    // Return the home page
    return page;
}
