import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import {
  apiToggleCarStatus,
  apiGetCarType,
  apiGetCarTypeById,
  apiPostCarType,
  apiPutCarType,
  apiGetCarUsing,
} from "@/api/car";
import { apiGetCarDropHistory } from "@/api/rent_car";

export const useCarStore = defineStore("useCarStore", () => {
  // ---
  const int_param_post = {
    carNumber: "",
    carType: "",
    initDrive: 0,
  };
  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postCarType = async (param = param_post.value) => {
    try {
      const res = await apiPostCarType(param);
      return res;
    } catch (error) {
      
    }
  };

  // ---
  const int_param_get = {
    CarType: "",
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };

  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);

  const data_get = ref({});
  const getCarType = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetCarType(param);

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.totalCount = res.data.totalCount;
    } catch (error) {
      
    }
  };

  const getCarTypeById = async (id, dataStore = data_get.value) => {
    try {
      const res = await apiGetCarTypeById(id);

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.info = res.data.info;
      dataStore.status = res.data.status;
    } catch (error) {
      
    }
  };

  // ---
  const param_put = ref({
    carId: null,
    carNumber: "",
    carType: "",
    initDrive: 0,
  });

  const putCarType = async (param = param_put.value) => {
    try {
      const res = await apiPutCarType(param);
      return res;
    } catch (error) {
      
    }
  };

  // ---
  const toggleCarStatus = async (carId) => {
    try {
      const res = await apiToggleCarStatus(carId);
      return res;
    } catch (error) {
      
    }
  };

  // -------
  const int_param_getUsingCar = {
    CarId: null,
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "rentStartTime",
    IsDesc: true,
  };
  const { cloned: param_getUsingCar, sync: intParamGetUsingCar } = useCloned(
    int_param_getUsingCar
  );
  const data_getUsingCar = ref({});

  const getUsingCar = async (
    param = param_getUsingCar.value,
    dataStore = data_getUsingCar.value
  ) => {
    try {
      const res = await apiGetCarUsing(param);

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.totalCount = res.data.totalCount;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    data_getUsingCar,
    param_get,
    param_getUsingCar,
    param_post,
    param_put,

    getCarType,
    getCarTypeById,
    getUsingCar,
    intParamGet,
    intParamGetUsingCar,
    intParamPost,
    postCarType,
    putCarType,
    toggleCarStatus,
  };
});
