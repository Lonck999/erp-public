<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import LightBox from "@/components/LightBox.vue";

// 3red party plugin
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { ref, onMounted, onUnmounted, computed, shallowRef } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { useStoreEmployee } from "@/store/employee";
import { useStoreEmployeeSalary } from "@/store/employeeSalary";
import { useStoreDropdowns } from "@/store/dropdowns";
import {
  routeInfo,
  dateFactory,
  getFile,
  resetEvent,
} from "@/assets/js/common";

// common function
// import { thousandTrans } from "@/assets/js/common";

// out title
defineProps({
  title: String,
});

// -------
const timeStart = ref();
const timeEnd = ref();

const route = useRoute();
const router = useRouter();
const store = useStoreEmployeeSalary();
const storeEmployee = useStoreEmployee();
const storeDropdowns = useStoreDropdowns();
const showEmployeeData = ref({});
const lightBoxSwitch = ref(false);
const remindLightBoxSwitch = ref(false);
const erpUserInfo = ref(null);
const departmentSelectData = ref([]);
const departmentValue = ref(null);
const companySelectData = ref([]);
const employeeSelectData = ref([]);
const remindCompanyLightBoxSwitch = ref(false);
const routerLink = shallowRef({ switch: false, permission: false });

const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "SalaryList")
);

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

onBeforeRouteLeave(async(to)=>{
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
    store.listEmployeeParam = storeEmployee.employeeParam;
    store.listEmployeeSalaryParam = store.getEmployeeSalarySetListParam;
    store.departmentSelectData = departmentSelectData.value;
  }
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  erpUserInfo.value = JSON.parse(localStorage.getItem("erpUserInfo"));

  if (store.listEmployeeParam) {
    storeEmployee.employeeParam = store.listEmployeeParam;
  } else {
    storeEmployee.employeeParam.companyId = erpUserInfo.value.companyId;
    storeEmployee.employeeParam.isPage = false;
  }

  if (store.listEmployeeSalaryParam) {
    store.getEmployeeSalarySetListParam = store.listEmployeeSalaryParam;
    timeStart.value = store.getEmployeeSalarySetListParam.startDate;
    timeEnd.value = store.getEmployeeSalarySetListParam.endDate;
  } else {
    store.getEmployeeSalarySetListParam.employeeId = erpUserInfo.value.employeeId;
    store.getEmployeeSalarySetListParam.companyId = erpUserInfo.value.companyId;
  }

  if (store.departmentSelectData) {
    departmentSelectData.value = store.departmentSelectData;
  }

  await storeDropdowns.actionGetDropdownCompanyAsync();
  if (storeDropdowns.resultDropdownCompany?.infos?.length === 0) {
    document.querySelector("body").classList.remove("loading");
    routerLink.value.switch = true;
    routerLink.value.permission = routeInfo.value.find(
      (item) => item.menuName === "CompanyList"
    )?.isCreate;
    remindCompanyLightBoxSwitch.value = true;
    store.resultErrorMessage = "查無公司資料，請先新增";
    return;
  }
  companySelectData.value = storeDropdowns.resultDropdownCompany.infos;
  await Promise.all([
    storeEmployee.actionGetEmployeeAsync(),
    store.actionGetEmployeeSalarySetListAsync(),
  ]);
  employeeSelectData.value = storeEmployee.resultEmployee.infos;
  showEmployeeData.value = storeEmployee.resultEmployee.infos.find(
    (item) => item.employeeId === store.getEmployeeSalarySetListParam.employeeId
  );

  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

const format = (date) => {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  return `${year}/${month}/${day}`;
};

const search = async () => {
  document.querySelector("body").classList.add("loading");
  store.getEmployeeSalarySetListParam.startDate = timeStart.value
    ? format(new Date(timeStart.value))
    : "";
  store.getEmployeeSalarySetListParam.endDate = timeEnd.value
    ? format(new Date(timeEnd.value))
    : "";

  if (
    timeStart.value &&
    timeEnd.value &&
    new Date(timeStart.value) > new Date(timeEnd.value)
  ) {
    timeEnd.value = "";
    store.getEmployeeSalarySetListParam.endDate = "";
  }

  storeEmployee.employeeParam.employeeId =
    store.getEmployeeSalarySetListParam.employeeId;

  await Promise.all([
    storeEmployee.actionGetEmployeeAsync(),
    store.actionGetEmployeeSalarySetListAsync(),
  ]);
  showEmployeeData.value = storeEmployee.resultEmployee.info;
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);

  document.querySelector("body").classList.remove("loading");
};

const deleteLightBox = (id) => {
  lightBoxSwitch.value = true;
  store.deleteEmployeeSalarySetParam.employeeSalarySetId = id;
  store.deleteEmployeeSalarySetParam.employeeId =
    store.getEmployeeSalarySetListParam.employeeId;
  store.deleteEmployeeSalarySetParam.companyId =
    store.getEmployeeSalarySetListParam.companyId;
};

const deleteEvent = async () => {
  document.querySelector("body").classList.add("loading");
  lightBoxSwitch.value = false;
  await store.actionDeleteEmployeeSalarySetAsync();
  document.querySelector("body").classList.remove("loading");
  store.resultErrorMessage !== ""
    ? (remindLightBoxSwitch.value = true)
    : await search();
};

const getDepartmentTreeData = (data) => {
  departmentSelectData.value = data;
  let i = data.length;
  while (i--) i === 0 ? null : store.selectValue.push(null);
};

const departmentEvent = async (selectId) => {
  storeEmployee.employeeParam.employeeId = null;
  let nullSwitch;
  for (let i in store.selectValue) {
    if (nullSwitch) store.selectValue[i] = null;
    if (parseInt(store.selectValue[i]) === selectId) nullSwitch = true;
    if (store.selectValue[i] === null) {
      if (parseInt(i) === 0) {
        departmentValue.value = null;
        storeEmployee.employeeParam.departmentId = null;
      }
      nullSwitch = true;
    } else {
      departmentValue.value = parseInt(store.selectValue[i]);
      storeEmployee.employeeParam.departmentId = parseInt(store.selectValue[i]);
    }
  }
  document.querySelector("body").classList.add("loading");
  await storeEmployee.actionGetEmployeeAsync();
  document.querySelector("body").classList.remove("loading");
  employeeSelectData.value = storeEmployee.resultEmployee.infos;
  showEmployeeData.value = storeEmployee.resultEmployee.info;
  if (employeeSelectData.value.length > 0) {
    store.getEmployeeSalarySetListParam.employeeId =
      employeeSelectData.value[0].employeeId;
    document.querySelector("body").classList.add("loading");
    await search();
    document.querySelector("body").classList.remove("loading");
  }
};

const companyNameChange = async () => {
  departmentSelectData.value = [];
  store.selectValue = [null];
  storeEmployee.employeeParam.companyId =
    store.getEmployeeSalarySetListParam.companyId;
  storeEmployee.employeeParam.departmentId = null;
  storeEmployee.employeeParam.employeeId = null;
  document.querySelector("body").classList.add("loading");
  await storeEmployee.actionGetEmployeeAsync();
  document.querySelector("body").classList.remove("loading");
  employeeSelectData.value = storeEmployee.resultEmployee.infos;

  if (employeeSelectData.value.length > 0) {
    store.getEmployeeSalarySetListParam.employeeId =
      employeeSelectData.value[0].employeeId;
    departmentValue.value = null;
    await search();
  }
};

const exportEvent = async () => {
  document.querySelector("body").classList.add("loading");
  await store.actionGetEmployeeSalaryReportAsync();
  const url = getFile(
    "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64," +
      store.resultEmployeeSalaryReport
  );
  let link = document.createElement("a");
  link.style.display = "none";
  link.href = url;
  link.setAttribute("download", "匯出薪調紀錄資料.xlsx");
  document.body.appendChild(link);
  link.click();
  document.querySelector("body").classList.remove("loading");
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <DepartmentSelect
      :companyId="store.getEmployeeSalarySetListParam.companyId"
      @departmentTree="getDepartmentTreeData"
    />
    <LightBox :lightBoxSwitch="lightBoxSwitch" small>
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="deleteEvent()">是</button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          否
        </button>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="remindCompanyLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <Router-link
          v-if="routerLink.switch"
          :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
          class="btn deep l_size long_size"
        >
          {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
        </Router-link>
        <a
          v-else
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindCompanyLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <!-- 新調紀錄 -->
    <p class="out_title">{{ title }}</p>

    <div class="tool_box nowrap">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: timeStart }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="timeStart"
              :maxDate="timeEnd ? new Date(timeEnd) : null"
              @update:model-value="search"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: timeStart }">開始時間</b>
          </label>
        </div>

        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: timeEnd }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="timeEnd"
              :minDate="timeStart ? new Date(timeStart) : null"
              @update:model-value="search"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: timeEnd }">結束時間</b>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getEmployeeSalarySetListParam.companyId"
              @change="companyNameChange"
            >
              <template v-for="(item, id) in companySelectData" :key="id">
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </select>
            <b class="title">所屬公司</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
        <template v-for="(select, id) in departmentSelectData" :key="id">
          <div
            class="select_box mobile_50"
            v-if="
              id === 0 || (store.selectValue[id - 1] && store.selectValue[0])
            "
          >
            <label class="select_main">
              <select
                required
                v-model="store.selectValue[id]"
                @change="departmentEvent(store.selectValue[id])"
              >
                <!-- <option value="" disabled>部門</option> -->
                <option :value="null" v-if="id === 0">全部</option>
                <option :value="null" v-else>無</option>
                <template
                  v-if="typeof select.length === 'number'"
                  v-for="(dropdownDepartment, optionId) in select"
                  :key="id"
                >
                  <option
                    :value="dropdownDepartment.value"
                    v-if="
                      dropdownDepartment.parentId === store.selectValue[id - 1]
                    "
                  >
                    {{ dropdownDepartment.text }}
                  </option>
                </template>
                <template v-else>
                  <option :value="select.value">
                    {{ select.text }}
                  </option>
                </template>
              </select>
              <b class="title">部門{{ id + 1 }}</b>
              <ShowSvg name="arrow_b" />
            </label>
          </div>
        </template>

        <div
          class="select_box mobile_50"
          v-show="employeeSelectData.length > 0"
        >
          <label class="select_main">
            <select
              required
              @change="search"
              v-model="store.getEmployeeSalarySetListParam.employeeId"
            >
              <!-- <option value="" disabled>員工姓名</option> -->
              <!-- <option :value="null">無</option> -->
              <template v-for="(item, id) in employeeSelectData" :key="id">
                <option :value="item.employeeId" v-if="item.status">
                  {{ item.employeeName }}
                </option>
              </template>
            </select>
            <b class="title">員工姓名</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
      </div>

      <div class="btn_box listUse">
        <Router-link
          v-if="routeLimit.isCreate"
          :to="{
            name: 'SalarySetting',
            params: {
              companyId: showEmployeeData?.companyId ?? 0,
              employeeId: showEmployeeData?.employeeId ?? 0,
              isView: 0,
            },
          }"
          class="btn yellow"
          :class="{ stop_event: !showEmployeeData?.employeeId }"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </Router-link>
        <a
          href="javascript:;"
          class="btn green"
          v-if="routeLimit?.isExport"
          @click="exportEvent"
        >
          <img src="@/assets/img/icon/export.svg" />
          匯出
        </a>
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{
        noDataTable: store.resultEmployeeSalaryList.infos?.length == 0,
      }"
    >
      <table>
        <thead>
          <tr>
            <th class="w_120"><span>調薪日期</span></th>
            <th class="tc w_100"><span>計薪方式</span></th>
            <th class="tr"><span>投保級距</span></th>
            <th class="tr"><span>本薪</span></th>
            <th class="tr"><span>伙食津貼</span></th>
            <th class="tr"><span>職務加給</span></th>
            <th class="tr"><span>薪資總額</span></th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, id) in store.resultEmployeeSalaryList.infos"
            :key="id"
          >
            <tr>
              <td data-name="調薪日期">
                {{
                  data.salarySetDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(data.salarySetDate)
                      )
                    : ""
                }}
              </td>
              <td data-name="計薪方式" class="tc">
                {{ data.salaryType }}
              </td>
              <td data-name="投保級距" class="tr">
                {{ data.insuranceRate }}
              </td>
              <td data-name="本薪" class="tr">
                {{ data.salary }}
              </td>
              <td data-name="伙食津貼" class="tr">
                {{ data.mealAllowance }}
              </td>
              <td data-name="職務加給" class="tr">
                {{ data.jobAllowance }}
              </td>
              <td data-name="薪資總額" class="tr">
                {{ data.totalSalary }}
              </td>
              <td class="from_tools" :class="`c${amount_list[id]}`">
                <div class="from_tools_box free_amount" ref="free_amount">
                  <Router-link
                    v-if="routeLimit.isRead"
                    :to="{
                      name: 'SalarySetting',
                      params: {
                        companyId: showEmployeeData?.companyId ?? 0,
                        employeeId: showEmployeeData?.employeeId ?? 0,
                        isView: data.employeeSalarySetId ?? 0,
                      },
                    }"
                    href="javascript:;"
                    class="td_green"
                  >
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </Router-link>
                  <Router-link
                    v-if="routeLimit.isUpdate"
                    :to="{
                      name: 'SalarySettingEdit',
                      params: {
                        companyId: showEmployeeData?.companyId ?? 0,
                        employeeId: showEmployeeData?.employeeId ?? 0,
                        isView: data.employeeSalarySetId ?? 0,
                      },
                    }"
                    href="javascript:;"
                    class="td_brown"
                  >
                    <ShowSvg name="edit"></ShowSvg>
                    編輯
                  </Router-link>
                  <a
                    v-if="routeLimit.isDelete"
                    href="javascript:;"
                    class="td_red"
                    @click="deleteLightBox(data.employeeSalarySetId)"
                  >
                    <ShowSvg name="remove"></ShowSvg>
                    刪除
                  </a>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <div
      v-if="store.resultEmployeeSalaryList.infos?.length === 0"
      class="noDataText"
    ></div>
  </div>
</template>

<style lang="scss" scoped></style>
