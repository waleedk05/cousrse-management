export const sidebarVariants = {
  expanded: { width: 280 },
  collapsed: { width: 88 },
};

export const drawerVariants = {
  hidden: { x: "-100%", opacity: 0.5 },
  visible: { x: 0, opacity: 1 },
  exit: { x: "-100%", opacity: 0.5 },
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" },
  },
};

export const fade = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.25 } },
};

export const fadeInDown = {
  hidden: { opacity: 0, y: -10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export const slideLeft = {
  hidden: { x: 18, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
};

export const slideRight = {
  hidden: { x: -18, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.97 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.22, ease: "easeOut" } },
};

export const staggerContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.28, ease: "easeOut" },
};

export const modalTransition = {
  initial: { opacity: 0, y: 16, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 16, scale: 0.98 },
  transition: { duration: 0.2 },
};

export const drawerTransition = {
  type: "spring",
  stiffness: 300,
  damping: 30,
};

export const cardHover = {
  rest: { y: 0, scale: 1 },
  hover: { y: -2, scale: 1.004, transition: { duration: 0.18 } },
};

export const buttonHover = {
  rest: { scale: 1 },
  hover: { scale: 1.02, transition: { duration: 0.15 } },
  tap: { scale: 0.98 },
};
