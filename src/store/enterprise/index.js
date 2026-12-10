import { defineStore } from "pinia";
import { ref } from "vue";
import { apiEnterpriseIndex } from "@/api";
import { useCloned } from "@vueuse/core";

export const useEnterpriseData = defineStore("enterprise", () => {
  // get subscribe -------
  const int_param_getSubscribe = {
    EnterpriseId: null,
    EnterpriseSubscriptionId: null,
    AdminEmployeeId: null,
    IsPage: false,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "startTime",
    IsDesc: true,
  };
  const { cloned: param_getSubscribe, sync: intParamGetSubscribe } = useCloned(
    int_param_getSubscribe
  );

  const data_getSubscribe = ref({});
  const getSubscribe = async (param = param_getSubscribe.value) => {
    const { data } = await apiEnterpriseIndex.getSubscribe(param);
    data_getSubscribe.value.infos = data.infos;
    data_getSubscribe.value.status = data.status;
  };

  return {
    data_getSubscribe,
    param_getSubscribe,
    getSubscribe,
    intParamGetSubscribe,
  };
});
