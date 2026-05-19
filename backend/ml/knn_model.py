import numpy as np

from sklearn.neighbors import KNeighborsClassifier
from sklearn.base import BaseEstimator, ClassifierMixin
from sklearn.utils.validation import check_is_fitted


class KnnIris(BaseEstimator, ClassifierMixin):
    """Custom KNN estimator compatible with scikit-learn Pipelines.

    Inherits from BaseEstimator and ClassifierMixin to integrate correctly
    with sklearn's Pipeline, cross-validation, and fitted-state checks.

    Fitted state is indicated by the presence of self.model_ (trailing
    underscore), following sklearn's convention for post-fit attributes.
    check_is_fitted() relies on this convention — attributes without a
    trailing underscore are ignored.
    """

    def __init__(self, n_neighbors: int = 5, metric: str = "euclidean") -> None:
        self.n_neighbors = n_neighbors
        self.metric = metric

    def fit(self, X: np.ndarray, y: np.ndarray) -> "KnnIris":
        """Train the KNN classifier.

        Args:
            X: Feature matrix of shape (n_samples, n_features).
            y: Target labels of shape (n_samples,).

        Returns:
            self, to support method chaining inside sklearn Pipeline.

        Raises:
            RuntimeError: If training fails for any reason.
        """
        try:
            self.model_ = KNeighborsClassifier(
                n_neighbors=self.n_neighbors, metric=self.metric
            )
            self.model_.fit(X, y)
        except Exception as e:
            raise RuntimeError(f"[FITING ERROR]: {e}")
        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        """Predict class labels for the given input.

        Args:
            X: Feature matrix of shape (n_samples, n_features).

        Returns:
            Array of predicted class labels.

        Raises:
            NotFittedError: If predict() is called before fit().
            RuntimeError: If prediction fails for any reason.
        """
        check_is_fitted(self, attributes=["model_"])
        try:
            return self.model_.predict(X)
        except Exception as e:
            raise RuntimeError(f"[PREDICTION ERROR]: {e}")
