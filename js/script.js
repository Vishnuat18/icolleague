// Auth Guard
if (!localStorage.getItem('isAuthenticated') && !window.location.pathname.endsWith('login.html') && !window.location.pathname.endsWith('register.html')) {
    window.location.href = 'login.html';
}

// Data Initialization
function initializeData() {
    if (!localStorage.getItem('contacts')) {
        const initialContacts = [
            { "name": "Vishnu", "role": "devloper", "location": "salem", "email": "vishnu@gmail.com", "phone": "1234567890", "id": "1" },
            { "name": "kiran", "role": "developer", "location": "salem", "email": "kiran@gmail.com", "phone": "1234567890", "id": "2" },
            { "name": "rohith", "role": "designer", "location": "Madurai", "email": "rohtih@gmail.com", "phone": "1234567890", "id": "3" },
            { "name": "senthil", "role": "Dummy", "location": "dummy", "email": "dummy@gmail.com", "phone": "1234567890", "id": "4" }
        ];
        localStorage.setItem('contacts', JSON.stringify(initialContacts));
    }
    if (!localStorage.getItem('documents')) {
        localStorage.setItem('documents', JSON.stringify([]));
    }
    if (!localStorage.getItem('users')) {
        const initialUsers = [
            { "id": "1", "username": "admin", "password": "password123" }
        ];
        localStorage.setItem('users', JSON.stringify(initialUsers));
    }
}

// Persistent storage for chat histories
let assistantChatHistory = `<div class="chat-message bot">Hello! I'm your assistant. How can I help you today?</div>`;
const contactChatHistories = {}; // Map of contactId -> html string

function logout() {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

function showSection(sectionId, extraData = null) {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;

    // Save CURRENT chat content if it exists before switching
    const currentChatContainer = document.querySelector('#main-content #chat-container');
    if (currentChatContainer) {
        const activeContactId = currentChatContainer.dataset.contactId;
        if (activeContactId) {
            contactChatHistories[activeContactId] = currentChatContainer.innerHTML;
        } else if (document.getElementById('home-section')) {
            assistantChatHistory = currentChatContainer.innerHTML;
        }
    }

    if (sectionId === 'home') {
        const template = document.getElementById('assistant-section-template');
        mainContent.innerHTML = template.innerHTML;
        const container = mainContent.querySelector('#chat-container');
        container.innerHTML = assistantChatHistory;
        container.scrollTop = container.scrollHeight;

    } else if (sectionId === 'contacts') {
        fetchContacts();
    } else if (sectionId === 'documents') {
        fetchDocuments();
    } else if (sectionId === 'profile') {
        const template = document.getElementById('profile-section-template');
        mainContent.innerHTML = template.innerHTML;
        const username = localStorage.getItem('user') || 'Guest';
        document.getElementById('prof-username').innerText = username;

    } else if (sectionId === 'add-contact') {
        const template = document.getElementById('add-contact-section');
        mainContent.innerHTML = template.innerHTML;
        const formParent = mainContent.querySelector('form').parentElement;
        formParent.style.display = 'block';

    } else if (sectionId === 'add-document') {
        const template = document.getElementById('add-document-section');
        mainContent.innerHTML = template.innerHTML;
        const formParent = mainContent.querySelector('form').parentElement;
        formParent.style.display = 'block';

    } else if (sectionId === 'contact-chat') {
        const contact = extraData;
        const template = document.getElementById('contact-chat-section-template');
        mainContent.innerHTML = template.innerHTML;

        mainContent.querySelector('#chat-with-name').innerText = `Chat with ${contact.name}`;
        const container = mainContent.querySelector('#chat-container');
        container.dataset.contactId = contact.id;

        if (!contactChatHistories[contact.id]) {
            contactChatHistories[contact.id] = `<div class="chat-message bot">You are now chatting with ${contact.name}.</div>`;
        }
        container.innerHTML = contactChatHistories[contact.id];
        container.scrollTop = container.scrollHeight;

        const sendBtn = mainContent.querySelector('#chat-send-btn');
        if (sendBtn) sendBtn.onclick = () => handleContactChatQuery(contact.id);
        const input = mainContent.querySelector('#chat-input');
        if (input) input.onkeypress = (e) => { if (e.key === 'Enter') handleContactChatQuery(contact.id); };
    }
}

function getContacts() {
    return JSON.parse(localStorage.getItem('contacts') || '[]');
}

function saveContacts(contacts) {
    localStorage.setItem('contacts', JSON.stringify(contacts));
}

async function fetchContacts() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = '<h2>Contacts</h2><p>Loading...</p>';

    try {
        // Simulate network delay
        await new Promise(r => setTimeout(r, 300));
        const contacts = getContacts();

        if (contacts.length === 0) {
            mainContent.innerHTML = '<h2>Contacts</h2><p>No contacts found.</p>';
            return;
        }

        let html = `
            <h2>Contacts</h2>
            <button onclick="fetchContacts()" style="margin-bottom: 10px;">Refresh List</button>
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Location</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;

        contacts.forEach(contact => {
            html += `
                <tr>
                    <td>${contact.name || '-'}</td>
                    <td>${contact.role || '-'}</td>
                    <td>${contact.location || '-'}</td>
                    <td>
                        <button onclick='openChatForContact(${JSON.stringify(contact).replace(/'/g, "&apos;")})'>Chat</button>
                        <button onclick="deleteContact('${contact.id}')" style="background-color: #f44336;">Delete</button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        mainContent.innerHTML = html;

    } catch (error) {
        console.error('Error fetching contacts:', error);
        mainContent.innerHTML = '<h2>Error</h2><p>Failed to retrieve contacts.</p>';
    }
}

async function deleteContact(id) {
    if (!confirm("Are you sure?")) return;
    try {
        let contacts = getContacts();
        contacts = contacts.filter(c => c.id.toString() !== id.toString());
        saveContacts(contacts);
        fetchContacts();
    } catch (e) { console.error(e); }
}

function getDocuments() {
    return JSON.parse(localStorage.getItem('documents') || '[]');
}

function saveDocuments(docs) {
    localStorage.setItem('documents', JSON.stringify(docs));
}

async function fetchDocuments() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = '<h2>Documents</h2><p>Loading...</p>';

    try {
        await new Promise(r => setTimeout(r, 300));
        const documents = getDocuments();
        let html = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h2>Documents</h2>
                <button onclick="showAddDocumentForm()" style="border-radius: 50%; width: 40px; height: 40px; font-size: 24px; font-weight: bold; background: #333; color: white; border: none; cursor: pointer;">+</button>
            </div>
            <button onclick="fetchDocuments()" style="margin-bottom: 10px;">Refresh</button>
        `;

        if (documents.length === 0) {
            html += '<p>No documents found.</p>';
        } else {
            html += '<div id="document-list" style="margin-top: 20px;">';
            documents.forEach(doc => {
                html += `
                    <div style="background: #f9f9f9; padding: 15px; margin-bottom: 10px; border-radius: 5px; border-left: 5px solid #333;">
                        <strong>${doc.title}</strong>
                        <p style="margin: 5px 0;">${doc.content || 'No summary available.'}</p>
                    </div>
                `;
            });
            html += '</div>';
        }
        mainContent.innerHTML = html;
    } catch (e) { console.error(e); }
}

function showAddDocumentForm() {
    const mainContent = document.getElementById('main-content');
    const template = document.getElementById('add-document-section');
    mainContent.innerHTML = template.innerHTML;
    const formParent = mainContent.querySelector('form').parentElement;
    formParent.style.display = 'block';
}

async function saveContact(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const newContact = {
        name: formData.get('name'),
        role: formData.get('role'),
        location: formData.get('location'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        id: Date.now().toString()
    };

    if (!newContact.name) return alert("Name is required");

    try {
        const contacts = getContacts();
        contacts.push(newContact);
        saveContacts(contacts);
        showSection('contacts');
    } catch (e) { alert(e.message); }
}

async function saveDocument(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const newDoc = {
        title: formData.get('title'),
        content: formData.get('content'),
        id: Date.now().toString()
    };
    if (!newDoc.title) return alert("Title required");
    try {
        const docs = getDocuments();
        docs.push(newDoc);
        saveDocuments(docs);
        showSection('documents');
    } catch (e) { console.error(e); }
}

function clearAssistantChat() {
    assistantChatHistory = `<div class="chat-message bot">Chat cleared.</div>`;
    const container = document.querySelector('#main-content #chat-container');
    if (container) container.innerHTML = assistantChatHistory;
}

function handleCheckEnter(event) {
    if (event.key === 'Enter') handleAssistantQuery();
}

async function handleAssistantQuery() {
    const inputField = document.querySelector('#main-content #chat-input');
    const container = document.querySelector('#main-content #chat-container');
    const query = inputField.value.trim().toLowerCase();
    if (!query) return;

    container.innerHTML += `<div class="chat-message user">${inputField.value}</div>`;
    inputField.value = '';

    let responseText = "";

    if (query.includes('list contacts')) {
        const data = getContacts();
        responseText = "Contacts: " + data.map(c => c.name).join(', ');
    } else if (query.includes('documents')) {
        const data = getDocuments();
        responseText = "Documents: " + data.map(d => d.title).join(', ');
    } else if (query.includes('help')) {
        responseText = "Available commands: list contacts, show documents, or type a name.";
    }

    if (!responseText) {
        const searchTerm = query.replace('find', '').replace('contact', '').trim();
        if (searchTerm.length >= 2) {
            const contacts = getContacts();
            const matches = contacts.filter(c => Object.values(c).some(v => v && v.toString().toLowerCase().includes(searchTerm)));

            if (matches.length === 1) {
                const f = matches[0];
                responseText = `**${f.name}** (${f.role || 'User'})<br>Location: ${f.location || 'N/A'}<br><button onclick='openChatForContact(${JSON.stringify(f).replace(/'/g, "&apos;")})'>Chat</button>`;
            } else if (matches.length > 1) {
                responseText = "Multiple matches found:<br>";
                matches.forEach(m => {
                    responseText += `<button onclick='openChatForContact(${JSON.stringify(m).replace(/'/g, "&apos;")})'>Chat with ${m.name}</button><br>`;
                });
            } else {
                responseText = "No matches found.";
            }
        }
    }

    if (!responseText) responseText = "Try 'list contacts' or 'help'.";
    container.innerHTML += `<div class="chat-message bot">${responseText}</div>`;
    container.scrollTop = container.scrollHeight;
}

function handleContactChatQuery(contactId) {
    const inputField = document.querySelector('#main-content #chat-input');
    const container = document.querySelector('#main-content #chat-container');
    const val = inputField.value.trim();
    if (!val) return;

    container.innerHTML += `<div class="chat-message user">${val}</div>`;
    inputField.value = '';
    setTimeout(() => {
        container.innerHTML += `<div class="chat-message bot">Acknowledged.</div>`;
        container.scrollTop = container.scrollHeight;
    }, 800);
}

function openChatForContact(contact) {
    showSection('contact-chat', contact);
}

document.addEventListener('DOMContentLoaded', () => {
    initializeData(); // Ensure defaults exist
    if (localStorage.getItem('isAuthenticated')) {
        showSection('home');
    }
});
