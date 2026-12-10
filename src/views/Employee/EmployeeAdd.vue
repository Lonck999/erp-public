<script setup>
import { ref, onMounted, computed, onUnmounted } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { storeToRefs } from "pinia";

import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";

import { getBase64, resetEvent, routeInfo } from "@/assets/js/common.js";

import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import LightBox from "@/components/LightBox.vue";

import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import dayjs from "dayjs";

defineProps({ title: String });

// route -------
const route = useRoute();
const router = useRouter();
const currentCompanyId = ref(null);

// 權限 & 狀態 -------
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
  employeeCode: 0,
});

// store -------
const store_employee = useStoreEmployee();
const { postData: param_postEmployee } = storeToRefs(store_employee);
const { actionPostEmployeeAsync: postEmployee } = store_employee;

const store_dropdown = useStoreDropdowns();
const {
  dropdownLeaderParam: param_dropdown_Leader,
  dropdownClocktimeParam: param_dropdown_Clocktime,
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

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  await Promise.all([
    getDropdown_Company(),
    getDropdown_ComputeLeave(),
    getDropdown_Country(),
    getDropdown_FlowRole(),
    getDropdown_Leader(), // get leader first
    getDropdown_Permission(),
    getDropdown_ShiftType(),
    getDropdown_City(),
  ]);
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
  } else {
    param_postEmployee.value = {
      jobTitle: "",
      startDate: null,
      endDate: null,
      employeeCode: "",
      gender: "M",
      employeePhone: "",
      employeeEmail: "",
      employeeCellphone: "",
      isFreeClock: false,
      employeeAccount: "",
      employeePin: "",
      employeeName: "",
      employeeEnglishName: "",
      employeeBirthday: null,
      departmentId: null,
      permissionId: null,
      employeeFlowRoles: null,
      clocktimeId: null,
      shiftType: null,
      countryId: null,
      computeLeaveType: null,
      identityFrontFile: {
        baseString: null,
        fileExtension: null,
      },
      identityBackFile: {
        baseString: null,
        fileExtension: null,
      },
      offerLetterFile: {
        baseString: null,
        fileExtension: null,
      },
      leaderEmployeeId: null,
      employeeCityId: null,
      employeeTownId: null,
      employeeAddress: "",
      identity: "",
      canSelectCar: false,
    };
  }
});

// company -------
const companyChange = async () => {
  document.querySelector("body").classList.add("loading");
  param_dropdown_Clocktime.value.companyId = currentCompanyId.value;

  await Promise.all([
    getDropdown_Clocktime(),
    getDropdown_Department(currentCompanyId.value),
  ]);

  list_department.value = [];
  findChildDepartment(0);

  document.querySelector("body").classList.remove("loading");
};

// department -------
const list_department = ref([]);
const departmentChange = (event, index) => {
  list_department.value.splice(index + 1);

  // find child or not -------
  const currentDepartmentId = Number(event.target.value);

  if (currentDepartmentId) {
    param_postEmployee.value.departmentId = currentDepartmentId;
    findChildDepartment(currentDepartmentId);
  } else {
    index === 0
      ? (param_postEmployee.value.departmentId = null)
      : (param_postEmployee.value.departmentId =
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
  param_postEmployee.value.leaderEmployeeId = null;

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
  param_postEmployee.value.leaderEmployeeId = null;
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

// department common function -------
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
const multipleChange = (e) => {
  if (e.target.value === "") return;

  multipleValue.value.push(Number(e.target.value));
  multiples.value.push(
    document
      .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
      .getAttribute("data-text")
  );
  document
    .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
    .classList.add("d_real_none");
};

const removeMultiples = (e) => {
  const removeValue = multipleValue.value.splice(e, 1);
  multiples.value.splice(e, 1);
  document
    .querySelectorAll(`.flow_role option[value='${removeValue[0]}']`)[0]
    .classList.remove("d_real_none");
};

// check permission -------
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

  param_postEmployee.value[dataAddress] = {
    baseString,
    fileExtension,
    fileName,
    filePath,
  };
};

const clearFiles = (dataAddress) => {
  param_postEmployee.value[dataAddress].baseString = "";
  param_postEmployee.value[dataAddress].fileExtension = "";
  param_postEmployee.value[dataAddress].filePath = "";
  param_postEmployee.value[dataAddress].fileName = "";
};

// town
const townData = ref({
  townList: new Map(),
  cityChang: async (cityId) => {
    document.querySelector("body").classList.add("loading");
    param_postEmployee.value.employeeTownId = null;
    if (cityId === null) {
      param_postEmployee.value.employeeAddress = "";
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
const firstChange = ref(false);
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
  currentCompanyId: Yup.mixed().required("此為必填欄位"),
  employeeName: Yup.string().required("此為必填欄位"),
  computeLeaveType: Yup.mixed().required("此為必填欄位"),
  jobTitle: Yup.string().required("此為必填欄位"),
  employeeCode: Yup.string().required("此為必填欄位"),
  shiftType: Yup.mixed().required("此為必填欄位"),
  employeePhone: Yup.string().required("此為必填欄位"),
  employeeCellphone: Yup.string().required("此為必填欄位"),
  employeeAccount: Yup.string().required("此為必填欄位"),
  employeePin: Yup.string().required("此為必填欄位"),
  employeeBirthday: Yup.mixed().required("此為必填欄位"),
  startDate: Yup.mixed().required("此為必填欄位"),
  departmentId: Yup.mixed().test("await required", "此為必填欄位", () => {
    if (!firstChange.value) return true;
    return !!param_postEmployee.value.departmentId;
  }),
  permissionId: Yup.mixed().required("此為必填欄位"),
  identity: Yup.string()
    .nullable()
    .max(15, "不得超過15字元，請重新確認")
    .required("此為必填欄位"),
  // offerLetterFile: Yup.mixed()
  //   .test(
  //     "required",
  //     "此為必填欄位",
  //     (value) => param_postEmployee.value.offerLetterFile.fileExtension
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
  //     (value) => param_postEmployee.value.identityFrontFile.fileExtension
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
  //     (value) => param_postEmployee.value.identityBackFile.fileExtension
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
  country: Yup.mixed().required("此為必填欄位"),
});

// form submit -------
const formSubmit = async () => {
  param_postEmployee.value.employeeFlowRoles = multipleValue.value;

  param_postEmployee.value.offerLetterFile = null;
  param_postEmployee.value.identityFrontFile = null;
  param_postEmployee.value.identityBackFile = null;

  // if (!param_postEmployee.value.offerLetterFile.baseString)
  //   param_postEmployee.value.offerLetterFile = null;
  // if (!param_postEmployee.value.identityFrontFile.baseString)
  //   param_postEmployee.value.identityFrontFile = null;
  // if (!param_postEmployee.value.identityBackFile.baseString)
  //   param_postEmployee.value.identityBackFile = null;

  param_postEmployee.value.employeeBirthday = dayjs(
    param_postEmployee.value.employeeBirthday
  ).format("YYYY/MM/DD");
  param_postEmployee.value.startDate = dayjs(
    param_postEmployee.value.startDate
  ).format("YYYY/MM/DD");
  param_postEmployee.value.endDate = param_postEmployee.value.endDate
    ? dayjs(param_postEmployee.value.endDate).format("YYYY/MM/DD")
    : "";

  document.querySelector("body").classList.add("loading");
  await postEmployee();

  document.querySelector("body").classList.remove("loading");
  if (store_employee.resultErrorMessage) {
    remindLightBoxSwitch.value = true;
  } else {
    leave.value.employeeCode = store_employee.resultPostEmployee;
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
  if (param_postEmployee.value.countryId !== 1) {
    param_postEmployee.value.employeeCityId = null;
    param_postEmployee.value.employeeTownId = null;
    param_postEmployee.value.employeeAddress = null;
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
        <p>新增成功</p>
        <p v-if="leave.permission?.isUpdate">
          請前往<b class="c_main">給假</b>新增特休的時數及有效區間
        </p>
      </div>
      <div class="btn_box jcc ffc">
        <template v-if="toSalarySetting">
          <router-link :to="{
            name: 'SalarySetting',
            params: {
              companyId: currentCompanyId,
              employeeId: leave.employeeCode,
              isView: 0,
            },
          }" class="btn yellow l_size long_size" @click="successLightBoxSwitch = false">
            前往薪資管理
          </router-link>
        </template>
        <template v-else>
          <router-link v-if="leave.permission?.isUpdate" :to="{
            name: 'EmployeeLeaveList',
            params: { employeeCode: leave.employeeCode },
          }" class="btn yellow l_size long_size" @click="successLightBoxSwitch = false">
            前往給假
          </router-link>
          <router-link :to="{ name: 'EmployeeList' }" class="btn deep l_size long_size"
            @click="successLightBoxSwitch = false">
            返回列表
          </router-link>
        </template>
      </div>
    </LightBox>

    <p class="out_title">{{ title }}</p>
    <Form class="content_main mt_0" id="employeeForm" name="employeeForm" @submit="formSubmit"
      @invalid-submit="onInvalidSubmit" :validation-schema="schema" v-slot="{ errors }">
      <div class="label_form">
        <div class="select_box fullup" :class="{ type_red: errors.currentCompanyId }">
          <label class="select_main">
            <Field as="select" required v-model="currentCompanyId" @change="companyChange" name="currentCompanyId">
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
          <span v-show="errors.currentCompanyId" class="remind_text">
            {{ errors.currentCompanyId }}
          </span>
        </div>

        <div class="select_box" :class="{ type_red: errors.shiftType }" v-show="currentCompanyId">
          <label class="select_main">
            <Field required v-model="param_postEmployee.shiftType" name="shiftType" as="select">
              <option value="" selected disabled>請選擇</option>
              <template v-for="item in data_dropdown_ShiftType.infos" :key="item.value">
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </Field>
            <b class="title">*工時制度</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.shiftType" class="remind_text">
            {{ errors.shiftType }}
          </span>
        </div>

        <div class="select_box" :class="{ type_red: errors.computeLeaveType }" v-show="currentCompanyId">
          <label class="select_main">
            <Field required v-model="param_postEmployee.computeLeaveType" name="computeLeaveType" as="select">
              <option value="" selected disabled>請選擇</option>
              <template v-for="item in data_dropdown_ComputeLeaveType.infos" :key="item.value">
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </Field>
            <b class="title">*特休請領制度</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.computeLeaveType" class="remind_text">
            {{ errors.computeLeaveType }}
          </span>
        </div>

        <div class="radio_box_group" v-show="currentCompanyId">
          <div class="radio_box">
            <b class="title">*打卡</b>
            <div class="radio_main">
              <label>
                <input type="radio" name="isFreeClock" :value="false" v-model="param_postEmployee.isFreeClock"
                  required />
                <b></b>
                是
              </label>
              <label>
                <input type="radio" name="isFreeClock" :value="true" v-model="param_postEmployee.isFreeClock"
                  required />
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
                    v-model="param_postEmployee.isRentCarNeedGoout" required />
                  <b></b>
                  是
                </label>
                <label>
                  <input type="radio" name="isRentCarNeedGoout" :value="false"
                    v-model="param_postEmployee.isRentCarNeedGoout" required />
                  <b></b>
                  否
                </label>
              </div>
            </div>
            <div class="radio_box">
              <b class="title w_200">*借車是否可自行選車</b>
              <div class="radio_main">
                <label>
                  <input type="radio" name="canSelectCar" :value="true" v-model="param_postEmployee.canSelectCar"
                    required />
                  <b></b>
                  是
                </label>
                <label>
                  <input type="radio" name="canSelectCar" :value="false" v-model="param_postEmployee.canSelectCar"
                    required />
                  <b></b>
                  否
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="select_box" v-show="currentCompanyId" :class="{ type_red: errors.clocktime }">
          <label class="select_main">
            <Field required v-model="param_postEmployee.clocktimeId" name="clocktime" as="select">
              <option value="" selected disabled>請選擇</option>
              <template v-for="item in data_dropdown_Clocktime.infos" :key="item.value">
                <option :value="item.value" selected>{{ item.text }}</option>
              </template>
            </Field>
            <b class="title">*上班時段</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.clocktime" class="remind_text">
            {{ errors.clocktime }}
          </span>
        </div>

        <div class="text_box" v-show="currentCompanyId" :class="{ type_red: errors.employeeName }">
          <label class="text_main">
            <Field type="text" required v-model.trim="param_postEmployee.employeeName" name="employeeName" />
            <b class="title">*姓名</b>
          </label>
          <span v-show="errors.employeeName" class="remind_text">
            {{ errors.employeeName }}
          </span>
        </div>

        <div class="text_box" v-show="currentCompanyId">
          <label class="text_main">
            <input required type="text" v-model.trim="param_postEmployee.employeeEnglishName" />
            <b class="title">英文姓名</b>
          </label>
        </div>
      </div>

      <p class="moses_line" v-show="currentCompanyId"></p>
      <div class="label_form" v-show="currentCompanyId">
        <div class="department_box">
          <template v-for="(lv, index) in list_department" :key="index">
            <div class="select_box" :class="{
              type_red:
                errors.departmentId && !param_postEmployee.departmentId,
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
              <span v-show="errors.departmentId && !param_postEmployee.departmentId" class="remind_text">
                {{ errors.departmentId }}
              </span>
            </div>
          </template>
        </div>

        <div class="department_box">
          <div class="text_box" v-show="currentCompanyId" :class="{ type_red: errors.jobTitle }">
            <label class="text_main">
              <Field type="text" required v-model.trim="param_postEmployee.jobTitle" name="jobTitle" />
              <b class="title">*職稱</b>
            </label>
            <span v-show="errors.jobTitle" class="remind_text">
              {{ errors.jobTitle }}
            </span>
          </div>
          <div class="text_box" v-show="currentCompanyId" :class="{ type_red: errors.employeeCode }">
            <label class="text_main">
              <Field type="text" required v-model.trim="param_postEmployee.employeeCode" name="employeeCode" />
              <b class="title">*員編</b>
            </label>
            <span v-show="errors.employeeCode" class="remind_text">
              {{ errors.employeeCode }}
            </span>
          </div>
        </div>

        <div class="text_box has_icon date" :class="{ type_red: errors.startDate }" v-show="currentCompanyId">
          <label class="text_main">
            <Field type="date" v-slot="{ field }" name="startDate" v-model="param_postEmployee.startDate">
              <Datepicker class="date_picker_fit" :class="{ haveVal: param_postEmployee.startDate }" week-start="0"
                locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
                :enableTimePicker="false" :format="format" v-model="param_postEmployee.startDate" v-bind="field">
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: param_postEmployee.startDate }">*到職日</b>
          </label>
          <span class="remind_text" v-show="errors.startDate">
            {{ errors.startDate }}
          </span>
        </div>

        <div class="text_box has_icon date" v-show="currentCompanyId">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: param_postEmployee.endDate }" week-start="0"
              locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
              :enableTimePicker="false" :format="format" v-model="param_postEmployee.endDate">
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: param_postEmployee.endDate }">離職日</b>
          </label>
        </div>
      </div>

      <p class="moses_line" v-show="currentCompanyId"></p>
      <div class="label_form" v-show="currentCompanyId">
        <div class="department_box">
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

          <template v-for="(lv, index) in list_leaderDepartment" :key="index">
            <div class="select_box">
              <label class="select_main">
                <select :name="`leaderDepartment-${index}`" required v-model="lv.current"
                  @change="leaderDepartmentChange($event, index)">
                  <option value="">請選擇</option>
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
            <select v-model="param_postEmployee.leaderEmployeeId" name="leaderEmployee" @change="leaderChange" required>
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

      <p class="moses_line" v-show="currentCompanyId"></p>
      <div class="label_form" v-show="currentCompanyId">
        <div class="select_box" :class="{ type_red: errors.country }">
          <label class="select_main">
            <Field required name="country" v-model="param_postEmployee.countryId" as="select" @change="countryChange">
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
        <div class="text_box has_icon date" :class="{ type_red: errors.employeeBirthday }" v-show="currentCompanyId">
          <label class="text_main">
            <Field type="date" v-slot="{ field }" name="employeeBirthday" v-model="param_postEmployee.employeeBirthday">
              <Datepicker class="date_picker_fit" :class="{ haveVal: param_postEmployee.employeeBirthday }"
                week-start="0" locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY"
                :clearable="true" :enableTimePicker="false" :format="format"
                v-model="param_postEmployee.employeeBirthday" v-bind="field" :maxDate="new Date()">
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: param_postEmployee.employeeBirthday }">*生日</b>
          </label>
          <span class="remind_text" v-show="errors.employeeBirthday">
            {{ errors.employeeBirthday }}
          </span>
        </div>
        <div class="radio_box">
          <b class="title">*性別</b>
          <div class="radio_main">
            <label>
              <input type="radio" value="M" name="gender" required v-model="param_postEmployee.gender" />
              <b></b>
              男
            </label>
            <label>
              <input type="radio" value="F" name="gender" required v-model="param_postEmployee.gender" />
              <b></b>
              女
            </label>
          </div>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeePhone }">
          <label class="text_main">
            <Field type="text" required v-model.trim="param_postEmployee.employeePhone" name="employeePhone" />
            <b class="title">*公司電話</b>
          </label>
          <span v-show="errors.employeePhone" class="remind_text">
            {{ errors.employeePhone }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeeCellphone }">
          <label class="text_main">
            <Field type="text" required v-model.trim="param_postEmployee.employeeCellphone" name="employeeCellphone" />
            <b class="title">*手機</b>
          </label>
          <span v-show="errors.employeeCellphone" class="remind_text">
            {{ errors.employeeCellphone }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeeEmail }">
          <label class="text_main">
            <Field name="employeeEmail" type="email" required v-model.trim="param_postEmployee.employeeEmail" />
            <b class="title">*E-mail</b>
          </label>
          <span v-show="errors.employeeEmail" class="remind_text">
            {{ errors.employeeEmail }}
          </span>
        </div>
        <div class="address_box" v-if="param_postEmployee.countryId === 1">
          <div class="select_box sort_show">
            <label class="select_main">
              <select required @change="townData.cityChang(param_postEmployee.employeeCityId)"
                v-model="param_postEmployee.employeeCityId">
                <option :value="null">請選擇</option>
                <template v-for="(city, id) in data_dropdown_City.infos" :key="id">
                  <option :value="city.value">{{ city.text }}</option>
                </template>
              </select>
              <b class="title">戶籍縣市{{ param_postEmployee.employeeCityId }}</b>
              <Svg name="arrow_b"></Svg>
            </label>
          </div>
          <div class="select_box sort_show" :class="{ stop_event: !param_postEmployee.employeeCityId }">
            <label class="select_main">
              <select required v-model="param_postEmployee.employeeTownId">
                <option :value="null">請選擇</option>
                <template v-for="(town, id) in townData.townList?.get(
                  param_postEmployee.employeeCityId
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
              <input type="text" required v-model="param_postEmployee.employeeAddress" />
              <b class="title">戶籍地址</b>
            </label>
          </div>
        </div>
        <div class="text_box" :class="{ type_red: errors.identity }">
          <label class="text_main">
            <Field name="identity" type="text" required v-model.trim="param_postEmployee.identity" />
            <b class="title">*身分證/護照號碼</b>
          </label>
          <span v-show="errors.identity" class="remind_text">
            {{ errors.identity }}
          </span>
        </div>
      </div>

      <p class="moses_line" v-show="currentCompanyId"></p>
      <div class="label_form" v-show="currentCompanyId">
        <div class="text_box" :class="{ type_red: errors.employeeAccount }">
          <label class="text_main">
            <Field type="text" required v-model.trim="param_postEmployee.employeeAccount" name="employeeAccount" />
            <b class="title">*帳號</b>
          </label>
          <span v-show="errors.employeeAccount" class="remind_text">
            {{ errors.employeeAccount }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeePin }">
          <label class="text_main">
            <Field type="text" required v-model.trim="param_postEmployee.employeePin" name="employeePin" />
            <b class="title">*密碼</b>
          </label>
          <span v-show="errors.employeePin" class="remind_text">
            {{ errors.employeePin }}
          </span>
        </div>
        <div class="select_box" :class="{ type_red: errors.permissionId }">
          <label class="select_main">
            <Field required name="permissionId" v-model="param_postEmployee.permissionId" as="select"
              @change="checkPermissionEvent">
              <option value="" selected disabled>請選擇</option>
              <template v-for="item in data_dropdown_Permission.infos" :key="item.value">
                <option :value="item.value">
                  {{ item.text }}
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
              @change="multipleChange($event)">
              <option value="" selected disabled>請選擇</option>
              <template v-for="item in data_dropdown_FlowRole.infos" :key="item.value">
                <option :value="item.value" :data-text="item.text">
                  {{ item.text }}
                </option>
              </template>
            </select>
            <b class="title">簽核角色 - 可複選</b>
            <Svg name="arrow_b"></Svg>
            <div class="multiple">
              <p v-for="(multiple, id) in multiples" :key="id">
                {{ multiple }}
                <a href="javascript:;" class="close" @click="removeMultiples(id)">
                  <Svg name="close"></Svg>
                </a>
              </p>
            </div>
          </label>
        </div>
      </div>
      <!-- <p class="moses_line" v-show="currentCompanyId"></p>

      <div class="normal_form" v-show="currentCompanyId">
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
                    v-if="param_postEmployee.offerLetterFile.fileExtension"
                    ><Svg name="close"></Svg>
                  </b>
                </p>
                <div>
                  <label>
                    <Field
                      name="offerLetterFile"
                      type="file"
                      accept=".jpg, .jpeg, .png, .pdf"
                      @change="fileChange($event, 'offerLetterFile')"
                    />
                    <p
                      v-if="!param_postEmployee.offerLetterFile?.fileExtension"
                    >
                      請選擇檔案
                    </p>
                    <a
                      v-else
                      :href="param_postEmployee.offerLetterFile.filePath"
                      target="_blank"
                      :class="
                        param_postEmployee.offerLetterFile.fileExtension ===
                        'pdf'
                          ? 'usePdf'
                          : 'useImg'
                      "
                    >
                      <img
                        v-if="
                          param_postEmployee.offerLetterFile.fileExtension ===
                          'pdf'
                        "
                        src="@/assets/img/icon/ic_pdf.svg"
                      />
                      <img
                        v-else
                        :src="param_postEmployee.offerLetterFile?.filePath"
                      />
                      {{ param_postEmployee.offerLetterFile.fileName }}
                    </a>
                  </label>
                </div>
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
                    v-if="param_postEmployee.identityFrontFile.fileExtension"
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
                      v-if="
                        !param_postEmployee?.identityFrontFile?.fileExtension
                      "
                    >
                      請選擇檔案
                    </p>
                    <a
                      v-else
                      :href="param_postEmployee.identityFrontFile.filePath"
                      target="_blank"
                      class="useImg"
                    >
                      <img
                        :src="param_postEmployee.identityFrontFile?.filePath"
                      />
                      {{ param_postEmployee.identityFrontFile.fileName }}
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
                    v-if="param_postEmployee.identityBackFile.fileExtension"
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
                    <p
                      v-if="!param_postEmployee.identityBackFile.fileExtension"
                    >
                      請選擇檔案
                    </p>
                    <a
                      v-else
                      :href="param_postEmployee.identityBackFile.filePath"
                      target="_blank"
                      class="useImg"
                    >
                      <img
                        :src="param_postEmployee.identityBackFile?.filePath"
                      />
                      {{ param_postEmployee.identityBackFile.fileName }}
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

    <div class="btn_box jcc" :class="routeLimit_SalarySetting?.isCreate ? 'three' : 'two'">
      <button v-if="routeLimit_SalarySetting?.isCreate" type="submit" form="employeeForm"
        class="btn yellow img_w16 l_size" :class="{ stop_event: !currentCompanyId }" @click="toSalarySetting = true">
        <img src="@/assets/img/icon/save.svg" />
        存檔後，前往薪資管理
      </button>
      <button type="submit" form="employeeForm" class="btn yellow img_w16 l_size"
        :class="{ stop_event: !currentCompanyId }" @click="firstChange = true">
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>

      <router-link to="/EmployeeList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.useImg {
  flex-direction: column;
}
</style>
