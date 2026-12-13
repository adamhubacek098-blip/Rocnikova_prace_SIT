document.addEventListener("DOMContentLoaded", () => {
    const toggleBtn = document.getElementById("toggle-btn");
    const workoutDetail = document.getElementById("workout-detail");
    let workouts = JSON.parse(localStorage.getItem("workouts")) || [];
    let currentExercises = [];

    function formatDate(workout) {
        // starší záznamy datum nemají
        const date = workout.date
            ? new Date(workout.date).toLocaleDateString("cs-CZ")
            : "bez data";
        return date;
    }

    function getRecords() {
        const records = {};

        workouts.forEach(workout => {
            workout.exercises.forEach((exercise) => {
                if (records[exercise.name] === undefined || exercise.weight > records[exercise.name]) {
                    records[exercise.name] = exercise.weight;
                }

            })
        });
        return records;
    }

    function renderLastWorkout() {
        const summary = document.getElementById("last-summary");
        const list = document.getElementById("last-exercises");
        list.innerHTML = ""; // smaže starý výpis

        const last = workouts.at(-1);

        if (!last) {
            summary.textContent = "Zatím žádný trénink";
            return;
        }

        summary.textContent = `${formatDate(last)} – Počet cviků: ${last.exercises.length}`;
        document.getElementById("workout-records").textContent = Object.keys(getRecords()).length;

        last.exercises.forEach((exercise) => {
            const item = document.createElement("li");
            item.textContent = `${exercise.name} – ${exercise.sets} × ${exercise.reps}, ${exercise.weight} kg`;
            list.appendChild(item);
        });
    }

    function renderWorkouts() {
        const list = document.getElementById("workout-list");
        list.innerHTML = "";

        workouts.forEach((workout) => {
            const item = document.createElement("li");
            const date = formatDate(workout);

            item.textContent = `${date}: `;

            const exerciseList = document.createElement("ul");

            workout.exercises.forEach((exercise) => {
                const item2 = document.createElement("li");
                item2.textContent = `${exercise.name} – ${exercise.sets} × ${exercise.reps}, ${exercise.weight} kg`;
                exerciseList.appendChild(item2);
            });

            item.appendChild(exerciseList);

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "odebrat";

            deleteBtn.addEventListener("click", () => {
                workouts = workouts.filter((w) => w.id !== workout.id);
                saveWorkouts();
                renderWorkouts();
            });

            item.appendChild(deleteBtn);
            list.appendChild(item);
        });

        renderLastWorkout();
        document.getElementById("workout-count").textContent = workouts.length;
    }

    function saveWorkouts() {
        localStorage.setItem("workouts", JSON.stringify(workouts));
    }

    const saveWorkoutBtn = document.getElementById("save-workout-btn");

    function renderCurrentWorkout() {
        const list = document.getElementById("current-list");
        list.innerHTML = "";

        currentExercises.forEach((exercise) => {
            const item = document.createElement("li");
            item.textContent = `${exercise.name} – ${exercise.sets} × ${exercise.reps}, ${exercise.weight} kg`;
            list.appendChild(item);
        });
    }

    renderWorkouts();

    toggleBtn.addEventListener("click", () => {
        workoutDetail.classList.toggle("open");
    });

    const form = document.querySelector("#workout-form");

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("exercise-name").value.trim();
        const reps = document.getElementById("exercise-reps").value.trim();
        const sets = document.getElementById("exercise-sets").value.trim();
        const weight = document.getElementById("exercise-weight").value.trim();

        const repsNumber = Number(reps);
        const setsNumber = Number(sets);
        const weightNumber = Number(weight);

        if (name === "" || reps === "" || sets === "" || weight === "") {
            alert("Vyplň všechna pole");
            return;
        }

        if (repsNumber < 1 || setsNumber < 1 || weightNumber < 0 || !Number.isInteger(repsNumber) || !Number.isInteger(setsNumber)) {
            alert("Série a opakování musí být celá čísla alespoň 1, váha nesmí být záporná");
            return;
        }

        currentExercises.push({ name, sets: setsNumber, reps: repsNumber, weight: weightNumber });
        renderCurrentWorkout();
        form.reset();
    });

    saveWorkoutBtn.addEventListener("click", () => {
        if (currentExercises.length === 0) {
            alert("Nejprve musíš přidat cviky");
            return;
        }

        const workout = {
            id: Date.now(),
            date: new Date().toISOString(),
            exercises: currentExercises,
        };

        workouts.push(workout);
        saveWorkouts();
        currentExercises = [];
        renderCurrentWorkout();
        renderWorkouts();
    });
});