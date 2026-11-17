document.addEventListener("DOMContentLoaded", () => {/*pocka dokud se cela stranka nenacte az pak spusti kod v zavorkach*/
    const toggleBtn = document.getElementById("toggle-btn");
    const workoutDetail = document.getElementById("workout-detail");

    toggleBtn.addEventListener("click", () => {
        workoutDetail.classList.toggle("open");
    });

    const form = document.querySelector("#workout-form");

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        console.log("Formulář odeslán");

        const name = document.getElementById("exercise-name").value;
        const details = document.getElementById("exercise-details").value;

        console.log(name, details);

        const list = document.getElementById("workout-list");

        const item = document.createElement("li");
        item.textContent = name + " – " + details;

        list.appendChild(item);
    });
});
