import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";
import dayjs from "dayjs";
import {
  apiDeleteCarDrop,
  apiDeleteCarRent,
  apiDeleteCarRentDelete,
  apiGetCarDropHistory,
  apiGetCarRent,
  apiGetCarRentDeleted,
  apiGetCarRentList,
  apiPostCarDrop,
  apiPostCarRent,
  apiGetCarRentCalendar,
  getGooutWithCarForDropdown,
  apiGetRentCarStatus,
  apiChangeDriver,
  apiPostRentCarApplyExtend,
  apiDeleteRentCarApplyExtend,
  apiPostRentCarApplySetCar,
  apiGetOverlapRentCarApplys,
  apiPostCarAbnormal,
  apiGetLastDropOffCarApply,
  apiPostFellowPassengerAsync,
  apiPutDropOffCarApply,
} from "@/api/rent_car";

export const useCarRentStore = defineStore("useCarRentStore", () => {
  // --------------------------------------------------
  const int_param_post = {
    carId: 0,
    gooutId: 0, // 因為借車頁面改為特定人士專用頁面，此參數目前固定為0 (2024.11.29)
    rentStartTime: "",
    rentEndTime: "",
    applyRemark: "",
    employeeIds: [],
  };

  const { cloned: param_post, sync: intParamPost } = useCloned(int_param_post);

  const postCarRent = async (param = param_post.value) => {
    try {
      // if (param.carId === "") {
      //   param.carId = null;
      // }
      const res = await apiPostCarRent(param);
      return res;
    } catch (error) {}
  };

  // --------------------------------------------------
  const int_param_get = {
    RentOffDate: "",
    DropOffDate: "",
    CarId: null,
    RentApplyStatus: null,
    DropOffStatus: null,
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "rentStartTime",
    IsDesc: true,
  };
  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);

  const data_get = ref({});
  const getCarRentList = async (
    param = param_get.value,
    dataStore = data_get.value,
  ) => {
    try {
      const res = await apiGetCarRentList(param);

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.totalCount = res.data.totalCount;
    } catch (error) {}
  };

  const getCarRent = async (id, dataStore = data_get.value) => {
    try {
      const res = await apiGetCarRent(id);

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.info = res.data.info;
      dataStore.status = res.data.status;
    } catch (error) {}
  };

  // --------------------------------------------------
  const cancelCarRent = async (rentCarApplyId) => {
    try {
      const res = await apiDeleteCarRent(rentCarApplyId);
      return res;
    } catch (error) {}
  };

  const int_param_deleteRent = {
    rentCarApplyId: null,
    cancelRemark: "",
  };
  const { cloned: param_deleteRent, sync: intParamDeleteRent } =
    useCloned(int_param_deleteRent);

  const deleteCarRent = async (param = param_deleteRent.value) => {
    try {
      const res = await apiDeleteCarRentDelete(param);
      return res;
    } catch (error) {}
  };

  // 註銷檢視 ----------------

  const data_getCarRentDeleted = ref({});
  const getCarRentDeleted = async (
    id_cancel,
    dataStore = data_getCarRentDeleted.value,
  ) => {
    try {
      const res = await apiGetCarRentDeleted(id_cancel);

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.info = res.data.info;
      dataStore.status = res.data.status;
    } catch (error) {}
  };

  // ---
  const int_param_post_drop = {
    rentCarApplyId: null,
    dropOffTime: "",
    currentDrive: null,
    currentDriveFile: {
      baseString: "",
      fileExtension: "",
      oriFileName: "",
      filePath: "",
    },
    carAppearanceFile: [
      {
        baseString: "",
        fileExtension: "",
        oriFileName: "",
        filePath: "",
      },
      {
        baseString: "",
        fileExtension: "",
        oriFileName: "",
        filePath: "",
      },
      {
        baseString: "",
        fileExtension: "",
        oriFileName: "",
        filePath: "",
      },
      {
        baseString: "",
        fileExtension: "",
        oriFileName: "",
        filePath: "",
      },
    ],
    isHighway: null, // 前端畫面取消，後端參數保留(2025.04.16)
    isStreetParking: null, // 前端畫面取消，後端參數保留(2025.04.16)
    isScratch: null,
    gasTankStatus: "",
  };

  const { cloned: param_post_drop, sync: intParamPostDrop } =
    useCloned(int_param_post_drop);

  const postCarDrop = async (param = param_post_drop.value) => {
    try {
      const res = await apiPostCarDrop(param);
      return res;
    } catch (error) {}
  };

  const cancelCarDrop = async (dropOffCarApplyId) => {
    try {
      const res = await apiDeleteCarDrop(dropOffCarApplyId);
      return res;
    } catch (error) {}
  };

  // ------------------------------------------
  const int_param_getDropHistory = {
    RentCarApplyId: null,
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: false,
  };
  const { cloned: param_getDropHistory, sync: intParamGetDropHistory } =
    useCloned(int_param_getDropHistory);

  const data_getDropHistory = ref({});
  const getDropHistory = async (
    param = param_getDropHistory.value,
    dataStore = data_getDropHistory.value,
  ) => {
    try {
      const res = await apiGetCarDropHistory(param);

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.totalCount = res.data.totalCount;
    } catch (error) {}
  };

  // ------------------------------------------
  const int_param_getCarRentCalendar = {
    searchYear: new Date().getFullYear(),
    searchMonth: new Date().getMonth() + 1,
  };
  const { cloned: param_getCarRentCalendar, sync: intParamGetCarRentCalendar } =
    useCloned(int_param_getCarRentCalendar);

  const data_getCarRentCalendar = ref({});
  const getCarRentCalendar = async (
    param = param_getCarRentCalendar.value,
    dataStore = data_getCarRentCalendar.value,
  ) => {
    try {
      const res = await apiGetCarRentCalendar(param);
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.status = res.data.status;
      dataStore.totalCount = res.data.totalCount;
      if (res.data.infos && res.data.infos.length > 0) {
        dataStore.infos = [];
        res.data.infos.forEach((item) => {
          dataStore.infos.push({
            start: dayjs(item.rentStartTime).format("YYYY-MM-DD HH:mm"),
            end: dayjs(item.rentEndTime).format("YYYY-MM-DD HH:mm"),
            applyEmployeeId: item.applyEmployeeId,
            applyName: item.applyName,
            rentDate: dayjs(item.rentStartTime).format("YYYY-MM-DD"),
            rentTime: `${dayjs(item.rentStartTime).format("HH:mm")}-${dayjs(
              item.rentEndTime,
            ).format("HH:mm")}`,
            carNumber: item.carNumber,
            class: "carRent",
          });
        });
      } else {
        dataStore.infos = [];
      }
    } catch (error) {}
  };

  // ------------------------------------------
  const data_gooutDropdown = ref({});
  const getGooutDropdown = async (dataStore = data_gooutDropdown.value) => {
    try {
      const res = await getGooutWithCarForDropdown();
      dataStore.errorMessage = res.data.errorMessage;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.totalCount = res.data.totalCount;
    } catch (error) {}
  };

  // 首頁-借車通知 -----------------------------
  const data_rentCarStatus = ref([]);
  const getRentCarStatus = async () => {
    try {
      const res = await apiGetRentCarStatus();
      data_rentCarStatus.value = res.data.infos;
    } catch (errors) {}
  };

  // 首頁-轉換駕駛 -----------------------------
  const changeDriverParam = ref({ rentCarId: null });
  const putChangeDriver = async (param = changeDriverParam.value) => {
    try {
      const res = await apiChangeDriver(param);
      return res;
    } catch (error) {}
  };

  // 首頁-延長借車時間 -----------------------------
  const int_param_post_rentCarApplyExtend = {
    rentCarApplyId: null,
    extendRentEndTime: "",
    applyRemark: "",
  };
  const {
    cloned: param_post_rentCarApplyExtend,
    sync: intParamPostRentCarApplyExtend,
  } = useCloned(int_param_post_rentCarApplyExtend);
  const postRentCarApplyExtend = async (
    param = param_post_rentCarApplyExtend.value,
  ) => {
    try {
      const res = await apiPostRentCarApplyExtend(param);
      return res;
    } catch (error) {}
  };

  // 首頁-取消延長借車時間 -----------------------------
  const delRentCarApplyExtend = async (id) => {
    try {
      const res = await apiDeleteRentCarApplyExtend(id);
      return res;
    } catch (error) {}
  };

  // 簽核列表-車用主管配車 -----------------------------
  const int_param_post_setCar = {
    rentCarApplyId: null,
    carId: null,
  };

  const { cloned: param_post_setCar, sync: intParamPostSetCar } = useCloned(
    int_param_post_setCar,
  );
  const postRentCarApplySetCar = async (param = param_post_setCar.value) => {
    try {
      const res = await apiPostRentCarApplySetCar(param);
      return res;
    } catch (error) {}
  };

  // 簽核列表-車用主管配車時，重疊時段出借車查詢 -----------------------------
  const int_param_get_overlapCar = {
    carId: null,
    rentStartTime: null,
    rentEndTime: null,
  };
  const { cloned: param_get_overlapCar, sync: intParamGetOverlapCar } =
    useCloned(int_param_get_overlapCar);
  const getOverlapRentCarApplys = async (
    param = param_get_overlapCar.value,
  ) => {
    try {
      const res = await apiGetOverlapRentCarApplys(param);
      return res;
    } catch (error) {}
  };

  // === 首頁 - 車輛異常狀回報新增 ===
  const int_param_postCarAbnormal = {
    rentCarApplyId: 0,
    carAbnormal: "",
    carAbnormalFile: [],
  };
  /*
  carAbnormalFile: [
    {
      baseString: "",
      fileExtension: "",
      oriFileName: "",
    },
  ],
  */
  const { cloned: param_postCarAbnormal, sync: intParamPostCarAbnormal } =
    useCloned(int_param_postCarAbnormal);

  const postCarAbnormal = async (param = param_postCarAbnormal.value) => {
    try {
      const res = await apiPostCarAbnormal(param);
      return res;
    } catch (error) {
      console.error(error);
    }
  };

  // === 首頁 - 車輛狀況取得最後的車輛資訊 ===
  const getLastDropOffCarApply = async (carId) => {
    try {
      const res = await apiGetLastDropOffCarApply(carId);
      return res;
    } catch (error) {
      console.error(error);
    }
  };

  // === 首頁 - 新增同車人員 ===
  const int_param_postFellowPassenger = {
    rentCarApplyId: 0,
    employeeIds: [],
  };
  const {
    cloned: param_postFellowPassenger,
    sync: intParamPostFellowPassenger,
  } = useCloned(int_param_postFellowPassenger);
  const postFellowPassengerAsync = async (
    param = param_postFellowPassenger.value,
  ) => {
    try {
      const res = await apiPostFellowPassengerAsync(param);
      return res;
    } catch (error) {
      console.error(error);
    }
  };

  // === 還車審核編輯 ===
  const int_param_putDropOffCarApply = {
    rentCarApplyId: 0,
    dropOffTime: "",
    currentDrive: 0,
    currentDriveFile: {
      baseString: "",
      fileExtension: "",
      oriFileName: "",
      fileId: 0,
    },
    carAppearanceFile: [
      {
        baseString: "",
        fileExtension: "",
        oriFileName: "",
        fileId: 0,
      },
    ],
    isScratch: true,
    gasTankStatus: "",
    dropOffCarApplyId: 0,
  };

  const { cloned: param_putDropOffCarApply, sync: intParamPutDropOffCarApply } =
    useCloned(int_param_putDropOffCarApply);

  const putDropOffCarApplyAsync = async (
    param = param_putDropOffCarApply.value,
  ) => {
    try {
      const res = await apiPutDropOffCarApply(param);
      return res;
    } catch (error) {
      console.error(error);
    }
  };

  return {
    data_get,
    data_getCarRentDeleted,
    data_getDropHistory,
    data_getCarRentCalendar,
    param_deleteRent,
    param_get,
    param_getDropHistory,
    param_getCarRentCalendar,
    param_post_drop,
    param_post,
    data_gooutDropdown,
    data_rentCarStatus,
    changeDriverParam,
    param_post_rentCarApplyExtend,
    param_post_setCar,
    param_get_overlapCar,
    param_postCarAbnormal,
    param_postFellowPassenger,
    param_putDropOffCarApply,

    cancelCarDrop,
    cancelCarRent,
    deleteCarRent,
    getCarRent,
    getCarRentDeleted,
    getCarRentList,
    getDropHistory,
    getCarRentCalendar,
    intParamDeleteRent,
    intParamGet,
    intParamGetDropHistory,
    intParamPost,
    intParamPostDrop,
    intParamGetCarRentCalendar,
    intParamPostSetCar,
    intParamGetOverlapCar,
    intParamPostCarAbnormal,
    intParamPostFellowPassenger,
    intParamPutDropOffCarApply,
    postCarDrop,
    postCarRent,
    getGooutDropdown,
    getRentCarStatus,
    putChangeDriver,
    postRentCarApplyExtend,
    delRentCarApplyExtend,
    postRentCarApplySetCar,
    getOverlapRentCarApplys,
    postCarAbnormal,
    getLastDropOffCarApply,
    postFellowPassengerAsync,
    putDropOffCarApplyAsync,
  };
});
