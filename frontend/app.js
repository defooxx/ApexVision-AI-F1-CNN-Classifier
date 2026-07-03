let trainingChart = null;
let pollInterval = null;
let isTrainingActive = false;
let isDownloadingActive = false;

const TEAMS = ["ferrari", "mercedes", "redbull"];

const teamCounts = {
    ferrari: null,
    mercedes: null,
    redbull: null
};

const teamDisplayNames = {
    ferrari: "Ferrari",
    mercedes: "Mercedes",
    redbull: "Red Bull"
};

document.addEventListener("DOMContentLoaded", () => {
    cacheElements();
    initChart();
    fetchDatasetInfo();
    setupEventListeners();
    startPollingStatus();
});

function cacheElements() {
    teamCounts.ferrari = document.getElementById("count-ferrari");
    teamCounts.mercedes = document.getElementById("count-mercedes");
    teamCounts.redbull = document.getElementById("count-redbull");

    window.btnDownloadDataset = document.getElementById("btn-download-dataset");
    window.btnTrainModel = document.getElementById("btn-train-model");
    window.modelStatusBadge = document.getElementById("model-status-badge");

    window.trainingConsole = document.getElementById("training-console");
    window.trainingStatusText = document.getElementById("training-status-text");
    window.trainingProgressFill = document.getElementById("training-progress-fill");

    window.metricEpoch = document.getElementById("metric-epoch");
    window.metricLoss = document.getElementById("metric-loss");
    window.metricAccuracy = document.getElementById("metric-accuracy");
    window.metricValAcc = document.getElementById("metric-val-acc");

    window.dropZone = document.getElementById("drop-zone");
    window.testImageUpload = document.getElementById("test-image-upload");
    window.previewImg = document.getElementById("preview-img");
    window.testImageUrl = document.getElementById("test-image-url");
    window.btnLoadUrl = document.getElementById("btn-load-url");

    window.resultsList = document.getElementById("results-list");
    window.activationGrid = document.getElementById("activation-grid");
    window.toastEl = document.getElementById("toast");
}

function initChart() {
    const ctx = document.getElementById("trainingChart");

    trainingChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: [],
            datasets: [
                {
                    label: "Training Accuracy",
                    data: [],
                    borderWidth: 2,
                    tension: 0.35
                },
                {
                    label: "Validation Accuracy",
                    data: [],
                    borderWidth: 2,
                    tension: 0.35
                },
                {
                    label: "Loss",
                    data: [],
                    borderWidth: 2,
                    tension: 0.35
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#f5f5f7"
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: "#a6a6b2" },
                    grid: { color: "rgba(255,255,255,0.08)" }
                },
                y: {
                    ticks: { color: "#a6a6b2" },
                    grid: { color: "rgba(255,255,255,0.08)" }
                }
            }
        }
    });
}

function setupEventListeners() {
    btnDownloadDataset.addEventListener("click", startDatasetDownload);
    btnTrainModel.addEventListener("click", startModelTraining);

    document.querySelectorAll(".train-upload-input").forEach(input => {
        input.addEventListener("change", event => {
            const file = event.target.files[0];
            const team = event.target.dataset.player;

            if (file && team) {
                uploadTrainingPhoto(team, file);
                event.target.value = "";
            }
        });
    });

    dropZone.addEventListener("click", () => testImageUpload.click());

    testImageUpload.addEventListener("change", event => {
        const file = event.target.files[0];

        if (file) {
            previewImageFile(file);
            predictImageFile(file);
        }
    });

    dropZone.addEventListener("dragover", event => {
        event.preventDefault();
        dropZone.classList.add("dragover");
    });

    dropZone.addEventListener("dragleave", () => {
        dropZone.classList.remove("dragover");
    });

    dropZone.addEventListener("drop", event => {
        event.preventDefault();
        dropZone.classList.remove("dragover");

        const file = event.dataTransfer.files[0];

        if (file) {
            previewImageFile(file);
            predictImageFile(file);
        }
    });

    btnLoadUrl.addEventListener("click", loadTestImageFromUrl);

    testImageUrl.addEventListener("keypress", event => {
        if (event.key === "Enter") {
            loadTestImageFromUrl();
        }
    });
}

async function fetchDatasetInfo() {
    try {
        const res = await fetch("/api/dataset-info");
        const data = await res.json();

        TEAMS.forEach(team => {
            teamCounts[team].textContent = data.counts?.[team] || 0;
        });

        const totalImages = TEAMS.reduce((sum, team) => {
            return sum + (data.counts?.[team] || 0);
        }, 0);

        if (data.model_exists) {
            modelStatusBadge.textContent = "Model Trained";
            modelStatusBadge.classList.add("trained");
        } else {
            modelStatusBadge.textContent = "Model Untrained";
            modelStatusBadge.classList.remove("trained");
        }

        if (totalImages < 3) {
            btnTrainModel.disabled = true;
            btnTrainModel.title = "Add images first before training.";
        } else {
            btnTrainModel.disabled = isTrainingActive;
            btnTrainModel.title = "";
        }

    } catch (error) {
        console.error("Dataset info error:", error);
        showToast("Could not load dataset information.");
    }
}

async function startDatasetDownload() {
    if (isDownloadingActive) return;

    isDownloadingActive = true;
    btnDownloadDataset.disabled = true;
    btnDownloadDataset.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Downloading...';

    try {
        const res = await fetch("/api/download-dataset", {
            method: "POST"
        });

        const data = await res.json();

        if (data.status === "started") {
            showToast("Downloading F1 images in the background. This may take 30–60 seconds.");
        } else {
            showToast(data.message || "Dataset download request sent.");
            isDownloadingActive = false;
            btnDownloadDataset.disabled = false;
            btnDownloadDataset.innerHTML = '<i class="fa-solid fa-cloud-arrow-down"></i> Pull F1 Images';
        }

    } catch (error) {
        console.error(error);
        showToast("Error triggering dataset download.");
        isDownloadingActive = false;
        btnDownloadDataset.disabled = false;
        btnDownloadDataset.innerHTML = '<i class="fa-solid fa-cloud-arrow-down"></i> Pull F1 Images';
    }
}

async function uploadTrainingPhoto(team, file) {
    const formData = new FormData();
    formData.append("player", team);
    formData.append("file", file);

    showToast(`Uploading ${teamDisplayNames[team]} training image...`);

    try {
        const res = await fetch("/api/upload-training-image", {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        if (res.ok) {
            showToast(`${teamDisplayNames[team]} image uploaded successfully.`);
            fetchDatasetInfo();
        } else {
            showToast(data.detail || "Failed to upload image.");
        }

    } catch (error) {
        console.error(error);
        showToast("Network error while uploading training image.");
    }
}

async function startModelTraining() {
    if (isTrainingActive) return;

    const epochs = document.getElementById("epochs").value;
    const batchSize = document.getElementById("batch_size").value;

    btnTrainModel.disabled = true;
    btnTrainModel.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Training...';

    try {
        const res = await fetch(`/api/train?epochs=${epochs}&batch_size=${batchSize}`, {
            method: "POST"
        });

        const data = await res.json();

        if (data.status === "started") {
            showToast("CNN training started.");
            isTrainingActive = true;
            trainingConsole.classList.remove("inactive");

            trainingChart.data.labels = [];
            trainingChart.data.datasets.forEach(dataset => dataset.data = []);
            trainingChart.update();
        } else {
            showToast(data.message || "Training could not start.");
            resetTrainButton();
        }

    } catch (error) {
        console.error(error);
        showToast("Error starting training.");
        resetTrainButton();
    }
}

function startPollingStatus() {
    pollInterval = setInterval(async () => {
        try {
            const res = await fetch("/api/status");
            const data = await res.json();

            handleDownloadStatus(data);
            handleTrainingStatus(data);

        } catch (error) {
            console.error("Status polling error:", error);
        }
    }, 1500);
}

function handleDownloadStatus(data) {
    if (data.downloading) {
        isDownloadingActive = true;
        btnDownloadDataset.disabled = true;
        btnDownloadDataset.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Downloading...';
    } else if (isDownloadingActive) {
        isDownloadingActive = false;
        btnDownloadDataset.disabled = false;
        btnDownloadDataset.innerHTML = '<i class="fa-solid fa-cloud-arrow-down"></i> Pull F1 Images';
        showToast("Image download finished.");
        fetchDatasetInfo();
    }
}

function handleTrainingStatus(data) {
    if (data.training) {
        isTrainingActive = true;
        btnTrainModel.disabled = true;
        btnTrainModel.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Training...';

        trainingConsole.classList.remove("inactive");

        if (data.keras_logs) {
            const logs = data.keras_logs;
            const currentEpoch = logs.current_epoch || 0;
            const totalEpochs = logs.total_epochs || 1;
            const percent = Math.round((currentEpoch / totalEpochs) * 100);

            trainingStatusText.textContent = `Status: Training epoch ${currentEpoch}/${totalEpochs}`;
            trainingProgressFill.style.width = `${percent}%`;

            metricEpoch.textContent = `${currentEpoch}/${totalEpochs}`;

            const history = logs.history || {};
            const lossLen = history.loss ? history.loss.length : 0;

            if (lossLen > 0) {
                const lastLoss = history.loss[lossLen - 1];
                const lastAcc = history.accuracy ? history.accuracy[lossLen - 1] : null;
                const lastValAcc = history.val_accuracy ? history.val_accuracy[lossLen - 1] : null;

                metricLoss.textContent = lastLoss !== null ? lastLoss.toFixed(4) : "—";
                metricAccuracy.textContent = lastAcc !== null ? `${(lastAcc * 100).toFixed(1)}%` : "—";
                metricValAcc.textContent = lastValAcc !== null ? `${(lastValAcc * 100).toFixed(1)}%` : "—";

                updateChart(history);
            }
        }

    } else if (isTrainingActive) {
        isTrainingActive = false;
        trainingStatusText.textContent = "Status: Training complete";
        trainingProgressFill.style.width = "100%";
        resetTrainButton();
        fetchDatasetInfo();
        showToast("Model training completed.");
    }
}

function updateChart(history) {
    if (!history.loss) return;

    const epochs = history.loss.map((_, index) => index + 1);

    trainingChart.data.labels = epochs;
    trainingChart.data.datasets[0].data = history.accuracy || [];
    trainingChart.data.datasets[1].data = history.val_accuracy || [];
    trainingChart.data.datasets[2].data = history.loss || [];

    trainingChart.update();
}

function resetTrainButton() {
    btnTrainModel.disabled = false;
    btnTrainModel.innerHTML = '<i class="fa-solid fa-gears"></i> Train Convolutional Neural Network';
}

function previewImageFile(file) {
    const reader = new FileReader();

    reader.onload = event => {
        previewImg.src = event.target.result;
        previewImg.style.display = "block";
    };

    reader.readAsDataURL(file);
}

function loadTestImageFromUrl() {
    const url = testImageUrl.value.trim();

    if (!url) {
        showToast("Please paste an image URL first.");
        return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = function () {
        const canvas = document.createElement("canvas");
        canvas.width = this.width;
        canvas.height = this.height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(this, 0, 0);

        canvas.toBlob(blob => {
            const file = new File([blob], "url_image.jpg", {
                type: "image/jpeg"
            });

            previewImg.src = url;
            previewImg.style.display = "block";
            predictImageFile(file);
        }, "image/jpeg");
    };

    img.onerror = function () {
        showToast("CORS blocked this URL. Download the image and drag-drop it instead.");
    };

    img.src = url;
}

async function predictImageFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    resultsList.innerHTML = `
        <p class="placeholder-text">
            <i class="fa-solid fa-spinner fa-spin"></i>
            Running CNN inference...
        </p>
    `;

    activationGrid.innerHTML = `
        <div class="placeholder-maps">
            <i class="fa-solid fa-spinner fa-spin"></i>
            <p>Extracting convolutional feature maps...</p>
        </div>
    `;

    try {
        const res = await fetch("/api/predict", {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        if (res.ok) {
            renderPredictions(data.predictions);
            renderActivationMaps(data.activation_maps);
        } else {
            resultsList.innerHTML = `
                <p class="placeholder-text">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    ${data.error || "Prediction failed."}
                </p>
            `;

            activationGrid.innerHTML = `
                <div class="placeholder-maps">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <p>Failed to load activation maps.</p>
                </div>
            `;
        }

    } catch (error) {
        console.error(error);

        resultsList.innerHTML = `
            <p class="placeholder-text">
                <i class="fa-solid fa-triangle-exclamation"></i>
                Network error during prediction.
            </p>
        `;
    }
}

function renderPredictions(predictions) {
    resultsList.innerHTML = "";

    if (!predictions || predictions.length === 0) {
        resultsList.innerHTML = `<p class="placeholder-text">No predictions found.</p>`;
        return;
    }

    predictions.forEach((prediction, index) => {
        const label = prediction.class || prediction.label || prediction.name || "unknown";
        const confidence = prediction.confidence || prediction.probability || prediction.score || 0;
        const percentage = confidence <= 1 ? confidence * 100 : confidence;

        const card = document.createElement("div");
        card.className = "result-card";

        card.innerHTML = `
            <div class="result-head">
                <strong>${formatClassName(label)}</strong>
                <span>${percentage.toFixed(2)}%</span>
            </div>
            <div class="confidence-bar">
                <div class="confidence-fill" style="width: ${percentage}%"></div>
            </div>
        `;

        if (index === 0) {
            card.style.borderColor = "rgba(255, 30, 45, 0.65)";
        }

        resultsList.appendChild(card);
    });
}

function renderActivationMaps(maps) {
    activationGrid.innerHTML = "";

    if (!maps || maps.length === 0) {
        activationGrid.innerHTML = `
            <div class="placeholder-maps">
                <i class="fa-solid fa-microscope"></i>
                <p>No activation maps returned.</p>
            </div>
        `;
        return;
    }

    maps.forEach(map => {
        const img = document.createElement("img");

        if (map.startsWith("data:image")) {
            img.src = map;
        } else {
            img.src = `data:image/png;base64,${map}`;
        }

        activationGrid.appendChild(img);
    });
}

function formatClassName(label) {
    if (!label) return "Unknown";

    const clean = String(label).toLowerCase();

    if (clean.includes("ferrari")) return "Ferrari";
    if (clean.includes("mercedes")) return "Mercedes";
    if (clean.includes("redbull") || clean.includes("red bull")) return "Red Bull";

    return label.replace(/_/g, " ");
}

function showToast(message, duration = 3000) {
    toastEl.textContent = message;
    toastEl.classList.add("show");

    setTimeout(() => {
        toastEl.classList.remove("show");
    }, duration);
}