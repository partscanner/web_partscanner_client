import markImage from '../../assets/brand/partworld/logo.png';
import wordmarkImage from '../../assets/brand/partworld/wordmark-he.png';

export interface BrandLockupProps {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
    onHomeClick?: () => void;
}

const sizeClasses = {
    sm: {
        container: 'gap-1',
        mark: 'h-8',
        wordmark: 'h-6'
    },
    md: {
        container: 'gap-2',
        mark: 'h-10',
        wordmark: 'h-8'
    },
    lg: {
        container: 'gap-3',
        mark: 'h-12',
        wordmark: 'h-10'
    },
    xl: {
        container: 'gap-3',
        mark: 'h-16',
        wordmark: 'h-12'
    }
};

/**
 * PartWorld brand lockup component with icon and Hebrew wordmark
 * RTL-safe layout with responsive behavior and accessibility features
 */
export default function BrandLockup({
    size = 'md',
    className = '',
    onHomeClick
}: BrandLockupProps) {
    const sizeConfig = sizeClasses[size];

    const handleClick = () => {
        if (onHomeClick) {
            onHomeClick();
        } else {
            // Default behavior: scroll to top and reset any state
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <button
            onClick={handleClick}
            className={`
            !inline-flex !flex-row items-center justify-end flex-nowrap whitespace-nowrap
            transition-all duration-200 hover:opacity-80 focus:opacity-80 focus:outline-none
            focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg p-1 -m-1 bg-transparent border-none cursor-pointer
            ${sizeConfig.container} ${className}
          `}
            aria-label="PartWorld — חלקים לרכב מכל העולם"
        >
            <img
                src={markImage}
                alt="PartWorld mark"
                className={`${sizeConfig.mark} !w-auto object-contain flex-none align-middle shrink-0`}
                decoding="async"
                loading="eager"
            />
            <img
                src={wordmarkImage}
                alt="PartWorld — חלקים לרכב מכל העולם"
                className={`${sizeConfig.wordmark} !w-auto object-contain flex-none align-middle shrink-0`}
                decoding="async"
                loading="eager"
            />
        </button>
    );
}
