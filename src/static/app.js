document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  // Function to fetch activities from API
  async function fetchActivities() {
    const response = await fetch("/activities");
    if (!response.ok) {
      throw new Error(`Failed to load activities (${response.status})`);
    }

    const activities = await response.json();
    activitiesList.replaceChildren();
    activitySelect.replaceChildren(new Option("-- Select an activity --", ""));

    Object.entries(activities).forEach(([name, details]) => {
      const activityCard = document.createElement("div");
      activityCard.className = "activity-card";

      const spotsLeft = details.max_participants - details.participants.length;
      const heading = document.createElement("h4");
      heading.textContent = name;
      activityCard.appendChild(heading);

      const description = document.createElement("p");
      description.textContent = details.description;
      activityCard.appendChild(description);

      const schedule = document.createElement("p");
      schedule.textContent = `Schedule: ${details.schedule}`;
      activityCard.appendChild(schedule);

      const availability = document.createElement("p");
      availability.textContent = `Availability: ${spotsLeft} spots left`;
      activityCard.appendChild(availability);

      const participantsHeading = document.createElement("h5");
      participantsHeading.textContent = "Participants";
      activityCard.appendChild(participantsHeading);

      if (details.participants.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "no-participants";
        emptyMessage.textContent = "No participants yet.";
        activityCard.appendChild(emptyMessage);
      } else {
        const participantsList = document.createElement("ul");
        participantsList.className = "participants-list";

        details.participants.forEach((email) => {
          const participant = document.createElement("li");
          participant.className = "participant";

          const participantEmail = document.createElement("span");
          participantEmail.textContent = email;
          participant.appendChild(participantEmail);

          const unregisterButton = document.createElement("button");
          unregisterButton.type = "button";
          unregisterButton.className = "unregister-button";
          unregisterButton.textContent = "×";
          unregisterButton.setAttribute("aria-label", `Unregister ${email}`);
          unregisterButton.dataset.activity = name;
          unregisterButton.dataset.email = email;
          participant.appendChild(unregisterButton);

          participantsList.appendChild(participant);
        });

        activityCard.appendChild(participantsList);
      }

      activitiesList.appendChild(activityCard);

      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      activitySelect.appendChild(option);
    });
  }

  function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = type;
    messageDiv.classList.remove("hidden");

    setTimeout(() => {
      messageDiv.classList.add("hidden");
    }, 5000);
  }

  activitiesList.addEventListener("click", async (event) => {
    const button = event.target.closest(".unregister-button");
    if (!button) {
      return;
    }

    button.disabled = true;
    const activity = button.dataset.activity;
    const email = button.dataset.email;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/participants?email=${encodeURIComponent(email)}`,
        { method: "DELETE" }
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "An error occurred");
      }

      try {
        await fetchActivities();
        showMessage(result.message, "success");
      } catch (error) {
        console.error("Error refreshing activities:", error);
        showMessage(`${result.message}. Refresh the page to see the update.`, "info");
      }
    } catch (error) {
      button.disabled = false;
      showMessage(error.message || "Failed to unregister. Please try again.", "error");
      console.error("Error unregistering participant:", error);
    }
  });

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        signupForm.reset();
        try {
          await fetchActivities();
          showMessage(result.message, "success");
        } catch (error) {
          console.error("Error refreshing activities:", error);
          showMessage(`${result.message}. Refresh the page to see the update.`, "info");
        }
      } else {
        showMessage(result.detail || "An error occurred", "error");
      }
    } catch (error) {
      showMessage("Failed to sign up. Please try again.", "error");
      console.error("Error signing up:", error);
    }
  });

  // Initialize app
  fetchActivities().catch((error) => {
    activitiesList.textContent = "Failed to load activities. Please try again later.";
    console.error("Error fetching activities:", error);
  });
});
