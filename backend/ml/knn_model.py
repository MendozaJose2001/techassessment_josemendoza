import numpy as np

from sklearn.neighbors import KNeighborsClassifier
from sklearn.base import BaseEstimator, ClassifierMixin
from sklearn.utils.validation import check_is_fitted


class KnnIris(BaseEstimator, ClassifierMixin):
    def __init__(self, n_neighbors: int = 5, metric: str = "euclidean") -> None:
        self.n_neighbors = n_neighbors
        self.metric = metric

    def fit(self, X: np.ndarray, y: np.ndarray) -> "KnnIris":
        try:
            self.model_ = KNeighborsClassifier(
                n_neighbors=self.n_neighbors, metric=self.metric
            )
            self.model_.fit(X, y)
        except Exception as e:
            raise RuntimeError(f"[FITING ERROR]: {e}")
        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        check_is_fitted(self, attributes=["model_"])
        try:
            return self.model_.predict(X)
        except Exception as e:
            raise RuntimeError(f"[PREDICTION ERROR]: {e}")
