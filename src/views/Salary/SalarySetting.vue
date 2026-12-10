<script setup>
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import {
  numberOnlyNoDot,
  format,
  numberOnly,
  resetEvent,
} from "@/assets/js/common";

// -------
import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";

// 3red party plugin
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { useStoreEmployeeSalary } from "@/store/employeeSalary";
import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCompany } from "@/store/company";

// out title
defineProps({
  title: String,
});

// -------
const route = useRoute();
const router = useRouter();
const store = useStoreEmployeeSalary();
const storeEmployee = useStoreEmployee();
const storeDropdown = useStoreDropdowns();
const storeCompany = useStoreCompany();
const showEmployeeData = ref({});
const insuranceDepartment = ref("");
const declareDepartment = ref("");
const guiNumber = ref("");
const remindLightBoxSwitch = ref(false);
const isView = computed(() => parseInt(route.params.isView) !== 0);
const datalistSwitch = ref(false);
const dataMemory = ref({});
const isEdit = computed(() => route.name === "SalarySettingEdit");
const companyLaborPension = computed(() =>
  store.employeeSalarySetParam.laborInsuranceRate
    ? Math.round(store.employeeSalarySetParam.laborInsuranceRate * 0.06)
    : 0
);
const monthlyContributionWages = computed(() =>
  store.employeeSalarySetParam.laborInsuranceRate &&
    store.employeeSalarySetParam.laborPensionContributionRates
    ? Math.round(
      store.employeeSalarySetParam.laborInsuranceRate *
      (store.employeeSalarySetParam.laborPensionContributionRates / 100)
    )
    : 0
);
const healthInsuranceBurden = computed(async () => {
  if (
    store.employeeSalarySetParam.salarySetDate &&
    store.employeeSalarySetParam.healthInsuranceRate &&
    store.employeeSalarySetParam.dependents !== null
  ) {
    if (
      store.getHealthInsuranceBurdenParam.searchDate !==
      format(new Date(store.employeeSalarySetParam.salarySetDate)) ||
      store.getHealthInsuranceBurdenParam.healthInsuranceSalary !==
      parseInt(store.employeeSalarySetParam.healthInsuranceRate)
    ) {
      store.getHealthInsuranceBurdenParam.searchDate = format(
        new Date(store.employeeSalarySetParam.salarySetDate)
      );

      store.getHealthInsuranceBurdenParam.healthInsuranceSalary = parseInt(
        store.employeeSalarySetParam.healthInsuranceRate
      );

      document.querySelector("body").classList.add("loading");
      await store.actionGetHealthInsuranceBurdenAsync();
      document.querySelector("body").classList.remove("loading");
    }

    // 2024/3/7 目前先僅顯示無眷屬的健保費
    store.employeeSalarySetParam.healthInsuranceBurden =
      store.resultHealthInsuranceBurden.info.personalBurden;

    // switch (store.employeeSalarySetParam.dependents) {
    //   case 0:
    //     store.employeeSalarySetParam.healthInsuranceBurden =
    //       store.resultHealthInsuranceBurden.info.personalBurden;
    //     break;
    //   case 1:
    //     store.employeeSalarySetParam.healthInsuranceBurden =
    //       store.resultHealthInsuranceBurden.info.personalAndOneBurden;
    //     break;
    //   case 2:
    //     store.employeeSalarySetParam.healthInsuranceBurden =
    //       store.resultHealthInsuranceBurden.info.personalAndTwoBurden;
    //     break;
    //   default:
    //     store.employeeSalarySetParam.healthInsuranceBurden =
    //       store.resultHealthInsuranceBurden.info.personalAndThreeBurden;
    //     break;
    // }
  }
  return;
});
const laborInsuranceBurden = computed(async () => {
  if (
    store.employeeSalarySetParam.salarySetDate &&
    store.employeeSalarySetParam.laborInsuranceRate &&
    store.employeeSalarySetParam.laborInsuranceDate &&
    store.employeeSalarySetParam.salaryType &&
    showEmployeeData.value
  ) {
    store.getLaborInsuranceBurdenParam.searchDate = format(
      new Date(store.employeeSalarySetParam.salarySetDate)
    );
    store.getLaborInsuranceBurdenParam.laborInsuranceSalary = parseInt(
      store.employeeSalarySetParam.laborInsuranceRate
    );
    store.getLaborInsuranceBurdenParam.insuceDays =
      store.employeeSalarySetParam.laborInsuranceDate;
    store.getLaborInsuranceBurdenParam.isMonthlySalary =
      store.employeeSalarySetParam.salaryType === "01";
    store.getLaborInsuranceBurdenParam.isHomeCountry =
      showEmployeeData.value.countryId === 1;

    document.querySelector("body").classList.add("loading");
    await store.actionGetLaborInsuranceBurdenAsync();
    document.querySelector("body").classList.remove("loading");
    store.employeeSalarySetParam.laborInsuranceBurden =
      store.resultLaborInsuranceBurden.info.laborBurden;
  }
  return;
});

onBeforeRouteLeave(async (to) => {
  // 該事件在跳轉時執行
  const whitelist = [
    "SalaryAdjustList",
    "SalarySetting",
    "SalaryList",
    "SalarySettingEdit",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(to.name) === -1
  ) {
    // 如果不在白名單，就直接reset
    await resetEvent("salary");
  } else {
    store.employeeSalarySetParam = {
      employeeId: null,
      companyId: null,
      salary: null,
      mealAllowance: null,
      jobAllowance: null,
      participationBonus: null,
      salaryType: "01",
      salarySetDate: "",
      insuranceState: false,
      insuranceIdentity: "",
      isDisabledPerson: false,
      healthInsuranceIdentity: "",
      // reductionAmount: 0,
      laborInsuranceReductionAmount: 0,
      healthInsuranceReductionAmount: 0,
      occupationalAccidentFee: null,
      companyLaborPension: null,
      laborPensionContributionRates: null,
      monthlyContributionWages: null,
      dependents: null,
      healthInsuranceRate: null,
      laborInsuranceRate: null,
      laborInsuranceDate: 30,
      employeeDependents: [{}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
      identity: null,
      laborPensionContributionRates: null,
      monthlyContributionWages: null,
      companyLaborPension: null,
      healthInsuranceBurden: null, // 假欄位
      laborInsuranceBurden: null, // 假欄位
    };
  }
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  document
    .querySelector("#app")
    .addEventListener("click", dataListEvent.pageClickEvent);
  storeEmployee.employeeParam.companyId = parseInt(route.params.companyId);
  storeEmployee.employeeParam.employeeId = parseInt(route.params.employeeId);
  store.employeeSalarySetParam.companyId = parseInt(route.params.companyId);
  store.employeeSalarySetParam.employeeId = parseInt(route.params.employeeId);
  await storeEmployee.actionGetEmployeeAsync();
  showEmployeeData.value = storeEmployee.resultEmployee.info;
  storeCompany.companyParam.companyId = parseInt(route.params.companyId);

  await Promise.all([
    storeCompany.actionGetCompanyAsync(),
    storeDropdown.actionGetDropdownSalaryTypeAsync(),
    storeDropdown.actionGetDropdownInsuranceIdentityAsync(),
    storeDropdown.actionGetDropdownCertificateNumberAsync(),
    storeDropdown.actionGetDropdownFixedSalaryRuleAsync(),
    storeDropdown.actionGetDropdownVariableSalaryRuleAsync(),
    storeDropdown.actionGetDropdownHealthInsuranceIdentityAsync(),
    storeDropdown.actionGetDropdownInsuranceAmountAsync(),
    storeDropdown.actionGetDropdownLaborInsuranceAmountAsync(),
    storeDropdown.actionGetDropdownHealthInsuranceDependentsAsync(),
  ]);

  // await storeCompany.actionGetCompanyAsync();
  // await storeDropdown.actionGetDropdownSalaryTypeAsync();
  // await storeDropdown.actionGetDropdownInsuranceIdentityAsync();
  // await storeDropdown.actionGetDropdownCertificateNumberAsync();
  // await storeDropdown.actionGetDropdownFixedSalaryRuleAsync();
  // await storeDropdown.actionGetDropdownVariableSalaryRuleAsync();
  // await storeDropdown.actionGetDropdownHealthInsuranceIdentityAsync();
  // await storeDropdown.actionGetDropdownInsuranceAmountAsync();
  // await storeDropdown.actionGetDropdownLaborInsuranceAmountAsync();

  if (route.params.isView > 0) {
    store.getEmployeeSalarySetParam.employeeId = parseInt(
      route.params.employeeId
    );
    store.getEmployeeSalarySetParam.companyId = parseInt(
      route.params.companyId
    );
    store.getEmployeeSalarySetParam.employeeSalarySetId = parseInt(
      route.params.isView
    );
    await store.actionGetEmployeeSalarySetAsync();

    for (let i in store.resultEmployeeSalarySet.info) {
      switch (i) {
        case "salarySetDate":
          store.employeeSalarySetParam[i] = store.resultEmployeeSalarySet.info[
            i
          ]
            ? store.resultEmployeeSalarySet.info[i].split("T")[0]
            : "";
          break;
        case "insuranceIdentity":
          param.value.ins_type = store.resultEmployeeSalarySet.info[i];
          break;
        case "insuranceDepartment":
          insuranceDepartment.value = store.resultEmployeeSalarySet.info[i];
          break;
        case "declareDepartment":
          declareDepartment.value = store.resultEmployeeSalarySet.info[i];
          break;
        case "guiNumber":
          guiNumber.value = store.resultEmployeeSalarySet.info[i];
          break;
        default:
          store.employeeSalarySetParam[i] =
            store.resultEmployeeSalarySet.info[i];
          break;
      }
    }
    dataMemory.value = JSON.parse(
      JSON.stringify(store.resultEmployeeSalarySet.info)
    );
    salaryTypeEvent(store.employeeSalarySetParam.salaryType, true);

    const createDependents = () => {
      if (store.employeeSalarySetParam.employeeDependents.length < 10) {
        store.employeeSalarySetParam.employeeDependents.push({});
        createDependents();
      }
    };
    createDependents();
  } else {
    insuranceDepartment.value = showEmployeeData.value.companyName;
    declareDepartment.value = showEmployeeData.value.companyName;
    guiNumber.value = storeCompany.resultCompanyBox.infos[0].guiNumber;
  }
  document.querySelector("body").classList.remove("loading");
});

// dummy_param
const param = ref({
  salaryTitle: "本薪",
  // tax_ID: "",
  // tax_nation: "",

  ins_type: "",
});

const salaryTypeEvent = async (type, isRender) => {
  // if (isRender === false)
  //   store.employeeSalarySetParam.laborInsuranceRate = null;

  const insuranceEvent = async (situation) => {
    if (
      storeDropdown.dropdownLaborInsuranceAmountParam.isMonthlySalary !==
      situation
    ) {
      storeDropdown.dropdownLaborInsuranceAmountParam.isMonthlySalary =
        situation;
      await storeDropdown.actionGetDropdownLaborInsuranceAmountAsync();
    }
  };
  switch (type) {
    case "01":
      await insuranceEvent(true);
      param.value.salaryTitle = "本薪";
      store.employeeSalarySetParam.laborInsuranceDate = 30;
      break;
    case "02":
      await insuranceEvent(false);
      param.value.salaryTitle = "日薪";
      break;
    case "03":
      await insuranceEvent(false);
      param.value.salaryTitle = "時薪";
      break;
    default:
      await insuranceEvent(false);
      param.value.salaryTitle = "外包案酬";
      break;
  }
};

// vee-validate
const schema = Yup.object().shape({
  // 薪調設定
  adjustDate: Yup.mixed().test(
    "",
    "此為必填欄位",
    () => store.employeeSalarySetParam.salarySetDate
  ),
  // insGrade: Yup.mixed().test("","請輸入有效投保級距金額",(value)=>{
  //   return storeDropdown?.resultDropdownInsuranceAmount?.infos?.find((item)=> parseInt(item.text) === parseInt(value))
  // }),
  salary: Yup.string().nullable().required("此為必填欄位"),
  food_expenses: Yup.string().nullable().required("此為必填欄位"),
  job_allowance: Yup.string().nullable().required("此為必填欄位"),
  all_checkin: Yup.string().nullable().required("此為必填欄位"),
  // 保險設定
  ins_type: Yup.string().required("此為必填欄位"),
  ins_healthInsType: Yup.string().required("此為必填欄位"),
  ins_workAccident: Yup.mixed().required("此為必填欄位"),
  // ins_reductionAmount: Yup.mixed().required("此為必填欄位"),
  ins_laborInsuranceReductionAmount: Yup.mixed().required("此為必填欄位"),
  ins_healthInsuranceReductionAmount: Yup.mixed().required("此為必填欄位"),

  // companyLaborPension: Yup.mixed().required("此為必填欄位"),
  // ins_retirePersonal: Yup.mixed().required("此為必填欄位"),
  // ins_retireMonthly: Yup.mixed().test("", "此為必填欄位", (value) => value),
  ins_familyDependents: Yup.mixed().nullable().required("此為必填欄位"),
  // 所得稅設定
  // tax_ID: Yup.string().required("此為必填欄位"),
  // tax_nation: Yup.string().required("此為必填欄位"),
  healthInsuranceRate: Yup.mixed().required("此為必填欄位"),
  laborInsuranceRate: Yup.mixed().required("此為必填欄位"),
  laborInsuranceDate: Yup.mixed().test(
    "",
    "有效勞保投保級距日數為1~30",
    (value) => value > 0 && value < 31
  ),
  ID_number: Yup.mixed().required("此為必填欄位"),
  laborPensionContributionRates: Yup.mixed().required("此為必填欄位"),
});

const formSubmit = async () => {
  store.employeeSalarySetParam.salarySetDate = new Date(
    store.employeeSalarySetParam.salarySetDate
  ).toLocaleDateString();
  store.employeeSalarySetParam.insuranceIdentity = param.value.ins_type;
  store.employeeSalarySetParam.healthInsuranceRate = parseInt(store.employeeSalarySetParam.healthInsuranceRate);
  store.employeeSalarySetParam.laborInsuranceRate = parseInt(
    store.employeeSalarySetParam.laborInsuranceRate
  );
  store.employeeSalarySetParam.companyLaborPension = companyLaborPension.value;
  store.employeeSalarySetParam.monthlyContributionWages =
    monthlyContributionWages.value;

  let res = store.employeeSalarySetParam.employeeDependents.filter(
    (item) => Object.keys(item)?.length !== 0
  );
  res = res
    ? res.filter((item) => {
      if (Object.keys(item)?.length >= 8) {
        let isFinish = true;
        for (let i in item) {
          if (item[i] === undefined || item[i] === null || item[i] === "")
            isFinish = false;
        }
        return isFinish;
      } else {
        return false;
      }
    })
    : [];
  if (
    store.employeeSalarySetParam.dependents !== null &&
    res.length !== store.employeeSalarySetParam.dependents
  ) {
    store.resultErrorMessage = "請確認眷屬資訊是否填寫完整";
    remindLightBoxSwitch.value = true;
    const target = document.querySelector("#dependents");
    if (target) {
      const ww = window.innerWidth;
      let height;
      if (ww < 1024) {
        height = target.offsetTop - 88;
      } else {
        height = target.offsetTop - 16;
      }
      window.scroll({
        top: height,
        behavior: "smooth",
      });
    }
  } else {
    store.employeeSalarySetParam.employeeDependents =
      store.employeeSalarySetParam.employeeDependents.filter((item) => {
        if (item.dependentsBirthday)
          item.dependentsBirthday = format(new Date(item.dependentsBirthday));
        return item.dependentsBirthday;
      });
    document.querySelector("body").classList.add("loading");
    if (isEdit.value) {
      store.employeeSalarySetParam.employeeSalarySetId =
        await store.actionPutEmployeeSalarySetAsync();
    } else {
      await store.actionPostEmployeeSalarySetAsync();
    }
    document.querySelector("body").classList.remove("loading");
    if (store.resultErrorMessage !== "") {
      remindLightBoxSwitch.value = true;
    } else {
      router.push({ name: "SalaryList" });
    }
  }
};

const onInvalidSubmit = ({ values, errors, results }) => {
  const target = document.querySelector(".type_red");
  if (target) {
    const ww = window.innerWidth;
    let height;
    if (ww < 1024) {
      height = target.offsetTop - 88;
    } else {
      height = target.offsetTop - 16;
    }
    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
};

const dataListEvent = {
  pageClickEvent: (e) => {
    if (e.target && e.target.getAttribute("data-target") === "insGrade") {
      datalistSwitch.value = true;
    } else {
      datalistSwitch.value = false;
    }
  },
  listClickEvent: (e) => {
    store.employeeSalarySetParam.insuranceRate = parseInt(e);
    datalistSwitch.value = false;
  },
};

const formResetEvent = () => {
  store.employeeSalarySetParam = JSON.parse(JSON.stringify(dataMemory.value));
  param.value.ins_type = store.employeeSalarySetParam.insuranceIdentity;
  salaryTypeEvent(store.employeeSalarySetParam.salaryType, true);
  const createDependents = () => {
    if (store.employeeSalarySetParam.employeeDependents.length < 10) {
      store.employeeSalarySetParam.employeeDependents.push({});
      createDependents();
    }
  };
  createDependents();
};

const changeDependents = () => {
  store.employeeSalarySetParam.employeeDependents.forEach((item, id) => {
    if (store.employeeSalarySetParam.dependents <= id) {
      store.employeeSalarySetParam.employeeDependents[id] = {};
    }
  });
};
</script>

<template>
  <div class="content_box">
    <UserInformation />

    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size" @click="remindLightBoxSwitch = false">
          關閉
        </a>
      </div>
    </LightBox>

    <!-- 員工資料 -->
    <p class="out_title">員工資料</p>
    <div class="table_box">
      <table>
        <thead>
          <tr>
            <th><span>所屬公司</span></th>
            <th><span>部門</span></th>
            <th><span>權限群組</span></th>
            <th><span>員編</span></th>
            <th><span>姓名</span></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-name="所屬公司">{{ showEmployeeData.companyName }}</td>
            <td data-name="部門">{{ showEmployeeData.departmentName }}</td>
            <td data-name="權限群組">{{ showEmployeeData.permissionName }}</td>
            <td data-name="員編">{{ showEmployeeData.employeeCode }}</td>
            <td data-name="姓名">{{ showEmployeeData.employeeName }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 設定區域 -->
    <Form id="salarySetting_form" name="salarySetting_form" @submit="formSubmit" @invalid-submit="onInvalidSubmit"
      :validation-schema="schema" v-slot="{ errors }" :class="{ stop_eventForm: isView && !isEdit }">
      <!-- 新調紀錄 -->
      <p class="out_title">{{ title }}</p>
      <div class="content_main">
        <div class="label_form">
          <!-- 調薪日期 -->
          <div class="pay_box">
            <div class="text_box date" :class="{ type_red: errors.adjustDate }">
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="adjustDate">
                  <Datepicker v-model="store.employeeSalarySetParam.salarySetDate" v-bind="field"
                    class="date_picker_fit" :class="{
                      haveVal: store.employeeSalarySetParam.salarySetDate,
                    }" week-start="0" :enableTimePicker="false" :format="format" autoApply hideOffsetDates
                    locale="zh-TW" nowButtonLabel="TODAY" showNowButton :min-date="new Date()">
                    <!-- @update:model-value="overtimeDateChange" -->
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b class="title" :class="{ focus: store.employeeSalarySetParam.salarySetDate }">*調薪日期</b>
              </label>
              <span v-show="errors.adjustDate" class="remind_text">{{
                errors.adjustDate
              }}</span>
            </div>

            <!-- 計薪方式 -->
            <div class="radio_box one_line">
              <b class="title">*計薪方式</b>
              <div class="radio_main flex_wrap">
                <label v-for="(data, id) in storeDropdown.resultSalaryType.infos" :key="id">
                  <input type="radio" :value="data.value" name="salaryType"
                    v-model="store.employeeSalarySetParam.salaryType" @change="salaryTypeEvent(data.value, false)" />
                  <b></b>
                  {{ data.text }}
                </label>
              </div>
            </div>

            <!-- 健保投保級距金額 -->
            <div class="select_box" :class="{ type_red: errors.healthInsuranceRate }">
              <label class="select_main">
                <Field as="select" name="healthInsuranceRate" v-model="store.employeeSalarySetParam.healthInsuranceRate"
                  required>
                  <template v-for="(data, id) in storeDropdown
                    .resultDropdownInsuranceAmount.infos" :key="id">
                    <option :value="data.value">{{ data.text }}</option>
                  </template>
                </Field>
                <b class="title">
                  <template v-if="
                    storeDropdown.dropdownLaborInsuranceAmountParam
                      .isMonthlySalary
                  ">
                    *
                  </template>
                  健保投保級距金額
                </b>
                <ShowSvg name="arrow_b"></ShowSvg>
              </label>
              <span v-show="errors.healthInsuranceRate" class="remind_text">
                {{ errors.healthInsuranceRate }}
              </span>
            </div>

            <!-- 勞保投保級距金額 -->
            <div class="select_box" :class="{ type_red: errors.laborInsuranceRate }">
              <label class="select_main">
                <Field as="select" name="laborInsuranceRate" v-model="store.employeeSalarySetParam.laborInsuranceRate"
                  required>
                  <template v-for="(data, id) in storeDropdown
                    .resultDropdownLaborInsuranceAmount.infos" :key="id">
                    <option :value="data.value">{{ data.text }}</option>
                  </template>
                </Field>
                <b class="title">*勞保投保級距金額</b>
                <ShowSvg name="arrow_b"></ShowSvg>
              </label>
              <span v-show="errors.laborInsuranceRate" class="remind_text">
                {{ errors.laborInsuranceRate }}
              </span>
            </div>

            <!-- 勞保投保級距日數 -->
            <div class="text_box" :class="{ type_red: errors.laborInsuranceDate }">
              <label class="number_main w90">
                <Field :disabled="store.employeeSalarySetParam.salaryType === '01'" type="number"
                  name="laborInsuranceDate" v-model.number="store.employeeSalarySetParam.laborInsuranceDate
                    " @keypress="numberOnlyNoDot($event, 10)" required />
                <b class="title" :class="{
                  focus: store.employeeSalarySetParam.laborInsuranceDate,
                }">*勞保投保級距日數</b>
              </label>
              <span v-show="errors.laborInsuranceDate" class="remind_text">{{
                errors.laborInsuranceDate
              }}</span>
            </div>

            <!-- 投保級距 -->

            <!-- <div class="text_box" :class="{ type_red: errors.insGrade }">
              <label class="number_main w90">
                <Field
                  type="number"
                  name="insGrade"
                  v-model.number="store.employeeSalarySetParam.insuranceRate"
                  @keypress="numberOnlyNoDot($event, 10)"
                  required
                />
                <b
                  class="title"
                  :class="{ focus: store.employeeSalarySetParam.insuranceRate }"
                  >*投保級距</b
                >
              </label>
              <span v-show="errors.insGrade" class="remind_text">{{
                errors.insGrade
              }}</span>
            </div> -->

            <!-- <div
              class="text_box"
              :class="{ type_red: errors.insGrade }"
              data-target="insGrade"
            >
              <label class="number_main fake_datalist" data-target="insGrade">
                <Field
                  data-target="insGrade"
                  type="number"
                  name="insGrade"
                  v-model.number="store.employeeSalarySetParam.insuranceRate"
                  @keypress="numberOnlyNoDot($event, 10)"
                  required
                >
                </Field>
                <b
                  data-target="insGrade"
                  class="title"
                  :class="{ focus: store.employeeSalarySetParam.insuranceRate }"
                  >*投保級距</b
                >
                <ul
                  class="fake_datalist_main"
                  :class="{ focus: datalistSwitch }"
                >
                  <template
                    v-for="(data, id) in storeDropdown
                      .resultDropdownInsuranceAmount.infos"
                    :key="id"
                  >
                    <li
                      v-if="!store.employeeSalarySetParam.insuranceRate || data.text.includes(store.employeeSalarySetParam.insuranceRate)"
                      @click.prevent="dataListEvent.listClickEvent(data.text)"
                    >
                      {{ data.text }}
                    </li>
                  </template>
                </ul>
              </label>
              <span v-show="errors.insGrade" class="remind_text">{{
                errors.insGrade
              }}</span>
            </div> -->
          </div>

          <div class="pay_box">
            <!-- 本薪 -->
            <div class="text_box" :class="{ type_red: errors.salary }">
              <label class="number_main w90">
                <Field type="number" name="salary" v-model.number="store.employeeSalarySetParam.salary"
                  @keypress="numberOnlyNoDot($event, 10)" required />
                <b class="title" :class="{ focus: store.employeeSalarySetParam.salary }">*{{ param.salaryTitle }}</b>
              </label>
              <span v-show="errors.salary" class="remind_text">{{
                errors.salary
              }}</span>
            </div>

            <!-- 伙食津貼 -->
            <div class="text_box" :class="{ type_red: errors.food_expenses }">
              <label class="number_main w90">
                <Field type="number" name="food_expenses" v-model.number="store.employeeSalarySetParam.mealAllowance"
                  @keypress="numberOnlyNoDot($event, 10)" required />
                <b class="title" :class="{ focus: store.employeeSalarySetParam.mealAllowance }">*伙食津貼</b>
              </label>
              <span v-show="errors.food_expenses" class="remind_text">{{
                errors.food_expenses
              }}</span>
            </div>

            <!-- 職務加給 -->
            <div class="text_box" :class="{ type_red: errors.job_allowance }">
              <label class="number_main w90">
                <Field type="number" name="job_allowance" v-model.number="store.employeeSalarySetParam.jobAllowance"
                  @keypress="numberOnlyNoDot($event, 10)" required />
                <b class="title" :class="{ focus: store.employeeSalarySetParam.jobAllowance }">*職務加給</b>
              </label>
              <span v-show="errors.job_allowance" class="remind_text">{{
                errors.job_allowance
              }}</span>
            </div>

            <!-- 全勤獎金 -->
            <div class="text_box" :class="{ type_red: errors.all_checkin }">
              <label class="number_main w90">
                <Field type="number" name="all_checkin" v-model.number="store.employeeSalarySetParam.participationBonus
                  " @keypress="numberOnlyNoDot($event, 10)" required />
                <b class="title" :class="{
                  focus: store.employeeSalarySetParam.participationBonus,
                }">*全勤獎金</b>
              </label>
              <span v-show="errors.all_checkin" class="remind_text">{{
                errors.all_checkin
              }}</span>
            </div>

            <!-- 薪資總額 -->
            <div class="text_box stop_event">
              <label class="number_main w90">
                <input type="number" v-model.number="store.totalSalary" @keypress="numberOnlyNoDot($event, 10)"
                  required />
                <b class="title">薪資總額</b>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- 保險資訊 -->
      <p class="out_title">保險資訊</p>
      <div class="content_main">
        <div class="label_form">
          <div class="pay_box">
            <!-- 投保狀態 -->
            <div class="radio_box one_line">
              <b class="title">*投保狀態</b>
              <div class="radio_main flex_wrap">
                <label>
                  <input type="radio" :value="false" name="ins_status"
                    v-model="store.employeeSalarySetParam.insuranceState" />
                  <b></b>
                  未投保
                </label>
                <label>
                  <input type="radio" :value="true" name="ins_status"
                    v-model="store.employeeSalarySetParam.insuranceState" />
                  <b></b>
                  已投保
                </label>
              </div>
            </div>
            <!-- 身心障礙 -->
            <div class="radio_box one_line">
              <b class="title">*身心障礙</b>
              <div class="radio_main flex_wrap">
                <label>
                  <input type="radio" :value="false" name="ins_impairment"
                    v-model="store.employeeSalarySetParam.isDisabledPerson" />
                  <b></b>
                  無
                </label>
                <label>
                  <input type="radio" :value="true" name="ins_impairment"
                    v-model="store.employeeSalarySetParam.isDisabledPerson" />
                  <b></b>
                  有
                </label>
              </div>
            </div>
            <!-- 投保單位 -->
            <div class="text_box stop_event">
              <label class="text_main">
                <input type="text" v-model="insuranceDepartment" required />
                <b class="title">投保單位</b>
              </label>
            </div>
          </div>

          <div class="pay_box">
            <!-- 公司提撥勞退金 -->
            <!-- <div
              class="select_box"
              :class="{ type_red: errors.companyLaborPension }"
            >
              <label class="select_main">
                <Field
                  as="select"
                  name="companyLaborPension"
                  v-model="store.employeeSalarySetParam.companyLaborPension"
                  required
                >
                  <option :value="6">6%</option>
                </Field>
                <b class="title">*公司提撥勞退金</b>
                <ShowSvg name="arrow_b"></ShowSvg>
              </label>
              <span v-show="errors.companyLaborPension" class="remind_text">
                {{ errors.companyLaborPension }}
              </span>
            </div> -->
            <div class="text_box stop_event">
              <label class="text_main">
                <input type="text" required :value="store.employeeSalarySetParam.laborInsuranceRate" />
                <b class="title">*公司提撥工資級距</b>
              </label>
            </div>
            <div class="text_box stop_event">
              <label class="text_main">
                <input type="text" required value="6%" />
                <b class="title">*公司提撥率</b>
              </label>
            </div>
            <div class="text_box stop_event">
              <label class="text_main">
                <input type="text" required :value="companyLaborPension" />
                <b class="title">*公司提撥金額</b>
              </label>
            </div>
          </div>

          <!-- 投保身分 -->
          <div class="select_box" :class="{ type_red: errors.ins_type }">
            <label class="select_main">
              <Field as="select" name="ins_type" v-model="param.ins_type" required>
                <template v-for="(data, id) in storeDropdown.resultInsuranceIdentity
                  .infos" :key="id">
                  <option :value="data.value">{{ data.text }}</option>
                </template>
              </Field>
              <b class="title">*投保身分</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
            <span v-show="errors.ins_type" class="remind_text">
              {{ errors.ins_type }}
            </span>
          </div>

          <div class="select_box" :class="{ type_red: errors.laborPensionContributionRates }">
            <label class="select_main">
              <Field name="laborPensionContributionRates" as="select" required v-model="store.employeeSalarySetParam.laborPensionContributionRates
                ">
                <option :value="0">0%</option>
                <template v-for="(item, id) in 6" :key="id">
                  <option :value="item">{{ item }}%</option>
                </template>
              </Field>
              <b class="title">*個人勞退提繳率</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
            <span v-show="errors.laborPensionContributionRates" class="remind_text">
              {{ errors.laborPensionContributionRates }}
            </span>
          </div>

          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" required :value="store.employeeSalarySetParam.laborInsuranceBurden ?? 0" />
              <b class="title">*勞保費</b>
            </label>
          </div>

          <p v-show="1 > 2">
            {{ healthInsuranceBurden }}
            {{ laborInsuranceBurden }}
          </p>

          <!-- 勞保減免金額 -->
          <div class="select_box" :class="{ type_red: errors.ins_laborInsuranceReductionAmount }">
            <label class="number_main">
              <Field type="number" name="ins_laborInsuranceReductionAmount"
                v-model.number="store.employeeSalarySetParam.laborInsuranceReductionAmount" required />
              <b class="title" :class="{
                focus: store.employeeSalarySetParam.laborInsuranceReductionAmount,
              }">*勞保減免金額</b>
            </label>
            <span v-show="errors.ins_laborInsuranceReductionAmount" class="remind_text">
              {{ errors.ins_laborInsuranceReductionAmount }}
            </span>
          </div>

          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" required :value="store.employeeSalarySetParam.healthInsuranceBurden ?? 0" />
              <b class="title">*健保費</b>
            </label>
          </div>

          <!-- 健保減免金額 -->
          <div class="select_box" :class="{ type_red: errors.ins_healthInsuranceReductionAmount }">
            <label class="number_main">
              <Field type="number" name="ins_healthInsuranceReductionAmount"
                v-model.number="store.employeeSalarySetParam.healthInsuranceReductionAmount" required />
              <b class="title" :class="{
                focus: store.employeeSalarySetParam.healthInsuranceReductionAmount,
              }">*健保減免金額</b>
            </label>
            <span v-show="errors.ins_healthInsuranceReductionAmount" class="remind_text">
              {{ errors.ins_healthInsuranceReductionAmount }}
            </span>
          </div>

          <!-- 勞退個人提款 -->
          <!-- <div
            class="select_box"
            :class="{ type_red: errors.ins_retirePersonal }"
          >
            <label class="select_main">
              <Field
                as="select"
                name="ins_retirePersonal"
                v-model="
                  store.employeeSalarySetParam.laborPensionContributionRates
                "
                required
              >
                <option :value="0">0%</option>
                <option :value="1">1%</option>
                <option :value="2">2%</option>
                <option :value="3">3%</option>
                <option :value="4">4%</option>
                <option :value="5">5%</option>
                <option :value="6">6%</option>
              </Field>
              <b class="title">*勞退個人提款</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
            <span v-show="errors.ins_retirePersonal" class="remind_text">
              {{ errors.ins_retirePersonal }}
            </span>
          </div> -->

          <!-- 勞退月提繳工資 -->
          <!-- <div class="text_box" :class="{ type_red: errors.ins_retireMonthly }">
            <label class="number_main w90">
              <Field
                type="number"
                name="ins_retireMonthly"
                v-model.number="
                  store.employeeSalarySetParam.monthlyContributionWages
                "
                @keypress="numberOnlyNoDot($event, 10)"
                required
              />
              <b
                class="title"
                :class="{
                  focus: store.employeeSalarySetParam.monthlyContributionWages,
                }"
                >*勞退月提繳工資</b
              >
            </label>
            <span v-show="errors.ins_retireMonthly" class="remind_text">{{
              errors.ins_retireMonthly
            }}</span>
          </div> -->

          <!-- 健保輔助身分 -->
          <div class="select_box" :class="{ type_red: errors.ins_healthInsType }">
            <label class="select_main">
              <Field as="select" name="ins_healthInsType" v-model="store.employeeSalarySetParam.healthInsuranceIdentity"
                required>
                <template v-for="(data, id) in storeDropdown
                  .resultHealthInsuranceIdentity.infos" :key="id">
                  <option :value="data.value">{{ data.text }}</option>
                </template>
              </Field>
              <b class="title">*健保輔助身分</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
            <span v-show="errors.ins_healthInsType" class="remind_text">
              {{ errors.ins_healthInsType }}
            </span>
          </div>

          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" required :value="monthlyContributionWages" />
              <b class="title">*個人勞退提繳金額</b>
            </label>
          </div>

          <!-- 職災保險費率 -->
          <div class="select_box" :class="{ type_red: errors.ins_workAccident }">
            <label class="number_main">
              <Field type="number" name="ins_workAccident" v-model.number="store.employeeSalarySetParam.occupationalAccidentFee
                " @keypress="numberOnly($event, 5)" required />
              <b class="title" :class="{
                focus: store.employeeSalarySetParam.occupationalAccidentFee,
              }">*職災保險費率</b>
            </label>
            <span v-show="errors.ins_workAccident" class="remind_text">
              {{ errors.ins_workAccident }}
            </span>
          </div>

          <!-- 眷屬人數 -->
          <div class="select_box" :class="{ type_red: errors.ins_familyDependents }">
            <label class="select_main">
              <Field as="select" name="ins_familyDependents" v-model="store.employeeSalarySetParam.dependents" required
                @change="changeDependents">
                <option :value="0">無</option>
                <template v-for="idx in 10" :key="idx">
                  <option :value="idx">{{ idx }}</option>
                </template>
              </Field>
              <b class="title">*眷屬人數</b>
              <ShowSvg name="arrow_b"></ShowSvg>
            </label>
            <span v-show="errors.ins_familyDependents" class="remind_text">
              {{ errors.ins_familyDependents }}
            </span>
          </div>
        </div>
      </div>

      <!-- 眷屬資訊 -->
      <template v-if="store.employeeSalarySetParam.dependents > 0">
        <p class="out_title" id="dependents">眷屬資訊</p>
        <div class="content_main">
          <template v-for="(data, id) in store.employeeSalarySetParam.dependents" :key="id">
            <p class="moses_line" v-show="id !== 0"></p>
            <div class="label_form">
              <!-- 健保眷屬國籍(與API無關) -->
              <div class="select_box">
                <label class="select_main">
                  <select v-model="store.employeeSalarySetParam.employeeDependents[id]
                    .countryId
                    " required>
                    <option :value="1">本國籍</option>
                    <option :value="0">非本國籍</option>
                  </select>
                  <b class="title">*健保眷屬國籍</b>
                  <ShowSvg name="arrow_b"></ShowSvg>
                </label>
              </div>

              <!-- 眷屬身分證號 -->
              <div class="text_box" v-if="
                store.employeeSalarySetParam.employeeDependents[id]
                  ?.countryId === 1 ||
                store.employeeSalarySetParam.employeeDependents[id]
                  ?.countryId === 0
              ">
                <label class="text_main">
                  <input type="text" v-model="store.employeeSalarySetParam.employeeDependents[id]
                    .dependentsIdentity
                    " required />
                  <b class="title">{{
                    store.employeeSalarySetParam.employeeDependents[id]
                      ?.countryId === 1
                      ? "*眷屬身分證號"
                      : "*眷屬居留證/護照號碼"
                  }}</b>
                </label>
              </div>

              <!-- 眷屬姓名 -->
              <div class="text_box">
                <label class="text_main">
                  <input type="text" v-model="store.employeeSalarySetParam.employeeDependents[id]
                    .dependentName
                    " required />
                  <b class="title">*眷屬姓名</b>
                </label>
              </div>

              <!-- 出生日期 -->
              <div class="text_box has_icon date">
                <label class="text_main">
                  <Datepicker class="date_picker_fit" :class="{
                    haveVal:
                      store.employeeSalarySetParam.employeeDependents[id]
                        .dependentsBirthday,
                  }" week-start="0" locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY"
                    :clearable="true" :enableTimePicker="false" :format="format" v-model="store.employeeSalarySetParam.employeeDependents[id]
                      .dependentsBirthday
                      ">
                    <template #input-icon>
                      <ShowSvg name="date" />
                    </template>
                  </Datepicker>
                  <b class="title" :class="{
                    focus:
                      store.employeeSalarySetParam.employeeDependents[id]
                        .dependentsBirthday,
                  }">*出生日期</b>
                </label>
              </div>

              <!-- 健保眷屬稱謂 -->
              <div class="select_box">
                <label class="select_main">
                  <select v-model="store.employeeSalarySetParam.employeeDependents[id]
                    .healthInsuranceDependent
                    " required>
                    <template v-for="(data, id) in storeDropdown
                      .resultDropdownHealthInsuranceDependents.infos" :key="id">
                      <option :value="data.value">{{ data.text }}</option>
                    </template>
                  </select>
                  <b class="title">*健保眷屬稱謂</b>
                  <ShowSvg name="arrow_b"></ShowSvg>
                </label>
              </div>

              <!-- 眷屬健保補助身分 -->
              <div class="select_box fullup">
                <label class="select_main">
                  <select v-model="store.employeeSalarySetParam.employeeDependents[id]
                    .healthInsuranceIdentity
                    " required>
                    <template v-for="(data, id) in storeDropdown
                      .resultHealthInsuranceIdentity.infos" :key="id">
                      <option :value="data.value">{{ data.text }}</option>
                    </template>
                  </select>
                  <b class="title">*眷屬健保補助身分</b>
                  <ShowSvg name="arrow_b"></ShowSvg>
                </label>
              </div>

              <!-- 健保月投保金額 -->
              <div class="text_box">
                <label class="text_main">
                  <input type="number" v-model="store.employeeSalarySetParam.employeeDependents[id]
                    .healthInsurancePremium
                    " required />
                  <b class="title">*健保金額</b>
                </label>
              </div>

              <!-- 是否計算健保費 -->
              <div class="radio_box one_line">
                <b class="title w_150">*是否計算健保費</b>
                <div class="radio_main flex_wrap">
                  <label>
                    <input type="radio" :value="false" v-model="store.employeeSalarySetParam.employeeDependents[id]
                      .isCalculate
                      " />
                    <b></b>
                    否
                  </label>
                  <label>
                    <input type="radio" :value="true" v-model="store.employeeSalarySetParam.employeeDependents[id]
                      .isCalculate
                      " />
                    <b></b>
                    是
                  </label>
                </div>
              </div>
            </div>
          </template>
        </div>
      </template>

      <!-- 所得稅資訊 -->
      <p class="out_title">所得稅資訊</p>
      <div class="content_main">
        <div class="label_form">
          <!-- 申報單位 -->
          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" v-model="declareDepartment" required />
              <b class="title">申報單位</b>
            </label>
          </div>

          <!-- 統一編(證)號 -->
          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" v-model="guiNumber" required />
              <b class="title">統一編(證)號</b>
            </label>
          </div>

          <!-- 員工姓名 -->
          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" :value="showEmployeeData?.employeeName" required />
              <b class="title">員工姓名</b>
            </label>
          </div>

          <!-- 生日 -->
          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" :value="showEmployeeData?.employeeBirthday" required />
              <b class="title">生日</b>
            </label>
          </div>

          <!-- 身分證字號 -->
          <div class="text_box" :class="{ type_red: errors.ID_number }">
            <label class="text_main">
              <Field name="ID_number" v-model="store.employeeSalarySetParam.identity" type="text" required />
              <b class="title">*{{
                showEmployeeData?.countryId === 1
                  ? "身分證字號"
                  : "居留證/護照號碼"
              }}</b>
            </label>
            <span v-show="errors.ID_number" class="remind_text">
              {{ errors.ID_number }}
            </span>
          </div>

          <!-- 國籍 -->
          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" :value="showEmployeeData?.countryId === 1 ? '本國籍' : '非本國籍'
                " required />
              <b class="title">國籍</b>
            </label>
          </div>

          <!-- 戶籍地址 -->
          <div class="text_box stop_event">
            <label class="text_main">
              <input type="text" :value="showEmployeeData?.employeeCityName &&
                showEmployeeData?.employeeTownName &&
                showEmployeeData?.employeeAddress
                ? showEmployeeData?.employeeCityName +
                showEmployeeData?.employeeTownName +
                showEmployeeData?.employeeAddress
                : '無'
                " required />
              <b class="title">戶籍地址</b>
            </label>
          </div>
        </div>
      </div>
    </Form>

    <div class="btn_box jcc">
      <button v-if="!isView || isEdit" type="submit" form="salarySetting_form" class="btn yellow img_w16 l_size">
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <!-- <a href="javascript:;" class="btn gray l_size" @click="router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a> -->
      <a v-if="isEdit" href="javascript:;" class="btn gray l_size" @click="formResetEvent">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </a>
      <Router-link :to="{
        name: 'SalaryList',
      }" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </Router-link>
      <!-- <button class="btn gray l_size" @click="">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button> -->
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
