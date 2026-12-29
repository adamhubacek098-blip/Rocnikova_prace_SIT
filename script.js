document.addEventListener("DOMContentLoaded", () => { // spustí se až je načtené celé HTML
    const toggleBtn = document.getElementById("toggle-btn");
    const workoutDetail = document.getElementById("workout-detail");
    // načtu uložené tréninky, když tam nic není tak prázdné pole
    let workouts = JSON.parse(localStorage.getItem("workouts")) || [];
    // cviky které jsem přidal ale ještě neuložil
    let currentExercises = [];

    // ===== 1. přidání cviku =====
    const form = document.querySelector("#workout-form");

    // přidání cviku přes formulář
    form.addEventListener("submit", (event) => {
        event.preventDefault(); // aby se stránka neobnovila

        // hodnoty z inputů, trim ořízne mezery
        const name = document.getElementById("exercise-name").value.trim();
        const reps = document.getElementById("exercise-reps").value.trim();
        const sets = document.getElementById("exercise-sets").value.trim();
        const weight = document.getElementById("exercise-weight").value.trim();

        // z textu udělám čísla
        const repsNumber = Number(reps);
        const setsNumber = Number(sets);
        const weightNumber = Number(weight);

        // kontrola prázdných polí
        if (name === "" || reps === "" || sets === "" || weight === "") {
            alert("Vyplň všechna pole");
            return;
        }

        // kontrola jestli čísla dávají smysl
        if (repsNumber < 1 || setsNumber < 1 || weightNumber < 0 || !Number.isInteger(repsNumber) || !Number.isInteger(setsNumber)) {
            alert("Série a opakování musí být celá čísla alespoň 1, váha nesmí být záporná");
            return;
        }

        currentExercises.push({name, sets: setsNumber, reps: repsNumber, weight: weightNumber});
        renderCurrentWorkout();
        form.reset(); // vyčistí formulář
    });

    // vypíše cviky z rozdělaného tréninku
    function renderCurrentWorkout() {
        const list = document.getElementById("current-list");
        list.innerHTML = "";

        currentExercises.forEach((exercise, index) => {
            const item = document.createElement("li");
            item.textContent = `${exercise.name} – ${exercise.sets} × ${exercise.reps}, ${exercise.weight} kg `;

            // tlačítko na odebrání cviku z rozdělaného tréninku
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.textContent = "odebrat";

            removeBtn.addEventListener("click", () => {
                // nechám všechny kromě cviku na tomhle indexu
                currentExercises = currentExercises.filter((_, i) => i !== index);
                renderCurrentWorkout();
            });

            item.appendChild(removeBtn);
            list.appendChild(item);
        });
    }

    // ===== 2. uložení tréninku =====
    // uloží pole do localStorage (umí jen text, proto stringify)
    function saveWorkouts() {
        localStorage.setItem("workouts", JSON.stringify(workouts));
    }

    const saveWorkoutBtn = document.getElementById("save-workout-btn");

    // uložení celého tréninku
    saveWorkoutBtn.addEventListener("click", () => {
        if (currentExercises.length === 0) {
            alert("Nejprve musíš přidat cviky");
            return;
        }

        const workout = {
            id: Date.now(), // čas jako unikátní id
            date: new Date().toISOString(),
            exercises: currentExercises,
        };

        workouts.push(workout);
        saveWorkouts();
        // vyprázdním rozdělaný trénink
        currentExercises = [];
        renderCurrentWorkout();
        renderWorkouts();
    });

    // ===== 3. výpis tréninků a mazání =====
    // převede datum do českého formátu
    function formatDate(workout) {
        // starší záznamy datum nemají
        const date = workout.date
            ? new Date(workout.date).toLocaleDateString("cs-CZ")
            : "bez data";
        return date;
    }

    // vypíše všechny uložené tréninky
    function renderWorkouts() {
        const list = document.getElementById("workout-list");
        list.innerHTML = ""; // jinak by se to vypisovalo dvakrát

        workouts.forEach((workout) => {
            const item = document.createElement("li");
            const date = formatDate(workout);

            item.textContent = `${date}: `;

            // vnořený seznam na cviky
            const exerciseList = document.createElement("ul");

            workout.exercises.forEach((exercise) => {
                const exerciseItem = document.createElement("li");
                exerciseItem.textContent = `${exercise.name} – ${exercise.sets} × ${exercise.reps}, ${exercise.weight} kg`;
                exerciseList.appendChild(exerciseItem);
            });

            item.appendChild(exerciseList);

            // tlačítko na smazání tréninku
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "odebrat";

            deleteBtn.addEventListener("click", () => {
                // nechám všechny kromě toho s tímhle id
                workouts = workouts.filter((w) => w.id !== workout.id);
                saveWorkouts();
                renderWorkouts();
            });

            item.appendChild(deleteBtn);
            list.appendChild(item);
        });

        renderLastWorkout();
        renderRecords();
        renderVolume();
        document.getElementById("workout-count").textContent = workouts.length;
    }

    // ===== 4. poslední trénink =====
    // zobrazí poslední trénink
    function renderLastWorkout() {
        const summary = document.getElementById("last-summary");
        const list = document.getElementById("last-exercises");
        list.innerHTML = ""; // smaže starý výpis

        // poslední prvek v poli
        const last = workouts.at(-1);

        if (!last) {
            summary.textContent = "Zatím žádný trénink";
            return;
        }

        summary.textContent = `${formatDate(last)} – Počet cviků: ${last.exercises.length}`;

        last.exercises.forEach((exercise) => {
            const item = document.createElement("li");
            item.textContent = `${exercise.name} – ${exercise.sets} × ${exercise.reps}, ${exercise.weight} kg`;
            list.appendChild(item);
        });
    }

    // zobrazí / schová detail posledního tréninku
    toggleBtn.addEventListener("click", () => {
        workoutDetail.classList.toggle("open");
    });

    // ===== 5. rekordy =====
    // najde nejvyšší váhu u každého cviku
    function getRecords() {
        const records = {};

        workouts.forEach(workout => {
            workout.exercises.forEach((exercise) => {
                // když cvik ještě nemá rekord nebo je váha větší, přepíšu ho
                if (records[exercise.name] === undefined || exercise.weight > records[exercise.name]) {
                    records[exercise.name] = exercise.weight;
                }

            })
        });
        return records;
    }

    // vypíše moje rekordy do karty
    function renderRecords() {
        const list = document.getElementById("workout-records-list");
        list.innerHTML = "";

        const records = getRecords();

        // projde všechny rekordy (název cviku a váha)
        Object.entries(records).forEach(([name, weight]) => {
            const recordExercise = document.createElement("li");
            recordExercise.textContent = `${name} : ${weight} kg`;
            list.appendChild(recordExercise);
        });

        // počet cviků co mají rekord
        document.getElementById("workout-records").textContent = Object.keys(records).length;
    }

    // ===== 6. celkový objem =====
    // sečte série × opakování × váha přes všechny cviky ve všech trénincích
    function getTotalVolume() {
        let total = 0;
        workouts.forEach((workout) => {
            workout.exercises.forEach((exercise) => {
                total += exercise.sets * exercise.reps * exercise.weight;
            });
        });
        return total;
    }

    // vypíše celkový objem do karty
    function renderVolume() {
        const volume = getTotalVolume();
        document.getElementById("workout-volume").textContent = `${volume.toLocaleString("cs-CZ")} kg`;
    }

    // na začátku vykreslím uložená data
    renderWorkouts();
});

let activities = JSON.parse(localStorage.getItem("activities") || "[]");

function saveActivities() {
    localStorage.setItem("activities", JSON.stringify(activities));
}
document.getElementById("add-activity").addEventListener("click", () => {
    const type = document.getElementById("activity-type").value;
    const date = document.getElementById("activity-date").value;
    const distance = Number(document.getElementById("activity-distance").value);
    const duration = Number(document.getElementById("activity-duration").value);

    if (type === "" || date === "" || distance <= 0 || duration <= 0) {
        alert("Vyplň všechna pole.")
        return;
    }

    activities.push({type, date, distance, duration});
    saveActivities();
    renderActivities();;
})

const activityNames = {run:"Běh",walk:"Chůze",bycickle:"Jízda na kole",swim:"Plavání",sport:"Jiný sport"};

function renderActivities() {
    const list = document.getElementById("activity-list");
    list.innerHTML = "";

    activities.forEach((activity) => {
        const item = document.createElement("li");
        item.textContent = `${activityNames[activity.type]} - ${activity.date} - ${activity.distance} km - ${activity.duration} min`;
        list.appendChild(item);
    })
}
renderActivities();

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js");
}

