# ApexVision AI - Formula 1 Team Classifier

ApexVision AI is a Formula 1 image classification project built using a CNN-based transfer learning model. The model classifies Formula 1 car images into three categories:

- Ferrari
- Mercedes
- Red Bull Racing

This project was adapted from the original CNN image classifier provided by the lecturer. The backend training and prediction workflow was reused, while the dataset, class labels, frontend design, and model configuration were customized for a Formula 1 classification use case.

---

## Project Overview

The goal of this project is to classify Formula 1 team cars using image classification. The model learns visual features such as car color, livery, sponsor patterns, and overall car appearance.

The original project classified Barcelona football players. In this version, I changed the dataset into Formula 1 team images and redesigned the frontend into an F1-themed dashboard called **ApexVision AI**.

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


