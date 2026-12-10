<script setup>
import { ref, onMounted, computed, onUnmounted } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { storeToRefs } from "pinia";

import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";

import { getBase64, resetEvent, routeInfo } from "@/assets/js/common.js";
import { routeRefresh } from "@/assets/js/common";

import LightBox from "@/components/LightBox.vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";

import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { useCloned } from "@vueuse/core";
import dayjs, { Dayjs } from "dayjs";

defineProps({ title: String });
// route -------
const route = useRoute();
const router = useRouter();
const currentEmployeeId = Number(route.params.employeeCode);

// 權限 & 狀態 --------
const routeLimit_SalarySetting = computed(() =>
  routeInfo.value.find((item) => item.menuName === "SalaryList")
);
const remindLightBoxSwitch = ref(false);
const toSalarySetting = ref(false);
const routerLinks = ref({
  switch: false,
  permission: false,
  departmentPermission: false,
});
const successLightBoxSwitch = ref(false);
const leave = ref({
  permission: computed(() =>
    routeInfo.value.find((item) => item.menuName === "EmployeeList")
  ),
  employeeCode: route.params.employeeCode,
});

// store -------
const store_employee = useStoreEmployee();
const {
  employeeParam: param_getEmployee,
  resultEmployee: data_getEmployee,
  putData: param_putEmployee,
} = storeToRefs(store_employee);
const {
  actionGetEmployeeAsync: getEmployee,
  actionPutEmployeeAsync: putEmployee,
} = store_employee;

// dropdown ---
const store_dropdown = useStoreDropdowns();
const {
  dropdownLeaderParam: param_dropdown_Leader,
  dropdownClocktimeParam: param_dropdown_Clocktime,
  dropdownDepartmentParam: param_dropdown_Department,
  resultComputeLeaveType: data_dropdown_ComputeLeaveType,
  resultDropdownClocktime: data_dropdown_Clocktime,
  resultDropdownCompany: data_dropdown_Company,
  resultDropdownFlowRole: data_dropdown_FlowRole,
  resultDropdownPermission: data_dropdown_Permission,
  resultDropdownShiftType: data_dropdown_ShiftType,
  resultDropdownDepartment: data_dropdown_Department,
  resultCountry: data_dropdown_Country,
  resultDropdownLeader: data_dropdown_Leader,
  resultDropdownTown: data_dropdown_Town,
  resultDropdownCity: data_dropdown_City,
} = storeToRefs(store_dropdown);
const {
  actionGetDropdownCountry: getDropdown_Country,
  actionGetDropdownClocktimeAsync: getDropdown_Clocktime,
  actionGetDropdownCompanyAsync: getDropdown_Company,
  actionGetDropdownComputeLeaveTypeAsync: getDropdown_ComputeLeave,
  actionGetDropdownFlowRoleAsync: getDropdown_FlowRole,
  actionGetDropdownPermissionAsync: getDropdown_Permission,
  actionGetDropdownShiftTypeAsync: getDropdown_ShiftType,
  actionGetDropdownLeader: getDropdown_Leader,
  getDropdownDepartment: getDropdown_Department,
  actionGetDropdownCityAsync: getDropdown_City,
  actionGetDropdownTownCityAsync: getDropdown_TownCity,
} = store_dropdown;

// 本頁的資料會寫在 edit_putEmployee上，最後 submit 才覆寫到 param_putEmployee
const { cloned: edit_putEmployee, sync: intEditPutEmployee } = useCloned(
  param_putEmployee.value
);
const currentCompanyId = ref(null);

// temporary for leader -------
const data_getLeader = ref({});
const { cloned: param_getLeaderEmployee, sync: intParamGetLeaderEmployee } =
  useCloned(param_getEmployee.value);

// life hook -------
onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  param_getEmployee.value.isPage = false;
  param_getEmployee.value.employeeId = currentEmployeeId;
  await getEmployee();

  dataPreset();

  // change when company change
  param_dropdown_Clocktime.value.companyId = currentCompanyId.value;

  await Promise.all([
    getDropdown_Clocktime(),
    getDropdown_Company(),
    getDropdown_ComputeLeave(),
    getDropdown_Country(),
    getDropdown_Department(currentCompanyId.value),
    getDropdown_FlowRole(),
    getDropdown_Leader(), // get leader first
    getDropdown_Permission(),
    getDropdown_ShiftType(),
    getDropdown_City(),
  ]);

  // leader part -------
  const currentLeader = data_dropdown_Leader.value.infos.find(
    (item) => item.employeeId === data_getEmployee.value.info.leaderEmployeeId
  );

  if (currentLeader) {
    edit_putEmployee.value.leaderEmployeeId = currentLeader.employeeId;
    param_dropdown_Leader.value.CompanyId = currentLeader.companyId;
    param_dropdown_Leader.value.DepartmentId = currentLeader.departmentId;

    await Promise.all([
      getDropdown_Leader(),
      getDropdown_Department(
        param_dropdown_Leader.value.CompanyId,
        data_dropdown_LeaderDepartment.value
      ),
    ]);

    leaderDepartmentSort(currentLeader.departmentId);
  }

  // multiple sort -------
  multipleSort();
  departmentSort();

  if (edit_putEmployee.value.employeeCityId) {
    await getDropdown_TownCity(edit_putEmployee.value.employeeCityId);
    townData.value.townList.set(
      edit_putEmployee.value.employeeCityId,
      data_dropdown_Town.value.infos
    );
  }

  document.querySelector("body").classList.remove("loading");
});

onBeforeRouteLeave(async (to) => {
  // 該事件在跳轉時執行
  const whitelist = [
    "EmployeeList",
    "EmployeeAdd",
    "EmployeeView",
    "EmployeeEdit",
    "EmployeeLeaveList",
    "EmployeeLeaveAdd",
    "EmployeeLeaveEdit",
    "EmployeeWorkflowItemView",
    "EmployeeWorkflowItemEdit",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(to.name) === -1
  ) {
    // 如果不在白名單，就直接reset
    await resetEvent("employee");
  }
});

// data trans
function dataPreset() {
  currentCompanyId.value = data_getEmployee.value.info.companyId;
  for (let key in edit_putEmployee.value) {
    if (
      key === "identityFrontFile" ||
      key === "identityBackFile" ||
      key === "offerLetterFile"
    ) {
      if (data_getEmployee.value.info[key]) {
        // edit_putEmployee.value[key].filePath = data_getEmployee.value.info[key];
        // edit_putEmployee.value[key].fileExtension = data_getEmployee.value.info[
        //   key
        // ]
        //   .split(".")
        //   .at(-1);
        // edit_putEmployee.value[key].fileName = data_getEmployee.value.info[key]
        //   .split("/")
        //   .at(-1);
      }
    } else {
      edit_putEmployee.value[key] = data_getEmployee.value.info[key];
    }
  }
}

const dataReset = async () => {
  document.querySelector("body").classList.add("loading");
  dataPreset();
  // 只有這兩個 dropdown 會受到公司變動的引響
  param_dropdown_Clocktime.value.companyId = currentCompanyId.value;
  // param_dropdown_Department.value.companyId = currentCompanyId.value;
  await Promise.all([
    getDropdown_Clocktime(),
    getDropdown_Department(currentCompanyId.value),
  ]);
  multipleReset();
  multipleSort();
  departmentSort();
  document.querySelector("body").classList.remove("loading");
};

// company -------
// company  -------
const companyChange = async () => {
  edit_putEmployee.value.clocktimeId = null;
  edit_putEmployee.value.departmentId = null;

  // refetch -------
  param_dropdown_Clocktime.value.companyId = currentCompanyId.value;
  // param_dropdown_Department.value.companyId = currentCompanyId.value;

  await Promise.all([
    getDropdown_Clocktime(),
    getDropdown_Department(currentCompanyId.value),
  ]);

  list_department.value = [];
  findChildDepartment(0);
};

// department -------
const list_department = ref([]);
const departmentSort = () => {
  const currentDepartment = data_dropdown_Department.value.infos.find(
    (item) => item.value === data_getEmployee.value.info.departmentId
  );

  list_department.value = [];
  findChildDepartment(currentDepartment.value);
  findPapaDepartment(currentDepartment.parentId, currentDepartment.value);
};

const departmentChange = (event, index) => {
  list_department.value.splice(index + 1);

  // find child or not -------
  const currentDepartmentId = Number(event.target.value);

  if (currentDepartmentId) {
    edit_putEmployee.value.departmentId = currentDepartmentId;
    findChildDepartment(currentDepartmentId);
  } else {
    index === 0
      ? (edit_putEmployee.value.departmentId = null)
      : (edit_putEmployee.value.departmentId =
        list_department.value[index - 1].current);
  }
};

// leader Employee ------
const list_leaderDepartment = ref([]);
const data_dropdown_LeaderDepartment = ref({});
const leaderDepartmentSort = (departmentId) => {
  const currentDepartment = data_dropdown_LeaderDepartment.value.infos.find(
    (item) => item.value === departmentId
  );

  list_leaderDepartment.value = [];
  findChildDepartment(
    currentDepartment.value,
    data_dropdown_LeaderDepartment.value.infos,
    list_leaderDepartment.value
  );
  findPapaDepartment(
    currentDepartment.parentId,
    currentDepartment.value,
    data_dropdown_LeaderDepartment.value.infos,
    list_leaderDepartment.value
  );
};

const leaderCompanyChange = async (event) => {
  param_dropdown_Leader.value.DepartmentId = null;
  edit_putEmployee.value.leaderEmployeeId = null;

  document.querySelector("body").classList.add("loading");
  await Promise.all([
    getDropdown_Leader(),
    getDropdown_Department(
      param_dropdown_Leader.value.CompanyId,
      data_dropdown_LeaderDepartment.value
    ),
  ]);

  list_leaderDepartment.value = [];
  if (!!event.target.value) {
    findChildDepartment(
      0,
      data_dropdown_LeaderDepartment.value.infos,
      list_leaderDepartment.value
    );
  }
  document.querySelector("body").classList.remove("loading");
};

const leaderDepartmentChange = async (event, index) => {
  edit_putEmployee.value.leaderEmployeeId = null;
  list_leaderDepartment.value.splice(index + 1);

  const currentDepartmentId = Number(event.target.value);

  if (currentDepartmentId) {
    param_dropdown_Leader.value.DepartmentId = currentDepartmentId;
    findChildDepartment(
      currentDepartmentId,
      data_dropdown_LeaderDepartment.value.infos,
      list_leaderDepartment.value
    );
  } else {
    index === 0
      ? (param_dropdown_Leader.value.DepartmentId = null)
      : (param_dropdown_Leader.value.DepartmentId =
        list_leaderDepartment.value[index - 1].current);
  }

  document.querySelector("body").classList.add("loading");
  await getDropdown_Leader();
  document.querySelector("body").classList.remove("loading");
};

const leaderChange = async (event) => {
  if (!event.target.value) return;

  const selectedLeader = data_dropdown_Leader.value.infos.find(
    (item) => item.employeeId === Number(event.target.value)
  );

  param_dropdown_Leader.value.CompanyId = selectedLeader.companyId;
  param_dropdown_Leader.value.DepartmentId = selectedLeader.departmentId;

  document.querySelector("body").classList.add("loading");
  await Promise.all([
    getDropdown_Leader(),
    getDropdown_Department(
      selectedLeader.companyId,
      data_dropdown_LeaderDepartment.value
    ),
  ]);

  leaderDepartmentSort(selectedLeader.departmentId);
  document.querySelector("body").classList.remove("loading");
};

// common function -------
function findChildDepartment(
  currentId,
  srcArr = data_dropdown_Department.value.infos,
  dataStoreArr = list_department.value
) {
  const lvZ = srcArr.filter((item) => item.parentId === currentId);

  if (!!lvZ.length) {
    dataStoreArr.push({
      data: lvZ,
      current: null,
    });
  }
}

function findPapaDepartment(
  papaId,
  currentId = null,
  srcArr = data_dropdown_Department.value.infos,
  dataStoreArr = list_department.value
) {
  const lvY = srcArr.filter((item) => item.parentId === papaId);

  dataStoreArr.unshift({
    data: lvY,
    current: currentId,
  });

  // recursion -------
  if (papaId === 0) return;
  const lvX = srcArr.find((item2) => item2.value === papaId);
  findPapaDepartment(lvX.parentId, lvX.value, srcArr, dataStoreArr);
}

// permission change -------
const multiples = ref([]);
const multipleValue = ref([]);
function multipleReset() {
  multiples.value = [];
  multipleValue.value = [];
  const target = document.querySelectorAll(".flow_rolw option");
  target.forEach((opt) => opt.classList.remove("d_real_none"));
}

const multipleChange = (target) => {
  if (!target) return;

  const ID = Number(target);

  multipleValue.value.push(ID);
  multiples.value.push(
    document
      .querySelectorAll(`.flow_role option[value='${ID}']`)[0]
      .getAttribute("data-text")
  );

  document
    .querySelectorAll(`.flow_role option[value='${ID}']`)[0]
    .classList.add("d_real_none");
};

const removeMultiples = (e) => {
  const removeValue = multipleValue.value.splice(e, 1);
  multiples.value.splice(e, 1);
  document
    .querySelectorAll(`.flow_role option[value='${removeValue[0]}']`)[0]
    .classList.remove("d_real_none");
};

async function multipleSort() {
  if (data_getEmployee.value.info.employeeFlowRoles?.length) {
    data_getEmployee.value.info.employeeFlowRoles.forEach((opt) => {
      multipleChange(opt);
    });
  }
}

// permission -------
const checkPermissionEvent = (e) => {
  const res = data_dropdown_Permission.value.infos.find(
    (item) => item.value === parseInt(e.target.value)
  );
  if (res.parentId === 0) {
    store_employee.resultErrorMessage = `該權限群組因停用或未選擇簽核功能，因此系統不會生效目前的簽核角色功能`;
    remindLightBoxSwitch.value = true;
  }
};

// file upload -------
const fileChange = async (event, dataAddress) => {
  const file = event.target.files[0];

  // error handle -------
  if (file.size > fileSizeLimit) return;
  if (dataAddress === "offerLetterFile") {
    if (!file_support.includes(file.type)) return;
  } else {
    if (!img_support.includes(file.type)) return;
  }

  const baseString = await getBase64(file);
  const fileExtension = file.name.split(".").at(-1);
  const fileName = file.name;
  const filePath = window.URL.createObjectURL(file);

  edit_putEmployee.value[dataAddress] = {
    baseString,
    fileExtension,
    fileName,
    filePath,
  };
};

const clearFiles = (dataAddress) => {
  edit_putEmployee.value[dataAddress].baseString = "";
  edit_putEmployee.value[dataAddress].fileExtension = "";
  edit_putEmployee.value[dataAddress].filePath = "";
  edit_putEmployee.value[dataAddress].fileName = "";
};

// town
const townData = ref({
  townList: new Map(),
  cityChang: async (cityId) => {
    document.querySelector("body").classList.add("loading");
    edit_putEmployee.value.employeeTownId = null;
    if (cityId === null) {
      edit_putEmployee.value.employeeAddress = "";
      document.querySelector("body").classList.remove("loading");
      return;
    }
    if (!townData.value.townList.has(cityId)) {
      await getDropdown_TownCity(cityId),
        townData.value.townList.set(cityId, data_dropdown_Town.value.infos);
    } else {
      data_dropdown_Town.value.infos = townData.value.townList.get(cityId);
    }

    document.querySelector("body").classList.remove("loading");
  },
});

/* ======== datepicker相關 ========= */
const format = (date) => {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${year}/${month}/${day}`;
};

// vee-validate -------
const fileSizeLimit = 3 * 1024 * 1024;
const file_support = [
  "image/jpg",
  "image/jpeg",
  "image/gif",
  "image/png",
  "application/pdf",
];
const img_support = ["image/jpg", "image/jpeg", "image/gif", "image/png"];
const schema = Yup.object().shape({
  clocktime: Yup.mixed().required("此為必填欄位"),
  companyIdModel: Yup.mixed().required("此為必填欄位"),
  shiftType: Yup.mixed().required("此為必填欄位"),
  computeLeaveType: Yup.mixed().required("此為必填欄位"),
  employeeName: Yup.string().required("此為必填欄位"),
  jobTitle: Yup.string().required("此為必填欄位"),
  employeeCode: Yup.string().required("此為必填欄位"),
  employeePhone: Yup.string().required("此為必填欄位"),
  employeeCellphone: Yup.string().required("此為必填欄位"),
  employeeAccount: Yup.string().required("此為必填欄位"),
  gender: Yup.string().required("此為必填欄位"),
  employeeBirthday: Yup.mixed().required("此為必填欄位"),
  startDate: Yup.mixed().required("此為必填欄位"),
  departmentId: Yup.mixed().test(
    "departmentId",
    "此為必填欄位",
    () => !!edit_putEmployee.value.departmentId
  ),
  permissionId: Yup.mixed().required("此為必填欄位"),
  // offerLetterFile: Yup.mixed()
  //   .test(
  //     "required",
  //     "此為必填欄位",
  //     (value) => edit_putEmployee.value.offerLetterFile.fileExtension
  //   )
  //   .test(
  //     "fileType",
  //     "檔案格式只接受.jpg, .jpeg, .png, .gif, .pdf",
  //     (value) => {
  //       if (value) return file_support.includes(value.type);
  //       else return true;
  //     }
  //   )
  //   .test("fileSize", "檔案需小於3MB", (value) => {
  //     if (value) return value.size <= fileSizeLimit;
  //     else return true;
  //   }),
  // identityFrontFile: Yup.mixed()
  //   .test(
  //     "required",
  //     "此為必填欄位",
  //     (value) => edit_putEmployee.value.identityFrontFile.fileExtension
  //   )
  //   .test("fileType", "檔案格式只接受.jpg, .jpeg, .png, .gif", (value) => {
  //     if (value) return img_support.includes(value.type);
  //     else return true;
  //   })
  //   .test("fileSize", "檔案需小於3MB", (value) => {
  //     if (value) return value.size <= fileSizeLimit;
  //     else return true;
  //   }),
  // identityBackFile: Yup.mixed()
  //   .test(
  //     "required",
  //     "此為必填欄位",
  //     (value) => edit_putEmployee.value.identityBackFile.fileExtension
  //   )
  //   .test("fileType", "檔案格式只接受.jpg, .jpeg, .png, .gif", (value) => {
  //     if (value) return img_support.includes(value.type);
  //     else return true;
  //   })
  //   .test("fileSize", "檔案需小於3MB", (value) => {
  //     if (value) return value.size <= fileSizeLimit;
  //     else return true;
  //   }),
  employeeEmail: Yup.string()
    .required("此為必填欄位")
    .email("電子信箱需要符合格式"),
  identity: Yup.string()
    .nullable()
    .max(15, "不得超過15字元，請重新確認")
    .required("此為必填欄位"),
  country: Yup.mixed().required("此為必填欄位"),
});

// form submit -------
const formSubmit = async () => {
  param_putEmployee.value = JSON.parse(JSON.stringify(edit_putEmployee.value));
  param_putEmployee.value.employeeFlowRoles = multipleValue.value;

  param_putEmployee.value.offerLetterFile = null;
  param_putEmployee.value.identityFrontFile = null;
  param_putEmployee.value.identityBackFile = null;

  // if (!param_putEmployee.value.offerLetterFile.baseString)
  //   param_putEmployee.value.offerLetterFile = null;
  // if (!param_putEmployee.value.identityFrontFile.baseString)
  //   param_putEmployee.value.identityFrontFile = null;
  // if (!param_putEmployee.value.identityBackFile.baseString)
  //   param_putEmployee.value.identityBackFile = null;

  param_putEmployee.value.employeeBirthday = param_putEmployee.value
    .employeeBirthday
    ? dayjs(param_putEmployee.value.employeeBirthday).format("YYYY/MM/DD")
    : "";
  param_putEmployee.value.startDate = param_putEmployee.value.startDate
    ? dayjs(param_putEmployee.value.startDate).format("YYYY/MM/DD")
    : "";
  param_putEmployee.value.endDate = param_putEmployee.value.endDate
    ? dayjs(param_putEmployee.value.endDate).format("YYYY/MM/DD")
    : "";

  document.querySelector("body").classList.add("loading");
  await putEmployee();
  document.querySelector("body").classList.remove("loading");

  if (store_employee.resultErrorMessage) {
    remindLightBoxSwitch.value = true;
  } else {
    routeRefresh();
    successLightBoxSwitch.value = true;
  }
};

const onInvalidSubmit = ({ values, errors, results }) => {
  const target = document.querySelector(".type_red");
  if (target) {
    const height = target.offsetTop - 16;
    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
};

const countryChange = () => {
  if (edit_putEmployee.value.countryId !== 1) {
    edit_putEmployee.value.employeeCityId = null;
    edit_putEmployee.value.employeeTownId = null;
    edit_putEmployee.value.employeeAddress = null;
  }
};
</script>

<template>
  <div class="content_box">
    <UserInformation />

    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store_employee.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <router-link v-if="routerLinks.switch" :to="{
          name: routerLinks.permission
            ? 'CheckInList'
            : routerLinks.departmentPermission
              ? 'DepartmentList'
              : 'EmployeeList',
        }" class="btn deep l_size long_size">
          <template v-if="routerLinks.departmentPermission">
            前往部門管理
          </template>
          <template v-else>
            {{ routerLinks.permission ? "前往打卡規則管理" : "返回列表" }}
          </template>
        </router-link>
        <a v-else href="javascript:;" class="btn deep l_size long_size" @click="remindLightBoxSwitch = false">
          關閉
        </a>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="successLightBoxSwitch" :small="true" class="clock_jump">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p>編輯成功</p>
        <p>若有權限相關變動須重新登入後生效</p>
      </div>
      <div class="btn_box jcc ffc">
        <router-link v-if="toSalarySetting" :to="{
          name: 'SalarySetting',
          params: {
            companyId: currentCompanyId,
            employeeId: leave.employeeCode,
            isView: 0,
          },
        }" class="btn yellow l_size long_size" @click="successLightBoxSwitch = false">
          前往薪資管理
        </router-link>
        <router-link v-else :to="{ name: 'EmployeeList' }" class="btn deep l_size long_size"
          @click="successLightBoxSwitch = false">
          返回列表
        </router-link>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>

    <Form class="content_main mt_0" :class="{ stop_eventForm: route.name === 'EmployeeView' }" id="employeeForm"
      name="employeeForm" @submit="formSubmit" @invalid-submit="onInvalidSubmit" :validation-schema="schema"
      v-slot="{ errors }">
      <div class="label_form">
        <div class="select_box fullup" :class="{ type_red: errors.companyIdModel }">
          <label class="select_main">
            <Field required v-model="currentCompanyId" @change="companyChange" name="companyIdModel" as="select">
              <option value="" selected disabled>請選擇</option>
              <template v-for="company in data_dropdown_Company.infos" :key="company.value">
                <option :value="company.value" selected>
                  {{ company.text }}
                </option>
              </template>
            </Field>
            <b class="title">*公司名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.companyIdModel" class="remind_text">
            {{ errors.companyIdModel }}
          </span>
        </div>
        <div class="select_box" :class="{ type_red: errors.shiftType }">
          <label class="select_main">
            <Field required v-model="edit_putEmployee.shiftType" name="shiftType" as="select">
              <option value="" selected disabled>請選擇</option>
              <template v-for="shift in data_dropdown_ShiftType.infos" :key="shift.value">
                <option :value="shift.value">{{ shift.text }}</option>
              </template>
            </Field>
            <b class="title">*工時制度</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.shiftType" class="remind_text">
            {{ errors.shiftType }}
          </span>
        </div>
        <div class="select_box" :class="{ type_red: errors.computeLeaveType }">
          <label class="select_main">
            <Field required v-model="edit_putEmployee.computeLeaveType" name="computeLeaveType" as="select">
              <option value="" selected disabled>請選擇</option>
              <template v-for="compute in data_dropdown_ComputeLeaveType.infos" :key="compute.value">
                <option :value="compute.value">{{ compute.text }}</option>
              </template>
            </Field>
            <b class="title">*特休請領制度</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.computeLeaveType" class="remind_text">
            {{ errors.computeLeaveType }}
          </span>
        </div>
        <!-- <div class="text_box" :class="{ type_red: errors.transferAccount }">
          <label class="text_main">
            <Field type="text" required name="transferAccount" />
            <b class="title">*轉帳帳號</b>
          </label>
          <span v-show="errors.transferAccount" class="remind_text">
            {{ errors.transferAccount }}
          </span>
        </div> -->
        <div class="radio_box_group">
          <div class="radio_box">
            <b class="title">*打卡</b>
            <div class="radio_main">
              <label>
                <input type="radio" name="isFreeClock" :value="false" v-model="edit_putEmployee.isFreeClock" required />
                <b></b>
                是
              </label>
              <label>
                <input type="radio" name="isFreeClock" :value="true" v-model="edit_putEmployee.isFreeClock" required />
                <b></b>
                否
              </label>
            </div>
          </div>
          <div class="car_radioBox">
            <div class="radio_box">
              <b class="title w_200">*借車需申請外出單</b>
              <div class="radio_main">
                <label>
                  <input type="radio" name="isRentCarNeedGoout" :value="true"
                    v-model="edit_putEmployee.isRentCarNeedGoout" required />
                  <b></b>
                  是
                </label>
                <label>
                  <input type="radio" name="isRentCarNeedGoout" :value="false"
                    v-model="edit_putEmployee.isRentCarNeedGoout" required />
                  <b></b>
                  否
                </label>
              </div>
            </div>
            <div class="radio_box">
              <b class="title w_200">*借車是否可自行選車</b>
              <div class="radio_main">
                <label>
                  <input type="radio" name="canSelectCar" :value="true" v-model="edit_putEmployee.canSelectCar"
                    required />
                  <b></b>
                  是
                </label>
                <label>
                  <input type="radio" name="canSelectCar" :value="false" v-model="edit_putEmployee.canSelectCar"
                    required />
                  <b></b>
                  否
                </label>
              </div>
            </div>
          </div>
          <!-- <div class="radio_box">
            <b class="title w_200">*借車需申請外出單</b>
            <div class="radio_main">
              <label>
                <input
                  type="radio"
                  name="isRentCarNeedGoout"
                  :value="true"
                  v-model="edit_putEmployee.isRentCarNeedGoout"
                  required
                />
                <b></b>
                是
              </label>
              <label>
                <input
                  type="radio"
                  name="isRentCarNeedGoout"
                  :value="false"
                  v-model="edit_putEmployee.isRentCarNeedGoout"
                  required
                />
                <b></b>
                否
              </label>
            </div>
          </div> -->
        </div>
        <div class="select_box" :class="{ type_red: errors.clocktime }">
          <label class="select_main">
            <Field required v-model="edit_putEmployee.clocktimeId" name="clocktime" as="select">
              <option value="" selected disabled>請選擇</option>
              <template v-for="clocktime in data_dropdown_Clocktime.infos" :key="clocktime.value">
                <option :value="clocktime.value" selected>
                  {{ clocktime.text }}
                </option>
              </template>
            </Field>
            <b class="title">*上班時段</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.clocktime" class="remind_text">
            {{ errors.clocktime }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeeName }">
          <label class="text_main">
            <Field type="text" required v-model.trim="edit_putEmployee.employeeName" name="employeeName" />
            <b class="title">*姓名</b>
          </label>
          <span v-show="errors.employeeName" class="remind_text">
            {{ errors.employeeName }}
          </span>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input required type="text" v-model.trim="edit_putEmployee.employeeEnglishName" />
            <b class="title">英文姓名</b>
          </label>
        </div>
      </div>

      <p class="moses_line"></p>
      <div class="label_form">
        <div class="department_box">
          <template v-for="(lv, index) in list_department" :key="index">
            <div class="select_box" :class="{
              type_red: errors.departmentId && !edit_putEmployee.departmentId,
            }">
              <label class="select_main">
                <select name="departmentId" required v-model="lv.current" @change="departmentChange($event, index)">
                  <option :value="null" v-if="index !== 0">無</option>
                  <option v-for="department in lv.data" :value="department.value">
                    {{ department.text }}
                  </option>
                </select>
                <b class="title">*部門{{ index + 1 }}</b>
                <Svg name="arrow_b"></Svg>
              </label>
              <span v-show="errors.departmentId && !edit_putEmployee.departmentId" class="remind_text">
                {{ errors.departmentId }}
              </span>
            </div>
          </template>
        </div>

        <div class="department_box">
          <div class="text_box" :class="{ type_red: errors.jobTitle }">
            <label class="text_main">
              <Field type="text" required v-model.trim="edit_putEmployee.jobTitle" name="jobTitle" />
              <b class="title">*職稱</b>
            </label>
            <span v-show="errors.jobTitle" class="remind_text">
              {{ errors.jobTitle }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.employeeCode }">
            <label class="text_main">
              <Field type="text" required v-model.trim="edit_putEmployee.employeeCode" name="employeeCode" />
              <b class="title">*員編</b>
            </label>
            <span v-show="errors.employeeCode" class="remind_text">
              {{ errors.employeeCode }}
            </span>
          </div>
        </div>

        <div class="text_box has_icon date" :class="{ type_red: errors.startDate }">
          <label class="text_main">
            <Field type="date" v-slot="{ field }" name="startDate" v-model="edit_putEmployee.startDate">
              <Datepicker class="date_picker_fit" :class="{ haveVal: edit_putEmployee.startDate }" week-start="0"
                locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
                :enableTimePicker="false" :format="format" v-model="edit_putEmployee.startDate" v-bind="field">
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: edit_putEmployee.startDate }">*到職日</b>
          </label>
          <span class="remind_text" v-show="errors.startDate">
            {{ errors.startDate }}
          </span>
        </div>
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: edit_putEmployee.endDate }" week-start="0"
              locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
              :enableTimePicker="false" :format="format" v-model="edit_putEmployee.endDate">
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: edit_putEmployee.endDate }">離職日</b>
          </label>
        </div>
      </div>

      <p class="moses_line"></p>
      <div class="label_form">
        <div class="department_box">
          <!-- 直屬主管 - 公司名稱  完成後請刪除-->
          <div class="select_box">
            <label class="select_main">
              <select required v-model="param_dropdown_Leader.CompanyId" name="leaderCompanyId"
                @change="leaderCompanyChange">
                <option value="" selected>請選擇</option>
                <template v-for="company in data_dropdown_Company.infos" :key="company.value">
                  <option :value="company.value">
                    {{ company.text }}
                  </option>
                </template>
              </select>
              <b class="title">直屬主管 - 公司名稱</b>
              <Svg name="arrow_b"></Svg>
            </label>
          </div>

          <!-- 直屬主管 - 部門  完成後請刪除 -->
          <template v-for="(lv, index) in list_leaderDepartment" :key="index">
            <div class="select_box">
              <label class="select_main">
                <select :name="`leaderDepartment-${index}`" required v-model="lv.current"
                  @change="leaderDepartmentChange($event, index)">
                  <option :value="null" v-if="index !== 0">無</option>
                  <option v-for="department in lv.data" :value="department.value">
                    {{ department.text }}
                  </option>
                </select>
                <b class="title">*直屬主管-部門{{ index + 1 }}</b>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>
          </template>
        </div>

        <div class="select_box">
          <label class="select_main">
            <select v-model="edit_putEmployee.leaderEmployeeId" name="leaderEmployee" @change="leaderChange" required>
              <option value="" selected>請選擇</option>
              <template v-for="leader in data_dropdown_Leader.infos" :key="leader.employeeId">
                <option :value="leader.employeeId">
                  {{ leader.employeeName }}
                </option>
              </template>
            </select>
            <b class="title">直屬主管</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
      </div>

      <p class="moses_line"></p>
      <div class="label_form">
        <div class="select_box" :class="{ type_red: errors.country }">
          <label class="select_main">
            <Field required name="country" v-model="edit_putEmployee.countryId" as="select" @change="countryChange">
              <option value="" selected disabled>請選擇</option>
              <template v-for="country in data_dropdown_Country.infos" :key="country.countryId">
                <option :value="country.countryId">
                  {{ country.countryName }}
                </option>
              </template>
            </Field>
            <b class="title">*國別</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.country" class="remind_text">
            {{ errors.country }}
          </span>
        </div>
        <div class="text_box has_icon date" :class="{ type_red: errors.employeeBirthday }">
          <label class="text_main">
            <Field type="date" v-slot="{ field }" name="employeeBirthday" v-model="edit_putEmployee.employeeBirthday">
              <Datepicker class="date_picker_fit" :class="{ haveVal: edit_putEmployee.employeeBirthday }" week-start="0"
                locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
                :enableTimePicker="false" :format="format" v-model="edit_putEmployee.employeeBirthday" v-bind="field"
                :maxDate="new Date()">
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: edit_putEmployee.employeeBirthday }">*生日</b>
          </label>
          <span class="remind_text" v-show="errors.employeeBirthday">
            {{ errors.employeeBirthday }}
          </span>
        </div>
        <div class="radio_box" :class="{ type_red: errors.gender }">
          <b class="title">*性別</b>
          <div class="radio_main">
            <label>
              <Field type="radio" value="M" name="gender" required v-model="edit_putEmployee.gender" />
              <b></b>
              男
            </label>
            <label>
              <Field type="radio" value="F" name="gender" required v-model="edit_putEmployee.gender" />
              <b></b>
              女
            </label>
            <span v-show="errors.gender" class="remind_text">
              {{ errors.gender }}
            </span>
          </div>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeePhone }">
          <label class="text_main">
            <Field type="text" required v-model.trim="edit_putEmployee.employeePhone" name="employeePhone" />
            <b class="title">*公司電話</b>
          </label>
          <span v-show="errors.employeePhone" class="remind_text">
            {{ errors.employeePhone }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeeCellphone }">
          <label class="text_main">
            <Field type="text" required v-model.trim="edit_putEmployee.employeeCellphone" name="employeeCellphone" />
            <b class="title">*手機</b>
          </label>
          <span v-show="errors.employeeCellphone" class="remind_text">
            {{ errors.employeeCellphone }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeeEmail }">
          <label class="text_main">
            <Field name="employeeEmail" type="email" required v-model.trim="edit_putEmployee.employeeEmail" />
            <b class="title">*E-mail</b>
          </label>
          <span v-show="errors.employeeEmail" class="remind_text">
            {{ errors.employeeEmail }}
          </span>
        </div>
        <div class="address_box" v-if="edit_putEmployee.countryId === 1">
          <div class="select_box sort_show">
            <label class="select_main">
              <select required @change="townData.cityChang(edit_putEmployee.employeeCityId)"
                v-model="edit_putEmployee.employeeCityId">
                <option :value="null">請選擇</option>
                <template v-for="(city, id) in data_dropdown_City.infos" :key="id">
                  <option :value="city.value">{{ city.text }}</option>
                </template>
              </select>
              <b class="title">戶籍縣市{{ edit_putEmployee.employeeCityId }}</b>
              <Svg name="arrow_b"></Svg>
            </label>
          </div>
          <div class="select_box sort_show" :class="{ stop_event: !edit_putEmployee.employeeCityId }">
            <label class="select_main">
              <select required v-model="edit_putEmployee.employeeTownId">
                <option :value="null">請選擇</option>
                <template v-for="(town, id) in townData.townList?.get(
                  edit_putEmployee.employeeCityId
                )" :key="id">
                  <option :value="town.value">{{ town.text }}</option>
                </template>
              </select>
              <b class="title">戶籍鄉鎮</b>
              <Svg name="arrow_b"></Svg>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input type="text" required v-model="edit_putEmployee.employeeAddress" />
              <b class="title">戶籍地址</b>
            </label>
          </div>
        </div>
        <div class="text_box" :class="{ type_red: errors.identity }">
          <label class="text_main">
            <Field name="identity" type="text" required v-model.trim="edit_putEmployee.identity" />
            <b class="title">*身分證/護照號碼</b>
          </label>
          <span v-show="errors.identity" class="remind_text">
            {{ errors.identity }}
          </span>
        </div>
      </div>

      <p class="moses_line"></p>
      <div class="label_form">
        <div class="text_box" :class="{ type_red: errors.employeeAccount }">
          <label class="text_main">
            <Field type="text" required v-model.trim="edit_putEmployee.employeeAccount" name="employeeAccount" />
            <b class="title">*帳號</b>
          </label>
          <span v-show="errors.employeeAccount" class="remind_text">
            {{ errors.employeeAccount }}
          </span>
        </div>
        <div class="select_box" :class="{ type_red: errors.permissionId }">
          <label class="select_main">
            <Field required name="permissionId" v-model="edit_putEmployee.permissionId" as="select"
              @change="checkPermissionEvent">
              <option value="" selected disabled>請選擇</option>
              <template v-for="permission in data_dropdown_Permission.infos" :key="permission.value">
                <option :value="permission.value">
                  {{ permission.text }}
                </option>
              </template>
            </Field>
            <b class="title">*權限群組</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.permissionId" class="remind_text">
            {{ errors.permissionId }}
          </span>
        </div>
        <div v-if="data_dropdown_FlowRole.infos?.length > 0" class="select_box multiple_box flow_role" :class="{
          focus: multipleValue.length > 0,
          multiple_focus: multipleValue.length <= 0,
        }">
          <label class="select_main">
            <select required class="multiple_select" @click="$event.target.value = null"
              @change="multipleChange($event.target.value)">
              <option value="" selected disabled>請選擇</option>
              <template v-for="flowRole in data_dropdown_FlowRole.infos" :key="flowRole.value">
                <option :value="flowRole.value" :data-text="flowRole.text">
                  {{ flowRole.text }}
                </option>
              </template>
            </select>
            <b class="title">簽核角色 - 可複選</b>
            <Svg name="arrow_b"></Svg>
            <div class="multiple">
              <p v-for="(multiple, id) in multiples" :key="id">
                {{ multiple }}
                <a href="javascript:;" class="close" @click="removeMultiples(id)" v-if="route.name !== 'EmployeeView'">
                  <Svg name="close"></Svg>
                </a>
              </p>
            </div>
          </label>
        </div>
      </div>

      <!-- <p class="moses_line"></p>
      <div class="normal_form">
        <div class="file_area c3">
          <div class="file_out">
            <div
              class="file_box"
              :class="{ warnStyle: errors.offerLetterFile }"
            >
              <div class="file_main">
                <p class="name">
                  *Offer Letter
                  <b
                    @click="clearFiles('offerLetterFile')"
                    v-if="edit_putEmployee.offerLetterFile.fileExtension"
                    :class="{stop_event:route.name === 'EmployeeView'}"
                    ><Svg name="close"></Svg>
                  </b>
                </p>

                <label>
                  <Field
                    name="offerLetterFile"
                    type="file"
                    accept=".jpg, .jpeg, .png, .pdf"
                    @change="fileChange($event, 'offerLetterFile')"
                  />

                  <p v-if="!edit_putEmployee.offerLetterFile?.fileExtension">
                    請選擇檔案
                  </p>
                  <a
                    v-else
                    :href="edit_putEmployee.offerLetterFile.filePath"
                    target="_blank"
                    :class="
                      edit_putEmployee.offerLetterFile.fileExtension === 'pdf'
                        ? 'usePdf'
                        : 'useImg'
                    "
                  >
                    <img
                      v-if="
                        edit_putEmployee.offerLetterFile.fileExtension === 'pdf'
                      "
                      src="@/assets/img/icon/ic_pdf.svg"
                    />
                    <img
                      v-else
                      :src="edit_putEmployee.offerLetterFile?.filePath"
                    />
                    {{ edit_putEmployee.offerLetterFile.fileName }}
                  </a>
                </label>
              </div>
            </div>

            <span v-show="errors.offerLetterFile" class="warnText remind_text">
              {{ errors.offerLetterFile }}
            </span>

            <p class="remindText">
              檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, pdf。
            </p>
          </div>

          <div class="file_out">
            <div
              class="file_box"
              :class="{ warnStyle: errors.identityFrontFile }"
            >
              <div class="file_main">
                <p class="name">
                  *身分證-正面<b
                    @click="clearFiles('identityFrontFile')"
                    v-if="edit_putEmployee.identityFrontFile.fileExtension"
                    :class="{stop_event:route.name === 'EmployeeView'}"
                  >
                    <Svg name="close"></Svg>
                  </b>
                </p>
                <div>
                  <label>
                    <Field
                      name="identityFrontFile"
                      type="file"
                      accept="image/jpg, image/jpeg, image/png"
                      @change="fileChange($event, 'identityFrontFile')"
                    />
                    <p
                      v-if="!edit_putEmployee?.identityFrontFile?.fileExtension"
                    >
                      請選擇檔案
                    </p>
                    <a
                      v-else
                      :href="edit_putEmployee.identityFrontFile.filePath"
                      target="_blank"
                      class="useImg"
                    >
                      <img
                        :src="edit_putEmployee.identityFrontFile?.filePath"
                      />
                      {{ edit_putEmployee.identityFrontFile.fileName }}
                    </a>
                  </label>
                </div>
              </div>
            </div>
            <span
              v-show="errors.identityFrontFile"
              class="warnText remind_text"
            >
              {{ errors.identityFrontFile }}
            </span>
            <p class="remindText">
              檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif。
            </p>
          </div>

          <div class="file_out">
            <div
              class="file_box"
              :class="{ warnStyle: errors.identityBackFile }"
            >
              <div class="file_main">
                <p class="name">
                  *身分證-反面<b
                    @click="clearFiles('identityBackFile')"
                    v-if="edit_putEmployee.identityBackFile.fileExtension"
                    :class="{stop_event:route.name === 'EmployeeView'}"
                  >
                    <Svg name="close"></Svg>
                  </b>
                </p>
                <div>
                  <label>
                    <Field
                      name="identityBackFile"
                      type="file"
                      accept="image/jpg, image/jpeg, image/png"
                      @change="fileChange($event, 'identityBackFile')"
                    />
                    <p v-if="!edit_putEmployee.identityBackFile.fileExtension">
                      請選擇檔案
                    </p>
                    <a
                      v-else
                      :href="edit_putEmployee.identityBackFile.filePath"
                      target="_blank"
                      class="useImg"
                    >
                      <img :src="edit_putEmployee.identityBackFile?.filePath" />
                      {{ edit_putEmployee.identityBackFile.fileName }}
                    </a>
                  </label>
                </div>
              </div>
            </div>
            <span v-show="errors.identityBackFile" class="warnText remind_text">
              {{ errors.identityBackFile }}
            </span>
            <p class="remindText">
              檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif。
            </p>
          </div>
        </div>
      </div> -->
    </Form>

    <div class="btn_box jcc" :class="routeLimit_SalarySetting?.isCreate ? 'four' : 'three'">
      <template v-if="route.name !== 'EmployeeView'">
        <button v-if="routeLimit_SalarySetting?.isCreate" type="submit" form="employeeForm"
          class="btn yellow img_w16 l_size" @click="toSalarySetting = true">
          <img src="@/assets/img/icon/save.svg" />
          存檔後，前往薪資管理
        </button>
        <button type="submit" form="employeeForm" class="btn yellow img_w16 l_size">
          <img src="@/assets/img/icon/save.svg" />
          {{ data_getEmployee?.info?.isApprove ? "存檔" : "重新送審" }}
        </button>
        <button class="btn gray l_size" @click="dataReset">
          <img src="@/assets/img/icon/restore.svg" />
          重設
        </button>
      </template>

      <router-link to="/EmployeeList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@import "@/assets/scss/parameter";

.flow_table_box {
  margin-bottom: 3.75rem;
  border-radius: 8px;
  text-align: left;
  box-shadow: 0px 0px 15px rgba(#000, 0.1);

  @include rwd1023 {
    margin-bottom: 1.5rem;
  }

  table {
    width: 100%;

    .nowrap {
      word-break: keep-all;
    }

    thead {
      background: $C_GRAY;

      @include rwd1023 {
        display: none;
      }

      tr {
        th {
          color: $C_MAIN_FONT_DEEP;
          font-weight: 500;
          font-size: $F18;
          padding: 1.5rem 2.5rem;
          vertical-align: middle;

          @include rwd1439 {
            padding: 1.5rem 1rem;
          }

          @include rwd1279 {
            padding: 1.5rem 0.75rem;
            font-size: $F17;
          }

          &:first-of-type {
            border-radius: 8px 0 0 0;
          }

          &:last-of-type {
            border-radius: 0 8px 0 0;
          }

          &.status {
            width: 104px;
          }
        }
      }
    }

    tbody {
      tr {
        transition: background 0.15s ease;
        background: #fff;

        @include rwd1023 {
          display: flex;
          flex-direction: column;
          position: relative;
          padding: 1.5rem 1rem;
        }

        @include rwd374 {
          padding: 1.25rem 1rem;
        }

        &:hover {
          background: rgba($C_FOCUS, 0.05);
        }

        &:first-of-type {
          @include rwd1023 {
            border-radius: 8px 8px 0 0;
          }
        }

        &:last-of-type {
          @include rwd1023 {
            overflow: hidden;
            border-radius: 0 0 8px 8px;
          }

          td:first-of-type {
            border-radius: 0 0 0 8px;

            @include rwd1023 {
              overflow: hidden;
              border-radius: 0;
            }

            &::before {
              display: none;

              @include rwd1023 {
                display: block;
              }
            }
          }

          td:last-of-type {
            border-radius: 0 0 8px 0;

            @include rwd1023 {
              border-radius: 0;
            }
          }
        }

        td {
          padding: 1.5rem 2.5rem;
          font-size: $F18;
          font-weight: 500;
          vertical-align: middle;

          @include rwd1439 {
            padding: 1.5rem 1rem;
          }

          @include rwd1279 {
            padding: 1.25rem 0.75rem;
            font-size: $F17;
          }

          @include rwd1023 {
            font-size: $F16;
            padding: 0 0 0 2.75rem;
            display: flex;
            text-align: left;
          }

          @include rwd374 {
            font-size: $F14;
            padding: 0 0 0 2rem;
          }

          &.status {
            width: 104px;
            position: relative;
            z-index: 1;
            text-align: center;

            @include rwd1023 {
              padding: 0;
              width: auto;
              position: absolute;
              left: 1.5rem;
              top: 1.5rem;
              height: 100%;
              order: 1;
            }

            @include rwd374 {
              left: 1rem;
              top: 1.25rem;
            }

            &::before {
              content: "";
              position: absolute;
              height: calc((100% - 14px));
              width: 4px;
              background: #cbcbcb;
              top: calc(50% + 12px);
              left: calc(50%);
              transform: translateX(-50%);
              z-index: -1;

              @include rwd1023 {
                width: 2px;
                top: 16px;
              }
            }

            &.computed {
              &::before {
                background: $C_MAIN_FONT;
              }

              b {
                background: $C_MAIN_FONT;
              }
            }

            &.edit {
              @include rwd1023 {
                left: 1.25rem;
              }

              @include rwd374 {
                left: 0.75rem;
              }

              b {
                background: $C_FOCUS;
                position: relative;
                width: 32px;
                height: 32px;

                &::before {
                  content: "";
                  position: absolute;
                  width: calc(100% - 8px);
                  height: calc(100% - 8px);
                  border-radius: 50%;
                  background: $C_FOCUS;
                  border: #fff 4px solid;
                  top: 4px;
                  left: 4px;
                }

                @include rwd1023 {
                  width: 24px;
                  height: 24px;

                  &::before {
                    width: calc(100% - 6px);
                    height: calc(100% - 6px);
                    border: #fff 3px solid;
                    top: 3px;
                    left: 3px;
                  }
                }
              }
            }

            b {
              display: inline-flex;
              justify-content: center;
              background: #cbcbcb;
              width: 24px;
              height: 24px;
              border-radius: 50%;

              @include rwd1023 {
                width: 16px;
                height: 16px;
              }
            }
          }

          &.flow {
            @include rwd1023 {
              position: absolute;
              top: 1.5rem;
              right: 1rem;
              padding: 0;
            }

            @include rwd374 {
              top: 1.25rem;
              right: 1rem;
            }

            span {
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 0.5rem 0;
              border-radius: 8px;
              font-weight: 500;
              height: 36px;

              @include rwd1023 {
                height: 32px;
                padding: 0.25rem 1rem;
              }
            }

            &.green span {
              background: #d6f1e4;
              color: #047d57;
            }

            &.red span {
              background: #ffe3e0;
              color: #c54757;
            }
          }

          &.radio_flow {
            .radio_box {
              justify-content: center;
            }

            @include rwd1023 {
              margin-top: 1.5rem;
            }
          }

          &.flow_role {
            @include rwd1023 {
              display: none;
            }
          }

          &.workflow_role {
            &::before {
              display: none;

              @include rwd1023 {
                content: attr(data-role);
                display: block;
                margin-right: 0.75rem;
                font-weight: 500;
                font-size: $F16;
              }

              @include rwd374 {
                font-size: $F14;
                margin-right: 0.5rem;
              }
            }
          }

          &.flow_time {
            @include rwd1023 {
              margin-top: 0.5rem;
              margin-right: calc(64px + 0.25rem);
            }
          }

          &.text_reason {
            @include rwd1023 {
              margin-top: 1.5rem;
            }

            .text_box {
              @include rwd1023 {
                width: 100%;
              }

              .text_main {
                input {
                  @include rwd1023 {
                    width: 100%;
                    height: 52px;
                  }
                }

                .title {
                  @include rwd1023 {
                    font-size: $F14;
                  }
                }
              }
            }
          }

          &.reason {
            @include rwd1023 {
              margin-top: 0.5rem;
            }
          }
        }
      }
    }
  }
}

.useImg {
  flex-direction: column;
}
</style>
