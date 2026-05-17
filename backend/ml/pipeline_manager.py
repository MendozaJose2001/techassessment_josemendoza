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

PIPE_NAME: Path = Path(__file__).parent / "iris_classifier.pkl"

FLOWERS: dict = {
    0: "setosa",
    1: "versicolor",
    2: "virginica"
}

def _get_traing_data() -> tuple:
    
    X, Y = datasets.load_iris(return_X_y=True)
    X_train, _, Y_train, _ = train_test_split(X,Y, test_size=0.2, random_state=1)
    
    return X_train, Y_train
    
class IrisClassifier():
    
    def __init__(self) -> None:
        
        self.pipe = Pipeline([
            ('scaler', MinMaxScaler()),
            ('knn', KnnIris(
                n_neighbors=NEIGHBORS, 
                metric=METRIC))
            ])
        
        self.is_trained: bool = False
        
    def train(self) -> None:
        
        try:
            X_ent, Y_ent = _get_traing_data()
            self.pipe.fit(X_ent, Y_ent)
            self.is_trained = True
            
        except Exception as e:
            self.is_trained = False
            
            raise RuntimeError(f"[TRAING ERROR]: {e}")
        
    def predict(self, X: np.ndarray) -> np.ndarray:
        
        if not self.is_trained or self.pipe is None:
            raise RuntimeError("[PREDICTION ERROR]: untrained IrisClassifier")
        
        try: 
            
           predictions = self.pipe.predict(X) 
           
           return np.array(
               [FLOWERS.get(int(p), "unknown") for p in predictions]
               )
               
        except Exception as e:
            raise RuntimeError(f"[PREDICTION ERROR]: {e}")
            
            
    def save(self) -> None:
        
        try:
            joblib.dump(self.pipe, PIPE_NAME)
            
        except Exception as e:
            
            raise RuntimeError(f"[SAVING ERROR]: {e}")
        
    def create(self) -> None:
        
        try:
            self.train()
            self.save()
            
        except Exception as e:
            raise RuntimeError(f"[Creating ERROR]: {e}")
            
        
    def load(self) -> None:
        
        try: 
            self.pipe = joblib.load(PIPE_NAME)
            self.is_trained = True
            
        except FileNotFoundError:
            print(f"[LOADING ERROR]: Model no found. Recreating...")
            self.create()
            print(f"[SUCESS]: Model recreated and ready")
            
        except Exception as e:
            raise RuntimeError(f"[LOADING ERROR]: {e}")
        
    @classmethod
    def get_types(cls):
        return list(FLOWERS.values()) + ["unknown"]