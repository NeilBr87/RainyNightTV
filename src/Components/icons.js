const stroke = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
};

export function PlayIcon(props) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
            <path d="M7 4.6v14.8a1.1 1.1 0 0 0 1.68.94l11.6-7.4a1.1 1.1 0 0 0 0-1.88L8.68 3.66A1.1 1.1 0 0 0 7 4.6z" />
        </svg>
    );
}

export function InfoIcon(props) {
    return (
        <svg {...stroke} {...props}>
            <circle cx="12" cy="12" r="9.25" />
            <path d="M12 11v5.5M12 7.6v.01" />
        </svg>
    );
}

export function ChevronLeftIcon(props) {
    return (
        <svg {...stroke} strokeWidth={2.4} {...props}>
            <path d="M15 18l-6-6 6-6" />
        </svg>
    );
}

export function ChevronRightIcon(props) {
    return (
        <svg {...stroke} strokeWidth={2.4} {...props}>
            <path d="M9 18l6-6-6-6" />
        </svg>
    );
}

export function ChevronDownIcon(props) {
    return (
        <svg {...stroke} strokeWidth={2.4} {...props}>
            <path d="M6 9l6 6 6-6" />
        </svg>
    );
}

export function CloseIcon(props) {
    return (
        <svg {...stroke} strokeWidth={2.4} {...props}>
            <path d="M6 6l12 12M18 6L6 18" />
        </svg>
    );
}

export function ShareIcon(props) {
    return (
        <svg {...stroke} {...props}>
            <path d="M12 3v12" />
            <path d="M7.5 7.5L12 3l4.5 4.5" />
            <path d="M5 12.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.5" />
        </svg>
    );
}

export function CheckIcon(props) {
    return (
        <svg {...stroke} strokeWidth={2.6} {...props}>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
    );
}

export function ExternalIcon(props) {
    return (
        <svg {...stroke} {...props}>
            <path d="M14 4h6v6" />
            <path d="M20 4l-9 9" />
            <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
        </svg>
    );
}

export function ReplayIcon(props) {
    return (
        <svg {...stroke} {...props}>
            <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
            <path d="M3.5 4v4.5H8" />
        </svg>
    );
}
