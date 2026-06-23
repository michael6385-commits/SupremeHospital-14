/* 
===============================================
CHATBOT WIDGET SCRIPT
Theme: Supreme Speciality Hospitals Premium
===============================================
*/

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSupremeChatbot);
} else {
    initSupremeChatbot();
}

function initSupremeChatbot() {
    // Avoid double injection
    if (document.getElementById("supreme-chat-container")) return;

    // Create container
    const container = document.createElement("div");
    container.id = "supreme-chat-container";
    container.innerHTML = `
        <!-- Floating Welcome Tooltip -->
        <div class="supreme-chat-tooltip" id="supreme-chat-tooltip">
            <span>Need help? Chat with us! 💬</span>
            <button class="supreme-chat-tooltip-close" id="supreme-chat-tooltip-close" aria-label="Close Tooltip">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <!-- Floating Bubble Trigger -->
        <button class="supreme-chat-trigger" id="supreme-chat-trigger" aria-label="Open Chat Assistant">
            <img src="images/chatbot-icon.png" alt="Chat Assistant">
            <span class="supreme-chat-badge" id="supreme-chat-badge" style="top: 0; right: 0;"></span>
        </button>

        <!-- Chat Window Panel -->
        <div class="supreme-chat-panel" id="supreme-chat-panel">
            <!-- Header -->
            <div class="supreme-chat-header">
                <div class="supreme-chat-header-info">
                    <div class="supreme-chat-avatar" style="background: none; border: none;">
                        <img src="images/chatbot-icon.png" alt="Avatar" style="width: 100%; height: 100%; object-fit: contain;">
                        <span class="supreme-chat-avatar-online" style="bottom: 0; right: 0;"></span>
                    </div>
                    <div class="supreme-chat-header-text">
                        <h4>Supreme Assistant</h4>
                        <span>Active Support</span>
                    </div>
                </div>
                <div class="supreme-chat-header-actions">
                    <button class="supreme-chat-header-action-btn" id="supreme-chat-reset" title="Reset Conversation" aria-label="Reset Chat">
                        <i class="fas fa-undo-alt"></i>
                    </button>
                    <button class="supreme-chat-close-btn" id="supreme-chat-close" aria-label="Close Chat">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>

            <!-- Messages Box -->
            <div class="supreme-chat-messages" id="supreme-chat-messages">
                <!-- Welcome greeting -->
                <div class="supreme-chat-msg bot">
                    <div class="supreme-chat-msg-avatar" style="background: transparent; overflow: hidden;">
                        <img src="images/chatbot-icon.png" alt="Bot" style="width: 100%; height: 100%; object-fit: contain;">
                    </div>
                    <div class="supreme-chat-msg-content">
                        <div class="supreme-chat-bubble">
                            Greetings from Supreme Speciality Hospitals! 🏥<br><br>
                            We are online and available to talk right now. To initiate, select options given below or type your query in the chatbox.
                            
                            <div class="supreme-chat-options">
                                <button class="supreme-chat-opt-btn" data-action="book">
                                    <span>📅 Book an Appointment</span> <i class="fas fa-chevron-right"></i>
                                </button>
                                <button class="supreme-chat-opt-btn" data-action="doctors">
                                    <span>🩺 Find a Doctor / Specialty</span> <i class="fas fa-chevron-right"></i>
                                </button>
                                <button class="supreme-chat-opt-btn" data-action="emergency">
                                    <span>🚨 Emergency & Contact</span> <i class="fas fa-chevron-right"></i>
                                </button>
                                <button class="supreme-chat-opt-btn" data-action="callback_form">
                                    <span>📞 Request a Callback</span> <i class="fas fa-chevron-right"></i>
                                </button>
                            </div>
                        </div>
                        <span class="supreme-chat-timestamp">Just now</span>
                    </div>
                </div>
            </div>

            <!-- Suggestion Chips -->
            <div class="supreme-chat-chips" id="supreme-chat-chips">
                <button type="button" class="supreme-chat-chip" data-query="Who are your doctors?">🩺 Doctors</button>
                <button type="button" class="supreme-chat-chip" data-query="What are your timings?">🕒 Timings</button>
                <button type="button" class="supreme-chat-chip" data-query="Where is the hospital?">📍 Location</button>
                <button type="button" class="supreme-chat-chip" data-query="Do you accept insurance?">📄 Insurance</button>
                <button type="button" class="supreme-chat-chip" data-query="Emergency help">🚨 Emergency</button>
            </div>

            <!-- Footer / Input Form -->
            <form class="supreme-chat-footer" id="supreme-chat-input-form">
                <div class="supreme-chat-input-wrapper">
                    <button type="button" class="supreme-chat-mic-btn" id="supreme-chat-mic" aria-label="Voice Input">
                        <i class="fas fa-microphone"></i>
                    </button>
                    <input type="text" class="supreme-chat-text-input" id="supreme-chat-input" placeholder="Ask about doctors, departments, timing..." autocomplete="off">
                    <button type="submit" class="supreme-chat-send-btn" id="supreme-chat-send" aria-label="Send Message">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(container);

    // Grab elements
    const trigger = document.getElementById("supreme-chat-trigger");
    const panel = document.getElementById("supreme-chat-panel");
    const closeBtn = document.getElementById("supreme-chat-close");
    const badge = document.getElementById("supreme-chat-badge");
    const messagesBox = document.getElementById("supreme-chat-messages");
    const inputForm = document.getElementById("supreme-chat-input-form");
    const inputField = document.getElementById("supreme-chat-input");
    const tooltip = document.getElementById("supreme-chat-tooltip");
    const tooltipClose = document.getElementById("supreme-chat-tooltip-close");
    const resetBtn = document.getElementById("supreme-chat-reset");
    const chipsContainer = document.getElementById("supreme-chat-chips");
    const micBtn = document.getElementById("supreme-chat-mic");

    let isOpenedOnce = false;
    let bookingState = {
        active: false,
        step: 0,
        data: {
            name: "",
            phone: "",
            email: "",
            dept: "",
            date: "",
            symptoms: ""
        }
    };

    // Helper to dismiss welcome tooltip
    function dismissTooltip() {
        if (tooltip) {
            tooltip.style.opacity = "0";
            tooltip.style.transform = "translateY(10px)";
            tooltip.style.visibility = "hidden";
            setTimeout(() => tooltip.remove(), 300);
        }
    }

    // Auto-hide tooltip after 10 seconds
    setTimeout(dismissTooltip, 10000);

    // Dismiss tooltip on close button click
    if (tooltipClose) {
        tooltipClose.addEventListener("click", (e) => {
            e.stopPropagation();
            dismissTooltip();
        });
    }

    // Toggle Chat Panel
    trigger.addEventListener("click", () => {
        const isOpen = panel.classList.toggle("open");
        trigger.classList.toggle("active", isOpen);
        
        if (isOpen) {
            badge.style.display = "none"; // Hide notification badge once opened
            isOpenedOnce = true;
            dismissTooltip();
            inputField.focus();
            
            // Auto-scroll to bottom
            scrollToBottom();
        }
    });

    // Close Panel
    closeBtn.addEventListener("click", () => {
        panel.classList.remove("open");
        trigger.classList.remove("active");
    });

    // Bind click to existing footer chatbot image if it exists
    const footerChatbot = document.querySelector(".chatbot-wrapper, .chatbot-img");
    if (footerChatbot) {
        footerChatbot.style.cursor = "pointer";
        footerChatbot.addEventListener("click", (e) => {
            e.preventDefault();
            const isOpen = panel.classList.toggle("open");
            trigger.classList.toggle("active", isOpen);
            if (isOpen) {
                badge.style.display = "none";
                isOpenedOnce = true;
                dismissTooltip();
                inputField.focus();
                scrollToBottom();
            }
        });
    }

    // Reset Chat Conversation
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            // Reset booking flow
            bookingState.active = false;
            bookingState.step = 0;
            messagesBox.innerHTML = `
                <!-- Welcome greeting -->
                <div class="supreme-chat-msg bot">
                    <div class="supreme-chat-msg-avatar" style="background: transparent; overflow: hidden;">
                        <img src="images/chatbot-icon.png" alt="Bot" style="width: 100%; height: 100%; object-fit: contain;">
                    </div>
                    <div class="supreme-chat-msg-content">
                        <div class="supreme-chat-bubble">
                            Greetings from Supreme Speciality Hospitals! 🏥<br><br>
                            We are online and available to talk right now. To initiate, select options given below or type your query in the chatbox.
                            
                            <div class="supreme-chat-options">
                                <button class="supreme-chat-opt-btn" data-action="book">
                                    <span>📅 Book an Appointment</span> <i class="fas fa-chevron-right"></i>
                                </button>
                                <button class="supreme-chat-opt-btn" data-action="doctors">
                                    <span>🩺 Find a Doctor / Specialty</span> <i class="fas fa-chevron-right"></i>
                                </button>
                                <button class="supreme-chat-opt-btn" data-action="emergency">
                                    <span>🚨 Emergency & Contact</span> <i class="fas fa-chevron-right"></i>
                                </button>
                                <button class="supreme-chat-opt-btn" data-action="callback_form">
                                    <span>📞 Request a Callback</span> <i class="fas fa-chevron-right"></i>
                                </button>
                            </div>
                        </div>
                        <span class="supreme-chat-timestamp">Just now</span>
                    </div>
                </div>
            `;
            scrollToBottom();
        });
    }

    // Suggestion Chips Click Handler
    if (chipsContainer) {
        chipsContainer.addEventListener("click", (e) => {
            const chip = e.target.closest(".supreme-chat-chip");
            if (!chip) return;
            const query = chip.getAttribute("data-query");
            inputField.value = query;
            // Submit form
            inputForm.dispatchEvent(new Event("submit"));
        });
    }

    // Voice Input Microphone Handler (Speech Recognition API)
    if (micBtn) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.lang = 'en-US';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            let isListening = false;

            micBtn.addEventListener("click", () => {
                if (isListening) {
                    recognition.stop();
                    return;
                }
                recognition.start();
            });

            recognition.onstart = () => {
                isListening = true;
                micBtn.classList.add("listening");
                micBtn.querySelector("i").className = "fas fa-microphone-slash";
                inputField.placeholder = "Listening...";
            };

            recognition.onend = () => {
                isListening = false;
                micBtn.classList.remove("listening");
                micBtn.querySelector("i").className = "fas fa-microphone";
                inputField.placeholder = "Ask about doctors, departments, timing...";
            };

            recognition.onresult = (event) => {
                const speechResult = event.results[0][0].transcript;
                inputField.value = speechResult;
                inputForm.dispatchEvent(new Event("submit"));
            };

            recognition.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                inputField.placeholder = "Voice error. Try typing!";
                setTimeout(() => {
                    inputField.placeholder = "Ask about doctors, departments, timing...";
                }, 2000);
            };
        } else {
            micBtn.addEventListener("click", () => {
                addBotMessage("Voice typing is not supported in this browser. Please type your query!");
            });
        }
    }

    // Handle Quick Action Options (delegated click)
    messagesBox.addEventListener("click", (e) => {
        const btn = e.target.closest(".supreme-chat-opt-btn");
        if (!btn) return;

        const action = btn.getAttribute("data-action");
        handleQuickAction(action);
    });

    // Handle Text Input Form Submit
    inputForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = inputField.value.trim();
        if (!text) return;

        // Add user message
        addUserMessage(text);
        inputField.value = "";

        // Check if we are in active booking flow
        if (bookingState && bookingState.active) {
            handleBookingFlowStep(text);
            return;
        }

        // Trigger bot response after a brief simulated typing delay
        showTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            const reply = generateAiReply(text);
            addBotMessage(reply);
        }, 1000 + Math.random() * 800);
    });

    // Quick Actions Logic
    function handleQuickAction(action) {
        if (action === "book") {
            addUserMessage("I would like to book an appointment.");
            startBookingFlow();
        } else if (action === "doctors") {
            addUserMessage("I want to find a doctor or specialty.");
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                addBotMessage(`
                    We have outstanding consultants across multiple specialties. What department are you interested in?
                    <div class="supreme-chat-options">
                        <button class="supreme-chat-opt-btn" data-action="dept_ortho">🦴 Orthopedics</button>
                        <button class="supreme-chat-opt-btn" data-action="dept_gyno">🤰 Gynecology & Obstetrics</button>
                        <button class="supreme-chat-opt-btn" data-action="dept_cardio">❤️ Cardiology</button>
                        <button class="supreme-chat-opt-btn" data-action="dept_derma">🧪 Dermatology</button>
                        <button class="supreme-chat-opt-btn" data-action="dept_all">🩺 Show All Specialties</button>
                    </div>
                `);
            }, 800);
        } else if (action === "emergency") {
            addUserMessage("Show me emergency and contact details.");
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                addBotMessage(`
                    🚨 <strong>24/7 Emergency Helpline:</strong><br>
                    Call: <a href="tel:04467453535"><strong>044 67453535</strong></a> (Immediate Ambulance & Critical Support)<br><br>
                    📞 <strong>OPD / Front Desk Assistance:</strong><br>
                    Call: <a href="tel:+919940010007"><strong>+91 99400 10007</strong></a><br><br>
                    📍 <strong>Main Address:</strong><br>
                    No. 1/56, Old Mahabalipuram Road, Padur, Chennai 603103.
                `);
            }, 800);
        } else if (action === "callback_form") {
            addUserMessage("Request a Callback Form");
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                renderCallbackForm();
            }, 800);
        } else if (action.startsWith("book_dept_")) {
            const deptName = action.replace("book_dept_", "");
            let mappedDept = "";
            if (deptName === "ortho") mappedDept = "Orthopedics";
            else if (deptName === "gyno") mappedDept = "Gynecology & Obstetrics";
            else if (deptName === "cardio") mappedDept = "Cardiology";
            else if (deptName === "derma") mappedDept = "Dermatology";
            else if (deptName === "diabetology") mappedDept = "Diabetology";
            else if (deptName === "psychiatry") mappedDept = "Psychiatry";
            else if (deptName === "palliative") mappedDept = "Pain & Palliative Care";
            else if (deptName === "general_medicine") mappedDept = "General Medicine";
            else if (deptName === "surgery") mappedDept = "General Surgery";
            else if (deptName === "gastroenterology") mappedDept = "Gastroenterology";
            
            addUserMessage(`Book an appointment for ${mappedDept || deptName}`);
            startBookingFlow(mappedDept || deptName);
        } else if (action.startsWith("select_dept_")) {
            const deptName = action.replace("select_dept_", "");
            let mappedDept = "";
            if (deptName === "ortho") mappedDept = "Orthopedics";
            else if (deptName === "gyno") mappedDept = "Gynecology & Obstetrics";
            else if (deptName === "cardio") mappedDept = "Cardiology";
            else if (deptName === "derma") mappedDept = "Dermatology";
            else if (deptName === "general") mappedDept = "General Medicine";
            
            if (bookingState && bookingState.active && bookingState.step === 3) {
                addUserMessage(mappedDept);
                handleBookingFlowStep(mappedDept);
            }
        } else if (action.startsWith("dept_")) {
            const dept = action.replace("dept_", "");
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                addBotMessage(getDepartmentInfo(dept));
            }, 800);
        }
    }

    // Render Form directly inside message box
    function renderCallbackForm() {
        const formId = "chat-callback-form-" + Date.now();
        const msgDiv = document.createElement("div");
        msgDiv.className = "supreme-chat-msg bot";
        msgDiv.innerHTML = `
            <div class="supreme-chat-msg-avatar" style="background: transparent; overflow: hidden;">
                <img src="images/chatbot-icon.png" alt="Bot" style="width: 100%; height: 100%; object-fit: contain;">
            </div>
            <div class="supreme-chat-msg-content">
                <div class="supreme-chat-bubble" style="width: 290px;">
                    Fill out the form below to book a chat callback:
                    <form class="supreme-chat-form" id="${formId}">
                        <div class="supreme-chat-form-group">
                            <label for="${formId}-name">Full Name</label>
                            <input type="text" id="${formId}-name" class="supreme-chat-input-field" placeholder="Your Name" required>
                        </div>
                        <div class="supreme-chat-form-group">
                            <label for="${formId}-phone">Phone Number</label>
                            <input type="tel" id="${formId}-phone" class="supreme-chat-input-field" placeholder="10-digit number" pattern="[0-9]{10}" required>
                        </div>
                        <div class="supreme-chat-form-group">
                            <label for="${formId}-dept">Specialty Needed</label>
                            <select id="${formId}-dept" class="supreme-chat-input-field" style="height: auto;" required>
                                <option value="" disabled selected>Select Specialty</option>
                                <option value="Orthopedics">Orthopedics</option>
                                <option value="Gynecology">Gynecology & Obstetrics</option>
                                <option value="Cardiology">Cardiology</option>
                                <option value="Dermatology">Dermatology</option>
                                <option value="General Medicine">General Medicine</option>
                                <option value="Pediatrics">Pediatrics</option>
                                <option value="Other">Other Query</option>
                            </select>
                        </div>
                        <button type="submit" class="supreme-chat-submit-btn">
                            Submit Request <i class="fas fa-paper-plane"></i>
                        </button>
                    </form>
                </div>
                <span class="supreme-chat-timestamp">Just now</span>
            </div>
        `;
        messagesBox.appendChild(msgDiv);
        scrollToBottom();

        // Bind form submission event
        const formElement = document.getElementById(formId);
        formElement.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById(`${formId}-name`).value;
            const phone = document.getElementById(`${formId}-phone`).value;
            const dept = document.getElementById(`${formId}-dept`).value;

            // Disable button
            const submitBtn = formElement.querySelector("button");
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Sending...`;

            setTimeout(() => {
                formElement.parentElement.innerHTML = `
                    <div style="text-align: center; padding: 10px 0;">
                        <i class="fas fa-check-circle" style="color: #22c55e; font-size: 24px; margin-bottom: 8px;"></i>
                        <div style="font-weight: 700; color: var(--chat-secondary); font-size: 13.5px; margin-bottom: 4px;">Request Received!</div>
                        <div style="font-size: 12px; color: #64748b;">
                            Thank you <strong>${name}</strong>. Our health coordinator will call you back on <strong>${phone}</strong> shortly to confirm your booking for <strong>${dept}</strong>.
                        </div>
                    </div>
                `;
                scrollToBottom();
            }, 1200);
        });
    }

    // Conversational Booking Flow Functions
    function startBookingFlow(initialDept = "") {
        bookingState.active = true;
        bookingState.step = 0;
        bookingState.data = {
            name: "",
            phone: "",
            email: "",
            dept: initialDept,
            date: "",
            symptoms: ""
        };

        showTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            addBotMessage("Let's start booking your appointment. First, what is your full name? (You can type 'cancel' at any time to abort)");
        }, 600);
    }

    function handleBookingFlowStep(userInput) {
        if (userInput.toLowerCase() === "cancel") {
            bookingState.active = false;
            showTypingIndicator();
            setTimeout(() => {
                removeTypingIndicator();
                addBotMessage("Booking cancelled. How else can I help you today?");
            }, 600);
            return;
        }

        switch (bookingState.step) {
            case 0: // Ask for name
                bookingState.data.name = userInput;
                bookingState.step = 1;
                showTypingIndicator();
                setTimeout(() => {
                    removeTypingIndicator();
                    addBotMessage(`Thanks ${userInput}! Please enter your 10-digit phone number:`);
                }, 800);
                break;

            case 1: // Ask for phone
                const cleanPhone = userInput.replace(/\D/g, "");
                if (cleanPhone.length !== 10) {
                    showTypingIndicator();
                    setTimeout(() => {
                        removeTypingIndicator();
                        addBotMessage("Please enter a valid 10-digit phone number (digits only):");
                    }, 600);
                    return;
                }
                bookingState.data.phone = cleanPhone;
                bookingState.step = 2;
                showTypingIndicator();
                setTimeout(() => {
                    removeTypingIndicator();
                    addBotMessage("Got it. What is your email address?");
                }, 800);
                break;

            case 2: // Ask for email
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(userInput)) {
                    showTypingIndicator();
                    setTimeout(() => {
                        removeTypingIndicator();
                        addBotMessage("Please enter a valid email address (e.g., name@example.com):");
                    }, 600);
                    return;
                }
                bookingState.data.email = userInput;
                
                if (bookingState.data.dept) {
                    bookingState.step = 4;
                    askForDateStep();
                } else {
                    bookingState.step = 3;
                    showTypingIndicator();
                    setTimeout(() => {
                        removeTypingIndicator();
                        addBotMessage(`
                            Which department would you like to consult? Select one or type it:
                            <div class="supreme-chat-options">
                                <button class="supreme-chat-opt-btn" data-action="select_dept_ortho">🦴 Orthopedics</button>
                                <button class="supreme-chat-opt-btn" data-action="select_dept_gyno">🤰 Gynecology & Obstetrics</button>
                                <button class="supreme-chat-opt-btn" data-action="select_dept_cardio">❤️ Cardiology</button>
                                <button class="supreme-chat-opt-btn" data-action="select_dept_derma">🧪 Dermatology</button>
                                <button class="supreme-chat-opt-btn" data-action="select_dept_general">General Medicine</button>
                            </div>
                        `);
                    }, 800);
                }
                break;

            case 3: // Ask for department
                bookingState.data.dept = userInput;
                bookingState.step = 4;
                askForDateStep();
                break;

            case 4: // Ask for date
                const dateVal = new Date(userInput);
                if (isNaN(dateVal.getTime())) {
                    showTypingIndicator();
                    setTimeout(() => {
                        removeTypingIndicator();
                        addBotMessage("Please enter a valid date (YYYY-MM-DD) or select one below:");
                    }, 600);
                    return;
                }
                
                bookingState.data.date = userInput;
                bookingState.step = 5;
                showTypingIndicator();
                setTimeout(() => {
                    removeTypingIndicator();
                    addBotMessage("Lastly, please briefly describe your symptoms or concern:");
                }, 800);
                break;

            case 5: // Ask for symptoms
                bookingState.data.symptoms = userInput;
                bookingState.active = false;
                
                showTypingIndicator();
                setTimeout(() => {
                    removeTypingIndicator();
                    
                    const formattedDate = new Date(bookingState.data.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                    });

                    addBotMessage(`
                        <div style="text-align: center; padding: 10px 0;">
                            <i class="fas fa-check-circle" style="color: #22c55e; font-size: 24px; margin-bottom: 8px;"></i>
                            <div style="font-weight: 700; color: var(--chat-secondary); font-size: 13.5px; margin-bottom: 4px;">Appointment Requested!</div>
                            <div style="font-size: 12.5px; color: #334155; text-align: left; line-height: 1.5; margin-top: 8px; border-top: 1px solid #e2e8f0; padding-top: 8px;">
                                Dear ${bookingState.data.name},<br>
                                Your request for ${bookingState.data.dept} on ${formattedDate} has been successfully registered.<br><br>
                                Our scheduling desk will contact you at ${bookingState.data.phone} or ${bookingState.data.email} to finalize your appointment details.
                            </div>
                        </div>
                    `);
                }, 1500);
                break;
        }
    }

    function askForDateStep() {
        showTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            const pickerId = "booking-date-picker-" + Date.now();
            const btnId = "confirm-date-btn-" + Date.now();
            addBotMessage(`
                What is your preferred date for the consultation? Select below:
                <div style="margin-top: 10px; display: flex; flex-direction: column; gap: 8px;">
                    <input type="date" id="${pickerId}" class="supreme-chat-input-field" style="width: 100%;" required min="${new Date().toISOString().split('T')[0]}">
                    <button type="button" id="${btnId}" class="supreme-chat-submit-btn" style="width: 100%;">
                        Confirm Date <i class="fas fa-calendar-alt"></i>
                    </button>
                </div>
            `);
            
            setTimeout(() => {
                const picker = document.getElementById(pickerId);
                const btn = document.getElementById(btnId);
                if (picker && btn) {
                    btn.addEventListener("click", () => {
                        const dateVal = picker.value;
                        if (!dateVal) {
                            picker.style.borderColor = "#ef4444";
                            return;
                        }
                        btn.disabled = true;
                        picker.disabled = true;
                        addUserMessage(dateVal);
                        handleBookingFlowStep(dateVal);
                    });
                }
            }, 100);
        }, 800);
    }

    // Add User Message Bubble
    function addUserMessage(text) {
        const msgDiv = document.createElement("div");
        msgDiv.className = "supreme-chat-msg user";
        msgDiv.innerHTML = `
            <div class="supreme-chat-msg-avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="supreme-chat-msg-content">
                <div class="supreme-chat-bubble">${escapeHtml(text)}</div>
                <span class="supreme-chat-timestamp">${getCurrentTime()}</span>
            </div>
        `;
        messagesBox.appendChild(msgDiv);
        scrollToBottom();
    }

    // Add Bot Message Bubble
    function addBotMessage(htmlContent) {
        const msgDiv = document.createElement("div");
        msgDiv.className = "supreme-chat-msg bot";
        msgDiv.innerHTML = `
            <div class="supreme-chat-msg-avatar" style="background: transparent; overflow: hidden;">
                <img src="images/chatbot-icon.png" alt="Bot" style="width: 100%; height: 100%; object-fit: contain;">
            </div>
            <div class="supreme-chat-msg-content">
                <div class="supreme-chat-bubble">${htmlContent}</div>
                <span class="supreme-chat-timestamp">${getCurrentTime()}</span>
            </div>
        `;
        messagesBox.appendChild(msgDiv);
        scrollToBottom();
    }

    // Typing Indicator functions
    function showTypingIndicator() {
        const indicator = document.createElement("div");
        indicator.className = "supreme-chat-msg bot";
        indicator.id = "supreme-chat-typing-indicator";
        indicator.innerHTML = `
            <div class="supreme-chat-msg-avatar" style="background: transparent; overflow: hidden;">
                <img src="images/chatbot-icon.png" alt="Bot" style="width: 100%; height: 100%; object-fit: contain;">
            </div>
            <div class="supreme-chat-msg-content">
                <div class="supreme-chat-bubble">
                    <div class="supreme-typing-indicator">
                        <span class="supreme-typing-dot"></span>
                        <span class="supreme-typing-dot"></span>
                        <span class="supreme-typing-dot"></span>
                    </div>
                </div>
            </div>
        `;
        messagesBox.appendChild(indicator);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById("supreme-chat-typing-indicator");
        if (indicator) indicator.remove();
    }

    // Scroll to bottom helper
    function scrollToBottom() {
        messagesBox.scrollTop = messagesBox.scrollHeight;
    }

    // Time helper
    function getCurrentTime() {
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        minutes = minutes < 10 ? '0'+minutes : minutes;
        return hours + ':' + minutes + ' ' + ampm;
    }

    // HTML escape helper
    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    // Department-specific Info Fetcher
    function getDepartmentInfo(dept) {
        switch (dept) {
            case "ortho":
                return `
                    🦴 <strong>Orthopedics Department</strong><br>
                    Specializing in bone and joint replacement, fractures, and sports injuries.<br><br>
                    Our Orthopedic specialists:<br>
                    • <strong>Dr. Abdul Khader. F</strong> (MBBS, MS Ortho, MCh Ortho) - Senior Consultant<br>
                    • <strong>Dr. Thirumal</strong> (Fracture, joint replacements knee/hip) - Senior Consultant<br><br>
                    <button class="supreme-chat-opt-btn" data-action="book_dept_ortho">📅 Book Orthopedic Appointment</button>
                `;
            case "gyno":
                return `
                    🤰 <strong>Obstetrics & Gynecology</strong><br>
                    Providing full maternity care, infertility treatment, and gynecological surgeries.<br><br>
                    Our Specialist:<br>
                    • <strong>Dr. K. Rini Ezhil</strong> (Senior Consultant) - PCOS, prenatal & delivery care.<br><br>
                    <button class="supreme-chat-opt-btn" data-action="book_dept_gyno">📅 Book Gynecology Appointment</button>
                `;
            case "cardio":
                return `
                    ❤️ <strong>Cardiology Department</strong><br>
                    Comprehensive heart health diagnostics, screenings, and treatments.<br><br>
                    Our team provides 24/7 emergency cardiology and modern cardiac assessment labs.<br><br>
                    <button class="supreme-chat-opt-btn" data-action="book_dept_cardio">📅 Book Cardiology Appointment</button>
                `;
            case "derma":
                return `
                    🧪 <strong>Dermatology & Cosmetology</strong><br>
                    Expert treatment for skin disorders, eczema, psoriasis, acne, and cosmetic rejuvenation.<br><br>
                    Our Specialist:<br>
                    • <strong>Dr. Yuwarani</strong> (Senior Consultant)<br><br>
                    <button class="supreme-chat-opt-btn" data-action="book_dept_derma">📅 Book Dermatology Appointment</button>
                `;
            case "all":
            default:
                return `
                    🩺 <strong>Supreme Medical Specialties:</strong><br>
                    - Orthopedics (Dr. Abdul Khader / Dr. Thirumal)<br>
                    - Gynecology & Obstetrics (Dr. K. Rini Ezhil)<br>
                    - Dermatology (Dr. Yuwarani)<br>
                    - Diabetology (Dr. R. Arun Kumar)<br>
                    - Psychiatry (Dr. Arasi D. M)<br>
                    - General Medicine (Dr. Bravian Samvict Devadas)<br>
                    - General Surgery (Dr. Felix Anandraj)<br>
                    - Gastroenterology (Dr. Arun Kasiviswanathan)<br>
                    - Palliative Care (Dr. Shery Angel Rajakumar)<br>
                    - Pediatrics, ENT, Cardiology, Urology, Radiology.<br><br>
                    Would you like to book an appointment? Open our booking form below:
                    <button class="supreme-chat-opt-btn mt-2" data-action="book">📅 Open Booking Form</button>
                `;
        }
    }

    // Simulated Natural Language Query / FAQ Engine
    function generateAiReply(query) {
        const text = query.toLowerCase();

        // 1. GREETINGS
        if (text.match(/\b(hi|hello|hey|greetings|hola|good morning|good afternoon)\b/)) {
            return "Hello! Welcome to Supreme Speciality Hospitals. How can I help you today?";
        }

        // 2. APPOINTMENT / BOOKING
        if (text.includes("appointment") || text.includes("book") || text.includes("schedule") || text.includes("consultation")) {
            return `
                To schedule a visit or consultation, you can fill out our Booking Form right here in the chat:<br>
                <button class="supreme-chat-opt-btn mt-2" data-action="book">📅 Open Booking Form</button>
                Or request a callback:
                <button class="supreme-chat-opt-btn mt-2" data-action="callback_form">📞 Request Callback</button>
            `;
        }

        // 3. LOCATION / ADDRESS
        if (text.includes("location") || text.includes("address") || text.includes("where") || text.includes("map") || text.includes("locate") || text.includes("directions") || text.includes("chennai") || text.includes("padur")) {
            return `
                Supreme Speciality Hospitals has two main hubs:<br>
                📍 <strong>Kelambakkam/Padur Location:</strong> No. 1/56, Old Mahabalipuram Road, Padur, Chennai 603103 (on OMR, near Kelambakkam).<br>
                📍 <strong>Thiruporur Location:</strong> No. 85, Mellandai Street, Old Mahabalipuram Rd, Thiruporur, Tamil Nadu 603110.<br><br>
                🗺️ [Open Google Maps Directions](https://www.google.com/maps/dir/13.0843007,80.2704622/supreme+hospital+map)
            `;
        }

        // 4. CONTACTS / PHONE
        if (text.includes("phone") || text.includes("contact") || text.includes("call") || text.includes("number") || text.includes("email") || text.includes("telephone") || text.includes("mobile")) {
            return `
                You can reach us anytime via:<br>
                📞 <strong>OPD & Appointments:</strong> <a href="tel:+919940010007">+91 99400 10007</a><br>
                🚨 <strong>Emergency Helpline:</strong> <a href="tel:04467453535">044 67453535</a> (Ambulance services)<br>
                ✉️ <strong>Email:</strong> contact@supremehospitals.in
            `;
        }

        // 5. TIMINGS
        if (text.includes("timings") || text.includes("hours") || text.includes("open") || text.includes("time") || text.includes("close")) {
            return "Supreme Speciality Hospitals operates <strong>24/7</strong> for Emergency, ICU, Trauma care, and Pharmacy. Outpatient (OPD) consultation timings are Monday to Saturday, <strong>9:00 AM to 7:00 PM</strong>.";
        }

        // 6. INSURANCE / CASHLESS / BILLING
        if (text.includes("insurance") || text.includes("cashless") || text.includes("claim") || text.includes("tpa") || text.includes("billing")) {
            return "Yes, we accept cashless claims. We are empaneled with major health insurance companies and TPAs. Our billing desk assists with documentation and claim processing. For verification of a specific insurer, contact us at <a href=\"tel:+919940010007\">+91 99400 10007</a>.";
        }

        // 7. EMERGENCY
        if (text.includes("emergency") || text.includes("icu") || text.includes("critical") || text.includes("ambulance") || text.includes("trauma")) {
            return `
                🚨 <strong>Emergency Services:</strong><br>
                Our ICU and Emergency trauma units are fully staffed 24/7. Call our helpline at <a href="tel:04467453535"><strong>044 67453535</strong></a> for immediate ambulance dispatch.
            `;
        }

        // 8. DIAGNOSTIC / LABS
        if (text.includes("diagnostic") || text.includes("lab") || text.includes("scan") || text.includes("xray") || text.includes("x-ray") || text.includes("ultrasound") || text.includes("ecg")) {
            return "Yes, we have a fully equipped in-house laboratory and diagnostics center offering CT scans, digital X-rays, ultrasound, ECG, and pathology tests. Available 24/7 for emergency cases.";
        }

        // 9. HEALTH CHECK-UPS
        if (text.includes("health check") || text.includes("checkup") || text.includes("check-up") || text.includes("package") || text.includes("wellness")) {
            return `
                We offer customized Health Check-Up packages (Basic, Comprehensive, Diabetic, Cardiac). You can view our packages here:
                <a href="health-check-ups.html" class="btn-block">Check Health Packages</a>
            `;
        }

        // 10. DOCTORS / SPECIALISTS
        if (text.includes("doctor") || text.includes("specialist") || text.includes("consultant")) {
            return `
                We have highly experienced specialists. Type a department name or doctor's name, or choose one:
                <div class="supreme-chat-options">
                    <button class="supreme-chat-opt-btn" data-action="dept_ortho">🦴 Orthopedics</button>
                    <button class="supreme-chat-opt-btn" data-action="dept_gyno">🤰 Gynecology & Obstetrics</button>
                    <button class="supreme-chat-opt-btn" data-action="dept_cardio">❤️ Cardiology</button>
                    <button class="supreme-chat-opt-btn" data-action="dept_derma">🧪 Dermatology</button>
                    <button class="supreme-chat-opt-btn" data-action="dept_all">🩺 Show All Specialties</button>
                </div>
            `;
        }

        // 11. ORTHOPEDICS
        if (text.includes("ortho") || text.includes("bone") || text.includes("joint") || text.includes("fracture") || text.includes("spine") || text.includes("arthritis")) {
            return getDepartmentInfo("ortho");
        }

        // 12. GYNECOLOGY / PREGNANCY / MATERNITY
        if (text.includes("gyno") || text.includes("gyne") || text.includes("pregnancy") || text.includes("maternity") || text.includes("childbirth") || text.includes("baby") || text.includes("obstet") || text.includes("infertility") || text.includes("pcos") || text.includes("rini")) {
            return getDepartmentInfo("gyno");
        }

        // 13. CARDIOLOGY / HEART
        if (text.includes("cardio") || text.includes("heart") || text.includes("cardiac") || text.includes("chest pain")) {
            return getDepartmentInfo("cardio");
        }

        // 14. DERMATOLOGY / SKIN
        if (text.includes("derma") || text.includes("skin") || text.includes("acne") || text.includes("eczema") || text.includes("hair") || text.includes("cosmetic")) {
            return getDepartmentInfo("derma");
        }

        // 15. DIABETOLOGY / DIABETES / SUGAR
        if (text.includes("diabet") || text.includes("sugar") || text.includes("arun kumar")) {
            return `
                👨‍⚕️ <strong>Diabetology</strong><br>
                <strong>Dr. R. Arun Kumar</strong> (Senior Consultant) specializes in Diabetes Control (diet, insulin, medications) and preventative checks.<br><br>
                <button class="supreme-chat-opt-btn" data-action="book_dept_diabetology">📅 Book Diabetology Appointment</button>
            `;
        }

        // 16. PSYCHIATRY / COUNSELLING / ANXIETY
        if (text.includes("psychia") || text.includes("counsel") || text.includes("depress") || text.includes("anxiety") || text.includes("arasi")) {
            return `
                🧠 <strong>Psychiatry & Rehabilitation</strong><br>
                <strong>Dr. Arasi D. M</strong> (Senior Consultant) provides counseling, psychiatric care, and anxiety/rehabilitation programs.<br><br>
                <button class="supreme-chat-opt-btn" data-action="book_dept_psychiatry">📅 Book Psychiatry Appointment</button>
            `;
        }

        // 17. PALLIATIVE / PAIN
        if (text.includes("palliative") || text.includes("pain") || text.includes("shery")) {
            return `
                🩹 <strong>Pain & Palliative Care</strong><br>
                <strong>Dr. Shery Angel Rajakumar</strong> (Senior Consultant) treats chronic arthritis, spine, and nerve pain, along with long-term supportive care.<br><br>
                <button class="supreme-chat-opt-btn" data-action="book_dept_palliative">📅 Book Palliative Appointment</button>
            `;
        }

        // 18. GENERAL MEDICINE / FEVER
        if (text.includes("medicine") || text.includes("fever") || text.includes("cough") || text.includes("cold") || text.includes("bravian")) {
            return `
                🩺 <strong>General Medicine</strong><br>
                <strong>Dr. Bravian Samvict Devadas</strong> (MD – General Medicine, Senior Consultant) manages chronic illnesses, general health checks, and virus/fever treatments.<br><br>
                <button class="supreme-chat-opt-btn" data-action="book_dept_general_medicine">📅 Book General Medicine Appointment</button>
            `;
        }

        // 19. SURGERY
        if (text.includes("surgery") || text.includes("surgeon") || text.includes("appendix") || text.includes("hernia") || text.includes("gallbladder") || text.includes("laparoscop") || text.includes("felix")) {
            return `
                ✂️ <strong>General & Laparoscopic Surgery</strong><br>
                <strong>Dr. Felix Anandraj</strong> (Senior Consultant) conducts hernia repairs, appendectomies, gallbladder removals, and keyhole surgeries.<br><br>
                <button class="supreme-chat-opt-btn" data-action="book_dept_surgery">📅 Book Surgery Appointment</button>
            `;
        }

        // 20. GASTROENTEROLOGY / STOMACH
        if (text.includes("gastro") || text.includes("stomach") || text.includes("digestion") || text.includes("endoscopy") || text.includes("colonoscopy") || text.includes("liver")) {
            return `
                🧪 <strong>Medical Gastroenterology</strong><br>
                <strong>Dr. Arun Kasiviswanathan</strong> (Senior Consultant) handles digestive, liver, pancreatic disorders and endoscopy procedures.<br><br>
                <button class="supreme-chat-opt-btn" data-action="book_dept_gastroenterology">📅 Book Gastroenterology Appointment</button>
            `;
        }

        // 21. HELP
        if (text.includes("help") || text.includes("menu") || text.includes("options")) {
            return `
                Here are topics you can ask me about:<br>
                • <strong>Bookings</strong> (type 'book' or 'appointment')<br>
                • <strong>Our Doctors</strong> (type 'doctors' or a department like 'ortho' or 'gyno')<br>
                • <strong>Emergencies</strong> (type 'emergency')<br>
                • <strong>Address / Timings</strong> (type 'location' or 'open')<br>
                • <strong>Insurances & Billing</strong> (type 'insurance')<br>
                • <strong>Diagnostics & CT scans</strong> (type 'lab')<br>
                Or type 'callback' to open our request form.
            `;
        }

        // 22. DEFAULT FALLBACK
        return `
            I'm not sure I fully understand your query. I can help you with doctors, scheduling appointments, pricing/insurance, or diagnostic scanning services.<br><br>
            Please check our menu by typing <strong>'help'</strong> or feel free to request a call from our staff:<br>
            <button class="supreme-chat-opt-btn mt-2" data-action="callback_form">📞 Open Callback Form</button>
        `;
    }
}
