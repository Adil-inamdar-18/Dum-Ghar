import { reducedMotion } from "./hooks";

// Frame-rate se azaad easing. Idle ke baad bada dt aaye to bhi jump nahi.
export const ease = (dt, speed) => (reducedMotion() ? 1 : 1 - Math.exp(-speed * Math.min(dt, 0.05)));
