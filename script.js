document.addEventListener("DOMContentLoaded", () => {
    const toggleBtn = document.getElementById("toggle-btn");
    const workoutDetail = document.getElementById("workout-detail");
    let workouts = JSON.parse(localStorage.getItem("workouts")) || [];

    function renderWorkouts() {
        const list = document.getElementById("workout-list");
        list.innerHTML = "";

        workouts.forEach((workout) => {
            const item = document.createElement("li");
            item.textContent = item.textContent = workout.name + " – " + workout.reps + " opakování  - "  + workout.sets + " sérií  - " + workout.weight + " kg";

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
    }

    function saveWorkouts() {
        localStorage.setItem("workouts", JSON.stringify(workouts));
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

        if (name === "" || reps === ""  || sets === "" || weight === "")  {
            alert("Vyplň všechna pole");
            return;
        }

        if (repsNumber < 1  || setsNumber < 1 || weightNumber <= 0 || !Number.isInteger(repsNumber) || !Number.isInteger(setsNumber))  {

            alert("Série a opakování musí být alespoň 1, váha nesmí být záporná");
            return;
        }

        const workout = {
            id: Date.now(),
            name: name,
            reps: repsNumber,
            sets: setsNumber,
            weight: weightNumber,
        };

        workouts.push(workout);
        saveWorkouts();
        renderWorkouts();
        form.reset();
    });
});