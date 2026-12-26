
console.log("Welcome to Flowzen AI!");

const API_URL = "http://localhost:8080/api/auth";

// ===============================
// REGISTRATION FUNCTIONALITY
// ===============================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const fullName = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const registerData = {
            fullName: fullName,
            email: email,
            password: password
        };

        try {

            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(registerData)
            });

            const result = await response.text();

            if (response.ok) {

                alert("Registration Successful! Please Login.");

                window.location.href = "index.html";

            } else {

                alert("Registration Failed: " + result);

            }

        } catch (error) {

            alert("Unable to connect to Backend. Please check if Backend is running.");

            console.error(error);

        }

    });

}


// ===============================
// LOGIN FUNCTIONALITY
// ===============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const loginData = {
            email: email,
            password: password
        };

        try {

            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(loginData)
            });

            const responseText = await response.text();

            let result;

            try {
                result = JSON.parse(responseText);
            } catch (error) {
                result = {
                    message: responseText
                };
            }

            if (response.ok) {

                localStorage.setItem("token", result.token);
                localStorage.setItem("email", result.email);
                localStorage.setItem("fullName", result.fullName);
                localStorage.setItem("role", result.role);

                alert("Login Successful! Welcome to Flowzen AI.");

                if (result.role === "ADMIN") {
                    window.location.href = "admin-dashboard.html";
                } else {
                    window.location.href = "dashboard.html";
                }

            } else {

                alert(result.message || "Invalid email or password!");

            }

        } catch (error) {

            alert("Unable to connect to Backend. Please check if Backend is running.");

            console.error(error);

        }

    });

}
// Dashboard Login Protection
if (window.location.pathname.endsWith("dashboard.html")) {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        window.location.href = "index.html";
    }
}

// Login Protection for Other Pages

const protectedPages = [
    "tasks.html",
    "notes.html",
    "chatbot.html",
    "reminders.html"
];

const currentPage = window.location.pathname.split("/").pop();

if (
    protectedPages.includes(currentPage) &&
    !localStorage.getItem("token")
) {
    alert("Please login first!");
    window.location.href = "index.html";
}

// Logout Function
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("email");

    alert("You have logged out successfully!");
    window.location.href = "index.html";
}

// ===============================
// TASK FUNCTIONALITY
// ===============================

// ===============================
// TASK FUNCTIONALITY
// ===============================

const TASK_API_URL = "http://localhost:8080/api/tasks";

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");


// Load All Tasks
async function loadTasks() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        window.location.href = "index.html";
        return;
    }

    try {
        const response = await fetch(TASK_API_URL, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load tasks");
        }

        const tasks = await response.json();

        // Get Search and Filter Values
        const searchText = document.getElementById("taskSearch").value
            .toLowerCase().trim();

        const statusFilter = document.getElementById("taskStatusFilter").value;

        const priorityFilter = document.getElementById("taskPriorityFilter").value;

// Filter Tasks
        const filteredTasks = tasks.filter(function(task) {

            const matchesSearch = (task.title || "")
                .toLowerCase().includes(searchText);

            const matchesStatus = statusFilter === "ALL" ||
                (task.status || "PENDING").toUpperCase() === statusFilter;

            const matchesPriority = priorityFilter === "ALL" ||
                (task.priority || "MEDIUM").toUpperCase() === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });

        taskList.innerHTML = "";

        if (tasks.length === 0) {
            taskList.textContent = "No tasks added yet.";
            return;
        }

        if (filteredTasks.length === 0) {
            taskList.textContent = "No matching tasks found.";
            return;
        }

        filteredTasks.forEach(function(task) {

            const taskCard = document.createElement("div");
            taskCard.className = "task-item-card";
            taskCard.style.marginTop = "15px";

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description = document.createElement("p");
            description.textContent = task.description || "No description";

            const dueDate = document.createElement("p");
            dueDate.className = "task-due-date";
            dueDate.textContent = "📅 Due Date: " + (task.dueDate || "Not set");

            const priority = document.createElement("span");
            priority.className = "task-priority-badge " + (task.priority || "MEDIUM").toLowerCase();
            priority.textContent = "Priority: " + (task.priority || "MEDIUM");

            const status = document.createElement("span");
            status.className = "task-status-badge " + (task.status || "PENDING").toLowerCase();
            status.textContent = "Status: " + (task.status || "PENDING");

            // Edit Button
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.type = "button";

            editButton.addEventListener("click", function() {
                editTask(task);
            });

            // Delete Button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.type = "button";
            deleteButton.style.marginLeft = "10px";

            deleteButton.addEventListener("click", function() {
                deleteTask(task.id);
            });

            taskCard.appendChild(title);
            taskCard.appendChild(description);
            taskCard.appendChild(dueDate);
            taskCard.appendChild(priority);
            taskCard.appendChild(status);

// Mark as Completed Button
            if ((task.status || "PENDING").toUpperCase() !== "COMPLETED") {

                const completeButton = document.createElement("button");
                completeButton.textContent = "✓ Mark as Completed";
                completeButton.type = "button";
                completeButton.style.marginLeft = "10px";

                completeButton.addEventListener("click", function() {
                    completeTask(task);
                });

                taskCard.appendChild(completeButton);
            }

            taskCard.appendChild(editButton);
            taskCard.appendChild(deleteButton);

            taskList.appendChild(taskCard);
        });

    } catch (error) {
        console.error(error);
        taskList.textContent = "Unable to load tasks.";
    }
}

// Task Search and Filter Events
const taskSearchInput = document.getElementById("taskSearch");

if (taskSearchInput) {

    taskSearchInput.addEventListener("input", loadTasks);

    document.getElementById("taskStatusFilter")
        .addEventListener("change", loadTasks);

    document.getElementById("taskPriorityFilter")
        .addEventListener("change", loadTasks);

    document.getElementById("clearTaskFilters")
        .addEventListener("click", function() {

            taskSearchInput.value = "";

            document.getElementById("taskStatusFilter").value = "ALL";

            document.getElementById("taskPriorityFilter").value = "ALL";

            loadTasks();
        });
}

// Add New Task
if (taskForm) {

    taskForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("token");

        const taskData = {
            title: document.getElementById("taskTitle").value,
            description: document.getElementById("taskDescription").value,
            dueDate: document.getElementById("taskDueDate").value || null,
            priority: document.getElementById("taskPriority").value
        };

        try {
            const response = await fetch(TASK_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify(taskData)
            });

            if (response.ok) {
                alert("Task Added Successfully!");
                taskForm.reset();
                loadTasks();
            } else {
                const message = await response.text();
                alert("Unable to add task: " + message);
            }

        } catch (error) {
            alert("Backend connection failed.");
            console.error(error);
        }
    });
}


// Edit Task
async function editTask(task) {

    const title = prompt("Enter Task Title:", task.title);
    if (title === null) return;

    const description = prompt("Enter Description:", task.description || "");
    if (description === null) return;

    const dueDate = prompt("Enter Due Date (YYYY-MM-DD):", task.dueDate || "");
    if (dueDate === null) return;

    const priority = prompt("Enter Priority (LOW, MEDIUM, HIGH):", task.priority || "MEDIUM");
    if (priority === null) return;

    const status = prompt("Enter Status (PENDING or COMPLETED):", task.status || "PENDING");
    if (status === null) return;

    const updatedTask = {
        title: title,
        description: description,
        dueDate: dueDate || null,
        priority: priority.toUpperCase(),
        status: status.toUpperCase()
    };

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(TASK_API_URL + "/" + task.id, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(updatedTask)
        });

        if (response.ok) {
            alert("Task Updated Successfully!");
            loadTasks();
        } else {
            const message = await response.text();
            alert("Unable to update task: " + message);
        }

    } catch (error) {
        alert("Backend connection failed.");
        console.error(error);
    }
}


async function completeTask(task) {

    const token = localStorage.getItem("token");

    const updatedTask = {
        title: task.title,
        description: task.description || "",
        dueDate: task.dueDate || null,
        priority: task.priority || "MEDIUM",
        status: "COMPLETED"
    };

    try {
        const response = await fetch(TASK_API_URL + "/" + task.id, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(updatedTask)
        });

        if (response.ok) {
            alert("Task marked as completed! 🎉");
            loadTasks();
        } else {
            const message = await response.text();
            alert("Unable to complete task: " + message);
        }

    } catch (error) {
        alert("Backend connection failed.");
        console.error("Complete Task Error:", error);
    }
}



// Delete Task
async function deleteTask(taskId) {

    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(TASK_API_URL + "/" + taskId, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.ok) {
            alert("Task Deleted Successfully!");
            loadTasks();
        } else {
            const message = await response.text();
            alert("Unable to delete task: " + message);
        }

    } catch (error) {
        alert("Backend connection failed.");
        console.error(error);
    }
}


// Load Tasks When Page Opens
if (window.location.pathname.endsWith("tasks.html")) {
    loadTasks();
}

// ===============================
// NOTES FUNCTIONALITY
// ===============================

const NOTE_API_URL = "http://localhost:8080/api/notes";

const noteForm = document.getElementById("noteForm");
const noteList = document.getElementById("noteList");


// Load All Notes
async function loadNotes() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        window.location.href = "index.html";
        return;
    }

    try {

        const response = await fetch(NOTE_API_URL, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load notes");
        }

        const notes = await response.json();

        noteList.innerHTML = "";

        if (notes.length === 0) {
            noteList.textContent = "No notes saved yet.";
            return;
        }

        notes.forEach(function(note) {

            const noteCard = document.createElement("div");
            noteCard.className = "note-item-card";

            const title = document.createElement("h3");
            title.textContent = note.title;
            title.className = "note-card-title";

            const content = document.createElement("p");
            content.textContent = note.content;
            content.className = "note-card-content";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.type = "button";

            editButton.addEventListener("click", function() {
                editNote(note);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.type = "button";
            deleteButton.style.marginLeft = "10px";

            deleteButton.addEventListener("click", function() {
                deleteNote(note.id);
            });

            noteCard.appendChild(title);
            noteCard.appendChild(content);
            noteCard.appendChild(editButton);
            noteCard.appendChild(deleteButton);

            noteList.appendChild(noteCard);

        });

    } catch (error) {

        console.error(error);
        noteList.textContent = "Unable to load notes.";

    }
}


// Add New Note
if (noteForm) {

    noteForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("token");

        const noteData = {
            title: document.getElementById("noteTitle").value,
            content: document.getElementById("noteContent").value
        };

        try {

            const response = await fetch(NOTE_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify(noteData)
            });

            if (response.ok) {

                alert("Note Saved Successfully!");

                noteForm.reset();

                loadNotes();

            } else {

                const message = await response.text();
                alert("Unable to save note: " + message);

            }

        } catch (error) {

            alert("Backend connection failed.");
            console.error(error);

        }

    });

}


// Edit Note
async function editNote(note) {

    const title = prompt("Enter Note Title:", note.title);

    if (title === null) return;

    const content = prompt("Enter Note Content:", note.content);

    if (content === null) return;

    const updatedNote = {
        title: title,
        content: content
    };

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(NOTE_API_URL + "/" + note.id, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(updatedNote)
        });

        if (response.ok) {

            alert("Note Updated Successfully!");
            loadNotes();

        } else {

            const message = await response.text();
            alert("Unable to update note: " + message);

        }

    } catch (error) {

        alert("Backend connection failed.");
        console.error(error);

    }

}


// Delete Note
async function deleteNote(noteId) {

    const confirmDelete = confirm("Are you sure you want to delete this note?");

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    try {

        const response = await fetch(NOTE_API_URL + "/" + noteId, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.ok) {

            alert("Note Deleted Successfully!");
            loadNotes();

        } else {

            const message = await response.text();
            alert("Unable to delete note: " + message);

        }

    } catch (error) {

        alert("Backend connection failed.");
        console.error(error);

    }

}


// Load Notes When Notes Page Opens
if (window.location.pathname.endsWith("notes.html")) {
    loadNotes();
}


// ===============================
// AI CHATBOT FUNCTIONALITY
// ===============================

const CHAT_API_URL = "http://localhost:8080/api/chat";

const chatForm = document.getElementById("chatForm");
const chatMessages = document.getElementById("chatMessages");

if (chatForm) {


// Format AI Reply - Convert Markdown into clean HTML
    function formatAIReply(reply) {
        const escapeHTML = (text) =>
            text.replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");

        const lines = escapeHTML(String(reply || ""))
            .replace(/\r/g, "")
            .split("\n");

        function formatInline(text) {
            return text
                .replace(/`([^`]+)`/g, "<code>$1</code>")
                .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                .replace(/\*(.+?)\*/g, "<em>$1</em>");
        }

        let html = "";
        let i = 0;

        while (i < lines.length) {
            const line = lines[i].trim();

            if (!line) {
                i++;
                continue;
            }

            // Markdown Table
            if (
                line.startsWith("|") &&
                i + 1 < lines.length &&
                /^\|?[\s:|-]+\|?$/.test(lines[i + 1].trim())
            ) {
                const headers = line.split("|").filter((x, index, arr) =>
                    index !== 0 && index !== arr.length - 1
                );

                html += "<table><thead><tr>";
                headers.forEach(cell => {
                    html += "<th>" + formatInline(cell.trim()) + "</th>";
                });
                html += "</tr></thead><tbody>";

                i += 2;

                while (i < lines.length && lines[i].trim().startsWith("|")) {
                    const cells = lines[i].trim().split("|").slice(1, -1);
                    html += "<tr>";

                    cells.forEach(cell => {
                        html += "<td>" + formatInline(cell.trim()) + "</td>";
                    });

                    html += "</tr>";
                    i++;
                }

                html += "</tbody></table>";
                continue;
            }

            // Headings
            if (/^#{1,6}\s/.test(line)) {
                const heading = line.replace(/^#{1,6}\s*/, "");
                html += "<h3>" + formatInline(heading) + "</h3>";
                i++;
                continue;
            }

            // Horizontal Line
            if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
                html += "<hr>";
                i++;
                continue;
            }

            // Bullet List
            if (/^[-*+]\s/.test(line)) {
                html += "<ul>";

                while (i < lines.length && /^[-*+]\s/.test(lines[i].trim())) {
                    html += "<li>" +
                        formatInline(lines[i].trim().replace(/^[-*+]\s/, "")) +
                        "</li>";
                    i++;
                }

                html += "</ul>";
                continue;
            }

            // Numbered List
            if (/^\d+[.)]\s/.test(line)) {
                html += "<ol>";

                while (i < lines.length && /^\d+[.)]\s/.test(lines[i].trim())) {
                    html += "<li>" +
                        formatInline(lines[i].trim().replace(/^\d+[.)]\s/, "")) +
                        "</li>";
                    i++;
                }

                html += "</ol>";
                continue;
            }

            // Normal Paragraph
            html += "<p>" + formatInline(line) + "</p>";
            i++;
        }

        return html;
    }


    chatForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("token");
        const messageInput = document.getElementById("userMessage");
        const message = messageInput.value.trim();

        if (!token) {
            alert("Please login first!");
            window.location.href = "index.html";
            return;
        }

        if (!message) {
            return;
        }

        // Display User Message
        const userMessageElement = document.createElement("p");
        userMessageElement.className = "user-chat-message";
        userMessageElement.textContent = "You: " + message;
        chatMessages.appendChild(userMessageElement);

        messageInput.value = "";

        // Show Loading Message
        const loadingElement = document.createElement("p");
        loadingElement.className = "loading-chat-message";
        loadingElement.textContent = "Flowzen AI is thinking...";
        chatMessages.appendChild(loadingElement);

        try {

            const response = await fetch(CHAT_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    message: message
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "AI response failed");
            }

            const result = await response.json();

            loadingElement.remove();

            // Display AI Reply
            const aiMessageElement = document.createElement("p");
            aiMessageElement.className = "ai-chat-message";
            aiMessageElement.innerHTML =
                "<strong>Flowzen AI:</strong>" + formatAIReply(result.reply);
            chatMessages.appendChild(aiMessageElement);

        } catch (error) {

            loadingElement.textContent =
                "Sorry! Unable to get AI response. Please try again.";

            console.error("Chat Error:", error);

        }

    });

}

// ===============================
// CHAT HISTORY FUNCTIONALITY
// ===============================

const HISTORY_API_URL = "http://localhost:8080/api/chat/history";

async function loadChatHistory() {

    const historyContainer = document.getElementById("chatHistory");

    if (!historyContainer) return;

    const token = localStorage.getItem("token");

    if (!token) {
        historyContainer.innerHTML = "<p>Please login to view chat history.</p>";
        return;
    }

    try {

        const response = await fetch(HISTORY_API_URL, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load chat history");
        }

        const history = await response.json();

        historyContainer.innerHTML = "";

        if (history.length === 0) {
            historyContainer.innerHTML = "<p>No chat history found.</p>";
            return;
        }

        history.forEach(chat => {

            const chatCard = document.createElement("div");
            chatCard.className = "chat-history-card";

            const question = document.createElement("p");
            question.className = "history-question";
            question.textContent = "You: " + chat.message;

            const answer = document.createElement("p");
            answer.className = "history-answer";
            answer.textContent = "Flowzen AI: " + chat.reply;

            const date = document.createElement("small");
            date.className = "history-date";
            date.textContent = "Date: " + new Date(chat.createdAt).toLocaleString();

            chatCard.appendChild(question);
            chatCard.appendChild(answer);
            chatCard.appendChild(date);

            historyContainer.appendChild(chatCard);

        });

    } catch (error) {

        historyContainer.innerHTML =
            "<p>Unable to load chat history. Please try again.</p>";

        console.error("Chat History Error:", error);

    }
}

if (window.location.pathname.endsWith("chatbot.html")) {
    loadChatHistory();
}


// ===============================
// REMINDER FUNCTIONALITY
// ===============================

const REMINDER_API_URL = "http://localhost:8080/api/reminders";

const reminderForm = document.getElementById("reminderForm");
const reminderList = document.getElementById("reminderList");

// Load all reminders
async function loadReminders() {

    if (!reminderList) return;

    const token = localStorage.getItem("token");

    if (!token) {
        reminderList.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(REMINDER_API_URL, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load reminders");
        }

        const reminders = await response.json();

        reminderList.innerHTML = "";

        if (reminders.length === 0) {
            reminderList.textContent = "No reminders found.";
            return;
        }

        reminders.forEach(reminder => {

            const card = document.createElement("div");
            card.className = "reminder-item-card";

            const title = document.createElement("h3");
            title.textContent = reminder.title;

            const description = document.createElement("p");
            description.textContent = reminder.description || "";

            const date = document.createElement("p");
            date.textContent = "Date & Time: " +
                new Date(reminder.reminderDateTime).toLocaleString();

            const status = document.createElement("span");
            status.className = "reminder-status-badge " +
                (reminder.status || "PENDING").toLowerCase();
            status.textContent = "Status: " + (reminder.status || "PENDING");

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(date);
            card.appendChild(status);

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = function() {
                editReminder(reminder.id);
            };

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.style.backgroundColor = "red";
            deleteButton.onclick = function() {
                deleteReminder(reminder.id);
            };

            card.appendChild(editButton);
            card.appendChild(deleteButton);

            // card.style.border = "1px solid #ccc";
            // card.style.padding = "15px";
            // card.style.marginBottom = "15px";
            // card.style.borderRadius = "8px";

            reminderList.appendChild(card);
        });

    } catch (error) {
        reminderList.textContent =
            "Unable to load reminders. Please try again.";

        console.error("Reminder Error:", error);
    }
}


// Add new reminder
if (reminderForm) {

    reminderForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("token");

        const title = document.getElementById("reminderTitle").value.trim();
        const description =
            document.getElementById("reminderDescription").value.trim();

        const date = document.getElementById("reminderDate").value;
        const time = document.getElementById("reminderTime").value;

        const reminderDateTime = date + "T" + time + ":00";

        try {
            const response = await fetch(REMINDER_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    title: title,
                    description: description,
                    reminderDateTime: reminderDateTime
                })
            });

            if (!response.ok) {
                throw new Error("Unable to create reminder");
            }

            alert("Reminder added successfully!");

            reminderForm.reset();

            loadReminders();

        } catch (error) {
            alert("Unable to add reminder. Please try again.");
            console.error("Reminder Add Error:", error);
        }

    });
}

// Load reminders when reminders page opens
if (window.location.pathname.endsWith("reminders.html")) {
    loadReminders();
}

// Edit Reminder
async function editReminder(id) {

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(REMINDER_API_URL, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const reminders = await response.json();
        const reminder = reminders.find(r => r.id === id);

        if (!reminder) {
            alert("Reminder not found!");
            return;
        }

        const title = prompt("Enter Reminder Title:", reminder.title);
        if (title === null) return;

        const description = prompt(
            "Enter Description:", reminder.description || ""
        );
        if (description === null) return;

        const date = prompt(
            "Enter Date (YYYY-MM-DD):",
            reminder.reminderDateTime.slice(0, 10)
        );
        if (date === null) return;

        const time = prompt(
            "Enter Time (HH:MM):",
            reminder.reminderDateTime.slice(11, 16)
        );
        if (time === null) return;

        const updateResponse = await fetch(
            REMINDER_API_URL + "/" + id,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    title: title,
                    description: description,
                    reminderDateTime: date + "T" + time + ":00",
                    status: reminder.status
                })
            }
        );

        if (!updateResponse.ok) {
            throw new Error("Update failed");
        }

        alert("Reminder updated successfully!");
        loadReminders();

    } catch (error) {
        alert("Unable to update reminder.");
        console.error(error);
    }
}


// Delete Reminder
async function deleteReminder(id) {

    if (!confirm("Are you sure you want to delete this reminder?")) {
        return;
    }

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(
            REMINDER_API_URL + "/" + id,
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        alert("Reminder deleted successfully!");
        loadReminders();

    } catch (error) {
        alert("Unable to delete reminder.");
        console.error(error);
    }
}


// ===============================
// DASHBOARD STATISTICS
// ===============================

async function loadDashboardStats() {

    const token = localStorage.getItem("token");

    if (!token) return;

    const headers = {
        "Authorization": "Bearer " + token
    };

    try {

        const [taskResponse, noteResponse, reminderResponse] =
            await Promise.all([
                fetch("http://localhost:8080/api/tasks", { headers }),
                fetch("http://localhost:8080/api/notes", { headers }),
                fetch("http://localhost:8080/api/reminders", { headers })
            ]);

        if (!taskResponse.ok || !noteResponse.ok || !reminderResponse.ok) {
            throw new Error("Unable to load dashboard statistics");
        }

        const tasks = await taskResponse.json();
        const notes = await noteResponse.json();
        const reminders = await reminderResponse.json();

        document.getElementById("totalTasks").textContent = tasks.length;

        const completed = tasks.filter(
            task => task.status &&
                task.status.toUpperCase() === "COMPLETED"
        ).length;

        document.getElementById("completedTasks").textContent = completed;


// Calculate Productivity Progress
        const pending = tasks.length - completed;

        const percentage = tasks.length > 0
            ? Math.round((completed / tasks.length) * 100)
            : 0;

// Update Productivity Overview
        document.getElementById("chartCompleted").textContent = completed;

        document.getElementById("chartPending").textContent = pending;

        document.getElementById("completionPercentage").textContent =
            percentage + "%";

// Update Progress Bar
        document.getElementById("taskProgressBar").style.width =
            percentage + "%";


        document.getElementById("totalNotes").textContent = notes.length;

        document.getElementById("totalReminders").textContent =
            reminders.length;

        await loadWeeklyProductivity();

    } catch (error) {
        console.error("Dashboard Statistics Error:", error);
    }
}


// Load Weekly Productivity Chart
async function loadWeeklyProductivity() {

    const token = localStorage.getItem("token");
    const chart = document.getElementById("weeklyChart");

    if (!token || !chart) return;

    try {
        const response = await fetch(
            "http://localhost:8080/api/tasks/weekly-productivity",
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            throw new Error("Unable to load weekly productivity");
        }

        const weeklyData = await response.json();

        chart.innerHTML = "";

        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

        const maxValue = Math.max(
            1,
            ...days.map(day => Number(weeklyData[day] || 0))
        );

        days.forEach(day => {

            const count = Number(weeklyData[day] || 0);

            const column = document.createElement("div");
            column.className = "weekly-bar-column";

            const bar = document.createElement("div");
            bar.className = "weekly-bar";
            bar.style.height = Math.max(
                4,
                (count / maxValue) * 100
            ) + "%";

            bar.title = count + " completed tasks";

            const label = document.createElement("div");
            label.className = "weekly-day";
            label.textContent = day + " (" + count + ")";

            column.appendChild(bar);
            column.appendChild(label);

            chart.appendChild(column);
        });

    } catch (error) {
        console.error("Weekly Productivity Error:", error);
        chart.textContent = "Unable to load weekly productivity.";
    }
}


// Load Weekly Productivity Chart
async function loadWeeklyProductivity() {

    const token = localStorage.getItem("token");
    const chart = document.getElementById("weeklyChart");

    if (!chart) return;

    try {
        const response = await fetch(
            TASK_API_URL + "/weekly-productivity",
            {
                headers: {
                    "Authorization": "Bearer " + token
                }
            }
        );

        if (!response.ok) {
            chart.innerHTML = "<p>Unable to load weekly productivity.</p>";
            return;
        }

        const weeklyData = await response.json();

        const maxTasks = Math.max(
            1,
            ...Object.values(weeklyData)
        );

        chart.innerHTML = "";

        Object.entries(weeklyData).forEach(([day, count]) => {

            const column = document.createElement("div");
            column.className = "weekly-bar-column";

            const number = document.createElement("strong");
            number.textContent = count;

            const bar = document.createElement("div");
            bar.className = "weekly-bar";
            bar.style.height = Math.max(
                4,
                (count / maxTasks) * 120
            ) + "px";

            const dayLabel = document.createElement("span");
            dayLabel.className = "weekly-day";
            dayLabel.textContent = day;

            column.appendChild(number);
            column.appendChild(bar);
            column.appendChild(dayLabel);

            chart.appendChild(column);
        });

    } catch (error) {
        console.error("Weekly Chart Error:", error);
        chart.innerHTML = "<p>Backend connection failed.</p>";
    }
}

// Load Dashboard Data
if (window.location.pathname.endsWith("dashboard.html")) {
    loadDashboardStats();
    loadWeeklyProductivity();
    loadRecentTasks();
    loadUpcomingReminders();
    loadRecentNotes();
}

// Load Recent Tasks on Dashboard

async function loadRecentTasks() {
    const recentTasksList = document.getElementById("recentTasksList");

    if (!recentTasksList) return;

    try {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:8080/api/tasks", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load recent tasks");
        }

        const tasks = await response.json();

        if (tasks.length === 0) {
            recentTasksList.innerHTML = "<p>No tasks available yet.</p>";
            return;
        }

        const recentTasks = tasks.slice(-5).reverse();

        recentTasksList.innerHTML = recentTasks.map(task => `
            <div class="recent-task-item">
                <div>
                    <h3>${task.title}</h3>
                    <p>Due Date: ${task.dueDate || "Not set"}</p>
                </div>
                <span class="task-status">
                    ${task.status || "PENDING"}
                </span>
            </div>
        `).join("");

    } catch (error) {
        console.error("Recent Tasks Error:", error);
        recentTasksList.innerHTML = "<p>Unable to load recent tasks.</p>";
    }
}


// Load Upcoming Reminders on Dashboard
async function loadUpcomingReminders() {

    const reminderContainer = document.getElementById("upcomingRemindersList");

    if (!reminderContainer) return;

    const token = localStorage.getItem("token");

    if (!token) {
        reminderContainer.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(REMINDER_API_URL, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load reminders");
        }

        const reminders = await response.json();

        reminderContainer.innerHTML = "";

        if (reminders.length === 0) {
            reminderContainer.textContent = "No reminders found.";
            return;
        }

        const upcomingReminders = reminders
            .filter(reminder =>
                new Date(reminder.reminderDateTime) >= new Date()
            )
            .sort((a, b) =>
                new Date(a.reminderDateTime) - new Date(b.reminderDateTime)
            )
            .slice(0, 5);

        if (upcomingReminders.length === 0) {
            reminderContainer.textContent = "No upcoming reminders.";
            return;
        }

        upcomingReminders.forEach(reminder => {

            const card = document.createElement("div");
            card.className = "upcoming-reminder-card";

            const title = document.createElement("h3");
            title.textContent = reminder.title;

            const description = document.createElement("p");
            description.textContent = reminder.description || "";

            const date = document.createElement("p");
            date.className = "reminder-date-time";
            date.textContent = "📅 " +
                new Date(reminder.reminderDateTime).toLocaleString();

            const status = document.createElement("span");
            status.className = "reminder-status";
            status.textContent = reminder.status || "PENDING";

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(date);
            card.appendChild(status);

            reminderContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Upcoming Reminders Error:", error);
        reminderContainer.textContent = "Unable to load reminders.";
    }
}

// Load Recent Notes on Dashboard
async function loadRecentNotes() {

    const recentNotesList = document.getElementById("recentNotesList");

    if (!recentNotesList) return;

    const token = localStorage.getItem("token");

    if (!token) {
        recentNotesList.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(NOTE_API_URL, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load recent notes");
        }

        const notes = await response.json();

        recentNotesList.innerHTML = "";

        if (notes.length === 0) {
            recentNotesList.textContent = "No notes saved yet.";
            return;
        }

        const recentNotes = notes.slice(-5).reverse();

        recentNotes.forEach(note => {

            const card = document.createElement("div");
            card.className = "recent-note-card";

            const title = document.createElement("h3");
            title.textContent = note.title;

            const content = document.createElement("p");
            content.textContent = note.content
                ? note.content.substring(0, 120) + (note.content.length > 120 ? "..." : "")
                : "No content available.";

            card.appendChild(title);
            card.appendChild(content);

            recentNotesList.appendChild(card);
        });

    } catch (error) {
        console.error("Recent Notes Error:", error);
        recentNotesList.textContent = "Unable to load notes.";
    }
}

/// Display Logged-in User Name on Dashboard

document.addEventListener("DOMContentLoaded", function () {

    const userName = localStorage.getItem("fullName");
    const welcomeHeading = document.getElementById("welcomeUser");

    console.log("User Name:", userName);
    console.log("Welcome Element:", welcomeHeading);

    if (userName && welcomeHeading) {
        welcomeHeading.textContent = "Welcome, " + userName + "!";
    }

});


// window.addEventListener("load", function () {
//
//     const userName = localStorage.getItem("fullName");
//     const welcomeHeading = document.getElementById("welcomeUser");
//
//     if (userName && welcomeHeading) {
//         welcomeHeading.textContent = "Welcome, " + userName + "!";
//     }
//
// });