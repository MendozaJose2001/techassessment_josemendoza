from pwdlib import PasswordHash


class Security:

    _ph: PasswordHash = PasswordHash.recommended()
    _DUMMY_HASH: str = _ph.hash("dummy_password_for_timing_attack_mitigation")

    @classmethod
    def hash_password(cls, plain: str) -> str:
        """Hash a plaintext password using Argon2.

        Args:
            plain: The plaintext password to hash.

        Returns:
            The Argon2 hash string, ready to be stored in the database.
        """
        return cls._ph.hash(plain)

    @classmethod
    def verify_password(cls, plain: str, hashed: str) -> bool:
        """Verify a plaintext password against a stored Argon2 hash.

        Args:
            plain: The plaintext password provided by the user.
            hashed: The Argon2 hash stored in the database.

        Returns:
            True if the password matches the hash, False otherwise.
        """
        return cls._ph.verify(plain, hashed)
    
    @classmethod
    def dummy_hash(cls) -> str:
        """Return the pre-computed dummy hash for timing attack mitigation.

        Returns:
            A valid Argon2 hash string computed at class definition time.

        """
        return cls._DUMMY_HASH