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
  let calorieEntries = storage.get("gymbro-calorie-entries", CALORIE_ENTRIES);
  let weightEntries = storage.get("gymbro-weight-entries", []);
  let goalWeight = storage.get("gymbro-goal-weight", null);
  let directMessages = storage.get("gymbro-direct-messages", DIRECT_MESSAGES);
  let activeConversationId = 1;
  const gymSelect = document.getElementById("gym-select");
  const toast = document.getElementById("toast");
  const mobileNav = document.getElementById("mobile-nav-select");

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
    const current = ["home", "workouts", "compare", "marketplace", "friends", "about"].indexOf(requested) !== -1 ? requested : "home";
    document.querySelectorAll("[data-view]").forEach(function (view) { view.hidden = view.id !== current; });
    document.querySelectorAll("nav a").forEach(function (link) {
      if (link.getAttribute("href") === "#" + current) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    mobileNav.value = current;
    window.scrollTo(0, 0);
  }

  function marketplaceCard(listing) {
    const card = document.createElement("article");
    card.className = "marketplace-card";
    const visual = document.createElement("div");
    visual.className = "marketplace-visual " + listing.color;
    visual.textContent = listing.category === "Accessories" ? "◎" : listing.category === "Recovery" ? "◌" : listing.category === "Cardio" ? "↗" : "✦";
    visual.setAttribute("aria-hidden", "true");

    const content = document.createElement("div");
    content.className = "marketplace-content";
    const category = document.createElement("span");
    category.className = "card-kicker";
    category.textContent = listing.category;
    const title = document.createElement("h2");
    title.textContent = listing.title;
    const details = document.createElement("p");
    details.textContent = listing.condition + " · " + listing.location;
    const seller = document.createElement("span");
    seller.className = "marketplace-seller";
    seller.textContent = "Listed by " + listing.seller;
    content.append(category, title, details, seller);

    const footer = document.createElement("div");
    footer.className = "marketplace-card-footer";
    const price = document.createElement("strong");
    price.className = "marketplace-price";
    price.textContent = "$" + listing.price;
    const button = document.createElement("button");
    button.className = "more-button";
    button.type = "button";
    button.textContent = "View listing";
    button.addEventListener("click", function () {
      openActionDialog({
        kicker: "Marketplace listing",
        title: listing.title,
        confirmText: "I'm interested",
        details: [
          listing.category + " · " + listing.condition,
          "$" + listing.price + " · " + listing.location,
          "Listed by " + listing.seller
        ],
        successMessage: "Interest noted for " + listing.title + ". This is a local prototype."
      });
    });
    footer.append(price, button);
    card.append(visual, content, footer);
    return card;
  }

  function renderMarketplace() {
    const query = document.getElementById("marketplace-search").value.trim().toLowerCase();
    const category = document.getElementById("marketplace-category").value;
    const matches = MARKETPLACE_LISTINGS.filter(function (listing) {
      const searchable = (listing.title + " " + listing.category + " " + listing.condition + " " + listing.location).toLowerCase();
      return (category === "all" || listing.category === category) && searchable.indexOf(query) !== -1;
    });
    document.getElementById("marketplace-list").replaceChildren.apply(
      document.getElementById("marketplace-list"),
      matches.map(marketplaceCard)
    );
    document.getElementById("marketplace-count").textContent = matches.length + (matches.length === 1 ? " listing" : " listings");
    document.getElementById("marketplace-empty").hidden = matches.length > 0;
  }

  function renderGym() {
    const gym = currentGym();
    const percent = Math.round((gym.occupancy / gym.capacity) * 100);
    document.getElementById("occupancy-number").textContent = gym.occupancy;
    document.getElementById("occupancy-label").textContent = gym.label;
    document.getElementById("best-time").textContent = gym.bestTime;
    document.getElementById("current-vibe").textContent = gym.currentVibe;
    document.getElementById("peak-vibe").textContent = gym.peakVibe;
    document.getElementById("wait-detail").textContent = gym.waitDetail;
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
      const actions = document.createElement("div");
      actions.className = "friend-actions";
      const messageButton = document.createElement("button");
      messageButton.className = "more-button";
      messageButton.type = "button";
      messageButton.textContent = "Message";
      messageButton.setAttribute("aria-label", "Message " + friend.name);
      messageButton.addEventListener("click", function () {
        activeConversationId = friend.id;
        renderDirectMessages();
        document.getElementById("direct-messages-title").scrollIntoView({ behavior: "smooth", block: "start" });
      });
      const button = document.createElement("button");
      button.className = "more-button";
      button.type = "button";
      button.textContent = friend.active ? "Say hi" : "Nudge";
      button.setAttribute("aria-label", friend.active ? "Say hi to " + friend.name : "Prompt " + friend.name + " to work out");
      button.addEventListener("click", function () {
        openMessageDialog(friend, button);
      });
      actions.append(messageButton, button);
      card.appendChild(actions);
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

  function renderDirectMessages() {
    const friend = FRIENDS.find(function (entry) { return entry.id === activeConversationId; }) || FRIENDS[0];
    activeConversationId = friend.id;
    const conversationList = document.getElementById("conversation-list");
    conversationList.replaceChildren();

    FRIENDS.forEach(function (entry) {
      const messages = directMessages[entry.id] || [];
      const latest = messages.length ? messages[messages.length - 1].text : "Start a conversation";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "conversation-button" + (entry.id === activeConversationId ? " is-active" : "");
      const avatar = document.createElement("span");
      avatar.className = "friend-avatar " + entry.color;
      avatar.textContent = entry.initials;
      const copy = document.createElement("span");
      const name = document.createElement("strong");
      name.textContent = entry.name;
      const preview = document.createElement("span");
      preview.textContent = latest;
      copy.append(name, preview);
      button.append(avatar, copy);
      button.addEventListener("click", function () {
        activeConversationId = entry.id;
        renderDirectMessages();
      });
      conversationList.appendChild(button);
    });

    const header = document.getElementById("conversation-header");
    header.replaceChildren();
    const headerCopy = document.createElement("div");
    const headerName = document.createElement("strong");
    headerName.textContent = friend.name;
    const headerStatus = document.createElement("span");
    headerStatus.textContent = friend.active ? "● Active at the gym" : friend.status;
    headerCopy.append(headerName, headerStatus);
    header.appendChild(headerCopy);

    const thread = document.getElementById("message-thread");
    thread.replaceChildren();
    const messages = directMessages[activeConversationId] || [];
    if (!messages.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No messages yet. Say hello.";
      thread.appendChild(empty);
    } else {
      messages.forEach(function (message) {
        const bubble = document.createElement("div");
        bubble.className = "chat-message" + (message.from === "you" ? " you" : "");
        bubble.textContent = message.text;
        const time = document.createElement("span");
        time.textContent = message.time;
        bubble.appendChild(time);
        thread.appendChild(bubble);
      });
    }
    thread.scrollTop = thread.scrollHeight;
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

  function renderCalories() {
    const today = new Date().toISOString().slice(0, 10);
    const todayTotal = calorieEntries.reduce(function (total, entry) {
      return entry.date === today ? total + entry.calories : total;
    }, 0);
    const remaining = DAILY_CALORIE_GOAL - todayTotal;
    const progress = Math.min((todayTotal / DAILY_CALORIE_GOAL) * 100, 100);
    document.getElementById("calorie-total").textContent = todayTotal.toLocaleString();
    document.getElementById("calorie-remaining").textContent = remaining >= 0
      ? remaining.toLocaleString() + " left"
      : Math.abs(remaining).toLocaleString() + " over goal";
    const calorieMeter = document.getElementById("calorie-meter");
    calorieMeter.style.width = progress + "%";
    calorieMeter.parentElement.setAttribute("aria-valuenow", todayTotal);
    calorieMeter.parentElement.setAttribute("aria-valuetext", todayTotal.toLocaleString() + " of " + DAILY_CALORIE_GOAL.toLocaleString() + " calories");
    document.getElementById("calorie-progress-label").textContent = todayTotal.toLocaleString() + " of " + DAILY_CALORIE_GOAL.toLocaleString() + " kcal";
    document.getElementById("calorie-note").textContent = todayTotal === 0
      ? "Start with your first meal or snack."
      : remaining >= 0
        ? "You’re on track with your daily target."
        : "You’ve reached today’s target. Keep your routine feeling balanced.";

    const list = document.getElementById("calorie-list");
    const sorted = calorieEntries.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || b.id - a.id; });
    list.replaceChildren.apply(list, sorted.map(function (entry) {
      const item = document.createElement("article");
      item.className = "calorie-item";
      const details = document.createElement("div");
      details.className = "calorie-details";
      const food = document.createElement("strong");
      food.textContent = entry.food;
      const date = document.createElement("span");
      date.textContent = formatWorkoutDate(entry.date);
      details.append(food, date);
      const amount = document.createElement("span");
      amount.className = "calorie-amount";
      amount.textContent = entry.calories.toLocaleString() + " kcal";
      const remove = document.createElement("button");
      remove.className = "remove-calorie";
      remove.type = "button";
      remove.setAttribute("aria-label", "Delete " + entry.food);
      remove.textContent = "×";
      remove.addEventListener("click", function () {
        calorieEntries = calorieEntries.filter(function (savedEntry) { return savedEntry.id !== entry.id; });
        storage.set("gymbro-calorie-entries", calorieEntries);
        renderCalories();
      });
      item.append(details, amount, remove);
      return item;
    }));
    document.getElementById("calorie-empty").hidden = sorted.length > 0;
  }

  function renderWeights() {
    const sorted = weightEntries.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || b.id - a.id; });
    const latest = sorted[0];
    document.getElementById("weight-current").textContent = latest ? Number(latest.weight).toLocaleString(undefined, { maximumFractionDigits: 1 }) + " lb" : "Not logged";
    document.getElementById("weight-current-date").textContent = latest
      ? "Latest weigh-in · " + formatWorkoutDate(latest.date)
      : "Add a weigh-in to start your log.";
    document.getElementById("goal-weight").value = goalWeight === null ? "" : goalWeight;
    document.getElementById("weight-goal-progress").textContent = !goalWeight
      ? "Goal weight is optional."
      : latest
        ? Number(latest.weight) === Number(goalWeight)
          ? "Your latest weigh-in matches your goal."
          : Math.abs(Number(latest.weight) - Number(goalWeight)).toLocaleString(undefined, { maximumFractionDigits: 1 }) + " lb from your goal."
        : "Add a weigh-in to compare it with your goal.";

    const list = document.getElementById("weight-list");
    list.replaceChildren.apply(list, sorted.map(function (entry) {
      const item = document.createElement("article");
      item.className = "weight-item";
      const details = document.createElement("div");
      details.className = "weight-details";
      const label = document.createElement("strong");
      label.textContent = "Weigh-in";
      const date = document.createElement("span");
      date.textContent = formatWorkoutDate(entry.date);
      details.append(label, date);
      const amount = document.createElement("span");
      amount.className = "weight-entry-value";
      amount.textContent = Number(entry.weight).toLocaleString(undefined, { maximumFractionDigits: 1 }) + " lb";
      const remove = document.createElement("button");
      remove.className = "remove-weight";
      remove.type = "button";
      remove.setAttribute("aria-label", "Delete weigh-in from " + formatWorkoutDate(entry.date));
      remove.textContent = "×";
      remove.addEventListener("click", function () {
        weightEntries = weightEntries.filter(function (savedEntry) { return savedEntry.id !== entry.id; });
        storage.set("gymbro-weight-entries", weightEntries);
        renderWeights();
      });
      item.append(details, amount, remove);
      return item;
    }));
    document.getElementById("weight-empty").hidden = sorted.length > 0;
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

  const actionDialog = document.getElementById("action-dialog");
  const actionDialogContent = document.getElementById("action-dialog-content");
  let actionSuccessMessage = "";

  function openActionDialog(config) {
    actionSuccessMessage = config.successMessage;
    document.getElementById("action-dialog-kicker").textContent = config.kicker;
    document.getElementById("action-dialog-title").textContent = config.title;
    document.getElementById("action-dialog-confirm").textContent = config.confirmText;
    actionDialogContent.replaceChildren();

    if (config.details) {
      config.details.forEach(function (detail) {
        const paragraph = document.createElement("p");
        paragraph.textContent = detail;
        actionDialogContent.appendChild(paragraph);
      });
    }

    if (config.fields) {
      const fields = document.createElement("div");
      fields.className = "action-dialog-fields";
      config.fields.forEach(function (field) {
        const label = document.createElement("label");
        label.className = "form-field";
        const labelText = document.createElement("span");
        labelText.textContent = field.label;
        const input = field.options
          ? document.createElement("select")
          : document.createElement("input");
        input.name = field.name;
        input.required = true;
        if (field.options) {
          field.options.forEach(function (optionText) {
            const option = document.createElement("option");
            option.textContent = optionText;
            input.appendChild(option);
          });
        } else {
          input.type = field.type || "text";
          input.placeholder = field.placeholder || "";
          if (field.min) input.min = field.min;
          if (field.max) input.max = field.max;
        }
        label.append(labelText, input);
        fields.appendChild(label);
      });
      actionDialogContent.appendChild(fields);
    }
    actionDialog.showModal();
  }

  function closeActionDialog() {
    actionDialog.close();
  }

  document.getElementById("action-dialog-close").addEventListener("click", closeActionDialog);
  document.getElementById("action-dialog-cancel").addEventListener("click", closeActionDialog);
  actionDialog.addEventListener("click", function (event) {
    if (event.target === actionDialog) closeActionDialog();
  });
  document.getElementById("action-dialog-form").addEventListener("submit", function (event) {
    event.preventDefault();
    closeActionDialog();
    showToast(actionSuccessMessage);
  });

  let messageRecipient = null;
  let messageTrigger = null;
  const messageDialog = document.getElementById("message-dialog");
  const messageOptions = document.getElementById("message-options");

  function openMessageDialog(friend, trigger) {
    messageRecipient = friend;
    messageTrigger = trigger;
    const firstName = friend.name.split(" ")[0];
    const isSayHi = friend.active;
    const messages = isSayHi
      ? [
          "Hey " + firstName + "! Great to see you at the gym.",
          "Want to team up for a set?",
          "Good work today — keep it up!"
        ]
      : [
          "Hey " + firstName + ", ready for today’s workout?",
          "Want to get a session in together?",
          "One more workout this week — you’ve got this!"
        ];
    document.getElementById("message-dialog-kicker").textContent = isSayHi ? "Say hi" : "Send a workout nudge";
    document.getElementById("message-dialog-title").textContent = "Message " + friend.name;
    messageOptions.replaceChildren();
    messages.forEach(function (message, index) {
      const label = document.createElement("label");
      label.className = "message-option";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "quick-message";
      radio.value = message;
      radio.checked = index === 0;
      const text = document.createElement("span");
      text.textContent = message;
      label.append(radio, text);
      messageOptions.appendChild(label);
    });
    messageDialog.showModal();
  }

  function closeMessageDialog() {
    messageDialog.close();
  }

  document.getElementById("message-dialog-close").addEventListener("click", closeMessageDialog);
  document.getElementById("message-dialog-cancel").addEventListener("click", closeMessageDialog);
  messageDialog.addEventListener("click", function (event) {
    if (event.target === messageDialog) closeMessageDialog();
  });
  document.getElementById("message-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const selected = messageOptions.querySelector("input[name=\"quick-message\"]:checked");
    if (!selected || !messageRecipient) return;
    const recipientName = messageRecipient.name.split(" ")[0];
    const messageSent = messageRecipient.active
      ? "Message sent to " + recipientName + ": “" + selected.value + "”"
      : "Nudge sent to " + recipientName + ": “" + selected.value + "”";
    if (messageTrigger) {
      const sentButton = messageTrigger;
      const originalLabel = messageRecipient.active ? "Say hi" : "Nudge";
      sentButton.textContent = "Sent ✓";
      sentButton.classList.add("is-sent");
      sentButton.disabled = true;
      window.setTimeout(function () {
        sentButton.textContent = originalLabel;
        sentButton.classList.remove("is-sent");
        sentButton.disabled = false;
      }, 2600);
    }
    closeMessageDialog();
    showToast(messageSent);
  });

  function clearWorkoutSaveMessage() {
    document.getElementById("workout-save-message").textContent = "";
  }

  document.querySelectorAll(".duration-preset").forEach(function (button) {
    button.addEventListener("click", function () {
      const duration = document.getElementById("workout-duration");
      duration.value = button.dataset.duration;
      document.querySelectorAll(".duration-preset").forEach(function (preset) {
        preset.classList.toggle("is-active", preset === button);
      });
      clearWorkoutSaveMessage();
    });
  });

  document.getElementById("workout-duration").addEventListener("input", function () {
    document.querySelectorAll(".duration-preset").forEach(function (preset) {
      preset.classList.toggle("is-active", preset.dataset.duration === document.getElementById("workout-duration").value);
    });
    clearWorkoutSaveMessage();
  });

  document.getElementById("checkin-button").addEventListener("click", function () {
    isCheckedIn = !isCheckedIn;
    storage.set("gymbro-checked-in", isCheckedIn);
    renderCheckin();
    showToast(isCheckedIn ? "You’re checked in. Your friends can see you’re training." : "You’re checked out. Your status is now private.");
  });
  gymSelect.addEventListener("change", renderGym);
  document.getElementById("friend-search").addEventListener("input", renderFriends);
  document.getElementById("message-compose").addEventListener("submit", function (event) {
    event.preventDefault();
    const input = document.getElementById("direct-message-input");
    const text = input.value.trim();
    if (!text) return;
    if (!directMessages[activeConversationId]) directMessages[activeConversationId] = [];
    const now = new Date();
    const time = now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    directMessages[activeConversationId].push({ from: "you", text: text, time: time });
    storage.set("gymbro-direct-messages", directMessages);
    input.value = "";
    renderDirectMessages();
    const friend = FRIENDS.find(function (entry) { return entry.id === activeConversationId; });
    showToast("Message sent to " + friend.name.split(" ")[0] + ".");
  });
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
    document.querySelectorAll(".duration-preset").forEach(function (preset) {
      preset.classList.remove("is-active");
    });
    document.getElementById("workout-save-message").textContent = "Workout saved successfully.";
    renderWorkouts();
    renderComparison();
    showToast("Workout saved to your training log.");
  });
  document.getElementById("calorie-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const food = document.getElementById("calorie-food").value.trim();
    const calories = Number(document.getElementById("calorie-amount").value);
    const date = document.getElementById("calorie-date").value;
    if (!food || !Number.isInteger(calories) || calories < 1 || calories > 10000 || !date) return;
    calorieEntries.push({ id: Date.now(), food: food, calories: calories, date: date });
    storage.set("gymbro-calorie-entries", calorieEntries);
    event.target.reset();
    document.getElementById("calorie-date").value = new Date().toISOString().slice(0, 10);
    renderCalories();
    showToast("Calorie entry saved to your daily log.");
  });
  document.getElementById("weight-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const weight = Number(document.getElementById("weight-amount").value);
    const date = document.getElementById("weight-date").value;
    if (!Number.isFinite(weight) || weight < 1 || weight > 1000 || !date) return;
    weightEntries.push({ id: Date.now(), weight: weight, date: date });
    storage.set("gymbro-weight-entries", weightEntries);
    event.target.reset();
    document.getElementById("weight-date").value = new Date().toISOString().slice(0, 10);
    renderWeights();
    showToast("Weigh-in saved to your local log.");
  });
  document.getElementById("weight-goal-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const input = document.getElementById("goal-weight");
    const status = document.getElementById("weight-goal-status");
    const value = input.value.trim();
    if (!value) {
      goalWeight = null;
      storage.set("gymbro-goal-weight", goalWeight);
      status.textContent = "Goal weight cleared.";
      renderWeights();
      return;
    }
    const weight = Number(value);
    if (!Number.isFinite(weight) || weight < 1 || weight > 1000) return;
    goalWeight = weight;
    storage.set("gymbro-goal-weight", goalWeight);
    status.textContent = "Goal weight saved.";
    renderWeights();
  });
  document.getElementById("marketplace-search").addEventListener("input", renderMarketplace);
  document.getElementById("marketplace-category").addEventListener("change", renderMarketplace);
  document.getElementById("sell-equipment-button").addEventListener("click", function () {
    openActionDialog({
      kicker: "Sell gym equipment",
      title: "Create a local listing",
      confirmText: "Create listing",
      fields: [
        { name: "item", label: "Equipment name", placeholder: "e.g. Adjustable dumbbells" },
        { name: "category", label: "Category", options: ["Strength", "Cardio", "Accessories", "Recovery"] },
        { name: "price", label: "Asking price ($)", type: "number", min: "1", max: "10000", placeholder: "85" }
      ],
      successMessage: "Equipment listing created in this local prototype."
    });
  });
  document.getElementById("sell-clothing-button").addEventListener("click", function () {
    openActionDialog({
      kicker: "Sell clothing or footwear",
      title: "Create a clothing listing",
      confirmText: "Create listing",
      fields: [
        { name: "item", label: "Item name", placeholder: "e.g. Running shoes" },
        { name: "condition", label: "Condition", options: ["Like new", "Good", "Gently used"] },
        { name: "price", label: "Asking price ($)", type: "number", min: "1", max: "10000", placeholder: "40" }
      ],
      successMessage: "Clothing or footwear listing created in this local prototype."
    });
  });
  document.getElementById("add-friend-button").addEventListener("click", function () {
    openActionDialog({
      kicker: "Friends",
      title: "Add a gym friend",
      confirmText: "Send invite",
      fields: [
        { name: "friend-name", label: "Friend's name", placeholder: "e.g. Jordan Blake" },
        { name: "friend-gym", label: "Gym", options: ["GymBro Downtown", "GymBro Northside", "GymBro Harbour"] }
      ],
      successMessage: "Friend invite sent in this local prototype."
    });
  });
  document.getElementById("profile-button").addEventListener("click", function () { showToast("Profile settings are coming soon."); });
  document.getElementById("sponsor-button").addEventListener("click", function () { showToast("Sponsored recommendations will open here."); });
  mobileNav.addEventListener("change", function () {
    window.location.hash = mobileNav.value;
  });
  window.addEventListener("hashchange", showView);

  renderGym();
  renderCheckin();
  renderFriends();
  renderDirectMessages();
  document.getElementById("workout-date").value = new Date().toISOString().slice(0, 10);
  renderWorkouts();
  document.getElementById("calorie-date").value = new Date().toISOString().slice(0, 10);
  renderCalories();
  document.getElementById("weight-date").value = new Date().toISOString().slice(0, 10);
  renderWeights();
  renderMarketplace();
  renderComparison();
  showView();
})();
