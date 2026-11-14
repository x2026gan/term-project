(function () {
  "use strict";

  const storage = {
    get: function (key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch (error) {
        return fallback;
      }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* Prototype can still run without storage. */ }
    }
  };

  let isCheckedIn = storage.get("gymbro-checked-in", false);
  const selectedGymId = storage.get("gymbro-gym", "downtown");
  let workouts = storage.get("gymbro-workouts", WORKOUTS);
  const gymSelect = document.getElementById("gym-select");
  const toast = document.getElementById("toast");

  document.title = STARTUP.name;
  document.getElementById("brand-name").lastChild.textContent = STARTUP.name;

  GYMS.forEach(function (gym) {
    const option = document.createElement("option");
    option.value = gym.id;
    option.textContent = gym.name;
    option.selected = gym.id === selectedGymId;
    gymSelect.appendChild(option);
  });

  function currentGym() {
    return GYMS.find(function (gym) { return gym.id === gymSelect.value; }) || GYMS[0];
  }

  function showView() {
    const requested = (window.location.hash || "#home").slice(1);
    const current = ["home", "workouts", "compare", "friends", "about"].indexOf(requested) !== -1 ? requested : "home";
    document.querySelectorAll("[data-view]").forEach(function (view) { view.hidden = view.id !== current; });
    document.querySelectorAll("nav a").forEach(function (link) {
      link.toggleAttribute("aria-current", link.getAttribute("href") === "#" + current);
    });
    window.scrollTo(0, 0);
  }

  function renderGym() {
    const gym = currentGym();
    const percent = Math.round((gym.occupancy / gym.capacity) * 100);
    document.getElementById("occupancy-number").textContent = gym.occupancy;
    document.getElementById("occupancy-label").textContent = gym.label;
    document.getElementById("best-time").textContent = gym.bestTime;
    document.getElementById("occupancy-meter").style.width = percent + "%";
    storage.set("gymbro-gym", gym.id);
  }

  function renderCheckin() {
    const title = document.getElementById("checkin-title");
    const copy = document.getElementById("checkin-copy");
    const button = document.getElementById("checkin-button");
    const icon = document.getElementById("status-icon");
    title.textContent = isCheckedIn ? "You’re at the gym" : "Are you at the gym?";
    copy.textContent = isCheckedIn ? "Your friends can see that you’re training right now." : "Let friends know you’re training. You can turn this off anytime.";
    button.textContent = isCheckedIn ? "Check out" : "I’m at the gym";
    button.classList.toggle("is-active", isCheckedIn);
    icon.textContent = isCheckedIn ? "✓" : "○";
    icon.classList.toggle("is-active", isCheckedIn);
  }

  function friendCard(friend, compact) {
    const card = document.createElement("article");
    card.className = compact ? "friend-card compact-card" : "friend-card";
    const avatar = document.createElement("span");
    avatar.className = "friend-avatar " + friend.color;
    avatar.textContent = friend.initials;
    const content = document.createElement("div");
    content.className = "friend-content";
    const name = document.createElement("strong");
    name.textContent = friend.name;
    const status = document.createElement("span");
    status.className = friend.active ? "friend-status active" : "friend-status";
    status.textContent = friend.active ? "● " + friend.status : friend.status;
    const detail = document.createElement("small");
    detail.textContent = friend.detail;
    content.append(name, status, detail);
    card.append(avatar, content);
    if (!compact) {
      const button = document.createElement("button");
      button.className = "more-button";
      button.type = "button";
      button.textContent = friend.active ? "Say hi" : "Nudge";
      button.setAttribute("aria-label", friend.active ? "Say hi to " + friend.name : "Prompt " + friend.name + " to work out");
      button.addEventListener("click", function () {
        showToast(friend.active ? "A wave was sent to " + friend.name.split(" ")[0] + "!" : "Workout prompt sent to " + friend.name.split(" ")[0] + ".");
      });
      card.appendChild(button);
    }
    return card;
  }

  function renderFriends() {
    const preview = document.getElementById("friends-preview");
    preview.replaceChildren.apply(preview, FRIENDS.filter(function (friend) { return friend.active; }).map(function (friend) { return friendCard(friend, true); }));
    const query = document.getElementById("friend-search").value.trim().toLowerCase();
    const matches = FRIENDS.filter(function (friend) { return friend.name.toLowerCase().indexOf(query) !== -1; });
    const list = document.getElementById("friends-list");
    list.replaceChildren.apply(list, matches.map(function (friend) { return friendCard(friend, false); }));
    document.getElementById("friend-empty").hidden = matches.length > 0;
    document.getElementById("friend-count").textContent = FRIENDS.filter(function (friend) { return friend.active; }).length + " friends active now";
  }

  function formatWorkoutDate(date) {
    return new Date(date + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function getWorkoutStreak() {
    const dates = workouts.map(function (workout) { return workout.date; });
    let streak = 0;
    const date = new Date();
    while (dates.indexOf(date.toISOString().slice(0, 10)) !== -1) {
      streak += 1;
      date.setDate(date.getDate() - 1);
    }
    return streak;
  }

  function renderWorkouts() {
    const list = document.getElementById("workout-list");
    const sorted = workouts.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    list.replaceChildren.apply(list, sorted.map(function (workout) {
      const item = document.createElement("article");
      item.className = "workout-item";
      const details = document.createElement("div");
      details.className = "workout-details";
      const name = document.createElement("strong");
      name.textContent = workout.name;
      const meta = document.createElement("span");
      meta.textContent = workout.type + " · " + formatWorkoutDate(workout.date);
      details.append(name, meta);
      const duration = document.createElement("span");
      duration.className = "workout-duration";
      duration.textContent = workout.duration + " min";
      const remove = document.createElement("button");
      remove.className = "remove-workout";
      remove.type = "button";
      remove.setAttribute("aria-label", "Delete " + workout.name);
      remove.textContent = "×";
      remove.addEventListener("click", function () {
        workouts = workouts.filter(function (entry) { return entry.id !== workout.id; });
        storage.set("gymbro-workouts", workouts);
        renderWorkouts();
      });
      item.append(details, duration, remove);
      return item;
    }));
    document.getElementById("workout-empty").hidden = sorted.length > 0;
    document.getElementById("workout-count").textContent = workouts.length;
    document.getElementById("workout-minutes").textContent = workouts.reduce(function (total, workout) { return total + workout.duration; }, 0);
    document.getElementById("workout-streak").textContent = getWorkoutStreak();
  }

  function renderComparison() {
    const friendStats = FRIEND_WORKOUTS.map(function (entry) {
      return Object.assign({}, entry, { friend: FRIENDS.find(function (friend) { return friend.id === entry.friendId; }) });
    });
    const yourMinutes = workouts.reduce(function (total, workout) { return total + workout.duration; }, 0);
    const averageMinutes = friendStats.length ? Math.round(friendStats.reduce(function (total, entry) { return total + entry.minutes; }, 0) / friendStats.length) : 0;
    const maxMinutes = Math.max(yourMinutes, ...friendStats.map(function (entry) { return entry.minutes; }), 1);
    const bars = document.getElementById("compare-bars");
    const entries = [{ name: "You", minutes: yourMinutes, color: "you" }].concat(friendStats.map(function (entry) {
      return { name: entry.friend.name.split(" ")[0], minutes: entry.minutes, color: entry.friend.color };
    }));
    bars.replaceChildren.apply(bars, entries.map(function (entry) {
      const row = document.createElement("div");
      row.className = "compare-bar-row";
      const label = document.createElement("span");
      label.textContent = entry.name;
      const track = document.createElement("span");
      track.className = "compare-bar-track";
      const fill = document.createElement("span");
      fill.className = "compare-bar-fill " + entry.color;
      fill.style.width = Math.round((entry.minutes / maxMinutes) * 100) + "%";
      track.appendChild(fill);
      const value = document.createElement("strong");
      value.textContent = entry.minutes + "m";
      row.append(label, track, value);
      return row;
    }));
    document.getElementById("compare-your-workouts").textContent = workouts.length;
    document.getElementById("compare-your-minutes").textContent = yourMinutes;
    document.getElementById("compare-friend-average").textContent = averageMinutes;
    document.getElementById("compare-note").textContent = yourMinutes >= averageMinutes ? "You’re ahead of your friends’ average this week." : "You’re close to your friends’ average. One more session could get you there.";

    document.getElementById("compare-friends").replaceChildren.apply(document.getElementById("compare-friends"), friendStats.map(function (entry) {
      const card = document.createElement("article");
      card.className = "compare-friend card";
      const friend = entry.friend;
      const avatar = document.createElement("span");
      avatar.className = "friend-avatar " + friend.color;
      avatar.textContent = friend.initials;
      const details = document.createElement("div");
      details.className = "compare-friend-details";
      const name = document.createElement("strong");
      name.textContent = friend.name;
      const summary = document.createElement("span");
      summary.textContent = entry.workouts + " workouts · " + entry.minutes + " minutes";
      const latest = document.createElement("small");
      latest.textContent = entry.lastWorkout + " · " + entry.lastType;
      details.append(name, summary, latest);
      card.append(avatar, details);
      return card;
    }));
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.setTimeout(function () { toast.classList.remove("visible"); }, 2600);
  }

  document.getElementById("checkin-button").addEventListener("click", function () {
    isCheckedIn = !isCheckedIn;
    storage.set("gymbro-checked-in", isCheckedIn);
    renderCheckin();
    showToast(isCheckedIn ? "You’re checked in. Your friends can see you’re training." : "You’re checked out. Your status is now private.");
  });
  gymSelect.addEventListener("change", renderGym);
  document.getElementById("friend-search").addEventListener("input", renderFriends);
  document.getElementById("workout-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("workout-name").value.trim();
    const duration = Number(document.getElementById("workout-duration").value);
    if (!name || !Number.isInteger(duration) || duration < 1) return;
    workouts.push({
      id: Date.now(),
      name: name,
      type: document.getElementById("workout-type").value,
      duration: duration,
      date: document.getElementById("workout-date").value
    });
    storage.set("gymbro-workouts", workouts);
    event.target.reset();
    document.getElementById("workout-date").value = new Date().toISOString().slice(0, 10);
    renderWorkouts();
    renderComparison();
    showToast("Workout saved to your training log.");
  });
  document.getElementById("add-friend-button").addEventListener("click", function () { showToast("Friend invites will be available in the full app."); });
  document.getElementById("profile-button").addEventListener("click", function () { showToast("Profile settings are coming soon."); });
  document.getElementById("sponsor-button").addEventListener("click", function () { showToast("Sponsored recommendations will open here."); });
  window.addEventListener("hashchange", showView);

  renderGym();
  renderCheckin();
  renderFriends();
  document.getElementById("workout-date").value = new Date().toISOString().slice(0, 10);
  renderWorkouts();
  renderComparison();
  showView();
})();
