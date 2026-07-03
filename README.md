# ApexVision AI - Formula 1 Team Classifier

ApexVision AI is a Formula 1 image classification project built using a CNN-based transfer learning model. The system classifies Formula 1 car images into three categories:

- Ferrari
- Mercedes
- Red Bull Racing

This project was adapted from the original CNN image classifier provided by the lecturer. The original project classified Barcelona football players but this version was customized into a Formula 1 team classifier by changing the dataset, class labels, frontend design and model configuration.

---

## Project Overview

The goal of this project is to classify Formula 1 team cars using image classification. The model learns visual patterns from car images such as color, livery, sponsor patterns, car shape and overall appearance.

The final web application is called **ApexVision AI** and includes a Formula 1-themed frontend where users can train the model, view dataset image counts, monitor training progress and test predictions by uploading F1 car images.

---

## Classes Used

The project uses three classes:

| Class | Description |
|---|---|
| Ferrari | Scuderia Ferrari Formula 1 cars |
| Mercedes | Mercedes-AMG Petronas Formula 1 cars |
| Red Bull | Oracle Red Bull Racing Formula 1 cars |

The dataset is stored using folder-based class labels:

```text
dataset/
├── ferrari/
├── mercedes/
├── redbull/
└── test/

---
## Technologies Used

* Python
* FastAPI
* TensorFlow / Keras
* MobileNetV2
* HTML
* CSS
* JavaScript
* Chart.js
* Git / GitHub

---
## Model Architecture
The model uses a MobileNetV2-based transfer learning architecture.

MobileNetV2 was used as the base model with pre-trained ImageNet weights. The base model was frozen which means its pre-trained feature extraction layers were reused while only the custom classification head was trained for this project.
The architecture is:

```text

Input Image

↓

MobileNetV2 Base Model

↓

GlobalAveragePooling2D

↓

Dense Layer with 32 neurons and ReLU activation

↓

Dropout Layer with 0.5 dropout rate

↓

Dense Output Layer with 3 neurons

↓

Softmax Classification

## Model Configuration

| Parameter | Value |
|---|---|
| Model Type | Transfer Learning CNN |
| Base Model | MobileNetV2 |
| Pre-trained Weights | ImageNet |
| Input Image Size | 320 × 320 × 3 |
| Number of Classes | 3 |
| Classes | Ferrari, Mercedes, Red Bull |
| Pooling Layer | GlobalAveragePooling2D |
| Dense Layer | 32 neurons |
| Dense Activation | ReLU |
| Dropout Rate | 0.5 |
| Output Layer | 3 neurons |
| Output Activation | Softmax |
| Optimizer | Adam |
| Learning Rate | 0.001 |
| Loss Function | Categorical Cross-Entropy |
| Evaluation Metric | Accuracy |
| Batch Size | 4 |
| Epochs | 10–15 |

## Dataset Preparation

A custom Formula 1 image dataset was created manually. The dataset contains images for Ferrari, Mercedes and Red Bull Racing.

Images were selected based on the following rules:

* The F1 car should be clearly visible.
* The image should not be blurry.
* The image should mainly contain one car.
* The team livery should be visible.
* Logo-only images were avoided.
* Driver-only images were avoided.
* Very crowded or confusing images were avoided.
* The number of images per class was kept balanced as much as possible.

---
## Frontend Customization

The original frontend was redesigned into a Formula 1-themed dashboard.

The new frontend includes:

* ApexVision AI hero section.
* Ferrari, Mercedes, and Red Bull dataset cards.
* Image count display for each class.
* Training control panel.
* Live model telemetry.
* Accuracy/loss graph.
* Image upload prediction section.
* CNN feature map display section.

The frontend was changed for user interface improvement. The backend API workflow was kept the same.

---

## Backend Changes

The backend logic was not rewritten. Only the class labels were updated so the existing CNN pipeline could train on the new Formula 1 dataset.

The original classes were:

```text
messi
yamal
lewandowski

changed into:

ferrari
mercedes
redbull

---

## Overfitting Observation

During training, the model achieved very high training accuracy but the validation accuracy was lower. This indicates overfitting.

Overfitting means the model learned the training images very well but did not generalize equally well to unseen images. This can happen if the dataset is small and Formula 1 cars can look visually similar due to similar shapes, tires, track backgrounds, sponsor patterns and liveries.

Another issue is that the model may rely heavily on color and livery patterns. For example, Ferrari is strongly associated with red, Mercedes with black/silver and Red Bull with dark blue and red/yellow patterns. Because of this, the model may learn color shortcuts instead of deeper car-specific features.

To reduce overfitting, the following changes were made:

* Reduced the Dense layer from 64 neurons to 32 neurons.
* Used Dropout with a rate of 0.5.
* Kept the dataset balanced as much as possible.
* Removed unclear or confusing images.
* Used fewer epochs after observing overfitting.
* Selected clearer car images for each class.

---

## Cross-Validation Result

I used 3-fold cross-validation to evaluate the model more reliably. Instead of depending on only one train-validation split, the dataset was split into three different folds and the model was trained three times.

The results were:

| Fold | Validation Accuracy |
|---|---|
| Fold 1| 56.10% |
| Fold 2 | 51.22% |
| Fold 3| 45.00% |

Average Validation Accuracy: 50.77%
Standard Deviation: 4.54%

The cross-validation result shows that the model is learning some patterns but its generalization is still limited. Since random guessing for three classes is around 33.33%, the model performs better than random guessing but the result also confirms that the model still suffers from overfitting and weak generalization.

---
## Data Augmentation

One reason for overfitting was the lack of enough image variation. Since the dataset was small, the model repeatedly trained on the same images.

Data augmentation can help by creating slightly modified versions of the same images during training. This would help the model generalize better to unseen images.

Possible augmentation techniques include:

* Random rotation
* Random zoom
* Random translation
* Horizontal flipping
* Brightness adjustment
* Contrast adjustment

Adding data augmentation would help the CNN learn more general visual features instead of memorizing the original training images.

---

## How to Run the Project

### 1. Clone the Repository

```bash
git clone https://github.com/defooxx/ApexVision-AI-F1-CNN-Classifier.git
```

### 2. Go to the Project Folder

```bash
cd ApexVision-AI-F1-CNN-Classifier
```

### 3. Go to Backend Folder

```bash
cd backend
```

### 4. Install Requirements

```bash
pip3 install -r requirements.txt
```

### 5. Start the Backend Server

```bash
python3 -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 6. Open the App

```text
http://127.0.0.1:8000
```

## How to Train the Model

### 1. Prepare the Dataset

Add images into the correct class folders inside the `dataset` folder:

```text
dataset/
├── ferrari/
├── mercedes/
├── redbull/
└── test/
```

Each folder should contain images of only that class. For example, Ferrari car images should be inside the `ferrari` folder only.

### 2. Start the Backend Server

Open the terminal and go to the backend folder:

```bash
cd backend
```

Start the FastAPI server:

```bash
python3 -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 3. Open the Web App

Open this URL in the browser:

```text
http://127.0.0.1:8000
```

### 4. Check Dataset Image Counts

Before training, check that the web app shows image counts for all three classes:

```text
Ferrari
Mercedes
Red Bull
```

If any class shows `0`, it means the images are missing or placed in the wrong folder.

### 5. Select Training Parameters

The training parameters used for this project were:

```text
Epochs: 10–15
Batch Size: 4
Learning Rate: 0.001
```

### 6. Train the CNN Model

Click the button:

```text
Train Convolutional Neural Network
```

The model will start training and the web app will show training progress, accuracy, loss, and validation accuracy.

### 7. Save the Result

After training is complete, the trained model is saved automatically as:

```text
backend/player_cnn.keras
```

This file stores the trained CNN model and is used later for prediction.


--- 
## Limitations

The model may sometimes misclassify images because:

* The dataset is small.
* F1 cars have similar shapes.
* Some team liveries contain similar colors.
* Backgrounds such as tracks, crowds, garages, smoke, and shadows can confuse the model.
* Different F1 seasons have different car designs and liveries.
* The model may learn color/livery shortcuts instead of deeper car-specific features.
* Limited data augmentation reduces image variation during training.


--- 
## Future Improvements

Possible improvements include:

* Increasing the dataset size
* Using images from the same F1 season
* Adding data augmentation
* Cropping images so the car is the main object
* Fine-tuning MobileNetV2
* Testing with more unseen images
* Adding a confusion matrix
* Improving prediction explanation
* Adding Grad-CAM visualization
* Deploying the project online

---

## Conclusion

ApexVision AI demonstrates how a CNN-based image classifier can be adapted for a new three-class image classification problem. The project uses transfer learning with MobileNetV2 and classifies Formula 1 car images into Ferrari, Mercedes, and Red Bull categories.

This project helped me understand dataset preparation, class labels, transfer learning, frontend customization, overfitting, dropout, Dense layer tuning, cross-validation, training accuracy, validation accuracy, and model limitations.


