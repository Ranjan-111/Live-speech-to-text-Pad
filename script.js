document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const micCheckbox = document.getElementById('checkbox');
    const saveBtn = document.getElementById('btn-save');
    const copyBtn = document.getElementById('btn-copy');
    const clearBtn = document.getElementById('btn-clear');
    const textArea = document.getElementById('live-text');
    const statusDisplay = document.getElementById('status-display');
    const notesList = document.getElementById('notes-list');

    // Speech Recognition Setup
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    let isListening = false;
    let accumulatedText = "";

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        setupEventListeners();
    } else {
        statusDisplay.textContent = "Web Speech API not supported in this browser.";
        micCheckbox.disabled = true;
        textArea.placeholder = "Your browser does not support speech recognition. Please try Chrome, Edge, or Safari.";
    }

    function setupEventListeners() {
        micCheckbox.addEventListener('change', toggleRecording);
        saveBtn.addEventListener('click', saveNote);
        copyBtn.addEventListener('click', copyToClipboard);
        clearBtn.addEventListener('click', clearText);

        recognition.onstart = () => {
            isListening = true;
            updateStatus('Listening...', true);
        };

        recognition.onend = () => {
            isListening = false;
            updateStatus('Click to start listening', false);
        };

        recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            if (finalTranscript) {
                if (accumulatedText && !accumulatedText.endsWith(' ')) {
                    accumulatedText += ' ';
                }
                accumulatedText += finalTranscript;
            }

            let displayText = accumulatedText;
            if (interimTranscript) {
                if (displayText && !displayText.endsWith(' ')) {
                    displayText += ' ';
                }
                displayText += interimTranscript;
            }

            textArea.value = displayText;
            textArea.scrollTop = textArea.scrollHeight;
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            updateStatus('Error: ' + event.error, false);
            isListening = false;
        }
    }

    function toggleRecording() {
        if (!micCheckbox.checked) {
            recognition.stop();
        } else {
            // Sync manual edits
            if (textArea.value.trim() !== accumulatedText.trim() + " " + (textArea.value.replace(accumulatedText, "").trim())) {
                accumulatedText = textArea.value.trim();
            }
            try {
                recognition.start();
            } catch (e) {
                console.error("Start error:", e);
                micCheckbox.checked = false; // Reset if start fails
            }
        }
    }

    function updateStatus(text, listening) {
        statusDisplay.textContent = text;

        if (listening) {
            if (!micCheckbox.checked) micCheckbox.checked = true;
        } else {
            if (micCheckbox.checked) micCheckbox.checked = false;
        }
    }

    function saveNote() {
        const text = textArea.value.trim();
        if (!text) {
            const originalText = statusDisplay.textContent;
            statusDisplay.textContent = "Nothing to save!";
            setTimeout(() => statusDisplay.textContent = originalText, 2000);
            return;
        }

        const noteItem = document.createElement('li');
        noteItem.textContent = text;

        const emptyState = notesList.querySelector('.empty-state');
        if (emptyState) emptyState.remove();

        notesList.prepend(noteItem);

        const originalText = saveBtn.textContent;
        saveBtn.textContent = "Saved!";
        // Assuming btn-success style is defined or generic
        saveBtn.style.backgroundColor = "var(--success-color)";
        setTimeout(() => {
            saveBtn.textContent = originalText;
            saveBtn.style.backgroundColor = ""; // Reset
        }, 1500);
    }

    function copyToClipboard() {
        textArea.select();
        document.execCommand('copy');

        const originalText = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        setTimeout(() => copyBtn.textContent = originalText, 1500);
    }

    function clearText() {
        textArea.value = "";
        accumulatedText = "";
        const originalStatus = statusDisplay.textContent;
        statusDisplay.textContent = "Text cleared";
        setTimeout(() => {
            statusDisplay.textContent = originalStatus;
        }, 2000);
    }

    textArea.addEventListener('input', (e) => {
        if (!isListening) {
            accumulatedText = e.target.value;
        }
    });
});
