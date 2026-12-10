import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";

// for Menu 專用，從世界各地收集來的待簽核數都在這了。
export const useWorkflowItemWaitCountsStore = defineStore("useWorkflowItemWaitCountsStore", () => {

  const waitCounts = ref({
    WorkflowItemList_waitCount: null,
    WorkflowItem_Rent_waitCount: null,
    WorkflowItem_Substitute_waitCount: null,
  });

  return {
    waitCounts,
  };
});

