import os
import numpy as np
import tensorflow as tf

from sklearn.model_selection import KFold
from model_utils import create_model, CLASSES

DATASET_DIR = "../dataset"
IMAGE_SIZE = (320, 320)
BATCH_SIZE = 4
EPOCHS = 5
N_SPLITS = 3


def load_image_paths_and_labels():
    image_paths = []
    labels = []

    for class_index, class_name in enumerate(CLASSES):
        class_folder = os.path.join(DATASET_DIR, class_name)

        if not os.path.exists(class_folder):
            print(f"Missing folder: {class_folder}")
            continue

        for file_name in os.listdir(class_folder):
            if file_name.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                image_paths.append(os.path.join(class_folder, file_name))
                labels.append(class_index)

    return np.array(image_paths), np.array(labels)


def preprocess_image(path, label):
    image = tf.io.read_file(path)
    image = tf.image.decode_image(image, channels=3, expand_animations=False)
    image = tf.image.resize(image, IMAGE_SIZE)
    image = image / 255.0

    label = tf.one_hot(label, depth=len(CLASSES))
    return image, label


def make_dataset(paths, labels, shuffle=True):
    dataset = tf.data.Dataset.from_tensor_slices((paths, labels))
    dataset = dataset.map(preprocess_image)

    if shuffle:
        dataset = dataset.shuffle(buffer_size=len(paths))

    dataset = dataset.batch(BATCH_SIZE).prefetch(tf.data.AUTOTUNE)
    return dataset


def run_cross_validation():
    paths, labels = load_image_paths_and_labels()

    print(f"Total images: {len(paths)}")
    print(f"Classes: {CLASSES}")
    print(f"Running {N_SPLITS}-fold cross-validation")

    if len(paths) == 0:
        print("No images found. Check your dataset folders.")
        return

    kfold = KFold(n_splits=N_SPLITS, shuffle=True, random_state=42)

    fold_accuracies = []

    for fold, (train_index, val_index) in enumerate(kfold.split(paths), start=1):
        print("\n" + "=" * 40)
        print(f"Fold {fold}/{N_SPLITS}")
        print("=" * 40)

        train_paths, val_paths = paths[train_index], paths[val_index]
        train_labels, val_labels = labels[train_index], labels[val_index]

        train_ds = make_dataset(train_paths, train_labels, shuffle=True)
        val_ds = make_dataset(val_paths, val_labels, shuffle=False)

        model = create_model()

        model.fit(
            train_ds,
            validation_data=val_ds,
            epochs=EPOCHS,
            verbose=1
        )

        val_loss, val_accuracy = model.evaluate(val_ds, verbose=0)

        print(f"Fold {fold} Validation Loss: {val_loss:.4f}")
        print(f"Fold {fold} Validation Accuracy: {val_accuracy:.4f}")

        fold_accuracies.append(val_accuracy)

    print("\n" + "=" * 40)
    print("Cross-Validation Results")
    print("=" * 40)

    for i, acc in enumerate(fold_accuracies, start=1):
        print(f"Fold {i}: {acc:.4f}")

    print(f"\nAverage Validation Accuracy: {np.mean(fold_accuracies):.4f}")
    print(f"Standard Deviation: {np.std(fold_accuracies):.4f}")


if __name__ == "__main__":
    run_cross_validation()