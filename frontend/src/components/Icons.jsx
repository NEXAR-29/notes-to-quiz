import React from "react";

const baseProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const GridIcon = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

export const FileTextIcon = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M6 3H14L19 8V19C19 20.1 18.1 21 17 21H6C4.9 21 4 20.1 4 19V5C4 3.9 4.9 3 6 3Z" />
    <path d="M14 3V8H19" />
    <line x1="8" y1="13" x2="15" y2="13" />
    <line x1="8" y1="17" x2="13" y2="17" />
  </svg>
);

export const SparkIcon = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M8.5 12.5L11 15L15.5 9.5" />
  </svg>
);

export const ClockIcon = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7V12L15 14" />
  </svg>
);

export const BarChartIcon = (p) => (
  <svg {...baseProps} {...p}>
    <line x1="4" y1="20" x2="20" y2="20" />
    <rect x="6" y="12" width="3" height="8" rx="0.5" />
    <rect x="11" y="7" width="3" height="13" rx="0.5" />
    <rect x="16" y="10" width="3" height="10" rx="0.5" />
  </svg>
);

export const SettingsIcon = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </svg>
);

export const SearchIcon = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="11" cy="11" r="7" />
    <line x1="16.5" y1="16.5" x2="21" y2="21" />
  </svg>
);

export const BellIcon = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

export const UserIcon = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

export const UploadIcon = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M12 15V4" />
    <path d="M8 8L12 4L16 8" />
    <path d="M4 15V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V15" />
  </svg>
);

export const CheckIcon = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M5 12.5L9.5 17L19 7.5" />
  </svg>
);

export const TrashIcon = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M4 7H20" />
    <path d="M9 7V5C9 4.45 9.45 4 10 4H14C14.55 4 15 4.45 15 5V7" />
    <path d="M6 7L7 19C7 20.1 7.9 21 9 21H15C16.1 21 17 20.1 17 19L18 7" />
  </svg>
);

export const ArrowRightIcon = (p) => (
  <svg {...baseProps} {...p}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <path d="M13 6L19 12L13 18" />
  </svg>
);

export const ArrowLeftIcon = (p) => (
  <svg {...baseProps} {...p}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <path d="M11 6L5 12L11 18" />
  </svg>
);

export const MenuIcon = (p) => (
  <svg {...baseProps} {...p}>
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);
