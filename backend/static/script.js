// =========================================
// CONFIGURATION
// =========================================

const API_URL = "";


// =========================================
// THEME
// =========================================

const body =
    document.body;

const themeToggle =
    document.getElementById(
        "themeToggle"
    );

const themeIcon =
    document.getElementById(
        "themeIcon"
    );


// =========================================
// APPLY THEME
// =========================================

function applyTheme(theme) {

    body.setAttribute(
        "data-crop-theme",
        theme
    );


    if (
        theme === "dark"
    ) {

        themeIcon.textContent =
            "☀️";


        themeToggle.setAttribute(
            "aria-label",
            "Switch to light theme"
        );


    } else {

        themeIcon.textContent =
            "🌙";


        themeToggle.setAttribute(
            "aria-label",
            "Switch to dark theme"
        );
    }
}


// =========================================
// ALWAYS START DARK
// =========================================

applyTheme(
    "dark"
);


// =========================================
// THEME TOGGLE
// =========================================

themeToggle.addEventListener(
    "click",
    () => {

        const currentTheme =
            body.getAttribute(
                "data-crop-theme"
            );


        if (
            currentTheme === "dark"
        ) {

            applyTheme(
                "light"
            );


        } else {

            applyTheme(
                "dark"
            );
        }

    }
);


// =========================================
// IMAGE ELEMENTS
// =========================================

const uploadArea =
    document.getElementById(
        "uploadArea"
    );

const imageInput =
    document.getElementById(
        "imageInput"
    );

const uploadEmpty =
    document.getElementById(
        "uploadEmpty"
    );

const previewState =
    document.getElementById(
        "previewState"
    );

const imagePreview =
    document.getElementById(
        "imagePreview"
    );

const chooseImageBtn =
    document.getElementById(
        "chooseImageBtn"
    );

const changeImageBtn =
    document.getElementById(
        "changeImageBtn"
    );

const removeImageBtn =
    document.getElementById(
        "removeImageBtn"
    );

const analyzeBtn =
    document.getElementById(
        "analyzeBtn"
    );

const analysisLoading =
    document.getElementById(
        "analysisLoading"
    );

const analysisResult =
    document.getElementById(
        "analysisResult"
    );

const resultContent =
    document.getElementById(
        "resultContent"
    );


// =========================================
// IMAGE VALIDATION
// =========================================

const MAX_FILE_SIZE =
    10 * 1024 * 1024;


const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];


function validateImage(file) {

    if (!file) {

        return {
            valid: false,
            message:
                "Please select an image."
        };
    }


    if (
        !allowedTypes.includes(
            file.type
        )
    ) {

        return {
            valid: false,
            message:
                "Please upload a JPG, PNG or WEBP image."
        };
    }


    if (
        file.size >
        MAX_FILE_SIZE
    ) {

        return {
            valid: false,
            message:
                "Image size must be less than 10MB."
        };
    }


    return {
        valid: true
    };
}


// =========================================
// FILE PICKER
// =========================================

chooseImageBtn.addEventListener(
    "click",
    () => {

        imageInput.click();

    }
);


changeImageBtn.addEventListener(
    "click",
    () => {

        imageInput.click();

    }
);


// =========================================
// IMAGE SELECTED
// =========================================

imageInput.addEventListener(
    "change",
    () => {

        const file =
            imageInput.files[0];


        if (!file) {

            return;
        }


        handleImage(
            file
        );

    }
);


// =========================================
// HANDLE IMAGE
// =========================================

function handleImage(file) {

    const validation =
        validateImage(
            file
        );


    if (
        !validation.valid
    ) {

        showAnalysisError(
            validation.message
        );


        resetImageInput();

        return;
    }


    imagePreview.src =
        URL.createObjectURL(
            file
        );


    uploadEmpty.classList.add(
        "hidden"
    );


    previewState.classList.remove(
        "hidden"
    );


    analyzeBtn.disabled =
        false;


    analysisResult.classList.add(
        "hidden"
    );
}


// =========================================
// REMOVE IMAGE
// =========================================

removeImageBtn.addEventListener(
    "click",
    resetImageInput
);


function resetImageInput() {

    imageInput.value =
        "";


    imagePreview.src =
        "";


    uploadEmpty.classList.remove(
        "hidden"
    );


    previewState.classList.add(
        "hidden"
    );


    analyzeBtn.disabled =
        true;


    analysisResult.classList.add(
        "hidden"
    );
}


// =========================================
// DRAG & DROP
// =========================================

[
    "dragenter",
    "dragover"
].forEach(
    eventName => {

        uploadArea.addEventListener(
            eventName,
            event => {

                event.preventDefault();

                uploadArea.classList.add(
                    "dragover"
                );

            }
        );

    }
);


[
    "dragleave",
    "drop"
].forEach(
    eventName => {

        uploadArea.addEventListener(
            eventName,
            event => {

                event.preventDefault();

                uploadArea.classList.remove(
                    "dragover"
                );

            }
        );

    }
);


uploadArea.addEventListener(
    "drop",
    event => {

        const files =
            event.dataTransfer.files;


        if (
            !files.length
        ) {

            return;
        }


        const file =
            files[0];


        handleImage(
            file
        );


        const dataTransfer =
            new DataTransfer();


        dataTransfer.items.add(
            file
        );


        imageInput.files =
            dataTransfer.files;

    }
);


// =========================================
// FORMAT AI RESPONSE
// =========================================

function formatAIResponse(
    text
) {

    if (!text) {

        return "";
    }


    let safeText =
        escapeHTML(
            text
        );


    safeText =
        safeText.replace(
            /\*\*(.*?)\*\*/g,
            "<strong>$1</strong>"
        );


    safeText =
        safeText.replace(
            /(?<!\*)\*([^*\n]+)\*(?!\*)/g,
            "<em>$1</em>"
        );


    const lines =
        safeText.split(
            "\n"
        );


    let output =
        "";

    let bullets =
        [];


    function closeBullets() {

        if (
            bullets.length === 0
        ) {

            return;
        }


        output +=
            "<ul>";


        bullets.forEach(
            item => {

                output +=
                    `<li>${item}</li>`;

            }
        );


        output +=
            "</ul>";


        bullets = [];
    }


    lines.forEach(
        line => {

            const trimmed =
                line.trim();


            if (!trimmed) {

                closeBullets();

                return;
            }


            if (
                trimmed.startsWith(
                    "* "
                ) ||
                trimmed.startsWith(
                    "- "
                )
            ) {

                bullets.push(
                    trimmed.substring(
                        2
                    )
                );

                return;
            }


            closeBullets();


            if (
                trimmed.endsWith(":") &&
                trimmed.length < 80
            ) {

                output += `
                    <div class="response-heading">
                        ${trimmed}
                    </div>
                `;

                return;
            }


            output += `
                <p>${trimmed}</p>
            `;

        }
    );


    closeBullets();


    return output;
}


// =========================================
// ESCAPE HTML
// =========================================

function escapeHTML(
    text
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text;


    return div.innerHTML;
}


// =========================================
// IMAGE ANALYSIS
// =========================================

analyzeBtn.addEventListener(
    "click",
    analyzePlant
);


async function analyzePlant() {

    const file =
        imageInput.files[0];


    if (!file) {

        showAnalysisError(
            "Please select a plant image first."
        );

        return;
    }


    const validation =
        validateImage(
            file
        );


    if (
        !validation.valid
    ) {

        showAnalysisError(
            validation.message
        );

        return;
    }


    const formData =
        new FormData();


    formData.append(
        "image",
        file
    );


    setAnalysisLoading(
        true
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/analyze/`,
                {
                    method:
                        "POST",

                    body:
                        formData
                }
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.error ||
                "Plant analysis failed."
            );
        }


        showAnalysisResult(
            data.result
        );


    } catch (error) {

        showAnalysisError(
            getFriendlyError(
                error
            )
        );


    } finally {

        setAnalysisLoading(
            false
        );

    }
}


// =========================================
// ANALYSIS LOADING
// =========================================

function setAnalysisLoading(
    loading
) {

    analyzeBtn.disabled =
        loading;


    if (loading) {

        analysisLoading.classList.remove(
            "hidden"
        );


        analysisResult.classList.add(
            "hidden"
        );


    } else {

        analysisLoading.classList.add(
            "hidden"
        );
    }
}


// =========================================
// ANALYSIS RESULT
// =========================================

function showAnalysisResult(
    result
) {

    if (
        typeof result === "string" &&
        result.trim().toUpperCase() === "INVALID_IMAGE"
    ) {

        resultContent.innerHTML = `
            <div class="invalid-image-result">
                <div class="invalid-image-icon">⚠️</div>

                <h3>Image is not recognised</h3>
            </div>
        `;

        analysisResult.classList.remove("hidden");

        return;
    }


    resultContent.innerHTML =
        formatAIResponse(
            result
        );


    analysisResult.classList.remove(
        "hidden"
    );


    analysisResult.scrollIntoView({
        behavior:
            "smooth",

        block:
            "nearest"
    });
}


// =========================================
// ANALYSIS ERROR
// =========================================

function showAnalysisError(
    message
) {

    resultContent.innerHTML = `
        <p>
            <strong>
                Unable to analyze
            </strong>
        </p>

        <p>
            ${escapeHTML(
                message
            )}
        </p>
    `;


    analysisResult.classList.remove(
        "hidden"
    );
}


// =========================================
// CHAT
// =========================================

const chatInput =
    document.getElementById(
        "chatInput"
    );

const sendChatBtn =
    document.getElementById(
        "sendChatBtn"
    );

const chatMessages =
    document.getElementById(
        "chatMessages"
    );

const chatLoading =
    document.getElementById(
        "chatLoading"
    );


// =========================================
// SEND CHAT
// =========================================

sendChatBtn.addEventListener(
    "click",
    sendChatMessage
);


chatInput.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            sendChatMessage();

        }

    }
);


async function sendChatMessage() {

    const message =
        chatInput.value.trim();


    if (!message) {

        return;
    }


    addUserMessage(
        message
    );


    chatInput.value =
        "";


    setChatLoading(
        true
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/chat/`,
                {
                    method:
                        "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            message:
                                message
                        })
                }
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.error ||
                "Chat request failed."
            );
        }


        addAIMessage(
            data.answer
        );


    } catch (error) {

        addAIMessage(
            `Unable to get a response. ${getFriendlyError(error)}`
        );


    } finally {

        setChatLoading(
            false
        );


        chatInput.focus();

    }
}


// =========================================
// USER MESSAGE
// =========================================

function addUserMessage(
    message
) {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "message user-message";


    const body =
        document.createElement(
            "div"
        );


    body.className =
        "message-body";


    const paragraph =
        document.createElement(
            "p"
        );


    paragraph.textContent =
        message;


    body.appendChild(
        paragraph
    );


    wrapper.appendChild(
        body
    );


    chatMessages.appendChild(
        wrapper
    );


    scrollChatToBottom();
}


// =========================================
// AI MESSAGE
// =========================================

function addAIMessage(
    message
) {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "message ai-message";


    const avatar =
        document.createElement(
            "div"
        );


    avatar.className =
        "message-avatar";


    avatar.textContent =
        "🌱";


    const body =
        document.createElement(
            "div"
        );


    body.className =
        "message-body";


    const name =
        document.createElement(
            "span"
        );


    name.className =
        "message-name";


    name.textContent =
        "Crop AI";


    const response =
        document.createElement(
            "div"
        );


    response.className =
        "ai-response";


    response.innerHTML =
        formatAIResponse(
            message
        );


    body.appendChild(
        name
    );


    body.appendChild(
        response
    );


    wrapper.appendChild(
        avatar
    );


    wrapper.appendChild(
        body
    );


    chatMessages.appendChild(
        wrapper
    );


    scrollChatToBottom();
}


// =========================================
// CHAT LOADING
// =========================================

function setChatLoading(
    loading
) {

    sendChatBtn.disabled =
        loading;


    chatInput.disabled =
        loading;


    if (loading) {

        chatLoading.classList.remove(
            "hidden"
        );

    } else {

        chatLoading.classList.add(
            "hidden"
        );
    }
}


// =========================================
// CHAT SCROLL
// =========================================

function scrollChatToBottom() {

    requestAnimationFrame(
        () => {

            chatMessages.scrollTop =
                chatMessages.scrollHeight;

        }
    );
}


// =========================================
// ERROR
// =========================================

function getFriendlyError(
    error
) {

    if (
        error instanceof TypeError
    ) {

        return "Unable to connect to the Crop AI server. Make sure the backend server is running.";
    }


    return (
        error?.message ||
        "Something went wrong."
    );
}