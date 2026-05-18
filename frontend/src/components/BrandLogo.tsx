// src/components/BrandLogo.tsx

type Props = { size?: "sm" | "md" | "lg" };

const sizes = { sm: 36, md: 44, lg: 56 };

export function BrandLogo({ size = "md" }: Props) {
    const px = sizes[size];
    return (
        <div className="brand-logo" style={{ gap: size === "sm" ? 8 : 10 }}>
            <svg
                width={px}
                height={px}
                viewBox="0 0 48 48"
                aria-hidden
                className="brand-logo__icon"
            >
                <rect width="48" height="48" rx="10" fill="var(--iris-primary)" />
                {/* Flor simple — pétalos + centro */}
                <circle cx="24" cy="24" r="5" fill="#fff" />
                <ellipse cx="24" cy="13" rx="3" ry="6" fill="#fff" opacity="0.85" />
                <ellipse cx="24" cy="35" rx="3" ry="6" fill="#fff" opacity="0.85" />
                <ellipse cx="13" cy="24" rx="6" ry="3" fill="#fff" opacity="0.85" />
                <ellipse cx="35" cy="24" rx="6" ry="3" fill="#fff" opacity="0.85" />
                <ellipse cx="16" cy="16" rx="3" ry="6" fill="#fff" opacity="0.7"
                    transform="rotate(-45 16 16)" />
                <ellipse cx="32" cy="16" rx="3" ry="6" fill="#fff" opacity="0.7"
                    transform="rotate(45 32 16)" />
                <ellipse cx="16" cy="32" rx="3" ry="6" fill="#fff" opacity="0.7"
                    transform="rotate(45 16 32)" />
                <ellipse cx="32" cy="32" rx="3" ry="6" fill="#fff" opacity="0.7"
                    transform="rotate(-45 32 32)" />
            </svg>
            <span className="brand-logo__text">FlowerIris</span>
        </div>
    );
}