import numpy as np
import joblib

from pathlib import Path
from sklearn import datasets
from sklearn.preprocessing import MinMaxScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split

from ml.knn_model import KnnIris


NEIGHBORS: int = 5
METRIC: str = "euclidean"

# Path to the persisted pipeline file, resolved relative to this module.
PIPE_NAME: Path = Path(__file__).parent / "iris_classifier.pkl"

# Maps sklearn integer predictions to Iris species names.
# Predictions outside this mapping return "unknown".
FLOWERS: dict = {0: "setosa", 1: "versicolor", 2: "virginica"}


def _get_traing_data() -> tuple:
    """Load the Iris dataset and return a train split.

    Uses a fixed random_state for reproducibility.

    Returns:
        Tuple of (X_train, Y_train) numpy arrays.
    """
    X, Y = datasets.load_iris(return_X_y=True)
    X_train, _, Y_train, _ = train_test_split(X, Y, test_size=0.2, random_state=1)
    return X_train, Y_train


class IrisClassifier:
    """Manages the full lifecycle of the Iris classification pipeline.

    The pipeline consists of two steps:
        1. MinMaxScaler  — normalizes feature values to [0, 1].
        2. KnnIris       — custom KNN estimator (k=5, euclidean distance).

    is_trained is used by the health check endpoint to report classifier
    status. It is independent of sklearn's own fitted-state mechanism.
    """

    def __init__(self) -> None:
        self.pipe = Pipeline(
            [
                ("scaler", MinMaxScaler()),
                ("knn", KnnIris(n_neighbors=NEIGHBORS, metric=METRIC)),
            ]
        )
        self.is_trained: bool = False

    def train(self) -> None:
        """Fit the pipeline on the Iris training data.

        Raises:
            RuntimeError: If fitting fails for any reason.
        """
        try:
            X_ent, Y_ent = _get_traing_data()
            self.pipe.fit(X_ent, Y_ent)
            self.is_trained = True
        except Exception as e:
            self.is_trained = False
            raise RuntimeError(f"[TRAING ERROR]: {e}")

    def predict(self, X: np.ndarray) -> np.ndarray:
        """Run inference on a feature matrix.

        Args:
            X: Feature matrix of shape (n_samples, 4). Columns must be
               [sepal_length, sepal_width, petal_length, petal_width].

        Returns:
            Array of species name strings (e.g. ["setosa"]).

        Raises:
            RuntimeError: If the classifier is not trained or prediction fails.
        """
        if not self.is_trained or self.pipe is None:
            raise RuntimeError("[PREDICTION ERROR]: untrained IrisClassifier")
        try:
            predictions = self.pipe.predict(X)
            return np.array([FLOWERS.get(int(p), "unknown") for p in predictions])
        except Exception as e:
            raise RuntimeError(f"[PREDICTION ERROR]: {e}")

    def save(self) -> None:
        """Persist the fitted pipeline to disk using joblib.

        Raises:
            RuntimeError: If serialization fails.
        """
        try:
            joblib.dump(self.pipe, PIPE_NAME)
        except Exception as e:
            raise RuntimeError(f"[SAVING ERROR]: {e}")

    def create(self) -> None:
        """Train the pipeline and save it to disk in one step.

        Raises:
            RuntimeError: If training or saving fails.
        """
        try:
            self.train()
            self.save()
        except Exception as e:
            raise RuntimeError(f"[Creating ERROR]: {e}")

    def load(self) -> None:
        """Load the pipeline from disk, recreating it if the file is missing.

        On FileNotFoundError the pipeline is trained from scratch and saved,
        so subsequent restarts will find the file and skip retraining.

        Raises:
            RuntimeError: If loading fails for any reason other than a missing file.
        """
        try:
            self.pipe = joblib.load(PIPE_NAME)
            self.is_trained = True
        except FileNotFoundError:
            print("[LOADING ERROR]: Model no found. Recreating...")
            self.create()
            print("[SUCESS]: Model recreated and ready")
        except Exception as e:
            raise RuntimeError(f"[LOADING ERROR]: {e}")

    @classmethod
    def get_types(cls) -> list:
        """Return all valid iris_type values, including the fallback 'unknown'."""
        return list(FLOWERS.values()) + ["unknown"]
