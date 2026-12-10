import { ref } from "vue";

// Naive timepicker
export const hrs = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  22, 23, 24,
];
export const mins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
export const themeOverrides = {
  common: {
    primaryColor: "#18bfbf",
  },
  Input: {
    border: "none",
    borderHover: "1px solid transparent",
    borderFocus: "none",
    boxShadowFocus: "none",
    boxShadowError: "none",
    caretColor: "currentColor",
    iconSize: "18px",
    suffixTextColor: "currentColor",
  },
  Alert: {
    border: "3px solid blue",
  },
  TimePicker: {
    iconColor: "currentColor",
  },
};

export const focusTarget = ref();
export const focusStatus = (event) => {
  focusTarget.value = event.target;
  event.target.classList.add("focus");
};

export const blur = () => {
  focusTarget.value.classList.remove("focus");
};
