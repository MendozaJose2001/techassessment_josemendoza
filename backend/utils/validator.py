import re
from ml.pipeline_manager import IrisClassifier

class Validator:

    # ISO/IEC 24703:2004
    _USER_NAME_REGEX = re.compile(
        r'[a-zA-Z0-9][a-zA-Z0-9._-]{1,62}[a-zA-Z0-9]'
    )

    # NIST 800-63B Rev.4 
    _PASSWORD_MIN_LENGTH: int = 15
    _PASSWORD_MAX_LENGTH: int = 64
    
    # from iris database values' range
    _IRIS_CHARACTERISTIC_MIN: float = 0.0
    _IRIS_CHARACTERISTIC_MAX: float = 10.0
    
    # ── Auth validators ───────────────────────────────────────────────────────────
    
    @classmethod
    def validate_user_name(cls, value: str) -> str:

        if not cls._USER_NAME_REGEX.fullmatch(value):
            raise ValueError(
                "[ERROR]"
                "user_name must be 3–64 characters, start and end with an "
                "alphanumeric character, and contain only letters, digits, "
                "dots, hyphens, or underscores."
            )
        return value

    @classmethod
    def validate_password(cls, value: str) -> str:

        length = len(value)
        if length < cls._PASSWORD_MIN_LENGTH:
            raise ValueError(
                "[ERROR]"
                f"Password must be at least {cls._PASSWORD_MIN_LENGTH} characters long."
            )
        if length > cls._PASSWORD_MAX_LENGTH:
            raise ValueError(
                "[ERROR]"
                f"Password must not exceed {cls._PASSWORD_MAX_LENGTH} characters."
            )
        return value
    
    # ── User validators ─────────────────────────────────────────────────────────
    
    @classmethod
    def validate_characteristic(cls, value: float) -> float:

        if value <= cls._IRIS_CHARACTERISTIC_MIN:
            raise ValueError(
                "[ERROR]"
                f"flower characteristic must be more {cls._IRIS_CHARACTERISTIC_MIN} cm."
            )
        if value > cls._IRIS_CHARACTERISTIC_MAX:
            raise ValueError(
                "[ERROR]"
                f"flower characteristic must not exceed {cls._IRIS_CHARACTERISTIC_MAX} cm."
            )
        return value
    
    @classmethod
    def validate_iris_type(cls, value: str) -> str:
        valid_types = IrisClassifier.get_types()
        if value not in valid_types:
            raise ValueError(
                f"[ERROR] iris_type must be one of: {valid_types}"
            )
        return value

     