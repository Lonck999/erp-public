import { defineStore } from "pinia";
import { ref, reactive } from "vue";
import { apiPermission } from "@/api";

// pinia + setup(composition API) 寫法
// state ==> const/let 變數
// action ==> function
// getter ==> computed
// 只 return 要給外面取用的變數
// 將相同功能(變數、function...)寫在同一區塊，方便查找
export const usePermissionStore = defineStore("usePermissionStore", () => {
  // # Permission 首頁 -------
  const initialParam = {
    keyword: "",
    companyId: null,
    permissionId: "",
    isPage: true,
    isEnterpriseAdmin: false,
    currentPage: 1,
    pageSize: 10,
    orderBy: "",
    isDesc: false,
  };
  const param = ref(JSON.parse(JSON.stringify(initialParam)));
  const storePermissionData = reactive({
    info: [],
    infos: [],
    totalCount: null,
  });

  const resultErrorMessage = ref("");

  const getPermissionAsync = async () => {
    try {
      const { data } = await apiPermission.getPermissionAsync(param.value);

      storePermissionData.infos = data.infos;
      storePermissionData.info = data.info;
      storePermissionData.totalCount = data.totalCount;

      storePermissionData.infos.forEach((item) => {
        item.floorData = [];
        item.menuPermissions.sort((a, b) => {
          return a.menuId - b.menuId;
        });
        item.menuPermissions.forEach((data) => {
          if (data.menuParentId == 0) {
            item.floorData.push({
              parent: data.menuName,
              son: item.menuPermissions.filter((sonData) => {
                return sonData.menuParentId == data.menuId;
              }),
            });
          }
        });
      });
    } catch (error) {}
  };

  function storeParamInitial() {
    param.value = JSON.parse(JSON.stringify(initialParam));
  }

  // # PermissionAdd_Edit 編輯頁 -------
  const storeOptionData = reactive({ info: null });

  const initialEditParam = {
    permissionName: "",
    isEnterpriseAdmin: false,
    companies: [],
    menuPermissions: [],
    permissionId: null,
  };
  const editParam = ref(JSON.parse(JSON.stringify(initialEditParam)));

  const getPermissionAsyncEdit = async () => {
    // 抓取有的內容
    const { data } = await apiPermission.getPermissionAsync(param.value);

    storeOptionData.info = data.info;
    getEditParam();
    alphaSort(JSON.parse(JSON.stringify(editParam.value.menuPermissions)));
    //
    // alphaSort(editParam.value.menuPermissions);
  };

  // permission add/edit option
  const getDropdownPermissionMenuAsync = async () => {
    try {
      const { data } = await apiPermission.getDropdownPermissionMenuAsync();

      const sortedData = data.infos.sort((a, b) => a.menuId - b.menuId);

      editParam.value.menuPermissions = sortedData.map((menu) => {
        const result = {
          isCreate: false,
          isDelete: false,
          isExport: false,
          isRead: false,
          isUpdate: false,
          // 以下是為了畫面呈現所加的項目
          onSelect: false,
          onHeadSelect: false,
          onSelectAll: false,
          only: false,
          onAllLength: null,
        };

        // 為了算權選的長度，因為每個長度不一樣
        let allLength = 0;
        if (menu.hasCreate) allLength++;
        if (menu.hasDelete) allLength++;
        if (menu.hasExport) allLength++;
        if (menu.hasRead) allLength++;
        if (menu.hasUpdate) allLength++;
        menu.onAllLength = allLength;

        if (
          !menu.hasCreate &&
          !menu.hasDelete &&
          !menu.hasExport &&
          !menu.hasRead &&
          !menu.hasUpdate
        )
          menu.only = true;

        delete menu.sort;
        //
        return Object.assign(result, menu);
      });
    } catch (error) {}
  };

  // final action
  const putPermissionAsync = async (param) => {
    try {
      const res = await apiPermission.putPermissionAsync(param);
      //
      return res;
    } catch (error) {}
  };

  const postPermissionAsync = async (param) => {
    try {
      const res = await apiPermission.postPermissionAsync(param);

      return res;
    } catch (error) {}
  };

  const deletePermissionAsync = async (permissionId) => {
    await apiPermission.deletePermissionAsync(permissionId).then((res) => {
      resultErrorMessage.value = res.data.status
        ? res.data.errorMessage
        : res.data.errorMessage ?? "系統錯誤";
    });

    // try {
    //   const res = await apiPermission.deletePermissionAsync(permissionId);
    //   resultErrorMessage = res.data.errorMessage
    //
    // } catch (error) {
    //
    // }
  };

  // # 共用 Function，按照前端好渲染的方式排序
  function alphaSort(middle) {
    let finish = [];
    while (middle.find((item) => item.menuParentId === 0)) {
      const papaIndex = middle.findIndex((item) => item.menuParentId === 0);
      const papa = middle[papaIndex];

      papa.children = [];
      finish.push(papa);

      while (true) {
        const child = middle.find(
          (itemLv2) => itemLv2.menuParentId === papa.menuId,
        );
        const childIndex = middle.findIndex(
          (itemLv2) => itemLv2.menuParentId === papa.menuId,
        );

        if (!child) break;
        papa.children.push(child);
        middle.splice(childIndex, 1);
      }

      middle.splice(papaIndex, 1);
    }

    editParam.value.menuPermissions = finish;

    // 這裡是為了處理父層，onAllSelect 的計算
    editParam.value.menuPermissions.map((papa) => {
      // papa.onSelectAll = papa.children.every((child) => child.onSelect);
      if (papa.children.length > 0) {
        papa.onSelectAll = papa.children.every((child) => child.onSelect);
      } else {
        papa.onSelectAll = papa.onSelect;
      }
    });

    finish = [];
  }

  // # 整理打 API 來的資料
  function getEditParam() {
    const companyValue = [];
    storeOptionData.info.companies.forEach((item) => {
      companyValue.push(item.value);
    });

    editParam.value.companies = companyValue;
    editParam.value.permissionName = storeOptionData.info.permissionName;
    editParam.value.permissionId = storeOptionData.info.permissionId;
    editParam.value.isEnterpriseAdmin = storeOptionData.info.isEnterpriseAdmin;

    const realValue = storeOptionData.info.menuPermissions;
    const editValue = editParam.value.menuPermissions;

    for (let i = 0; i < realValue.length; i++) {
      for (let j = 0; j < editValue.length; j++) {
        if (realValue[i].menuId =REDACTED;
          editValue[j].isDelete = realValue[i].isDelete;
          editValue[j].isExport = realValue[i].isExport;
          editValue[j].isRead = realValue[i].isRead;
          editValue[j].isUpdate = realValue[i].isUpdate;
          editValue[j].onSelect = true;
          editValue[j].onModify = true; // ??

          let trueLength = 0;
          if (editValue[j].isCreate) trueLength++;
          if (editValue[j].isDelete) trueLength++;
          if (editValue[j].isExport) trueLength++;
          if (editValue[j].isRead) trueLength++;
          if (editValue[j].isUpdate) trueLength++;
          editValue[j].onSelectAll = trueLength === editValue[j].onAllLength; // 這裡是給小孩的
        }
      }
    }
  }

  function storeEditParamInitial() {
    editParam.value = JSON.parse(JSON.stringify(initialEditParam));
  }

  // # PermissionEmployee 群組名單 -------
  const initialEmployeeParam = {
    companyId: null,
    currentPage: 1,
    departmentId: null,
    isDesc: false,
    isPage: true,
    keyword: "",
    orderBy: "",
    pageSize: 10,
    permissionId: null,
  };
  const employeeParam = ref(JSON.parse(JSON.stringify(initialEmployeeParam)));
  const storeEmployeeData = ref({ infos: [], totalCount: null });

  // other part
  const param_otherEmployee = ref(
    JSON.parse(JSON.stringify(initialEmployeeParam)),
  );
  const data_otherEmployee = ref({});

  const getPermissionEmployeeAsync = async (
    param = employeeParam.value,
    store = storeEmployeeData.value,
  ) => {
    try {
      const { data } = await apiPermission.getPermissionEmployeeAsync(param);
      store.infos = data.infos;
      store.totalCount = data.totalCount;
      store.status = data.status;
      //
    } catch (error) {}
  };

  const deletePermissionEmployeeAsync = async (permissionId, employeeId) => {
    try {
      const res = await apiPermission.deletePermissionEmployeeAsync(
        permissionId,
        employeeId,
      );
      //
    } catch (error) {}
  };

  function storeEmployeeParamInitial() {
    employeeParam.value = JSON.parse(JSON.stringify(initialEmployeeParam));
    param_otherEmployee.value = JSON.parse(
      JSON.stringify(initialEmployeeParam),
    );
  }

  function storeEmployeeDataInitial() {
    storeEmployeeData.value = { infos: [], totalCount: null };
  }

  // # PermissionEmployee 編輯群組成員
  const initialEmployeeHadParam = {
    permissionId: null,
    companyId: null,
    departmentId: null,
    keyword: "",
  };
  const employeeHadParam = ref(
    JSON.parse(JSON.stringify(initialEmployeeHadParam)),
  );
  const storeEmployeeHadData = ref();
  const getDropdownPermissionEmployeesHadAsync = async () => {
    try {
      const { data } =
        await apiPermission.getDropdownPermissionEmployeesHadAsync(
          employeeHadParam.value,
        );
      storeEmployeeHadData.value = data.infos;
      //
    } catch (error) {}
  };

  const storeEmployeeHadParamInitial = () => {
    employeeHadParam.value = JSON.parse(
      JSON.stringify(initialEmployeeHadParam),
    );
  };

  const initialEmployeeNotHadParam = {
    companyId: null,
    departmentId: null,
    keyword: "",
  };
  const employeeNotHadParam = ref(
    JSON.parse(JSON.stringify(initialEmployeeNotHadParam)),
  );
  const storeEmployeeNotHadData = ref();
  const getDropdownPermissionEmployeesNotHadAsync = async () => {
    try {
      const { data } =
        await apiPermission.getDropdownPermissionEmployeesNotHadAsync(
          employeeNotHadParam.value,
        );
      storeEmployeeNotHadData.value = data.infos;
      //
    } catch (error) {}
  };

  const storeEmployeeNotHadParamInitial = () => {
    employeeNotHadParam.value = JSON.parse(
      JSON.stringify(initialEmployeeNotHadParam),
    );
  };

  const putPermissionEmployeeAsync = async (permissionId, employees) => {
    try {
      const res = await apiPermission.putPermissionEmployeeAsync(
        permissionId,
        employees,
      );
      //
    } catch (error) {}
  };

  return {
    data_otherEmployee,
    editParam,
    employeeHadParam,
    employeeNotHadParam,
    employeeParam,
    initialParam,
    param_otherEmployee,
    param,
    storeEmployeeData,
    storeEmployeeHadData,
    storeEmployeeNotHadData,
    storePermissionData,
    resultErrorMessage,
    alphaSort,
    deletePermissionAsync,
    deletePermissionEmployeeAsync,
    getDropdownPermissionEmployeesHadAsync,
    getDropdownPermissionEmployeesNotHadAsync,
    getDropdownPermissionMenuAsync,
    getEditParam,
    getPermissionAsync,
    getPermissionAsyncEdit,
    getPermissionEmployeeAsync,
    postPermissionAsync,
    putPermissionAsync,
    putPermissionEmployeeAsync,
    storeEditParamInitial,
    storeEmployeeDataInitial,
    storeEmployeeHadParamInitial,
    storeEmployeeNotHadParamInitial,
    storeEmployeeParamInitial,
    storeParamInitial,
  };
});
