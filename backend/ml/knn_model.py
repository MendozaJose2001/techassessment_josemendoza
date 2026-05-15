import numpy as np

from sklearn.neighbors import KNeighborsClassifier
from sklearn.base import BaseEstimator, ClassifierMixin

class KnnIris (BaseEstimator, ClassifierMixin):
    
    def __init__(self, 
                 n_neighbors: int = 5, 
                 metric: str = "euclidean"
                 ) -> None:
        
        self.n_neighbors = n_neighbors
        self.metric = metric
        self.is_fitted: bool = False
        self.model: KNeighborsClassifier | None = None
        
    def fit(self, X: np.ndarray, Y: np.ndarray) -> 'KnnIris':
        
        try:
            self.model = KNeighborsClassifier(n_neighbors=self.n_neighbors, metric=self.metric)
            self.model.fit(X, Y)
            self.is_fitted = True
            
        except Exception as e:
            self.model = None
            self.is_fitted = False
            
            raise RuntimeError(f"[FITING ERROR]: {e}")
            
        return self
    
    def predict(self, X: np.ndarray, flowers: dict | None = None) -> np.ndarray:
        
        if not self.is_fitted or self.model is None:
            raise RuntimeError("[PREDICTION ERROR]: untrained KnnIris")
        
        try: 
           predictions = self.model.predict(X) 
           return predictions
            
        except Exception as e:
            raise RuntimeError(f"[PREDICTION ERROR]: {e}")
        
            
            
        
    
        
    