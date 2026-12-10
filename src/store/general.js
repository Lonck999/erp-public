import { defineStore } from "pinia";
import { ref, reactive, computed } from "vue";

export const useGeneral = defineStore("useGeneral", () => {
  const erpUserInfo = computed(() => JSON.parse(localStorage.getItem("erpUserInfo")));

  return {
    erpUserInfo,
  };
});
