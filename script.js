document.addEventListener("DOMContentLoaded", () => {
    const toggleBtn = document.getElementById("toggle-btn");
    const workoutDetail = document.getElementById("workout-detail");
    let workouts = JSON.parse(localStorage.getItem("workouts")) || [];

    function renderWorkouts() {
        const list = document.getElementById("workout-list");
        list.innerHTML = "";

        workouts.forEach((workout) => {
            const item = document.createElement("li");
            item.textContent = workout.name + " – " + workout.details;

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
        const details = document.getElementById("exercise-details").value.trim();

        if (name === "" || details === "") {
            alert("Vyplň všechna pole");
            return;
        }

        const workout = {
            id: Date.now(),
            name: name,
            details: details
        };

        workouts.push(workout);
        saveWorkouts();
        renderWorkouts();
        form.reset();
    });
});